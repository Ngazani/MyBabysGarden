import { computed, ref } from 'vue'
import { flowers } from '../data/flowers'
import type { FlowerId } from '../types/flower'

export function useGiftExperience() {
  const isUnwrapped = ref(false)
  const selectedFlower = ref<FlowerId | null>(null)
  const isLetterOpen = ref(false)

  const selectedMessage = computed(() =>
    flowers.find((flower) => flower.id === selectedFlower.value) ?? null,
  )

  function unwrapGift() {
    isUnwrapped.value = true
  }

  function selectFlower(id: FlowerId) {
    selectedFlower.value = selectedFlower.value === id ? null : id
  }

  function toggleLetter() {
    isLetterOpen.value = !isLetterOpen.value
  }

  return {
    isUnwrapped,
    selectedFlower,
    selectedMessage,
    isLetterOpen,
    unwrapGift,
    selectFlower,
    toggleLetter,
  }
}
