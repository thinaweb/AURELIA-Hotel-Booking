<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { bookings, rooms, guests, session, uid, roomImg } from '../store'
import { onImgError } from '../imageFallback'
import { today, isEmail, isPhone } from '../validators'
import PageHero from '../components/PageHero.vue'
import FormField from '../components/FormField.vue'
import Banner from '../components/Banner.vue'

const route = useRoute()
const PROMO = 'AURELIA10'

const emptyForm = () => ({ guestId: '', guestName: session.value?.fullName || '', phone: '', email: session.value?.email || '', roomId: '', checkIn: '', checkOut: '', adults: 2, chauffeur: false, spa: false, promo: '', note: '' })
const form = ref(emptyForm())
const errors = ref({})
const success = ref('')
const editingId = ref(null)

// Prefill from the Home quick-search or the Suites "Reserve" button
onMounted(() => {
  const q = route.query
  if (q.room && rooms.value.some((r) => r.id === q.room)) form.value.roomId = String(q.room)
  if (q.in) form.value.checkIn = String(q.in)
  if (q.out) form.value.checkOut = String(q.out)
  if (q.guests) form.value.adults = Number(q.guests)
})

/* ---------- computed(): live price calculation ---------- */
const selectedRoom = computed(() => rooms.value.find((r) => r.id === form.value.roomId))

const nights = computed(() => {
  const { checkIn, checkOut } = form.value
  if (!checkIn || !checkOut) return 0
  const diff = Math.round((new Date(checkOut) - new Date(checkIn)) / 86400000)
  return diff > 0 ? diff : 0
})
const roomSub = computed(() => nights.value * (selectedRoom.value?.price || 0))
const addons = computed(() => (form.value.chauffeur ? 120 : 0) + (form.value.spa ? 180 : 0))
const promoApplied = computed(() => form.value.promo.trim().toUpperCase() === PROMO)
const discount = computed(() => (promoApplied.value ? Math.round((roomSub.value + addons.value) * 0.1) : 0))
const taxes = computed(() => Math.round((roomSub.value + addons.value - discount.value) * 0.12))
const total = computed(() => roomSub.value + addons.value - discount.value + taxes.value)

// how many rooms of this type are still free for the chosen dates
const availableRooms = computed(() => {
  const room = selectedRoom.value
  if (!room || !nights.value) return null
  const { checkIn, checkOut } = form.value
  const taken = bookings.value.filter(
    (b) => b.roomId === room.id && b.id !== editingId.value && b.checkIn < checkOut && b.checkOut > checkIn,
  ).length
  return room.quantity - taken
})

/* ---------- computed(): dashboard numbers ---------- */
const revenue = computed(() => bookings.value.reduce((t, b) => t + b.total, 0))
const upcoming = computed(() => bookings.value.filter((b) => b.checkIn >= today()).length)

function statusOf(b) {
  const t = today()
  if (b.checkOut <= t) return { label: 'Completed', cls: 'bg-hairline text-muted' }
  if (b.checkIn <= t) return { label: 'Checked-in', cls: 'bg-emerald-50 text-emerald-700' }
  return { label: 'Upcoming', cls: 'bg-sky-50 text-sky-700' }
}
const roomName = (id) => rooms.value.find((r) => r.id === id)?.name ?? 'Deleted room'

// Choosing a registered guest auto-fills the fields (they can still be edited)
function fillFromGuest() {
  const g = guests.value.find((x) => x.id === form.value.guestId)
  if (!g) return
  form.value.guestName = g.fullName
  form.value.phone = g.phone
  form.value.email = g.email
  delete errors.value.guestName
  delete errors.value.phone
  delete errors.value.email
}

function validate() {
  const e = {}
  const f = form.value
  if (!f.guestName.trim()) e.guestName = 'Guest full name is required.'
  else if (f.guestName.trim().length < 2) e.guestName = 'Name must be at least 2 characters.'
  if (!f.phone.trim()) e.phone = 'Phone number is required.'
  else if (!isPhone(f.phone)) e.phone = 'Phone must contain 8–15 digits only.'
  if (!f.email.trim()) e.email = 'Confirmation email is required.'
  else if (!isEmail(f.email)) e.email = 'Please enter a valid email.'
  if (!f.roomId) e.roomId = 'Please select a room.'
  if (!f.checkIn) e.checkIn = 'Check-in date is required.'
  else if (f.checkIn < today() && !editingId.value) e.checkIn = 'Check-in cannot be in the past.'
  if (!f.checkOut) e.checkOut = 'Check-out date is required.'
  else if (f.checkIn && f.checkOut <= f.checkIn) e.checkOut = 'Check-out must be after check-in.'
  const n = Number(f.adults)
  if (!Number.isInteger(n) || n < 1 || n > 6) e.adults = 'Guests must be a number between 1 and 6.'
  else if (selectedRoom.value?.guests && n > selectedRoom.value.guests) e.adults = `This room fits up to ${selectedRoom.value.guests} guests.`
  if (f.promo.trim() && !promoApplied.value) e.promo = `Invalid promo code. Try ${PROMO}.`
  if (!e.roomId && !e.checkIn && !e.checkOut && availableRooms.value !== null && availableRooms.value <= 0)
    e.roomId = 'No rooms of this type are available on those dates.'
  errors.value = e
  return Object.keys(e).length === 0
}

function submit() {
  success.value = ''
  if (!validate()) return
  const data = {
    ...form.value,
    adults: Number(form.value.adults),
    promo: promoApplied.value ? PROMO : '',
    nights: nights.value,
    total: total.value,
  }
  if (editingId.value) {
    Object.assign(bookings.value.find((b) => b.id === editingId.value), data)
    success.value = 'Reservation updated successfully!'
  } else {
    bookings.value.unshift({ id: uid(), ref: 'AUR-2026-' + Math.floor(1000 + Math.random() * 9000), ...data })
    success.value = `Reservation confirmed! Total: $${data.total.toLocaleString()}`
  }
  resetForm()
}

function edit(b) {
  const { guestId, guestName, phone, email, roomId, checkIn, checkOut, adults, chauffeur, spa, promo, note } = b
  form.value = { guestId: guestId || '', guestName, phone, email, roomId, checkIn, checkOut, adults, chauffeur: !!chauffeur, spa: !!spa, promo: promo || '', note: note || '' }
  editingId.value = b.id
  success.value = ''
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function remove(id) {
  if (!confirm('Cancel and delete this reservation?')) return
  bookings.value = bookings.value.filter((b) => b.id !== id)
  if (editingId.value === id) resetForm()
}

function resetForm() {
  form.value = emptyForm()
  errors.value = {}
  editingId.value = null
}
</script>

<template>
  <div>
    <PageHero eyebrow="Reservations" :title="editingId ? 'Edit Reservation' : 'Reserve Your Stay'" subtitle="Choose a guest, pick a residence and your dates — the total is calculated instantly." />

    <div class="mb-8 grid gap-4 sm:grid-cols-3">
      <div class="card !p-6"><p class="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">Total Stays</p><p class="mt-1 font-serif text-4xl font-semibold text-obsidian">{{ bookings.length }}</p></div>
      <div class="card !p-6"><p class="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">Upcoming</p><p class="mt-1 font-serif text-4xl font-semibold text-obsidian">{{ upcoming }}</p></div>
      <div class="rounded-3xl border border-champagne/30 bg-obsidian p-6 text-ivory"><p class="text-[11px] font-semibold uppercase tracking-[0.18em] text-champagneLight">Total Revenue</p><p class="mt-1 font-serif text-4xl font-semibold">${{ revenue.toLocaleString() }}</p></div>
    </div>

    <div class="grid items-start gap-8 lg:grid-cols-12">
      <!-- FORM -->
      <form class="card space-y-5 lg:col-span-7" novalidate @submit.prevent="submit">
        <Banner :success="success" />

        <FormField label="Registered Guest (optional)" hint="Pick a guest from the Guests page to auto-fill, or leave empty and type a new name below.">
          <select v-model="form.guestId" class="input" @change="fillFromGuest">
            <option value="">— New guest: type details below —</option>
            <option v-for="g in guests" :key="g.id" :value="g.id">{{ g.guestId }} · {{ g.fullName }}</option>
          </select>
        </FormField>

        <div class="grid gap-5 sm:grid-cols-2">
          <FormField label="Guest Full Name" :error="errors.guestName" required>
            <input v-model="form.guestName" type="text" required placeholder="Sokha Chan" class="input" :class="{ 'input-error': errors.guestName }" @input="delete errors.guestName; form.guestId = ''" />
          </FormField>

          <FormField label="Phone Number" :error="errors.phone" required>
            <input v-model="form.phone" type="tel" required placeholder="+855 12 888 999" class="input" :class="{ 'input-error': errors.phone }" @input="delete errors.phone" />
          </FormField>
        </div>

        <div class="grid gap-5 sm:grid-cols-2">
          <FormField label="Confirmation Email" :error="errors.email" required>
            <input v-model="form.email" type="email" required placeholder="you@example.com" class="input" :class="{ 'input-error': errors.email }" @input="delete errors.email" />
          </FormField>

          <FormField label="Suite / Residence" :error="errors.roomId" required>
            <select v-model="form.roomId" required class="input" :class="{ 'input-error': errors.roomId }" @change="delete errors.roomId">
              <option value="" disabled>Select room…</option>
              <option v-for="r in rooms" :key="r.id" :value="r.id">{{ r.name }} — ${{ r.price }}/night</option>
            </select>
          </FormField>
        </div>

        <div class="grid gap-5 sm:grid-cols-3">
          <FormField label="Check-in" :error="errors.checkIn" required>
            <input v-model="form.checkIn" type="date" :min="editingId ? undefined : today()" required class="input" :class="{ 'input-error': errors.checkIn }" @change="delete errors.checkIn" />
          </FormField>
          <FormField label="Check-out" :error="errors.checkOut" required>
            <input v-model="form.checkOut" type="date" :min="form.checkIn || today()" required class="input" :class="{ 'input-error': errors.checkOut }" @change="delete errors.checkOut" />
          </FormField>
          <FormField label="Guests" :error="errors.adults" required>
            <input v-model="form.adults" type="number" min="1" max="6" required class="input" :class="{ 'input-error': errors.adults }" @input="delete errors.adults" />
          </FormField>
        </div>

        <!-- add-ons -->
        <div>
          <p class="label">Curated Add-On Experiences</p>
          <div class="grid gap-3 sm:grid-cols-2">
            <label class="flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition" :class="form.chauffeur ? 'border-champagne bg-champagne/10' : 'border-hairline hover:border-champagne'">
              <input v-model="form.chauffeur" type="checkbox" class="mt-0.5 accent-[#081815]" />
              <span class="text-xs"><span class="block font-semibold">Private Airport Chauffeur</span><span class="text-muted">+$120 one-way luxury sedan</span></span>
            </label>
            <label class="flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition" :class="form.spa ? 'border-champagne bg-champagne/10' : 'border-hairline hover:border-champagne'">
              <input v-model="form.spa" type="checkbox" class="mt-0.5 accent-[#081815]" />
              <span class="text-xs"><span class="block font-semibold">Couple Thermal Spa Ritual</span><span class="text-muted">+$180 90-min botanical session</span></span>
            </label>
          </div>
        </div>

        <div class="grid gap-5 sm:grid-cols-2">
          <FormField label="Promo Code (optional)" :error="errors.promo" :hint="promoApplied ? '✓ 10% discount applied' : 'Try AURELIA10'">
            <input v-model="form.promo" type="text" placeholder="Enter code" class="input font-mono uppercase" :class="{ 'input-error': errors.promo }" @input="delete errors.promo" />
          </FormField>
          <FormField label="Special Request (optional)">
            <input v-model="form.note" type="text" placeholder="Early check-in, anniversary setup…" class="input" />
          </FormField>
        </div>

        <div class="flex flex-wrap gap-3">
          <button type="submit" class="btn-gold">{{ editingId ? 'Update Reservation' : 'Confirm Reservation' }}</button>
          <button type="button" class="btn-ghost" @click="resetForm">{{ editingId ? 'Cancel' : 'Clear' }}</button>
        </div>
      </form>

      <!-- LIVE STAY SUMMARY -->
      <aside class="overflow-hidden rounded-3xl border border-champagne/30 bg-obsidian text-ivory shadow-2xl lg:sticky lg:top-24 lg:col-span-5">
        <div class="relative h-52 bg-obsidianDeep">
          <img v-if="selectedRoom" :src="roomImg(selectedRoom)" :alt="selectedRoom.name" class="h-full w-full object-cover" @error="onImgError($event, 'AURELIA SUITE')" />
          <div v-else class="grid h-full place-items-center font-serif text-2xl tracking-[0.3em] text-champagneLight/60">AURELIA</div>
          <div class="absolute inset-0 bg-gradient-to-t from-obsidian via-transparent to-transparent" />
          <span v-if="selectedRoom" class="absolute left-4 top-4 rounded-full bg-obsidian/80 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-champagneLight">{{ selectedRoom.category }}</span>
        </div>
        <div class="space-y-4 p-6 sm:p-7">
          <div class="border-b border-white/15 pb-4">
            <p class="text-[10px] uppercase tracking-[0.22em] text-champagneLight">Stay Summary</p>
            <h3 class="mt-0.5 font-serif text-3xl">{{ selectedRoom?.name || '—' }}</h3>
          </div>

          <dl class="space-y-2.5 text-sm text-ivory/80">
            <div class="flex justify-between"><dt>Nights</dt><dd class="font-mono">{{ nights }}</dd></div>
            <div class="flex justify-between"><dt>Nightly Rate</dt><dd class="font-mono">${{ selectedRoom?.price || 0 }}</dd></div>
            <div class="flex justify-between"><dt>Room Subtotal</dt><dd class="font-mono">${{ roomSub.toLocaleString() }}</dd></div>
            <div class="flex justify-between"><dt>Add-On Experiences</dt><dd class="font-mono">${{ addons }}</dd></div>
            <div v-if="promoApplied" class="flex justify-between text-champagneLight"><dt>Promo Discount (10%)</dt><dd class="font-mono">-${{ discount.toLocaleString() }}</dd></div>
            <div class="flex justify-between"><dt>Resort Taxes (12%)</dt><dd class="font-mono">${{ taxes.toLocaleString() }}</dd></div>
            <div class="flex justify-between">
              <dt>Availability</dt>
              <dd v-if="availableRooms === null" class="text-ivory/50">Pick room &amp; dates</dd>
              <dd v-else-if="availableRooms > 0" class="text-emerald-300">{{ availableRooms }} left</dd>
              <dd v-else class="text-red-300">Fully booked</dd>
            </div>
          </dl>

          <div class="flex items-end justify-between border-t border-white/15 pt-4">
            <span class="text-xs uppercase tracking-[0.2em] text-ivory/70">Grand Total</span>
            <span class="font-serif text-4xl font-semibold text-champagneLight">${{ total.toLocaleString() }}</span>
          </div>
        </div>
      </aside>
    </div>

    <!-- LIST -->
    <section class="mt-14">
      <h2 class="mb-4 font-serif text-3xl font-semibold text-obsidian">All Reservations <span class="text-base font-normal text-muted">({{ bookings.length }})</span></h2>
      <div class="card overflow-x-auto !p-0">
        <table v-if="bookings.length" class="w-full">
          <thead class="border-b border-hairline">
            <tr><th class="th">Ref</th><th class="th">Guest</th><th class="th">Residence</th><th class="th">Check-in</th><th class="th">Check-out</th><th class="th">Nights</th><th class="th">Total</th><th class="th">Status</th><th class="th text-right">Actions</th></tr>
          </thead>
          <tbody>
            <tr v-for="b in bookings" :key="b.id" class="border-b border-hairline last:border-0 hover:bg-ivory">
              <td class="td font-mono text-xs font-medium text-champagne">{{ b.ref }}</td>
              <td class="td">{{ b.guestName }}</td>
              <td class="td">{{ roomName(b.roomId) }}</td>
              <td class="td whitespace-nowrap">{{ b.checkIn }}</td>
              <td class="td whitespace-nowrap">{{ b.checkOut }}</td>
              <td class="td">{{ b.nights }}</td>
              <td class="td font-serif text-lg font-semibold">${{ b.total.toLocaleString() }}</td>
              <td class="td"><span :class="['badge', statusOf(b).cls]">{{ statusOf(b).label }}</span></td>
              <td class="td whitespace-nowrap text-right">
                <button class="btn-edit mr-2" @click="edit(b)">Edit</button>
                <button class="btn-del" @click="remove(b.id)">Cancel</button>
              </td>
            </tr>
          </tbody>
        </table>
        <p v-else class="p-12 text-center text-sm text-muted">No reservations yet — create the first one above.</p>
      </div>
    </section>
  </div>
</template>
