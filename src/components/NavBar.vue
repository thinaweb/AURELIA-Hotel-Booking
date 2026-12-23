<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { session, isLoggedIn, logoutUser } from '../store'

const router = useRouter()
const open = ref(false)

const links = [
  { to: '/', label: 'Home' },
  { to: '/suites', label: 'Suites' },
  { to: '/bookings', label: 'Bookings' },
  { to: '/guests', label: 'Guests' },
  { to: '/rooms', label: 'Rooms' },
  { to: '/feedback', label: 'Feedback' },
  { to: '/contact', label: 'Contact' },
]

function logout() {
  logoutUser()
  open.value = false
  router.push('/login')
}
</script>

<template>
  <header class="glass-header sticky top-0 z-40 border-b border-hairline">
    <div class="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
      <!-- Brand -->
      <RouterLink to="/" class="group flex shrink-0 items-center gap-3" @click="open = false">
        <span class="flex h-9 w-9 items-center justify-center rounded-lg border border-champagne/40 bg-obsidian font-serif text-xl font-semibold text-champagneLight transition group-hover:border-champagne">A</span>
        <span class="leading-none">
          <span class="block font-serif text-xl font-semibold tracking-[0.18em] text-obsidian sm:text-2xl">AURELIA</span>
          <span class="mt-0.5 block text-[9px] uppercase tracking-[0.26em] text-muted">Sanctuary &amp; Residences</span>
        </span>
      </RouterLink>

    
      <nav class="hidden items-center gap-0.5 text-xs font-medium tracking-wide xl:flex">
        <RouterLink
          v-for="l in links"
          :key="l.to"
          :to="l.to"
          class="rounded-full px-3.5 py-2 text-obsidian/80 transition hover:text-champagne"
          active-class="!bg-obsidian !text-champagneLight hover:!text-champagneLight"
        >
          {{ l.label }}
        </RouterLink>
      </nav>

      <div class="flex shrink-0 items-center gap-2">
        <template v-if="isLoggedIn">
          <RouterLink to="/profile" class="hidden items-center gap-1.5 rounded-full border border-hairline bg-obsidian/5 px-3 py-1.5 text-xs font-medium text-obsidian transition hover:border-champagne sm:inline-flex">
            <span class="h-1.5 w-1.5 rounded-full bg-emerald-600" />
            <span class="max-w-[110px] truncate">{{ session.fullName }}</span>
          </RouterLink>
          <button class="hidden cursor-pointer rounded-full border border-hairline bg-white px-3.5 py-2 text-xs font-medium transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 sm:block" @click="logout">Sign Out</button>
        </template>
        <template v-else>
          <RouterLink to="/register" class="hidden rounded-full border border-hairline bg-white px-4 py-2 text-xs font-semibold transition hover:border-champagne sm:block">Register</RouterLink>
          <RouterLink to="/login" class="rounded-full bg-obsidian px-4 py-2 text-xs font-semibold tracking-wide text-champagneLight shadow-sm transition hover:bg-obsidianSoft">Sign In</RouterLink>
        </template>

        <button class="cursor-pointer rounded-lg border border-hairline bg-white p-2 text-obsidian xl:hidden" aria-label="Toggle menu" @click="open = !open">
          <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" d="M4 6h16M4 12h16M4 18h16" /></svg>
        </button>
      </div>
    </div>

    
    <div v-if="open" class="flex flex-wrap gap-2 border-t border-hairline bg-ivory px-4 py-3 xl:hidden">
      <RouterLink
        v-for="l in links"
        :key="l.to"
        :to="l.to"
        class="rounded-full border border-hairline bg-white px-3.5 py-1.5 text-xs font-medium"
        active-class="!bg-obsidian !text-champagneLight"
        @click="open = false"
      >
        {{ l.label }}
      </RouterLink>
      <template v-if="isLoggedIn">
        <RouterLink to="/profile" class="rounded-full border border-hairline bg-white px-3.5 py-1.5 text-xs font-medium" @click="open = false">Profile</RouterLink>
        <button class="cursor-pointer rounded-full bg-red-50 px-3.5 py-1.5 text-xs font-medium text-red-700" @click="logout">Sign Out</button>
      </template>
      <RouterLink v-else to="/register" class="rounded-full border border-hairline bg-white px-3.5 py-1.5 text-xs font-medium" @click="open = false">Register</RouterLink>
    </div>
  </header>
</template>
