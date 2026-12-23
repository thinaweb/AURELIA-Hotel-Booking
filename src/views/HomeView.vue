<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { rooms, feedbacks, photos } from '../store'
import { onImgError } from '../imageFallback'
import { today, addDays } from '../validators'
import SuiteCard from '../components/SuiteCard.vue'

const router = useRouter()

/* ---------- Hero slider (ref + computed + onMounted) ---------- */
const scenes = [
  { img: photos.hero1, eyebrow: 'Twilight Coastal Sanctuary', a: 'Where Stillness Meets', em: 'Timeless', b: 'Architecture.', text: 'Cantilevered infinity pool villas, ancient botanical thermal rituals, and private coastal dining curated for unhurried luxury.' },
  { img: photos.hero2, eyebrow: 'Private Oceanfront Residences', a: 'Horizon Villas Shaped by', em: 'Stone', b: '& Sea.', text: 'Wake to unobstructed ocean views, heated private plunge pools, and intuitive 24-hour butler service.' },
  { img: photos.hero3, eyebrow: 'Holistic Wellness Retreat', a: 'Restore Balance in Our', em: 'Thermal', b: 'Sanctuary.', text: 'Immerse yourself in mineral spring pools, botanical steam chambers, and curated coastal evenings.' },
]
const idx = ref(0)
const paused = ref(false)
let timer = null
const scene = computed(() => scenes[idx.value])

function go(i) {
  idx.value = (i + scenes.length) % scenes.length
  startAutoplay()
}
function startAutoplay() {
  clearInterval(timer)
  timer = setInterval(() => {
    if (!paused.value) idx.value = (idx.value + 1) % scenes.length
  }, 4500)
}
onMounted(startAutoplay)
onBeforeUnmount(() => clearInterval(timer))

const quick = ref({ checkIn: addDays(2), checkOut: addDays(5), guests: 2 })
const quickError = ref('')

function checkAvailability() {
  const q = quick.value
  if (!q.checkIn || !q.checkOut) quickError.value = 'Please choose both check-in and check-out dates.'
  else if (q.checkIn < today()) quickError.value = 'Check-in cannot be in the past.'
  else if (q.checkOut <= q.checkIn) quickError.value = 'Check-out must be after check-in.'
  else {
    quickError.value = ''
    router.push({ name: 'bookings', query: { in: q.checkIn, out: q.checkOut, guests: q.guests } })
  }
}

const pillars = [
  { n: '01', title: 'Infinity Lagoon', text: 'A 60-meter saltwater horizon pool overlooking volcanic cliffs and golden sunsets.', img: photos.lagoon },
  { n: '02', title: 'Private Villas', text: 'Secluded architectural residences with heated plunge pools and dedicated butler service.', img: photos.villas },
  { n: '03', title: 'Holistic Spa', text: 'Thermal mineral baths, herbal steam pavilions, and restorative sound-healing suites.', img: photos.spa },
]

const featured = computed(() => rooms.value.slice(0, 3))
const reviews = computed(() => feedbacks.value.slice(0, 2))

function inspect() {
  router.push('/suites')
}
function reserve(room) {
  router.push({ name: 'bookings', query: { room: room.id } })
}
</script>

<template>
  <div>
    
    <section class="relative flex min-h-[88vh] flex-col justify-end overflow-hidden bg-obsidian"
      @mouseenter="paused = true" @mouseleave="paused = false">
      <img v-for="(s, i) in scenes" :key="s.img" :src="s.img" :alt="s.eyebrow"
        class="absolute inset-0 h-full w-full object-cover transition-opacity duration-700"
        :class="i === idx ? 'opacity-100' : 'opacity-0'" @error="onImgError($event, '')" />
      <div class="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/45 to-obsidian/25" />

      
      <div class="relative z-10 mx-auto w-full max-w-7xl space-y-8 px-4 pb-14 sm:px-6 sm:pb-16 lg:px-8">
        <div :key="idx" class="max-w-3xl animate-rise space-y-5">
          <span
            class="inline-flex items-center rounded-full border border-champagne/40 bg-obsidian/55 px-4 py-1.5 text-[11px] uppercase tracking-[0.26em] text-champagneLight backdrop-blur-md">
            {{ scene.eyebrow }}
          </span>
          <h1 class="font-serif text-5xl font-medium leading-[1.03] text-ivory sm:text-6xl lg:text-7xl">
            {{ scene.a }} <span class="italic text-champagneLight">{{ scene.em }}</span> {{ scene.b }}
          </h1>
          <p class="max-w-xl text-sm leading-relaxed text-ivory/85 sm:text-base">{{ scene.text }}</p>
        </div>

        <form class="glass-dark rounded-2xl p-3 shadow-2xl sm:p-4" novalidate @submit.prevent="checkAvailability">
          <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label class="block rounded-xl border border-white/10 bg-white/10 px-3.5 py-2">
              <span class="block text-[10px] uppercase tracking-[0.18em] text-champagneLight">Check-In</span>
              <input v-model="quick.checkIn" type="date" required :min="today()"
                class="mt-0.5 w-full bg-transparent text-sm font-medium text-ivory [color-scheme:dark] focus:outline-none"
                @change="quickError = ''" />
            </label>
            <label class="block rounded-xl border border-white/10 bg-white/10 px-3.5 py-2">
              <span class="block text-[10px] uppercase tracking-[0.18em] text-champagneLight">Check-Out</span>
              <input v-model="quick.checkOut" type="date" required :min="quick.checkIn || today()"
                class="mt-0.5 w-full bg-transparent text-sm font-medium text-ivory [color-scheme:dark] focus:outline-none"
                @change="quickError = ''" />
            </label>
            <label class="block rounded-xl border border-white/10 bg-white/10 px-3.5 py-2">
              <span class="block text-[10px] uppercase tracking-[0.18em] text-champagneLight">Guests</span>
              <select v-model.number="quick.guests"
                class="mt-0.5 w-full bg-transparent text-sm font-medium text-ivory focus:outline-none">
                <option v-for="g in [1, 2, 4, 6]" :key="g" :value="g" class="text-obsidian">{{ g }} {{ g === 1 ? 'Guest'
                  : 'Guests' }}</option>
              </select>
            </label>
            <button type="submit" class="btn-champagne !rounded-xl">Check Availability &rarr;</button>
          </div>
          <p v-if="quickError" class="mt-2.5 px-1 text-xs text-red-300">⚠ {{ quickError }}</p>
        </form>

        <div class="flex items-center justify-center gap-2">
          <button v-for="(s, i) in scenes" :key="i" type="button" :aria-label="`Slide ${i + 1}`"
            class="h-1.5 cursor-pointer rounded-full transition-all"
            :class="i === idx ? 'w-8 bg-champagne' : 'w-2.5 bg-ivory/40 hover:bg-ivory/70'" @click="go(i)" />
        </div>
      </div>
    </section>


    <section class="mx-auto max-w-7xl px-4 pb-12 pt-20 sm:px-6 lg:px-8">
      <div class="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p class="text-[11px] font-semibold uppercase tracking-[0.24em] text-champagne">The Aurelia Pillars</p>
          <h2 class="mt-1 font-serif text-4xl font-semibold text-obsidian sm:text-5xl">Three Worlds of Serenity</h2>
        </div>
        <p class="max-w-sm text-sm text-muted">Every corner is shaped by warm limestone, dark emerald stone, and natural
          coastal light.</p>
      </div>
      <div class="grid gap-6 md:grid-cols-3">
        <RouterLink v-for="p in pillars" :key="p.n" to="/suites"
          class="img-zoom group overflow-hidden rounded-3xl border border-hairline bg-white shadow-sm">
          <div class="relative h-64 overflow-hidden bg-obsidian">
            <img :src="p.img" :alt="p.title" class="h-full w-full object-cover" @error="onImgError($event, p.title)" />
            <span
              class="absolute left-4 top-4 rounded-full bg-obsidian/80 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-champagneLight">{{
              p.n }}</span>
          </div>
          <div class="p-6">
            <h3 class="font-serif text-2xl font-semibold text-obsidian transition group-hover:text-champagne">{{ p.title
              }}</h3>
            <p class="mt-1.5 text-sm leading-relaxed text-muted">{{ p.text }}</p>
          </div>
        </RouterLink>
      </div>
    </section>


    <section class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div class="grid gap-5 md:grid-cols-12">
        <RouterLink to="/suites"
          class="img-zoom relative flex min-h-[380px] flex-col justify-end overflow-hidden rounded-3xl bg-obsidian p-8 md:col-span-7">
          <img :src="photos.interior" alt="Signature suite interior" class="absolute inset-0 h-full w-full object-cover"
            @error="onImgError($event, 'SIGNATURE SUITE')" />
          <div class="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-obsidian/25 to-transparent" />
          <div class="relative z-10 max-w-lg">
            <p class="text-[10px] uppercase tracking-[0.24em] text-champagneLight">Architectural Study</p>
            <h3 class="mt-1 font-serif text-3xl text-ivory sm:text-4xl">Crafted in Teak, Travertine &amp; Light</h3>
            <p class="mt-2 text-sm text-ivory/80">Floor-to-ceiling frameless glass blurs the line between private
              sanctuaries and the open horizon.</p>
          </div>
        </RouterLink>
        <div class="grid gap-5 md:col-span-5">
          <RouterLink to="/feedback"
            class="img-zoom relative flex min-h-[180px] flex-col justify-end overflow-hidden rounded-3xl bg-obsidian p-6">
            <img :src="photos.dining" alt="Fine dining" class="absolute inset-0 h-full w-full object-cover"
              @error="onImgError($event, 'CULINARY')" />
            <div class="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-obsidian/25 to-transparent" />
            <div class="relative z-10">
              <p class="text-[10px] uppercase tracking-[0.22em] text-champagneLight">Tide-to-Table</p>
              <h3 class="font-serif text-2xl text-ivory">Candlelit Cliffside Dining</h3>
            </div>
          </RouterLink>
          <RouterLink to="/register"
            class="img-zoom relative flex min-h-[180px] flex-col justify-end overflow-hidden rounded-3xl bg-obsidian p-6">
            <img :src="photos.member" alt="Member sanctuary" class="absolute inset-0 h-full w-full object-cover"
              @error="onImgError($event, 'MEMBERSHIP')" />
            <div class="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-obsidian/25 to-transparent" />
            <div class="relative z-10">
              <p class="text-[10px] uppercase tracking-[0.22em] text-champagneLight">Member Privilege</p>
              <h3 class="font-serif text-2xl text-ivory">Unlock Direct Booking Perks</h3>
            </div>
          </RouterLink>
        </div>
      </div>
    </section>


    <section class="mx-auto max-w-7xl px-4 pb-12 pt-10 sm:px-6 lg:px-8">
      <div class="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p class="text-[11px] font-semibold uppercase tracking-[0.24em] text-champagne">Featured Collection</p>
          <h2 class="mt-1 font-serif text-4xl font-semibold text-obsidian sm:text-5xl">Suites &amp; Residences</h2>
        </div>
        <RouterLink to="/suites"
          class="text-xs font-semibold uppercase tracking-[0.18em] text-obsidian transition hover:text-champagne">
          Explore Full Catalog &rarr;</RouterLink>
      </div>
      <div v-if="featured.length" class="grid gap-6 md:grid-cols-3">
        <SuiteCard v-for="r in featured" :key="r.id" :room="r" @inspect="inspect" @reserve="reserve" />
      </div>
      <p v-else class="card text-center text-muted">No rooms yet. Add rooms in the Rooms page.</p>
    </section>


    <section v-if="reviews.length" class="mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6 lg:px-8">
      <div class="mb-8">
        <p class="text-[11px] font-semibold uppercase tracking-[0.24em] text-champagne">Guest Reflections</p>
        <h2 class="mt-1 font-serif text-4xl font-semibold text-obsidian">Loved by Travellers</h2>
      </div>
      <div class="grid gap-5 md:grid-cols-2">
        <blockquote v-for="f in reviews" :key="f.id" class="card">
          <p class="text-sm tracking-wider text-champagne">{{ '★'.repeat(f.rating) }}<span class="text-hairline">{{
            '★'.repeat(5 - f.rating) }}</span></p>
          <p class="mt-3 font-serif text-xl italic leading-snug text-obsidian">“{{ f.comment }}”</p>
          <footer class="mt-4 text-sm font-semibold">{{ f.name }}</footer>
        </blockquote>
      </div>
    </section>
  </div>
</template>
