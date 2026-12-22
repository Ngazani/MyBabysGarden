<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import * as THREE from 'three'
import { gsap } from 'gsap'

const props = defineProps<{ isUnwrapped: boolean }>()
const canvasHost = ref<HTMLDivElement | null>(null)

let renderer: THREE.WebGLRenderer | undefined
let scene!: THREE.Scene
let camera!: THREE.PerspectiveCamera
let animationFrame = 0
let resizeObserver: ResizeObserver | undefined
let bouquet!: THREE.Group
const flowerGroups: THREE.Group[] = []
let bloomTimeline: gsap.core.Timeline | undefined
const clock = new THREE.Clock()

const palette = {
  ivory: '#fffdf8',
  cream: '#f4efe5',
  shadow: '#d8d0c3',
  sage: '#aeb7a4',
  sageDark: '#899482',
  champagne: '#d8c6a8',
}

function makePetalGeometry(length: number, width: number, curl: number) {
  const geometry = new THREE.BufferGeometry()
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  const rows = 12
  const columns = 10

  for (let row = 0; row <= rows; row += 1) {
    const t = row / rows
    const halfWidth = Math.pow(Math.sin(Math.PI * t), 0.72) * width * 0.5
    for (let column = 0; column <= columns; column += 1) {
      const across = (column / columns) * 2 - 1
      const x = across * halfWidth
      const y = t * length
      const z = Math.sin(t * Math.PI) * curl + Math.pow(Math.abs(across), 2) * 0.035 + t * t * 0.025
      positions.push(x, y, z)
      uvs.push(column / columns, t)
    }
  }

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const a = row * (columns + 1) + column
      const b = a + columns + 1
      indices.push(a, b, a + 1, b, b + 1, a + 1)
    }
  }

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function makePetalMaterial(color: string, variation = 0) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.42 + variation * 0.08,
    metalness: 0,
    side: THREE.DoubleSide,
    sheen: 0.7,
    sheenRoughness: 0.65,
    sheenColor: new THREE.Color('#fffaf0'),
    clearcoat: 0.08,
    transparent: true,
    opacity: 0.98,
  })
}

function createFlower(kind: 'rose' | 'ranunculus' | 'lisianthus', scale: number) {
  const flower = new THREE.Group()
  const petals: THREE.Mesh[] = []
  const petalCount = kind === 'rose' ? 22 : kind === 'ranunculus' ? 30 : 9
  const layers = kind === 'rose' ? 3 : kind === 'ranunculus' ? 4 : 2
  const baseLength = kind === 'rose' ? 0.53 : kind === 'ranunculus' ? 0.43 : 0.62
  const baseWidth = kind === 'rose' ? 0.25 : kind === 'ranunculus' ? 0.19 : 0.32

  for (let layer = 0; layer < layers; layer += 1) {
    const count = Math.max(5, Math.round(petalCount / layers) + (layer === 0 ? 2 : 0))
    const layerGroup = new THREE.Group()
    const layerScale = 1 - layer * 0.22
    const angleOffset = layer * 0.34

    for (let index = 0; index < count; index += 1) {
      const angle = (index / count) * Math.PI * 2 + angleOffset
      const petal = new THREE.Mesh(
        makePetalGeometry(baseLength * layerScale, baseWidth * layerScale, 0.075 + layer * 0.018),
        makePetalMaterial(layer === 0 ? palette.ivory : palette.cream, layer),
      )
      petal.rotation.z = angle
      petal.rotation.x = -0.22 + layer * 0.12
      petal.rotation.y = (Math.random() - 0.5) * 0.16
      petal.position.z = layer * 0.045
      // Begin tucked in like a bud; the reveal animation unfurls each petal.
      petal.userData.openRotationX = petal.rotation.x
      petal.userData.closedRotationX = -1.05 + layer * 0.08
      petal.rotation.x = petal.userData.closedRotationX
      petal.scale.setScalar(0.035)
      layerGroup.add(petal)
      petals.push(petal)
    }
    layerGroup.rotation.x = layer * 0.035
    flower.add(layerGroup)
  }

  const centre = new THREE.Mesh(
    new THREE.SphereGeometry(kind === 'ranunculus' ? 0.085 : 0.075, 18, 14),
    new THREE.MeshStandardMaterial({ color: palette.champagne, roughness: 0.72 }),
  )
  centre.position.z = 0.04
  centre.scale.setScalar(0.05)
  flower.add(centre)
  flower.userData.petals = petals
  flower.userData.centre = centre
  flower.scale.setScalar(scale)
  return flower
}

function createBabyBreath() {
  const cluster = new THREE.Group()
  const stemMaterial = new THREE.MeshStandardMaterial({ color: palette.sageDark, roughness: 0.8 })
  const blossomMaterial = new THREE.MeshPhysicalMaterial({ color: '#fffdf8', roughness: 0.5, sheen: 0.55 })

  for (let branch = 0; branch < 5; branch += 1) {
    const direction = (branch / 5) * Math.PI * 2
    const end = new THREE.Vector3(Math.cos(direction) * 0.3, 0.65 + Math.random() * 0.18, Math.sin(direction) * 0.3)
    const points = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(end.x * 0.35, 0.3, end.z * 0.35), end]
    const curve = new THREE.CatmullRomCurve3(points)
    cluster.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.008, 5, false), stemMaterial))

    for (let bloom = 0; bloom < 3; bloom += 1) {
      const position = curve.getPoint(0.58 + bloom * 0.14)
      const blossom = new THREE.Group()
      for (let petal = 0; petal < 5; petal += 1) {
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), blossomMaterial)
        const angle = (petal / 5) * Math.PI * 2
        dot.position.set(Math.cos(angle) * 0.025, Math.sin(angle) * 0.025, 0)
        blossom.add(dot)
      }
      blossom.position.copy(position)
      cluster.add(blossom)
    }
  }
  return cluster
}

function createLeaf(position: THREE.Vector3, rotation: number) {
  const leaf = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 16, 10),
    new THREE.MeshStandardMaterial({ color: palette.sage, roughness: 0.82, side: THREE.DoubleSide }),
  )
  leaf.scale.set(0.48, 1.45, 0.12)
  leaf.position.copy(position)
  leaf.rotation.z = rotation
  leaf.rotation.x = -0.3
  return leaf
}

function createStem(height: number) {
  return new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.018, height, 7),
    new THREE.MeshStandardMaterial({ color: palette.sageDark, roughness: 0.9 }),
  )
}

function addBloom(kind: 'rose' | 'ranunculus' | 'lisianthus', x: number, y: number, z: number, scale: number, tilt: number) {
  const group = new THREE.Group()
  const stem = createStem(1.35 + scale * 0.35)
  stem.position.y = -0.62
  group.add(stem)
  group.add(createLeaf(new THREE.Vector3(-0.16, -0.55, 0.08), -0.7))
  group.add(createLeaf(new THREE.Vector3(0.17, -0.76, 0.02), 0.8))
  const bloom = createFlower(kind, scale)
  bloom.position.y = 0.05
  bloom.rotation.x = 0.035
  group.add(bloom)
  // Fan the flower heads outward while keeping the stems gathered below.
  group.rotation.z = tilt
  group.position.set(x, y, z)
  group.userData.baseY = y
  group.userData.baseTilt = tilt
  group.userData.phase = Math.random() * Math.PI * 2
  group.userData.bloom = bloom
  // The stem-and-leaf assembly grows upward from its flower-head pivot.
  group.scale.y = 0.001
  bouquet.add(group)
  flowerGroups.push(group)
}

function buildBouquet() {
  bouquet = new THREE.Group()
  scene.add(bouquet)

  addBloom('rose', -0.62, 0.92, 0.05, 1.16, 0.24)
  addBloom('rose', 0.03, 1.25, -0.12, 1.34, 0.02)
  addBloom('rose', 0.67, 0.9, 0.04, 1.18, -0.24)
  addBloom('ranunculus', -1.03, 0.2, 0.1, 1.02, 0.32)
  addBloom('ranunculus', 1.05, 0.18, 0.12, 1.02, -0.32)
  addBloom('lisianthus', -0.1, 0.43, 0.34, 0.98, 0.08)

  const babyBreath = createBabyBreath()
  babyBreath.position.set(-0.85, 0.9, -0.18)
  bouquet.add(babyBreath)
  const secondSprig = createBabyBreath()
  secondSprig.position.set(0.82, 0.85, -0.16)
  secondSprig.scale.setScalar(0.85)
  bouquet.add(secondSprig)

  bouquet.add(createLeaf(new THREE.Vector3(-0.8, -0.48, 0.1), -0.8))
  bouquet.add(createLeaf(new THREE.Vector3(0.82, -0.42, 0.1), 0.75))
  bouquet.scale.set(1.08, 1.08, 1.08)
}

function playGrowthSequence() {
  bloomTimeline?.kill()
  bloomTimeline = gsap.timeline({ defaults: { overwrite: 'auto' } })

  flowerGroups.forEach((flower, index) => {
    const bloom = flower.userData.bloom as THREE.Group
    const petals = bloom.userData.petals as THREE.Mesh[]
    const centre = bloom.userData.centre as THREE.Mesh
    const start = index * 1.25

    // Each flower gets its own moment: stem first, then petals unfurl.
    bloomTimeline!.to(flower.scale, {
      y: 1,
      duration: 0.72,
      ease: 'power2.out',
    }, start)

    bloomTimeline!.to(petals.map((petal) => petal.scale), {
      x: 1, y: 1, z: 1,
      duration: 0.62,
      stagger: 0.018,
      ease: 'back.out(1.35)',
    }, start + 0.34)

    petals.forEach((petal, petalIndex) => {
      bloomTimeline!.to(petal.rotation, {
        x: petal.userData.openRotationX as number,
        duration: 0.58,
        ease: 'sine.out',
      }, start + 0.34 + petalIndex * 0.008)
    })

    bloomTimeline!.to(centre.scale, {
      x: 1, y: 1, z: 1,
      duration: 0.38,
      ease: 'back.out(1.7)',
    }, start + 0.68)
  })
}

function resetGrowthSequence() {
  bloomTimeline?.kill()
  bloomTimeline = undefined
  flowerGroups.forEach((flower) => {
    flower.scale.y = 0.001
    const bloom = flower.userData.bloom as THREE.Group
    const petals = bloom.userData.petals as THREE.Mesh[]
    const centre = bloom.userData.centre as THREE.Mesh
    petals.forEach((petal) => {
      petal.scale.setScalar(0.035)
      petal.rotation.x = petal.userData.closedRotationX as number
    })
    centre.scale.setScalar(0.05)
  })
}

function resize() {
  if (!canvasHost.value || !renderer || !camera) return
  const { width, height } = canvasHost.value.getBoundingClientRect()
  renderer.setSize(width, height, false)
  camera.aspect = width / Math.max(height, 1)
  camera.updateProjectionMatrix()
}

function render() {
  if (!renderer) return
  const elapsed = clock.getElapsedTime()
  flowerGroups.forEach((flower) => {
    const phase = flower.userData.phase as number
    const baseY = flower.userData.baseY as number
    flower.position.y = baseY + Math.sin(elapsed * 0.7 + phase) * 0.018
    const baseTilt = flower.userData.baseTilt as number
    flower.rotation.z = baseTilt + Math.sin(elapsed * 0.48 + phase) * 0.012
  })
  bouquet.rotation.y = Math.sin(elapsed * 0.22) * 0.025
  renderer.render(scene, camera)
  animationFrame = requestAnimationFrame(render)
}

function setupScene() {
  if (!canvasHost.value) return
  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100)
  camera.position.set(0, 0.7, 7.3)
  camera.lookAt(0, 0.35, 0)

  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
  } catch {
    return
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.15
  renderer.setClearColor(0x000000, 0)
  canvasHost.value.appendChild(renderer.domElement)

  scene.add(new THREE.HemisphereLight('#fffaf0', '#b7ad9d', 2.1))
  const keyLight = new THREE.DirectionalLight('#fffaf0', 2.7)
  keyLight.position.set(-3, 5, 5)
  scene.add(keyLight)
  const fillLight = new THREE.DirectionalLight('#e5ddcf', 1.2)
  fillLight.position.set(4, 2, -3)
  scene.add(fillLight)
  buildBouquet()
  if (props.isUnwrapped) playGrowthSequence()
  resize()
  resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(canvasHost.value)
  render()
}

watch(() => props.isUnwrapped, (value) => {
  if (!bouquet) return
  if (value) playGrowthSequence()
  else resetGrowthSequence()
  gsap.to(bouquet.scale, {
    x: value ? 1.16 : 1.08,
    y: value ? 1.16 : 1.08,
    z: value ? 1.16 : 1.08,
    duration: 1.2,
    ease: 'power2.out',
  })
})

onMounted(setupScene)
onBeforeUnmount(() => {
  cancelAnimationFrame(animationFrame)
  bloomTimeline?.kill()
  resizeObserver?.disconnect()
  renderer?.dispose()
  scene?.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      object.geometry.dispose()
      const materials = Array.isArray(object.material) ? object.material : [object.material]
      materials.forEach((material) => material.dispose())
    }
  })
})
</script>

<template>
  <div ref="canvasHost" class="flower-scene" aria-label="A digitally rendered bouquet of ivory flowers" role="img" />
</template>
