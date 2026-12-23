<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { rooms, roomImg } from '../store'
import { onImgError } from '../imageFallback'
import PageHero from '../components/PageHero.vue'
import SuiteCard from '../components/SuiteCard.vue'

const router = useRouter()

// filters: ref() + v-model, results: computed()
const activeCategory = ref('All')
const search = ref('')
const sort = ref('featured')
const selected = ref(null) // room shown in the quick-inspect drawer

const categoryList = computed(() => ['All', ...new Set(rooms.value.map((r) => r.category))])

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  let list = rooms.value.filter((r) => {
    const catOk = activeCategory.value === 'All' || r.category === activeCategory.value
    const textOk = r.name.toLowerCase().includes(q) || r.description.toLowerCase().includes(q)
    return catOk && textOk
  })
  if (sort.value === 'asc') list = [...list].sort((a, b) => a.price - b.price)
  if (sort.value === 'desc') list = [...list].sort((a, b) => b.price - a.price)
  return list
})

function reserve(room) {
  selected.value = null
  router.push({ name: 'bookings', query: { room: room.id } })
}
</script>

<template>
  <div>
    <PageHero eyebrow="The Collection" title="Suites & Villas" subtitle="Browse every residence, filter by category and reserve in a few clicks." />

    <!-- toolbar -->
    <div class="mb-8 flex flex-wrap items-center gap-2.5">
      <div class="inline-flex flex-wrap gap-0.5 rounded-full border border-hairline bg-white p-1">
        <button
          v-for="c in categoryList"
          :key="c"
          type="button"
          class="cursor-pointer rounded-full px-3.5 py-1.5 text-xs transition"
          :class="activeCategory === c ? 'bg-obsidian font-semibold text-champagneLight' : 'font-medium text-muted hover:text-obsidian'"
          @click="activeCategory = c"
        >
          {{ c }}
        </button>
      </div>
      <input v-model="search" type="search" placeholder="Search residence…" class="rounded-full border border-hairline bg-white px-4 py-2 text-sm focus:border-champagne focus:outline-none" />
      <select v-model="sort" class="rounded-full border border-hairline bg-white px-4 py-2 text-sm focus:border-champagne focus:outline-none">
        <option value="featured">Sort: Featured</option>
        <option value="asc">Price: Low to High</option>
        <option value="desc">Price: High to Low</option>
      </select>
      <span class="ml-auto text-xs text-muted">{{ filtered.length }} residences</span>
    </div>

    <div v-if="filtered.length" class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <SuiteCard v-for="r in filtered" :key="r.id" :room="r" @inspect="selected = $event" @reserve="reserve" />
    </div>
    <div v-else class="card p-12 text-center text-sm text-muted">No suites matched your filter criteria.</div>

    <!-- quick inspect drawer -->
    <div v-if="selected" class="fixed inset-0 z-50 bg-obsidian/60 backdrop-blur-sm" @click="selected = null" />
    <aside v-if="selected" class="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-md animate-rise flex-col overflow-hidden border-l border-hairline bg-ivory shadow-2xl">
      <div class="relative h-64 shrink-0 bg-obsidian">
        <img :src="roomImg(selected)" :alt="selected.name" class="h-full w-full object-cover" @error="onImgError($event, selected.category)" />
        <div class="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-transparent to-obsidian/20" />
        <span class="absolute left-4 top-4 rounded-full bg-obsidian/80 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-champagneLight">{{ selected.category }}</span>
        <button type="button" aria-label="Close" class="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-obsidian/75 text-lg text-ivory transition hover:bg-obsidian" @click="selected = null">&times;</button>
      </div>
      <div class="flex-1 space-y-5 overflow-y-auto p-6">
        <div>
          <p v-if="selected.area" class="font-mono text-[11px] font-medium text-champagne">{{ selected.area }} · Up to {{ selected.guests }} Guests</p>
          <h3 class="mt-1 font-serif text-3xl font-semibold text-obsidian">{{ selected.name }}</h3>
          <p class="mt-2 text-sm leading-relaxed text-muted">{{ selected.description }}</p>
        </div>
        <div v-if="selected.amenities?.length">
          <p class="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">Included Amenities</p>
          <div class="flex flex-wrap gap-2">
            <span v-for="a in selected.amenities" :key="a" class="rounded-full border border-hairline bg-white px-3 py-1 text-[11px]">{{ a }}</span>
          </div>
        </div>
        <p class="text-xs text-muted">{{ selected.quantity }} {{ selected.quantity === 1 ? 'room' : 'rooms' }} in this category.</p>
      </div>
      <div class="flex shrink-0 items-center justify-between gap-4 border-t border-hairline bg-white p-5">
        <div>
          <p class="text-[10px] uppercase tracking-[0.18em] text-muted">Starting From</p>
          <p class="font-serif text-2xl font-semibold text-obsidian">${{ Number(selected.price).toLocaleString() }} / night</p>
        </div>
        <button type="button" class="btn-gold !px-6" :disabled="selected.quantity <= 0" @click="reserve(selected)">Reserve Stay &rarr;</button>
      </div>
    </aside>
  </div>
</template>
