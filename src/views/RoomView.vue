<script setup>
import { ref, computed } from 'vue'
import { rooms, uid, categories, categoryStyle } from '../store'
import { isPositiveNumber, isWholeNumber } from '../validators'
import PageHero from '../components/PageHero.vue'
import FormField from '../components/FormField.vue'
import Banner from '../components/Banner.vue'

// Room form (hotel version of the Product form)
const emptyForm = () => ({ name: '', price: '', category: '', quantity: '', description: '' })
const form = ref(emptyForm())
const errors = ref({})
const success = ref('')
const editingId = ref(null)

// computed(): summary numbers
const totalRooms = computed(() => rooms.value.reduce((t, r) => t + Number(r.quantity), 0))
const avgPrice = computed(() => {
  if (!rooms.value.length) return 0
  return (rooms.value.reduce((t, r) => t + Number(r.price), 0) / rooms.value.length).toFixed(0)
})

function validate() {
  const e = {}
  const f = form.value
  if (!f.name.trim()) e.name = 'Room name is required.'
  if (f.price === '' || f.price === null) e.price = 'Price is required.'
  else if (!isPositiveNumber(f.price)) e.price = 'Price must be a number greater than 0.'
  if (!f.category) e.category = 'Please select a category.'
  if (f.quantity === '' || f.quantity === null) e.quantity = 'Quantity is required.'
  else if (!isWholeNumber(f.quantity)) e.quantity = 'Quantity must be a whole number (0 or more).'
  if (!f.description.trim()) e.description = 'Description is required.'
  else if (f.description.trim().length < 10) e.description = 'Description must be at least 10 characters.'
  errors.value = e
  return Object.keys(e).length === 0
}

function submit() {
  success.value = ''
  if (!validate()) return
  const data = { ...form.value, price: Number(form.value.price), quantity: Number(form.value.quantity) }
  if (editingId.value) {
    Object.assign(rooms.value.find((r) => r.id === editingId.value), data)
    success.value = 'Room updated successfully!'
  } else {
    rooms.value.push({ id: uid(), ...data })
    success.value = 'Room added successfully!'
  }
  resetForm()
}

function edit(r) {
  const { id, ...data } = r
  form.value = { ...data }
  editingId.value = id
  success.value = ''
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function remove(id) {
  if (!confirm('Delete this room?')) return
  rooms.value = rooms.value.filter((r) => r.id !== id)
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
    <PageHero eyebrow="Inventory" title="Room Management" subtitle="Add new rooms, set nightly prices and control availability." />

    <div class="mb-6 grid gap-4 sm:grid-cols-3">
      <div class="card text-center"><p class="font-display text-4xl text-champagne">{{ rooms.length }}</p><p class="text-xs uppercase tracking-widest text-ink/50">Room Types</p></div>
      <div class="card text-center"><p class="font-display text-4xl text-champagne">{{ totalRooms }}</p><p class="text-xs uppercase tracking-widest text-ink/50">Total Rooms</p></div>
      <div class="card text-center"><p class="font-display text-4xl text-champagne">${{ avgPrice }}</p><p class="text-xs uppercase tracking-widest text-ink/50">Average / Night</p></div>
    </div>

    <form class="card space-y-5" novalidate @submit.prevent="submit">
      <h2 class="font-display text-2xl">{{ editingId ? 'Edit Room' : 'Add New Room' }}</h2>
      <Banner :success="success" />

      <div class="grid gap-5 sm:grid-cols-2">
        <FormField label="Room Name" :error="errors.name" required>
          <input v-model="form.name" type="text" required placeholder="Riverside Deluxe" class="input" :class="{ 'input-error': errors.name }" @input="delete errors.name" />
        </FormField>
        <FormField label="Category" :error="errors.category" required>
          <select v-model="form.category" required class="input" :class="{ 'input-error': errors.category }" @change="delete errors.category">
            <option value="" disabled>Select category…</option>
            <option v-for="c in categories" :key="c" :value="c">{{ categoryStyle[c].icon }} {{ c }}</option>
          </select>
        </FormField>
        <FormField label="Price per night (USD)" :error="errors.price" required>
          <input v-model="form.price" type="number" min="0" step="0.01" required placeholder="95" class="input" :class="{ 'input-error': errors.price }" @input="delete errors.price" />
        </FormField>
        <FormField label="Quantity (rooms available)" :error="errors.quantity" required>
          <input v-model="form.quantity" type="number" min="0" step="1" required placeholder="5" class="input" :class="{ 'input-error': errors.quantity }" @input="delete errors.quantity" />
        </FormField>
      </div>

      <FormField label="Description" :error="errors.description" required>
        <textarea v-model="form.description" rows="3" required class="input resize-none" :class="{ 'input-error': errors.description }" @input="delete errors.description" />
      </FormField>

      <div class="flex flex-wrap gap-3">
        <button type="submit" class="btn-gold">{{ editingId ? 'Update Room' : 'Add Room' }}</button>
        <button type="button" class="btn-ghost" @click="resetForm">{{ editingId ? 'Cancel' : 'Clear' }}</button>
      </div>
    </form>

    <section class="mt-12">
      <h2 class="mb-4 font-display text-2xl">All Rooms <span class="text-base text-ink/40">({{ rooms.length }})</span></h2>
      <div class="card overflow-x-auto !p-0">
        <table v-if="rooms.length" class="w-full">
          <thead class="border-b border-hairline">
            <tr><th class="th">Room</th><th class="th">Category</th><th class="th">Price</th><th class="th">Qty</th><th class="th">Description</th><th class="th text-right">Actions</th></tr>
          </thead>
          <tbody>
            <tr v-for="r in rooms" :key="r.id" class="border-b border-hairline hover:bg-ivory">
              <td class="td font-medium"><span class="mr-2">{{ categoryStyle[r.category]?.icon }}</span>{{ r.name }}</td>
              <td class="td"><span class="badge bg-champagne/15 text-champagne">{{ r.category }}</span></td>
              <td class="td text-champagne">${{ r.price }}</td>
              <td class="td">
                <span v-if="r.quantity > 0" class="badge bg-emerald-400/10 text-emerald-700">{{ r.quantity }}</span>
                <span v-else class="badge bg-rose-400/10 text-red-600">Sold out</span>
              </td>
              <td class="td max-w-xs truncate text-ink/60">{{ r.description }}</td>
              <td class="td whitespace-nowrap text-right">
                <button class="btn-edit mr-2" @click="edit(r)">Edit</button>
                <button class="btn-del" @click="remove(r.id)">Delete</button>
              </td>
            </tr>
          </tbody>
        </table>
        <p v-else class="p-10 text-center text-ink/40">No rooms yet.</p>
      </div>
    </section>
  </div>
</template>
