<!-- src/views/Phase1/SecurityControls.vue -->
<template>
  <div>
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-white mb-2">Security Controls</h1>
      <p class="text-slate-400">Phase 1: Blue Team - Implement and track security controls</p>
    </div>

    <div class="grid md:grid-cols-4 gap-4 mb-8">
      <div class="bg-slate-800 border border-slate-700 rounded-lg p-4 text-center">
        <p class="text-2xl font-bold text-green-400">{{ controlStats.implemented }}</p>
        <p class="text-slate-400 text-sm">Implemented</p>
      </div>
      <div class="bg-slate-800 border border-slate-700 rounded-lg p-4 text-center">
        <p class="text-2xl font-bold text-yellow-400">{{ controlStats.inProgress }}</p>
        <p class="text-slate-400 text-sm">In Progress</p>
      </div>
      <div class="bg-slate-800 border border-slate-700 rounded-lg p-4 text-center">
        <p class="text-2xl font-bold text-red-400">{{ controlStats.planned }}</p>
        <p class="text-slate-400 text-sm">Planned</p>
      </div>
      <div class="bg-slate-800 border border-slate-700 rounded-lg p-4 text-center">
        <p class="text-2xl font-bold text-cyan-400">{{ Math.round(controlStats.coverage) }}%</p>
        <p class="text-slate-400 text-sm">Coverage</p>
      </div>
    </div>

    <!-- Controls by Category -->
    <div class="space-y-6 mb-8">
      <div v-for="category in controlCategories" :key="category.id" class="bg-slate-800 border border-slate-700 rounded-lg p-6">
        <h3 class="text-lg font-bold text-white mb-4">{{ category.icon }} {{ category.name }}</h3>
        <div class="space-y-3">
          <div v-for="control in category.controls" :key="control.id" class="bg-slate-700 rounded p-4 border-l-4" :class="getStatusColor(control.status)">
            <div class="flex justify-between items-start">
              <div>
                <p class="text-white font-medium">{{ control.name }}</p>
                <p class="text-slate-400 text-sm mt-1">{{ control.description }}</p>
              </div>
              <span :class="getStatusBadge(control.status)" class="text-xs px-2 py-1 rounded">
                {{ control.status }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Control Implementation Roadmap -->
    <div class="bg-slate-800 border border-slate-700 rounded-lg p-6 mb-8">
      <h2 class="text-xl font-bold text-white mb-4">📅 Implementation Roadmap</h2>
      <div class="space-y-3">
        <div v-for="item in roadmap" :key="item.id" class="bg-slate-700 rounded p-3">
          <div class="flex justify-between items-start">
            <div>
              <p class="text-white font-medium">{{ item.control }}</p>
              <p class="text-slate-400 text-sm">{{ item.timeline }}</p>
            </div>
            <div class="w-24 bg-slate-600 rounded-full h-2">
              <div class="bg-cyan-500 h-2 rounded-full" :style="{ width: item.progress + '%' }"></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Action Buttons -->
    <div class="flex gap-4">
      <button class="bg-cyan-600 text-white px-6 py-2 rounded hover:bg-cyan-700 transition">
        Add Control
      </button>
      <button @click="$router.back()" class="bg-slate-700 text-white px-6 py-2 rounded hover:bg-slate-600 transition">
        Back
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const controlStats = ref({
  implemented: 12,
  inProgress: 5,
  planned: 8,
  coverage: 75
})

const controlCategories = ref([
  {
    id: 1,
    name: 'Access Control',
    icon: '🔐',
    controls: [
      { id: 1, name: 'Multi-Factor Authentication', description: 'MFA enabled for all admin accounts', status: 'Implemented' },
      { id: 2, name: 'Role-Based Access Control', description: 'RBAC implemented across applications', status: 'Implemented' },
      { id: 3, name: 'Privileged Access Management', description: 'PAM solution being evaluated', status: 'In Progress' }
    ]
  },
  {
    id: 2,
    name: 'Network Security',
    icon: '🌐',
    controls: [
      { id: 4, name: 'Firewall Configuration', description: 'Stateful firewalls deployed', status: 'Implemented' },
      { id: 5, name: 'VPN Setup', description: 'Site-to-site VPN configured', status: 'Implemented' },
      { id: 6, name: 'Intrusion Detection', description: 'IDS implementation planned', status: 'Planned' }
    ]
  },
  {
    id: 3,
    name: 'Data Protection',
    icon: '🛡️',
    controls: [
      { id: 7, name: 'Data Encryption', description: 'Encryption at rest and in transit', status: 'Implemented' },
      { id: 8, name: 'Data Loss Prevention', description: 'DLP tools being deployed', status: 'In Progress' },
      { id: 9, name: 'Backup & Recovery', description: 'Automated backup strategy', status: 'Implemented' }
    ]
  }
])

const roadmap = ref([
  { id: 1, control: 'Deploy EDR Solution', timeline: 'Q1 2024', progress: 45 },
  { id: 2, control: 'Implement SIEM', timeline: 'Q2 2024', progress: 30 },
  { id: 3, control: 'Security Awareness Training', timeline: 'Q1-Q2 2024', progress: 60 },
  { id: 4, control: 'Vulnerability Scanning', timeline: 'Q1 2024', progress: 85 }
])

const getStatusColor = (status) => {
  const colors = {
    'Implemented': 'border-green-500',
    'In Progress': 'border-yellow-500',
    'Planned': 'border-blue-500'
  }
  return colors[status] || 'border-slate-500'
}

const getStatusBadge = (status) => {
  const badges = {
    'Implemented': 'bg-green-600 text-white',
    'In Progress': 'bg-yellow-600 text-white',
    'Planned': 'bg-blue-600 text-white'
  }
  return badges[status] || 'bg-slate-600 text-white'
}
</script>
