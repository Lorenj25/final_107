<!-- src/views/Home.vue -->
<template>
  <div class="min-h-[calc(100vh-200px)] flex flex-col justify-center">
    <div class="text-center mb-12">
      <h1 class="text-5xl font-bold text-white mb-4">Security Assessment Platform</h1>
      <p class="text-xl text-slate-400 mb-8">Blue Team • Red Team • Purple Team Exercise</p>
    </div>

    <div class="grid md:grid-cols-3 gap-6 mb-12">
      <!-- Phase 1 -->
      <div class="bg-slate-800 border border-slate-700 rounded-lg p-6 hover:border-cyan-500 transition">
        <div class="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center mb-4">
          <span class="text-2xl">🛡️</span>
        </div>
        <h2 class="text-xl font-bold text-white mb-2">Phase 1: Blue Team</h2>
        <p class="text-slate-400 mb-4">Design and secure your system. Create risk assessments and implement security controls.</p>
        <router-link to="/phase1" class="text-cyan-500 hover:text-cyan-400 font-medium">Learn more →</router-link>
      </div>

      <!-- Phase 2 -->
      <div class="bg-slate-800 border border-slate-700 rounded-lg p-6 hover:border-red-500 transition">
        <div class="w-12 h-12 bg-red-600 rounded-lg flex items-center justify-center mb-4">
          <span class="text-2xl">🔴</span>
        </div>
        <h2 class="text-xl font-bold text-white mb-2">Phase 2: Red Team</h2>
        <p class="text-slate-400 mb-4">Execute penetration tests and identify vulnerabilities in target systems.</p>
        <router-link to="/phase2" class="text-cyan-500 hover:text-cyan-400 font-medium">Learn more →</router-link>
      </div>

      <!-- Phase 3 -->
      <div class="bg-slate-800 border border-slate-700 rounded-lg p-6 hover:border-purple-500 transition">
        <div class="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center mb-4">
          <span class="text-2xl">📊</span>
        </div>
        <h2 class="text-xl font-bold text-white mb-2">Phase 3: Purple Team</h2>
        <p class="text-slate-400 mb-4">Analyze incidents and create strategic recommendations for security improvements.</p>
        <router-link to="/phase3" class="text-cyan-500 hover:text-cyan-400 font-medium">Learn more →</router-link>
      </div>
    </div>

    <div v-if="!isAuthenticated" class="text-center">
      <p class="text-slate-400 mb-6">Ready to start your security assessment exercise?</p>
      <div class="flex gap-4 justify-center">
        <router-link to="/signin" class="bg-slate-700 text-white px-6 py-3 rounded hover:bg-slate-600 transition">Sign In</router-link>
        <router-link to="/signup" class="bg-cyan-600 text-white px-6 py-3 rounded hover:bg-cyan-700 transition">Create Account</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '@/stores/authStore'

const authStore = useAuthStore()
const isAuthenticated = computed(() => authStore.isAuthenticated)
</script>
