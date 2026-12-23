<script setup>
import { ref } from 'vue'
const visible = ref(true)
const items = [
  '✦ Direct Privilege: Complimentary Private Chauffeur Transfer',
  'Use Promo Code AURELIA10 for 10% Off Your Stay',
  'Guaranteed Late Check-Out Until 4:00 PM for Registered Members',
  'Curated Thermal Spa Rituals Included With All Ocean Villas',
]
</script>

<template>
  <div v-if="visible" class="relative z-50 overflow-hidden border-b border-champagne/40 bg-obsidianDeep text-ivory">
    <RouterLink to="/suites" class="group flex h-9 items-center pr-10">
      <div class="flex w-max animate-marquee text-[11px] font-medium uppercase tracking-[0.18em] text-ivory/90 group-hover:[animation-play-state:paused]">
        <div v-for="n in 2" :key="n" class="flex items-center gap-10 whitespace-nowrap pr-10" :aria-hidden="n === 2">
          <template v-for="(t, i) in items" :key="i">
            <span :class="i === 0 ? 'text-champagneLight' : ''">{{ t }}</span>
            <span class="text-champagne/50">|</span>
          </template>
        </div>
      </div>
    </RouterLink>
    <button
      type="button"
      aria-label="Close announcement bar"
      class="absolute inset-y-0 right-0 flex w-9 cursor-pointer items-center justify-center bg-obsidianDeep text-base text-ivory/60 hover:text-champagneLight"
      @click="visible = false"
    >
      &times;
    </button>
  </div>
</template>
