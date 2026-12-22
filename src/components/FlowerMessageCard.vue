<script setup lang="ts">
import type { FlowerMessage } from '../types/flower'

defineProps<{ flower: FlowerMessage }>()
</script>

<template>
  <Transition name="message">
    <div class="flower-message" :key="flower.id">
      <span class="eyebrow">A LITTLE MESSAGE</span>
      <p>{{ flower.message }}</p>
    </div>
  </Transition>
</template>
