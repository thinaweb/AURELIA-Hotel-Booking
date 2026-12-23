<script setup>
import { ref, computed } from 'vue'
import { guests, uid } from '../store'
import { isEmail, isPhone, isFutureDate } from '../validators'
import PageHero from '../components/PageHero.vue'
import FormField from '../components/FormField.vue'
import Banner from '../components/Banner.vue'

const nationalities = ['Cambodian', 'Thai', 'Vietnamese', 'Chinese', 'Japanese', 'Korean', 'American', 'British', 'French', 'Other']

// Guest Registration form (hotel version of the Student Registration form)
const emptyForm = () => ({ guestId: '', fullName: '', gender: '', dob: '', email: '', phone: '', nationality: '' })
const form = ref(emptyForm())
const errors = ref({})
const success = ref('')
const editingId = ref(null)
const search = ref('')

// computed(): filtered table rows
const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return guests.value
  return guests.value.filter((g) => [g.guestId, g.fullName, g.email, g.phone, g.nationality].some((v) => v.toLowerCase().includes(q)))
})

function validate() {
  const e = {}
  const f = form.value
  if (!f.guestId.trim()) e.guestId = 'Guest ID is required.'
  else if (guests.value.some((g) => g.guestId.toLowerCase() === f.guestId.trim().toLowerCase() && g.id !== editingId.value))
    e.guestId = 'This Guest ID already exists.'
  if (!f.fullName.trim()) e.fullName = 'Full name is required.'
  if (!f.gender) e.gender = 'Please select gender.'
  if (!f.dob) e.dob = 'Date of birth is required.'
  else if (isFutureDate(f.dob)) e.dob = 'Date of birth cannot be in the future.'
  if (!f.email.trim()) e.email = 'Email is required.'
  else if (!isEmail(f.email)) e.email = 'Please enter a valid email.'
  if (!f.phone.trim()) e.phone = 'Phone number is required.'
  else if (!isPhone(f.phone)) e.phone = 'Phone must contain 8–15 digits only.'
  if (!f.nationality) e.nationality = 'Please select nationality.'
  errors.value = e
  return Object.keys(e).length === 0
}

function submit() {
  success.value = ''
  if (!validate()) return
  if (editingId.value) {
    Object.assign(guests.value.find((g) => g.id === editingId.value), form.value)
    success.value = 'Guest updated successfully!'
  } else {
    guests.value.push({ id: uid(), ...form.value })
    success.value = 'Guest registered successfully!'
  }
  resetForm()
}

function edit(g) {
  const { id, ...data } = g
  form.value = { ...data }
  editingId.value = id
  success.value = ''
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function remove(id) {
  if (!confirm('Delete this guest?')) return
  guests.value = guests.value.filter((g) => g.id !== id)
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
    <PageHero eyebrow="Front desk" title="Guest Registration" subtitle="Register guests before check-in and manage their details." />

    <form class="card space-y-5" novalidate @submit.prevent="submit">
      <h2 class="font-display text-2xl">{{ editingId ? 'Edit Guest' : 'New Guest' }}</h2>
      <Banner :success="success" />

      <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <FormField label="Guest ID" :error="errors.guestId" required>
          <input v-model="form.guestId" type="text" required placeholder="G-003" class="input" :class="{ 'input-error': errors.guestId }" @input="delete errors.guestId" />
        </FormField>
        <FormField label="Full Name" :error="errors.fullName" required>
          <input v-model="form.fullName" type="text" required class="input" :class="{ 'input-error': errors.fullName }" @input="delete errors.fullName" />
        </FormField>
        <FormField label="Gender" :error="errors.gender" required>
          <select v-model="form.gender" required class="input" :class="{ 'input-error': errors.gender }" @change="delete errors.gender">
            <option value="" disabled>Select…</option>
            <option>Male</option><option>Female</option><option>Other</option>
          </select>
        </FormField>
        <FormField label="Date of Birth" :error="errors.dob" required>
          <input v-model="form.dob" type="date" required class="input" :class="{ 'input-error': errors.dob }" @change="delete errors.dob" />
        </FormField>
        <FormField label="Email" :error="errors.email" required>
          <input v-model="form.email" type="email" required class="input" :class="{ 'input-error': errors.email }" @input="delete errors.email" />
        </FormField>
        <FormField label="Phone Number" :error="errors.phone" required>
          <input v-model="form.phone" type="tel" required placeholder="012 345 678" class="input" :class="{ 'input-error': errors.phone }" @input="delete errors.phone" />
        </FormField>
        <FormField label="Nationality" :error="errors.nationality" required>
          <select v-model="form.nationality" required class="input" :class="{ 'input-error': errors.nationality }" @change="delete errors.nationality">
            <option value="" disabled>Select…</option>
            <option v-for="n in nationalities" :key="n">{{ n }}</option>
          </select>
        </FormField>
      </div>

      <div class="flex flex-wrap gap-3">
        <button type="submit" class="btn-gold">{{ editingId ? 'Update Guest' : 'Register Guest' }}</button>
        <button type="button" class="btn-ghost" @click="resetForm">{{ editingId ? 'Cancel' : 'Clear' }}</button>
      </div>
    </form>

    <section class="mt-12">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 class="font-display text-2xl">Registered Guests <span class="text-base text-ink/40">({{ filtered.length }})</span></h2>
        <input v-model="search" type="search" placeholder="🔍 Search guests…" class="input !w-64" />
      </div>
      <div class="card overflow-x-auto !p-0">
        <table v-if="filtered.length" class="w-full">
          <thead class="border-b border-hairline">
            <tr><th class="th">ID</th><th class="th">Name</th><th class="th">Gender</th><th class="th">Birth</th><th class="th">Email</th><th class="th">Phone</th><th class="th">Nationality</th><th class="th text-right">Actions</th></tr>
          </thead>
          <tbody>
            <tr v-for="g in filtered" :key="g.id" class="border-b border-hairline hover:bg-ivory">
              <td class="td font-medium text-champagne">{{ g.guestId }}</td>
              <td class="td">{{ g.fullName }}</td>
              <td class="td">{{ g.gender }}</td>
              <td class="td whitespace-nowrap">{{ g.dob }}</td>
              <td class="td">{{ g.email }}</td>
              <td class="td">{{ g.phone }}</td>
              <td class="td">{{ g.nationality }}</td>
              <td class="td whitespace-nowrap text-right">
                <button class="btn-edit mr-2" @click="edit(g)">Edit</button>
                <button class="btn-del" @click="remove(g.id)">Delete</button>
              </td>
            </tr>
          </tbody>
        </table>
        <p v-else class="p-10 text-center text-ink/40">No guests found.</p>
      </div>
    </section>
  </div>
</template>
