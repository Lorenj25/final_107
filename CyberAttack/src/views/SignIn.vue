<!-- src/views/SignIn.vue -->
<template>
  <div class="min-h-[calc(100vh-200px)] flex items-center justify-center">
    <div class="bg-slate-800 border border-slate-700 rounded-lg p-8 w-full max-w-md">
      <h2 class="text-2xl font-bold text-white mb-6">Sign In</h2>

      <form @submit.prevent="handleSignIn" class="space-y-4">
        <div>
          <label class="block text-slate-300 text-sm mb-2">Email</label>
          <input
            v-model="email"
            type="email"
            placeholder="you@example.com"
            class="w-full bg-slate-700 border border-slate-600 rounded px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition"
          />
        </div>

        <div>
          <label class="block text-slate-300 text-sm mb-2">Password</label>
          <input
            v-model="password"
            type="password"
            placeholder="••••••••"
            class="w-full bg-slate-700 border border-slate-600 rounded px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition"
          />
        </div>

        <div v-if="error" class="bg-red-900 border border-red-700 text-red-200 px-4 py-2 rounded text-sm">
          {{ error }}
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full bg-cyan-600 text-white py-2 rounded font-medium hover:bg-cyan-700 disabled:opacity-50 transition"
        >
          {{ loading ? 'Signing in...' : 'Sign In' }}
        </button>
      </form>

      <p class="text-slate-400 text-sm mt-4">
        Don't have an account?
        <router-link to="/signup" class="text-cyan-500 hover:text-cyan-400">Sign up</router-link>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'

const router = useRouter()
const authStore = useAuthStore()

const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

const handleSignIn = async () => {
  error.value = ''
  loading.value = true
  try {
    await authStore.signIn(email.value, password.value)
    await router.push('/dashboard')
  } catch (err) {
    error.value = err.message || 'Failed to sign in'
  } finally {
    loading.value = false
  }
}
</script>
