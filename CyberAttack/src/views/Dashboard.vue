<!-- src/views/Dashboard.vue -->
<template>
  <div>
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-white mb-2">Dashboard</h1>
      <p class="text-slate-400">Welcome, {{ currentUser?.user_metadata?.full_name || currentUser?.email }}</p>
    </div>

    <div class="grid md:grid-cols-3 gap-6 mb-12">
      <!-- Blue Team Card -->
      <router-link to="/phase1/assessment" class="bg-slate-800 border border-slate-700 rounded-lg p-6 hover:border-blue-500 hover:shadow-lg hover:shadow-blue-500/20 transition">
        <div class="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center mb-4">
          <span class="text-2xl">🛡️</span>
        </div>
        <h2 class="text-xl font-bold text-white mb-2">Blue Team</h2>
        <p class="text-slate-400 text-sm mb-4">Create risk assessments and manage security controls</p>
        <span class="text-cyan-500 text-sm font-medium">Start Assessment →</span>
      </router-link>

      <!-- Red Team Card -->
      <router-link to="/phase2/test" class="bg-slate-800 border border-slate-700 rounded-lg p-6 hover:border-red-500 hover:shadow-lg hover:shadow-red-500/20 transition">
        <div class="w-12 h-12 bg-red-600 rounded-lg flex items-center justify-center mb-4">
          <span class="text-2xl">🔴</span>
        </div>
        <h2 class="text-xl font-bold text-white mb-2">Red Team</h2>
        <p class="text-slate-400 text-sm mb-4">Execute penetration tests and document findings</p>
        <span class="text-cyan-500 text-sm font-medium">Start Test →</span>
      </router-link>

      <!-- Purple Team Card -->
      <router-link to="/phase3/report" class="bg-slate-800 border border-slate-700 rounded-lg p-6 hover:border-purple-500 hover:shadow-lg hover:shadow-purple-500/20 transition">
        <div class="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center mb-4">
          <span class="text-2xl">📊</span>
        </div>
        <h2 class="text-xl font-bold text-white mb-2">Purple Team</h2>
        <p class="text-slate-400 text-sm mb-4">Analyze incidents and create recommendations</p>
        <span class="text-cyan-500 text-sm font-medium">Analyze →</span>
      </router-link>
    </div>

    <!-- Recent Activities -->
    <div class="bg-slate-800 border border-slate-700 rounded-lg p-6">
      <h2 class="text-xl font-bold text-white mb-4">Recent Activities</h2>
      <p class="text-slate-400">No activities yet. Start by creating your first assessment.</p>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '@/stores/authStore'

const authStore = useAuthStore()
const currentUser = computed(() => authStore.currentUser)
</script>
