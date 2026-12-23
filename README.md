# AURELIA — Hotel Room Booking System
Mini Project · Web Development I · Vue 3 Form Handling & Validation

## Run
```bash
npm install
npm run dev      # open the printed URL
npm run build    # production build
```
Demo account: `guest@aurelia.com` / `123456`  (data is stored in Browser LocalStorage, no backend)

## Tech
Vue 3 (Composition API, `<script setup>`), JavaScript, Tailwind CSS v4, Vite, Vue Router, HTML5 form elements, LocalStorage.

## Requirements → where to find them
| Requirement | File |
|---|---|
| Home page | `src/views/HomeView.vue` (hero slider, quick-availability form) |
| Registration (Full Name, Email, Password, Confirm) | `src/views/RegisterView.vue` |
| Login | `src/views/LoginView.vue` |
| User Profile form (Name, Phone, Gender, DOB, Address) | `src/views/ProfileView.vue` |
| Contact form (Name, Email, Subject, Message) | `src/views/ContactView.vue` |
| Student Registration → **Guest Registration** (ID, Name, Gender, DOB, Email, Phone, Nationality) | `src/views/GuestView.vue` |
| Product form → **Room form** (Name, Price, Category, Quantity, Description) | `src/views/RoomView.vue` |
| Feedback form (rating + comment) | `src/views/FeedbackView.vue` |
| Booking form (topic: Hotel Room Booking) | `src/views/BookingView.vue` |
| Newsletter form | `src/components/Footer.vue` |
| Error / Success messages (`v-if`/`v-else-if`) | `src/components/FormField.vue`, `src/components/Banner.vue` |
| Table / list with `v-for`, Edit + Delete (CRUD) | every `*View.vue` above |
| LocalStorage persistence | `src/store.js` |
| Reusable validators (email, phone, number) | `src/validators.js` |

## Vue concepts to explain in the demo
- `v-model` — every input, e.g. `form.email` in `RegisterView.vue`
- `ref()` — `form`, `errors`, `success`, `editingId`
- `@submit.prevent` — every `<form>`
- `@input` / `@change` — clears the field error while typing (`delete errors.x`)
- `required` + `novalidate` — HTML5 attribute plus custom Vue validation messages
- Validation — email format, password length + confirmation, phone / price / quantity numbers, date ranges
- `v-if` / `v-else` — error and success messages
- `computed()` — password strength, live booking total, availability, search/filter, rating average
- Methods — `validate()`, `submit()`, `resetForm()`, `edit()`, `remove()`
- `v-for` — tables, cards, room lists
