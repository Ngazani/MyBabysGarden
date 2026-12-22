<script setup lang="ts">
import { gsap } from 'gsap'
import { ref, watch } from 'vue'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ unwrap: [] }>()
const wrap = ref<HTMLElement | null>(null)
const ribbon = ref<HTMLElement | null>(null)

watch(() => props.open, (open) => {
  if (!open || !ribbon.value || !wrap.value) return
  const timeline = gsap.timeline()
  timeline.to(ribbon.value, { y: 22, rotation: -8, opacity: 0, duration: 0.65, ease: 'power2.in' })
  timeline.to(wrap.value, { scaleY: 0.72, opacity: 0, transformOrigin: '50% 0%', duration: 0.9, ease: 'power3.inOut' }, '-=0.2')
})
</script>

<template>
  <div v-if="!open" ref="wrap" class="bouquet-wrap" aria-hidden="true">
    <div class="wrap-left" />
    <div class="wrap-right" />
    <div class="wrap-front" />
    <div ref="ribbon" class="ribbon">
      <span class="ribbon-loop ribbon-loop-left" />
      <span class="ribbon-loop ribbon-loop-right" />
      <span class="ribbon-knot" />
      <span class="ribbon-tail ribbon-tail-left" />
      <span class="ribbon-tail ribbon-tail-right" />
    </div>
  </div>
  <button v-if="!open" class="unwrap-hit-area" type="button" aria-label="Untie the ribbon and open the bouquet" @click="emit('unwrap')" />
</template>
