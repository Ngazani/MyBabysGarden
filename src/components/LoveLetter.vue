<script setup lang="ts">
defineProps<{ open: boolean }>();
</script>

<template>
  <Transition name="letter">
    <article v-if="open" class="letter-paper">
      <span class="eyebrow"
        >TO THE GIRL WHO HAS COMPLETELY CAPTURED MY HEART,</span
      >
      <h2>To someone who makes ordinary days feel a little more beautiful,</h2>
      <p>
        I wanted to give you something a little different. A little garden of
        your own, where every flower holds a thought, and every detail carries a
        little piece of how I see you.
      </p>
      <p>
        I wish you could see yourself through my eyes, even just for a moment.
        Maybe then you'd understand why I find myself getting lost in your eyes,
        why the sound of your voice brings me so much peace, and why even the
        simplest moments with you become memories I want to keep.
      </p>
      <p>
        There's so much about you that I adore, and somehow, words never seem
        quite enough. So I thought I'd let these little blooms say some of what
        my heart struggles to put into words.
      </p>
      <p>
        Every flower is a reminder of something I love about you. And if I could
        give you one thing, it would be the ability to see just how wonderfully
        special you are to me.
      </p>
      <p class="letter-signoff">I Love You With Everything In Me ♡</p>
    </article>
  </Transition>
</template>
