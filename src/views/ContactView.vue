<script setup>
import { ref, computed } from 'vue'
import { messages, uid } from '../store'
import { isEmail } from '../validators'
import PageHero from '../components/PageHero.vue'
import FormField from '../components/FormField.vue'
import Banner from '../components/Banner.vue'

const MAX = 300
const subjects = ['Room reservation', 'Billing question', 'Special request', 'Complaint', 'Other']

const emptyForm = () => ({ name: '', email: '', subject: '', message: '' })
const form = ref(emptyForm())
const errors = ref({})
const success = ref('')
const editingId = ref(null)

// computed(): remaining characters
const remaining = computed(() => MAX - form.value.message.length)

function validate() {
  const e = {}
  const f = form.value
  if (!f.name.trim()) e.name = 'Name is required.'
  if (!f.email.trim()) e.email = 'Email is required.'
  else if (!isEmail(f.email)) e.email = 'Please enter a valid email address.'
  if (!f.subject) e.subject = 'Please choose a subject.'
  if (!f.message.trim()) e.message = 'Message is required.'
  else if (f.message.trim().length < 10) e.message = 'Message must be at least 10 characters.'
  else if (f.message.length > MAX) e.message = `Message cannot exceed ${MAX} characters.`
  errors.value = e
  return Object.keys(e).length === 0
}

function submit() {
  success.value = ''
  if (!validate()) return
  if (editingId.value) {
    const item = messages.value.find((m) => m.id === editingId.value)
    Object.assign(item, form.value)
    success.value = 'Message updated successfully!'
  } else {
    messages.value.unshift({ id: uid(), date: new Date().toLocaleString(), ...form.value })
    success.value = 'Thank you! Your message has been sent.'
  }
  resetForm()
}

function edit(m) {
  form.value = { name: m.name, email: m.email, subject: m.subject, message: m.message }
  editingId.value = m.id
  success.value = ''
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function remove(id) {
  if (!confirm('Delete this message?')) return
  messages.value = messages.value.filter((m) => m.id !== id)
}

function resetForm() {
  form.value = emptyForm()
  errors.value = {}
  editingId.value = null
}
</script>

<template>
  <div>
    <PageHero eyebrow="Get in touch" title="Contact Us" subtitle="Questions or special requests? Our concierge team replies within 24 hours." />

    <div class="grid gap-6 lg:grid-cols-5">
      <!-- info -->
      <div class="space-y-4 lg:col-span-2">
        <div class="card">
          <p class="text-2xl">📍</p>
          <h3 class="mt-2 font-display text-xl">Visit</h3>
          <p class="text-sm text-ink/60">88 Cliffside Promenade, Koh Rong Archipelago, Cambodia</p>
        </div>
        <div class="card">
          <p class="text-2xl">📞</p>
          <h3 class="mt-2 font-display text-xl">Call</h3>
          <p class="text-sm text-ink/60">+855 (0) 98 2283 304</p>
        </div>
        <div class="card">
          <p class="text-2xl">✉️</p>
          <h3 class="mt-2 font-display text-xl">Email</h3>
          <p class="text-sm text-ink/60">AURELIA@aurelia-sanctuary.com</p>
        </div>
      </div>

      <!-- form -->
      <form class="card space-y-5 lg:col-span-3" novalidate @submit.prevent="submit">
        <h2 class="font-display text-2xl">{{ editingId ? 'Edit Message' : 'Send a Message' }}</h2>
        <Banner :success="success" />

        <div class="grid gap-5 sm:grid-cols-2">
          <FormField label="Name" :error="errors.name" required>
            <input v-model="form.name" type="text" required class="input" :class="{ 'input-error': errors.name }" @input="delete errors.name" />
          </FormField>
          <FormField label="Email" :error="errors.email" required>
            <input v-model="form.email" type="email" required class="input" :class="{ 'input-error': errors.email }" @input="delete errors.email" />
          </FormField>
        </div>

        <FormField label="Subject" :error="errors.subject" required>
          <select v-model="form.subject" required class="input" :class="{ 'input-error': errors.subject }" @change="delete errors.subject">
            <option value="" disabled>Select a subject…</option>
            <option v-for="s in subjects" :key="s" :value="s">{{ s }}</option>
          </select>
        </FormField>

        <FormField label="Message" :error="errors.message" required>
          <textarea v-model="form.message" rows="5" required placeholder="How can we help you?" class="input resize-none" :class="{ 'input-error': errors.message }" @input="delete errors.message" />
          <p class="mt-1 text-right text-xs" :class="remaining < 0 ? 'text-red-600' : 'text-ink/40'">{{ remaining }} characters left</p>
        </FormField>

        <div class="flex gap-3">
          <button type="submit" class="btn-gold flex-1">{{ editingId ? 'Update Message' : 'Send Message' }}</button>
          <button type="button" class="btn-ghost" @click="resetForm">{{ editingId ? 'Cancel' : 'Clear' }}</button>
        </div>
      </form>
    </div>

    <!-- LIST -->
    <section class="mt-12">
      <h2 class="mb-4 font-display text-2xl">Sent Messages <span class="text-base text-ink/40">({{ messages.length }})</span></h2>
      <div class="card overflow-x-auto !p-0">
        <table v-if="messages.length" class="w-full">
          <thead class="border-b border-hairline">
            <tr><th class="th">Name</th><th class="th">Email</th><th class="th">Subject</th><th class="th">Message</th><th class="th">Date</th><th class="th text-right">Actions</th></tr>
          </thead>
          <tbody>
            <tr v-for="m in messages" :key="m.id" class="border-b border-hairline hover:bg-ivory">
              <td class="td">{{ m.name }}</td>
              <td class="td">{{ m.email }}</td>
              <td class="td"><span class="badge bg-champagne/15 text-champagne">{{ m.subject }}</span></td>
              <td class="td max-w-xs truncate">{{ m.message }}</td>
              <td class="td whitespace-nowrap text-ink/50">{{ m.date }}</td>
              <td class="td whitespace-nowrap text-right">
                <button class="btn-edit mr-2" @click="edit(m)">Edit</button>
                <button class="btn-del" @click="remove(m.id)">Delete</button>
              </td>
            </tr>
          </tbody>
        </table>
        <p v-else class="p-10 text-center text-ink/40">No messages yet.</p>
      </div>
    </section>
  </div>
</template>
