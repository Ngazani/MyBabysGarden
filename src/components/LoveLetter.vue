<script setup lang="ts">
defineProps<{ open: boolean }>()
</script>

<template>
  <Transition name="letter">
    <article v-if="open" class="letter-paper">
      <span class="eyebrow">A LITTLE NOTE, FROM ME TO YOU</span>
      <h2>To someone who makes ordinary days feel a little more beautiful,</h2>
      <p>I wanted to give you something a little different. A little garden of your own, where every flower carries a thought, and every detail was put together with you in mind.</p>
      <p>I hope it reminds you how appreciated you are, how special you are, and how much beauty you bring into the little moments.</p>
      <p class="letter-signoff">With all my love ♡</p>
    </article>
  </Transition>
</template>
