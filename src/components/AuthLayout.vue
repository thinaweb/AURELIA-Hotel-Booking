<script setup>
import { photos } from '../store'
import { onImgError } from '../imageFallback'
defineProps({ eyebrow: String, title: String, subtitle: String })
</script>

<template>
  <div class="mx-auto grid max-w-6xl animate-rise overflow-hidden rounded-3xl border border-hairline bg-white shadow-2xl lg:grid-cols-12">
    <!-- photo side -->
    <div class="relative flex min-h-[300px] flex-col justify-between overflow-hidden bg-obsidian p-8 text-ivory sm:p-10 lg:col-span-5 lg:min-h-[620px]">
      <img :src="photos.lobby" alt="Aurelia lobby" class="absolute inset-0 h-full w-full object-cover" @error="onImgError($event, 'AURELIA LOBBY')" />
      <div class="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/55 to-obsidian/35" />

      <span class="relative z-10 w-fit rounded-full border border-champagne/40 bg-obsidian/55 px-3.5 py-1.5 text-[10px] uppercase tracking-[0.26em] text-champagneLight backdrop-blur-md">
        Aurelia Member Access
      </span>

      <div class="relative z-10 mt-12 space-y-5">
        <blockquote class="font-serif text-3xl italic leading-snug sm:text-4xl">
          “An extraordinary sanctuary where architecture whispers and every evening feels timeless.”
        </blockquote>
        <p class="text-xs uppercase tracking-[0.2em] text-champagneLight/90">— Architectural Digest Select</p>
        <div class="grid grid-cols-2 gap-4 border-t border-white/15 pt-4 text-xs">
          <div><p class="font-semibold text-champagneLight">10% Direct Rebate</p><p class="mt-0.5 text-ivory/70">Code: AURELIA10</p></div>
          <div><p class="font-semibold text-champagneLight">Chauffeur Transfer</p><p class="mt-0.5 text-ivory/70">Complimentary arrival</p></div>
        </div>
      </div>
    </div>

    <!-- form side -->
    <div class="flex flex-col justify-center p-7 sm:p-10 lg:col-span-7 lg:p-12">
      <p class="text-[11px] font-semibold uppercase tracking-[0.24em] text-champagne">{{ eyebrow }}</p>
      <h1 class="mt-1 font-serif text-4xl font-semibold text-obsidian">{{ title }}</h1>
      <p class="mb-6 mt-1 text-sm text-muted">{{ subtitle }}</p>
      <slot />
    </div>
  </div>
</template>
