<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { users, uid } from '../store'
import { isEmail } from '../validators'
import AuthLayout from '../components/AuthLayout.vue'
import FormField from '../components/FormField.vue'
import Banner from '../components/Banner.vue'

const router = useRouter()


const form = ref({ fullName: '', email: '', password: '', confirmPassword: '' })
const errors = ref({})
const success = ref('')
const showPassword = ref(false)

// computed(): password strength meter
const strength = computed(() => {
  const p = form.value.password
  let score = 0
  if (p.length >= 6) score++
  if (p.length >= 10) score++
  if (/[A-Z]/.test(p) && /\d/.test(p)) score++
  return score
})
const strengthLabel = computed(() => ['Too short', 'Weak', 'Good', 'Strong'][strength.value])
const strengthColor = computed(() => ['bg-hairline', 'bg-rose-400', 'bg-amber-400', 'bg-emerald-400'][strength.value])

// computed(): can the form be submitted?
const isFilled = computed(() => Object.values(form.value).every((v) => v.trim() !== ''))

function validate() {
  const e = {}
  const f = form.value
  if (!f.fullName.trim()) e.fullName = 'Full name is required.'
  else if (f.fullName.trim().length < 3) e.fullName = 'Full name must be at least 3 characters.'
  if (!f.email.trim()) e.email = 'Email is required.'
  else if (!isEmail(f.email)) e.email = 'Please enter a valid email (e.g. name@mail.com).'
  if (!f.password) e.password = 'Password is required.'
  else if (f.password.length < 6) e.password = 'Password must be at least 6 characters.'
  if (!f.confirmPassword) e.confirmPassword = 'Please confirm your password.'
  else if (f.confirmPassword !== f.password) e.confirmPassword = 'Passwords do not match.'
  errors.value = e
  return Object.keys(e).length === 0
}

function clearError(field) {
  if (errors.value[field]) delete errors.value[field]
}

function resetForm() {
  form.value = { fullName: '', email: '', password: '', confirmPassword: '' }
  errors.value = {}
}

function submit() {
  success.value = ''
  if (!validate()) return
  const exists = users.value.some((u) => u.email.toLowerCase() === form.value.email.trim().toLowerCase())
  if (exists) {
    errors.value = { email: 'This email is already registered.' }
    return
  }
  users.value.push({
    id: uid(),
    fullName: form.value.fullName.trim(),
    email: form.value.email.trim(),
    password: form.value.password,
  })
  success.value = 'Account created successfully! Redirecting to login…'
  resetForm()
  setTimeout(() => router.push('/login'), 1400)
}
</script>

<template>
  <AuthLayout eyebrow="Join us" title="Create Account" subtitle="Join Aurelia Sanctuary to unlock direct member rates.">
    <form class="space-y-5" novalidate @submit.prevent="submit">
      <Banner :success="success" />

      <FormField label="Full Name" :error="errors.fullName" required>
        <input v-model="form.fullName" type="text" required placeholder="Sok Dara" class="input" :class="{ 'input-error': errors.fullName }" @input="clearError('fullName')" />
      </FormField>

      <FormField label="Email" :error="errors.email" required>
        <input v-model="form.email" type="email" required placeholder="name@example.com" class="input" :class="{ 'input-error': errors.email }" @input="clearError('email')" />
      </FormField>

      <FormField label="Password" :error="errors.password" required>
        <div class="relative">
          <input v-model="form.password" :type="showPassword ? 'text' : 'password'" required placeholder="At least 6 characters" class="input pr-12" :class="{ 'input-error': errors.password }" @input="clearError('password')" />
          <button type="button" class="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-ink/50 hover:text-champagne" @click="showPassword = !showPassword">
            {{ showPassword ? '🙈' : '👁️' }}
          </button>
        </div>
        <div v-if="form.password" class="mt-2 flex items-center gap-3">
          <div class="flex flex-1 gap-1">
            <span v-for="i in 3" :key="i" :class="['h-1.5 flex-1 rounded-full transition', i <= strength ? strengthColor : 'bg-hairline']" />
          </div>
          <span class="text-xs text-ink/50">{{ strengthLabel }}</span>
        </div>
      </FormField>

      <FormField label="Confirm Password" :error="errors.confirmPassword" required>
        <input v-model="form.confirmPassword" :type="showPassword ? 'text' : 'password'" required placeholder="Repeat password" class="input" :class="{ 'input-error': errors.confirmPassword }" @input="clearError('confirmPassword')" />
      </FormField>

      <div class="flex gap-3 pt-2">
        <button type="submit" class="btn-gold flex-1" :disabled="!isFilled" :class="{ 'opacity-50': !isFilled }">Create Account</button>
        <button type="button" class="btn-ghost" @click="resetForm">Clear</button>
      </div>

      <p class="text-center text-sm text-ink/50">
        Already have an account?
        <RouterLink to="/login" class="text-champagne hover:underline">Login</RouterLink>
      </p>
    </form>
  </AuthLayout>
</template>
