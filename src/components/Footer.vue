<script setup>
import { ref } from 'vue'
import { isEmail } from '../validators'


const email = ref('')
const error = ref('')
const success = ref('')

function subscribe() {
  success.value = ''
  if (!email.value.trim()) error.value = 'Email is required.'
  else if (!isEmail(email.value)) error.value = 'Please enter a valid email address.'
  else {
    error.value = ''
    success.value = `Subscribed! Private dispatches will be sent to ${email.value.trim().toLowerCase()}.`
    email.value = ''
  }
}
function onInput() {
  error.value = ''
  success.value = ''
}
</script>

<template>
  <footer class="mt-12 border-t border-champagne/30 bg-obsidian text-ivory">
    <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div class="grid gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
        <div class="space-y-5 lg:col-span-4">
          <RouterLink to="/" class="flex items-center gap-3">
            <span class="flex h-10 w-10 items-center justify-center rounded-lg border border-champagne/50 bg-obsidianSoft font-serif text-2xl font-semibold text-champagneLight">A</span>
            <span class="leading-none">
              <span class="block font-serif text-2xl font-semibold tracking-[0.2em]">AURELIA</span>
              <span class="mt-0.5 block text-[9px] uppercase tracking-[0.26em] text-champagneLight/80">Sanctuary &amp; Residences</span>
            </span>
          </RouterLink>
          <p class="max-w-sm text-sm leading-relaxed text-ivory/70">
            An architectural coastal sanctuary offering cantilevered infinity pool villas, restorative thermal spa rituals, and private dining curated for timeless stillness.
          </p>
        </div>

        <div class="space-y-4 lg:col-span-2">
          <h4 class="text-[11px] font-semibold uppercase tracking-[0.22em] text-champagneLight">Quick Links</h4>
          <ul class="space-y-2.5 text-sm text-ivory/75">
            <li><RouterLink to="/" class="transition hover:text-champagneLight">Home</RouterLink></li>
            <li><RouterLink to="/suites" class="transition hover:text-champagneLight">Suites &amp; Villas</RouterLink></li>
            <li><RouterLink to="/bookings" class="transition hover:text-champagneLight">Bookings</RouterLink></li>
            <li><RouterLink to="/feedback" class="transition hover:text-champagneLight">Feedback</RouterLink></li>
            <li><RouterLink to="/contact" class="transition hover:text-champagneLight">Contact</RouterLink></li>
          </ul>
        </div>

        <div class="space-y-4 lg:col-span-3">
          <h4 class="text-[11px] font-semibold uppercase tracking-[0.22em] text-champagneLight">Contact &amp; Location</h4>
          <ul class="space-y-3 text-sm text-ivory/75">
            <li class="flex gap-2.5"><span class="text-champagneLight">&#9670;</span>88 Cliffside Promenade, Koh Rong Archipelago, Cambodia</li>
            <li class="flex gap-2.5"><span class="text-champagneLight">&#9670;</span><span class="font-mono text-xs">+855 (0) 09 223 304</span></li>
            <li class="flex gap-2.5"><span class="text-champagneLight">&#9670;</span>AURELIA@aurelia-sanctuary.com</li>
          </ul>
        </div>

        <div class="space-y-4 lg:col-span-3">
          <h4 class="text-[11px] font-semibold uppercase tracking-[0.22em] text-champagneLight">Private Dispatch</h4>
          <p class="text-xs leading-relaxed text-ivory/70">Receive seasonal villa previews and direct booking privileges.</p>
          <form class="space-y-2.5" novalidate @submit.prevent="subscribe">
            <input
              v-model="email"
              type="email"
              required
              placeholder="your@email.com"
              class="w-full rounded-xl border border-champagne/30 bg-white/10 px-3.5 py-2.5 text-xs text-ivory placeholder:text-ivory/45 focus:border-champagne focus:outline-none"
              @input="onInput"
            />
            <button type="submit" class="btn-champagne w-full !rounded-xl !py-2.5 !text-xs">Subscribe &rarr;</button>
            <p v-if="error" class="text-[11px] text-red-300">{{ error }}</p>
            <p v-else-if="success" class="rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-[11px] text-emerald-300">{{ success }}</p>
          </form>
        </div>
      </div>
    </div>

    <div class="border-t border-white/10 bg-obsidianDeep">
      <div class="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-[11px] text-ivory/55 sm:flex-row sm:px-6 lg:px-8">
        <span>&copy; 2026 AURELIA Sanctuary &amp; Residences · Mini Project · Web Development I Generation 21</span>
        <span>Built with Vue 3 · Tailwind CSS · Vite · LocalStorage</span>
      </div>
    </div>
  </footer>
</template>
