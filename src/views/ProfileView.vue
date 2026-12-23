<script setup>
import { ref, computed } from 'vue'
import { session, profiles, uid } from '../store'
import { isPhone, isFutureDate } from '../validators'
import PageHero from '../components/PageHero.vue'
import FormField from '../components/FormField.vue'
import Banner from '../components/Banner.vue'

const emptyForm = () => ({ name: session.value?.fullName || '', phone: '', gender: '', dob: '', address: '' })

const form = ref(emptyForm())
const errors = ref({})
const success = ref('')

const myProfile = computed(() => profiles.value.find((p) => p.userId === session.value.id))
const isEditing = ref(false)

const age = computed(() => {
  const p = myProfile.value
  if (!p?.dob) return ''
  const diff = Date.now() - new Date(p.dob).getTime()
  return Math.floor(diff / (365.25 * 24 * 3600 * 1000))
})

function validate() {
  const e = {}
  const f = form.value
  if (!f.name.trim()) e.name = 'Name is required.'
  if (!f.phone.trim()) e.phone = 'Phone number is required.'
  else if (!isPhone(f.phone)) e.phone = 'Phone must contain 8–15 digits only.'
  if (!f.gender) e.gender = 'Please select your gender.'
  if (!f.dob) e.dob = 'Date of birth is required.'
  else if (isFutureDate(f.dob)) e.dob = 'Date of birth cannot be in the future.'
  if (!f.address.trim()) e.address = 'Address is required.'
  else if (f.address.trim().length < 5) e.address = 'Address is too short.'
  errors.value = e
  return Object.keys(e).length === 0
}

function submit() {
  success.value = ''
  if (!validate()) return
  if (isEditing.value && myProfile.value) {
    Object.assign(myProfile.value, form.value)
    success.value = 'Profile updated successfully!'
  } else {
    profiles.value.push({ id: uid(), userId: session.value.id, ...form.value })
    success.value = 'Profile saved successfully!'
  }
  isEditing.value = false
  form.value = emptyForm()
}

function editProfile() {
  form.value = { ...myProfile.value }
  isEditing.value = true
  success.value = ''
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function deleteProfile() {
  if (!confirm('Delete your profile information?')) return
  profiles.value = profiles.value.filter((p) => p.userId !== session.value.id)
  success.value = 'Profile deleted.'
  form.value = emptyForm()
}

function resetForm() {
  form.value = emptyForm()
  errors.value = {}
  isEditing.value = false
}
</script>

<template>
  <div>
    <PageHero eyebrow="My account" title="User Profile" subtitle="Keep your personal details up to date for faster check-in." />

    <div class="grid gap-6 lg:grid-cols-5">
      <!-- FORM -->
      <form class="card space-y-5 lg:col-span-3" novalidate @submit.prevent="submit">
        <h2 class="font-display text-2xl">{{ isEditing ? 'Edit Profile' : myProfile ? 'Replace Profile' : 'Add Profile' }}</h2>
        <Banner :success="success" />

        <div class="grid gap-5 sm:grid-cols-2">
          <FormField label="Name" :error="errors.name" required>
            <input v-model="form.name" type="text" required class="input" :class="{ 'input-error': errors.name }" @input="delete errors.name" />
          </FormField>
          <FormField label="Phone Number" :error="errors.phone" required>
            <input v-model="form.phone" type="tel" required placeholder="012 345 678" class="input" :class="{ 'input-error': errors.phone }" @input="delete errors.phone" />
          </FormField>
        </div>

        <FormField label="Gender" :error="errors.gender" required>
          <div class="flex gap-3">
            <label v-for="g in ['Male', 'Female', 'Other']" :key="g" class="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm transition" :class="form.gender === g ? 'border-champagne bg-champagne/10 text-champagne' : 'border-hairline text-ink/70'">
              <input v-model="form.gender" type="radio" :value="g" class="hidden" @change="delete errors.gender" />
              {{ g }}
            </label>
          </div>
        </FormField>

        <FormField label="Date of Birth" :error="errors.dob" required>
          <input v-model="form.dob" type="date" required class="input" :class="{ 'input-error': errors.dob }" @change="delete errors.dob" />
        </FormField>

        <FormField label="Address" :error="errors.address" required>
          <textarea v-model="form.address" rows="3" required placeholder="Street, city, country" class="input resize-none" :class="{ 'input-error': errors.address }" @input="delete errors.address" />
        </FormField>

        <div class="flex gap-3">
          <button type="submit" class="btn-gold flex-1">{{ isEditing ? 'Update Profile' : 'Save Profile' }}</button>
          <button type="button" class="btn-ghost" @click="resetForm">Reset</button>
        </div>
      </form>

      <!-- SAVED PROFILE CARD -->
      <aside class="lg:col-span-2">
        <div class="card sticky top-24 text-center">
          <div class="mx-auto grid h-24 w-24 place-items-center rounded-full bg-gradient-to-br from-champagne to-champagneLight font-display text-4xl text-ink">
            {{ session.fullName.charAt(0).toUpperCase() }}
          </div>
          <h3 class="mt-4 font-display text-2xl">{{ session.fullName }}</h3>
          <p class="text-sm text-ink/50">{{ session.email }}</p>

          <template v-if="myProfile">
            <dl class="mt-6 space-y-3 text-left text-sm">
              <div class="flex justify-between border-b border-hairline pb-2"><dt class="text-ink/50">Name</dt><dd>{{ myProfile.name }}</dd></div>
              <div class="flex justify-between border-b border-hairline pb-2"><dt class="text-ink/50">Phone</dt><dd>{{ myProfile.phone }}</dd></div>
              <div class="flex justify-between border-b border-hairline pb-2"><dt class="text-ink/50">Gender</dt><dd>{{ myProfile.gender }}</dd></div>
              <div class="flex justify-between border-b border-hairline pb-2"><dt class="text-ink/50">Birth</dt><dd>{{ myProfile.dob }} ({{ age }} yrs)</dd></div>
              <div class="flex justify-between gap-4"><dt class="text-ink/50">Address</dt><dd class="text-right">{{ myProfile.address }}</dd></div>
            </dl>
            <div class="mt-6 flex gap-2">
              <button class="btn-edit flex-1 !py-2.5" @click="editProfile">Edit</button>
              <button class="btn-del flex-1 !py-2.5" @click="deleteProfile">Delete</button>
            </div>
          </template>
          <p v-else class="mt-6 text-sm text-ink/45">No profile saved yet. Fill in the form to add your details.</p>
        </div>
      </aside>
    </div>
  </div>
</template>
