<script setup lang="ts">
import { Flower2, Mail, ArrowRight } from "lucide-vue-next";
import FlowerScene from "./components/FlowerScene.vue";
import BouquetWrap from "./components/BouquetWrap.vue";
import FlowerMessageCard from "./components/FlowerMessageCard.vue";
import LoveLetter from "./components/LoveLetter.vue";
import { flowers } from "./data/flowers";
import { useGiftExperience } from "./composables/useGiftExperience";

const {
  isUnwrapped,
  selectedFlower,
  selectedMessage,
  isLetterOpen,
  unwrapGift,
  selectFlower,
  toggleLetter,
} = useGiftExperience();
</script>

<template>
  <main class="gift-shell">
    <div class="gift-frame">
      <header class="gift-heading">
        <div class="gift-kicker">
          <span /> A little something for my beautiful baby <span />
        </div>
        <Flower2 class="corner-flower" :size="25" :stroke-width="1" />
        <h1>For u'Munyu Munyu Wami</h1>
        <p class="subtitle">A little beauty, made just for you.</p>
      </header>

      <section
        class="bouquet-stage"
        :class="{ 'is-unwrapped': isUnwrapped }"
        aria-label="Your bouquet"
      >
        <FlowerScene :is-unwrapped="isUnwrapped" />
        <BouquetWrap :open="isUnwrapped" @unwrap="unwrapGift" />
        <div v-if="!isUnwrapped" class="wrap-caption">
          A little something, wrapped with care.
        </div>
      </section>

      <section v-if="!isUnwrapped" class="arrival-copy">
        <h2>For you.</h2>
        <p>There's a little garden waiting inside.</p>
        <button class="primary-button" type="button" @click="unwrapGift">
          Untie the ribbon <ArrowRight :size="15" />
        </button>
      </section>

      <section v-else class="gift-details">
        <div class="section-intro">
          <h2>A flower for every little thing I love about you.</h2>
          <p>Choose a bloom to discover its message.</p>
        </div>

        <div class="flower-options">
          <button
            v-for="flower in flowers"
            :key="flower.id"
            class="flower-option"
            :class="{ selected: selectedFlower === flower.id }"
            type="button"
            @click="selectFlower(flower.id)"
          >
            {{ flower.name }}
          </button>
        </div>

        <FlowerMessageCard v-if="selectedMessage" :flower="selectedMessage" />

        <button
          class="letter-button"
          type="button"
          :aria-expanded="isLetterOpen"
          @click="toggleLetter"
        >
          <Mail :size="16" :stroke-width="1.5" />
          {{ isLetterOpen ? "Close your letter" : "There's a letter for you" }}
        </button>
        <LoveLetter :open="isLetterOpen" />
      </section>

      <footer class="gift-footer">
        Made with care, just for you and only you. ♡
      </footer>
    </div>
  </main>
</template>
