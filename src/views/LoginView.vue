<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { users, loginUser } from '../store'
import { isEmail } from '../validators'
import AuthLayout from '../components/AuthLayout.vue'
import FormField from '../components/FormField.vue'
import Banner from '../components/Banner.vue'

const router = useRouter()
const route = useRoute()

const form = ref({ email: '', password: '' })
const errors = ref({})
const success = ref('')
const failure = ref('')

function validate() {
  const e = {}
  if (!form.value.email.trim()) e.email = 'Email is required.'
  else if (!isEmail(form.value.email)) e.email = 'Please enter a valid email.'
  if (!form.value.password) e.password = 'Password is required.'
  errors.value = e
  return Object.keys(e).length === 0
}

function submit() {
  success.value = ''
  failure.value = ''
  if (!validate()) return
  const user = users.value.find(
    (u) => u.email.toLowerCase() === form.value.email.trim().toLowerCase() && u.password === form.value.password,
  )
  if (!user) {
    failure.value = 'Incorrect email or password.'
    return
  }
  loginUser(user)
  success.value = `Welcome back, ${user.fullName}!`
  setTimeout(() => router.push(route.query.redirect || '/bookings'), 800)
}

function fillDemo() {
  form.value = { email: 'guest@aurelia.com', password: '123456' }
  errors.value = {}
}
</script>

<template>
  <AuthLayout eyebrow="Welcome back" title="Sign In" subtitle="Sign in to complete reservations and manage your stays.">
    <form class="space-y-5" novalidate @submit.prevent="submit">
      <Banner :success="success" :error="failure" />

      <FormField label="Email" :error="errors.email" required>
        <input v-model="form.email" type="email" required placeholder="name@example.com" class="input" :class="{ 'input-error': errors.email }" @input="delete errors.email" />
      </FormField>

      <FormField label="Password" :error="errors.password" required>
        <input v-model="form.password" type="password" required placeholder="Your password" class="input" :class="{ 'input-error': errors.password }" @input="delete errors.password" />
      </FormField>

      <button type="submit" class="btn-gold w-full">Login</button>

      

      <p class="text-center text-sm text-ink/50">
        No account yet?
        <RouterLink to="/register" class="text-champagne hover:underline">Register</RouterLink>
      </p>
    </form>
  </AuthLayout>
</template>
