<script setup>

defineProps({
  success: { type: String, default: '' },
  error: { type: String, default: '' },
})
</script>

<template>
  <div
    v-if="success"
    class="mb-5 flex items-center gap-3 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
  >
    <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs text-white">✓</span>
    {{ success }}
  </div>
  <div
    v-else-if="error"
    class="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
  >
    <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-600 text-xs text-white">!</span>
    {{ error }}
  </div>
</template>
