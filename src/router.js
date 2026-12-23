import { createRouter, createWebHashHistory } from 'vue-router'
import { isLoggedIn } from './store'

import HomeView from './views/HomeView.vue'
import RegisterView from './views/RegisterView.vue'
import LoginView from './views/LoginView.vue'
import ProfileView from './views/ProfileView.vue'
import ContactView from './views/ContactView.vue'
import GuestView from './views/GuestView.vue'
import RoomView from './views/RoomView.vue'
import SuitesView from './views/SuitesView.vue'
import BookingView from './views/BookingView.vue'
import FeedbackView from './views/FeedbackView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/suites', name: 'suites', component: SuitesView },
  { path: '/register', name: 'register', component: RegisterView },
  { path: '/login', name: 'login', component: LoginView },
  { path: '/profile', name: 'profile', component: ProfileView, meta: { requiresAuth: true } },
  { path: '/contact', name: 'contact', component: ContactView },
  { path: '/guests', name: 'guests', component: GuestView, meta: { requiresAuth: true } },
  { path: '/rooms', name: 'rooms', component: RoomView, meta: { requiresAuth: true } },
  { path: '/bookings', name: 'bookings', component: BookingView, meta: { requiresAuth: true } },
  { path: '/feedback', name: 'feedback', component: FeedbackView },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach((to) => {
  if (to.meta.requiresAuth && !isLoggedIn.value) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
})

export default router
