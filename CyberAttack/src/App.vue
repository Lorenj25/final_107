<!-- src/App.vue -->
<template>
  <div id="app" class="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
    <nav class="bg-slate-950 border-b border-slate-700 sticky top-0 z-50">
      <div class="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 bg-cyan-500 rounded-lg flex items-center justify-center">
            <span class="text-white font-bold text-sm">🛡️</span>
          </div>
          <h1 class="text-white font-bold text-lg">SecAssess</h1>
        </div>
        
        <div class="flex gap-4 items-center">
          <router-link to="/" class="text-slate-300 hover:text-white transition">Home</router-link>
          <template v-if="!isAuthenticated">
            <router-link to="/signin" class="text-slate-300 hover:text-white transition">Sign In</router-link>
            <router-link to="/signup" class="bg-cyan-600 text-white px-4 py-2 rounded transition hover:bg-cyan-700">Sign Up</router-link>
          </template>
          <template v-else>
            <router-link to="/dashboard" class="text-slate-300 hover:text-white transition">Dashboard</router-link>
            <button @click="handleSignOut" class="bg-red-600 text-white px-4 py-2 rounded transition hover:bg-red-700">Sign Out</button>
          </template>
        </div>
      </div>
    </nav>

    <main class="max-w-7xl mx-auto px-4 py-8">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import { onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'

const router = useRouter()
const authStore = useAuthStore()

const isAuthenticated = computed(() => authStore.isAuthenticated)

onMounted(async () => {
  await authStore.getCurrentUser()
})

const handleSignOut = async () => {
  await authStore.signOut()
  await router.push('/')
}
</script>

<style scoped>
#app {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}
</style>
