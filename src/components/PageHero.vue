<script setup>
defineProps({ eyebrow: String, title: String, subtitle: String })
</script>

<template>
  <div class="mb-8 animate-rise border-b border-hairline pb-6">
    <p class="text-[11px] font-semibold uppercase tracking-[0.24em] text-champagne">{{ eyebrow }}</p>
    <h1 class="mt-1 font-serif text-4xl font-semibold text-obsidian sm:text-5xl">{{ title }}</h1>
    <p v-if="subtitle" class="mt-2 max-w-2xl text-sm text-muted">{{ subtitle }}</p>
  </div>
</template>
