<script setup>
import { roomImg } from '../store'
import { onImgError } from '../imageFallback'
defineProps({ room: { type: Object, required: true } })
defineEmits(['inspect', 'reserve'])
</script>

<template>
  <article class="img-zoom flex flex-col overflow-hidden rounded-3xl border border-hairline bg-white shadow-sm transition hover:shadow-xl">
    <div class="relative h-60 cursor-pointer overflow-hidden bg-obsidian" @click="$emit('inspect', room)">
      <img :src="roomImg(room)" :alt="room.name" class="h-full w-full object-cover" @error="onImgError($event, room.category)" />
      <span class="absolute left-4 top-4 rounded-full bg-obsidian/80 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-champagneLight backdrop-blur-md">{{ room.category }}</span>
      <span v-if="room.quantity <= 0" class="absolute right-4 top-4 rounded-full bg-red-600 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-white">Sold out</span>
    </div>
    <div class="flex flex-1 flex-col justify-between gap-4 p-6">
      <div>
        <p v-if="room.area" class="font-mono text-[11px] text-muted">{{ room.area }} &middot; Up to {{ room.guests }} Guests</p>
        <h3 class="mt-1 font-serif text-2xl font-semibold text-obsidian">{{ room.name }}</h3>
        <p class="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">{{ room.description }}</p>
      </div>
      <div class="flex items-center justify-between gap-3 border-t border-hairline pt-4">
        <div>
          <span class="font-serif text-3xl font-semibold text-obsidian">${{ Number(room.price).toLocaleString() }}</span>
          <span class="text-xs text-muted"> / night</span>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" class="cursor-pointer rounded-full border border-hairline px-3 py-2 text-xs font-medium transition hover:border-champagne" @click="$emit('inspect', room)">Inspect</button>
          <button
            type="button"
            :disabled="room.quantity <= 0"
            class="cursor-pointer rounded-full bg-obsidian px-4 py-2 text-xs font-semibold text-champagneLight transition hover:bg-champagne hover:text-obsidian disabled:cursor-not-allowed disabled:opacity-40"
            @click="$emit('reserve', room)"
          >
            Reserve
          </button>
        </div>
      </div>
    </div>
  </article>
</template>
