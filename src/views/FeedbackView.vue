<script setup>
import { ref, computed } from 'vue'
import { feedbacks, uid } from '../store'
import { isEmail } from '../validators'
import PageHero from '../components/PageHero.vue'
import FormField from '../components/FormField.vue'
import Banner from '../components/Banner.vue'

const topics = ['Service', 'Cleanliness', 'Food', 'Facilities', 'Value for money']
const ratingText = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent']

const emptyForm = () => ({ name: '', email: '', category: '', rating: 0, comment: '', recommend: false })
const form = ref(emptyForm())
const errors = ref({})
const success = ref('')
const editingId = ref(null)
const hoverStar = ref(0)

// computed(): average rating and distribution
const average = computed(() => {
  if (!feedbacks.value.length) return 0
  return feedbacks.value.reduce((t, f) => t + f.rating, 0) / feedbacks.value.length
})
const distribution = computed(() =>
  [5, 4, 3, 2, 1].map((star) => {
    const count = feedbacks.value.filter((f) => f.rating === star).length
    return { star, count, pct: feedbacks.value.length ? (count / feedbacks.value.length) * 100 : 0 }
  }),
)
const recommendPct = computed(() => {
  if (!feedbacks.value.length) return 0
  return Math.round((feedbacks.value.filter((f) => f.recommend).length / feedbacks.value.length) * 100)
})

function setRating(n) {
  form.value.rating = n
  delete errors.value.rating
}

function validate() {
  const e = {}
  const f = form.value
  if (!f.name.trim()) e.name = 'Name is required.'
  if (!f.email.trim()) e.email = 'Email is required.'
  else if (!isEmail(f.email)) e.email = 'Please enter a valid email.'
  if (!f.category) e.category = 'Please choose a topic.'
  if (!f.rating) e.rating = 'Please give a star rating.'
  if (!f.comment.trim()) e.comment = 'Comment is required.'
  else if (f.comment.trim().length < 10) e.comment = 'Comment must be at least 10 characters.'
  errors.value = e
  return Object.keys(e).length === 0
}

function submit() {
  success.value = ''
  if (!validate()) return
  if (editingId.value) {
    Object.assign(feedbacks.value.find((f) => f.id === editingId.value), form.value)
    success.value = 'Feedback updated successfully!'
  } else {
    feedbacks.value.unshift({ id: uid(), ...form.value })
    success.value = 'Thank you for your feedback!'
  }
  resetForm()
}

function edit(f) {
  const { id, ...data } = f
  form.value = { ...data }
  editingId.value = id
  success.value = ''
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function remove(id) {
  if (!confirm('Delete this feedback?')) return
  feedbacks.value = feedbacks.value.filter((f) => f.id !== id)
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
    <PageHero eyebrow="Your voice" title="Guest Feedback" subtitle="Tell us about your stay and rate our service." />

    <div class="grid gap-6 lg:grid-cols-5">
      <form class="card space-y-5 lg:col-span-3" novalidate @submit.prevent="submit">
        <h2 class="font-display text-2xl">{{ editingId ? 'Edit Feedback' : 'Share Your Experience' }}</h2>
        <Banner :success="success" />

        <div class="grid gap-5 sm:grid-cols-2">
          <FormField label="Name" :error="errors.name" required>
            <input v-model="form.name" type="text" required class="input" :class="{ 'input-error': errors.name }" @input="delete errors.name" />
          </FormField>
          <FormField label="Email" :error="errors.email" required>
            <input v-model="form.email" type="email" required class="input" :class="{ 'input-error': errors.email }" @input="delete errors.email" />
          </FormField>
        </div>

        <FormField label="Topic" :error="errors.category" required>
          <select v-model="form.category" required class="input" :class="{ 'input-error': errors.category }" @change="delete errors.category">
            <option value="" disabled>What is this about?</option>
            <option v-for="t in topics" :key="t" :value="t">{{ t }}</option>
          </select>
        </FormField>

        <FormField label="Rating" :error="errors.rating" required>
          <div class="flex items-center gap-1" @mouseleave="hoverStar = 0">
            <button
              v-for="n in 5"
              :key="n"
              type="button"
              class="cursor-pointer text-4xl leading-none transition hover:scale-125"
              :class="n <= (hoverStar || form.rating) ? 'text-champagne' : 'text-hairline'"
              @mouseenter="hoverStar = n"
              @click="setRating(n)"
            >★</button>
            <span v-if="form.rating" class="ml-3 text-sm text-champagne">{{ ratingText[form.rating] }}</span>
          </div>
        </FormField>

        <FormField label="Comment" :error="errors.comment" required>
          <textarea v-model="form.comment" rows="4" required placeholder="What did you like? What can we improve?" class="input resize-none" :class="{ 'input-error': errors.comment }" @input="delete errors.comment" />
        </FormField>

        <label class="flex cursor-pointer items-center gap-3 text-sm text-ink/75">
          <input v-model="form.recommend" type="checkbox" class="h-5 w-5 accent-[#081815]" />
          I would recommend Aurelia to friends
        </label>

        <div class="flex gap-3">
          <button type="submit" class="btn-gold flex-1">{{ editingId ? 'Update Feedback' : 'Submit Feedback' }}</button>
          <button type="button" class="btn-ghost" @click="resetForm">{{ editingId ? 'Cancel' : 'Clear' }}</button>
        </div>
      </form>

      <!-- RATING SUMMARY -->
      <aside class="card h-fit lg:col-span-2">
        <p class="text-xs uppercase tracking-widest text-ink/50">Overall rating</p>
        <p class="mt-1 font-display text-6xl text-champagne">{{ average.toFixed(1) }}</p>
        <p class="text-champagne">{{ '★'.repeat(Math.round(average)) }}<span class="text-hairline">{{ '★'.repeat(5 - Math.round(average)) }}</span></p>
        <p class="mt-1 text-sm text-ink/50">{{ feedbacks.length }} reviews · {{ recommendPct }}% recommend</p>

        <div class="mt-6 space-y-2">
          <div v-for="d in distribution" :key="d.star" class="flex items-center gap-3 text-xs">
            <span class="w-6 text-ink/60">{{ d.star }}★</span>
            <div class="h-2 flex-1 overflow-hidden rounded-full bg-hairline">
              <div class="h-full rounded-full bg-gradient-to-r from-champagne to-champagneLight transition-all duration-500" :style="{ width: d.pct + '%' }" />
            </div>
            <span class="w-5 text-right text-ink/50">{{ d.count }}</span>
          </div>
        </div>
      </aside>
    </div>

    <!-- LIST -->
    <section class="mt-12">
      <h2 class="mb-4 font-display text-2xl">Reviews <span class="text-base text-ink/40">({{ feedbacks.length }})</span></h2>
      <div v-if="feedbacks.length" class="grid gap-5 md:grid-cols-2">
        <article v-for="f in feedbacks" :key="f.id" class="card">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="font-medium">{{ f.name }} <span class="text-xs text-ink/40">· {{ f.email }}</span></p>
              <p class="mt-1 text-champagne">{{ '★'.repeat(f.rating) }}<span class="text-hairline">{{ '★'.repeat(5 - f.rating) }}</span></p>
            </div>
            <span class="badge bg-champagne/15 text-champagne">{{ f.category }}</span>
          </div>
          <p class="mt-3 text-sm text-ink/70">{{ f.comment }}</p>
          <p v-if="f.recommend" class="mt-2 text-xs text-emerald-700">👍 Recommends this hotel</p>
          <div class="mt-4 flex gap-2">
            <button class="btn-edit" @click="edit(f)">Edit</button>
            <button class="btn-del" @click="remove(f.id)">Delete</button>
          </div>
        </article>
      </div>
      <p v-else class="card text-center text-ink/40">No feedback yet. Be the first!</p>
    </section>
  </div>
</template>
