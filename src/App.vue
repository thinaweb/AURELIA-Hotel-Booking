<script setup>
import { useRoute } from 'vue-router'
import Marquee from './components/Marquee.vue'
import NavBar from './components/NavBar.vue'
import Footer from './components/Footer.vue'

const route = useRoute()
</script>

<template>
  <div class="flex min-h-screen flex-col overflow-x-hidden">
    <Marquee />
    <NavBar />
    <main class="flex-1" :class="route.name === 'home' ? '' : 'mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8'">
      <RouterView v-slot="{ Component }">
        <Transition name="fade" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>
    <Footer />
  </div>
</template>

<style>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.fade-enter-from {
  opacity: 0;
  transform: translateY(10px);
}
.fade-leave-to {
  opacity: 0;
}
</style>
