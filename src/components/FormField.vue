<script setup>

defineProps({
  label: { type: String, required: true },
  error: { type: String, default: '' },
  required: { type: Boolean, default: false },
  hint: { type: String, default: '' },
})
</script>

<template>
  <div>
    <label class="label">
      {{ label }} <span v-if="required" class="text-red-600">*</span>
    </label>
    <slot />
    <p v-if="error" class="err">⚠ {{ error }}</p>
    <p v-else-if="hint" class="mt-1.5 text-xs text-ink/40">{{ hint }}</p>
  </div>
</template>
