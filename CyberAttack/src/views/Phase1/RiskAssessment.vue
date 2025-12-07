<!-- src/views/Phase1/RiskAssessment.vue -->
<template>
  <div>
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-white mb-2">Risk Assessment</h1>
      <p class="text-slate-400">Phase 1: Blue Team - Identify and assess security risks</p>
    </div>

    <div class="grid md:grid-cols-2 gap-6 mb-8">
      <!-- Threats -->
      <div class="bg-slate-800 border border-slate-700 rounded-lg p-6">
        <h2 class="text-xl font-bold text-white mb-4">🎯 Identified Threats</h2>
        <div class="space-y-3">
          <div v-for="threat in threats" :key="threat.id" class="bg-slate-700 rounded p-3">
            <div class="flex justify-between items-start">
              <div>
                <p class="text-white font-medium">{{ threat.name }}</p>
                <p class="text-slate-400 text-sm">Likelihood: <span class="text-yellow-500">{{ threat.likelihood }}</span></p>
              </div>
              <span class="bg-red-600 text-white text-xs px-2 py-1 rounded">{{ threat.severity }}</span>
            </div>
          </div>
        </div>
        <button @click="showThreatForm = true" class="mt-4 w-full bg-cyan-600 text-white py-2 rounded hover:bg-cyan-700 transition text-sm">
          + Add Threat
        </button>
      </div>

      <!-- Vulnerabilities -->
      <div class="bg-slate-800 border border-slate-700 rounded-lg p-6">
        <h2 class="text-xl font-bold text-white mb-4">🔓 Vulnerabilities</h2>
        <div class="space-y-3">
          <div v-for="vuln in vulnerabilities" :key="vuln.id" class="bg-slate-700 rounded p-3">
            <div class="flex justify-between items-start">
              <div>
                <p class="text-white font-medium">{{ vuln.name }}</p>
                <p class="text-slate-400 text-sm">Impact: <span class="text-red-500">{{ vuln.cvss }}</span></p>
              </div>
              <span class="bg-orange-600 text-white text-xs px-2 py-1 rounded">{{ vuln.type }}</span>
            </div>
          </div>
        </div>
        <button @click="showVulnForm = true" class="mt-4 w-full bg-cyan-600 text-white py-2 rounded hover:bg-cyan-700 transition text-sm">
          + Add Vulnerability
        </button>
      </div>
    </div>

    <!-- Risk Matrix -->
    <div class="bg-slate-800 border border-slate-700 rounded-lg p-6 mb-8">
      <h2 class="text-xl font-bold text-white mb-4">📊 Risk Matrix</h2>
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-slate-700">
              <th class="text-left py-2 px-4 text-slate-300">Asset</th>
              <th class="text-left py-2 px-4 text-slate-300">Threat</th>
              <th class="text-left py-2 px-4 text-slate-300">Risk Score</th>
              <th class="text-left py-2 px-4 text-slate-300">Priority</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="risk in riskMatrix" :key="risk.id" class="border-b border-slate-700 hover:bg-slate-700/50">
              <td class="py-2 px-4 text-slate-300">{{ risk.asset }}</td>
              <td class="py-2 px-4 text-slate-300">{{ risk.threat }}</td>
              <td class="py-2 px-4 text-slate-300">{{ risk.score }}</td>
              <td class="py-2 px-4">
                <span :class="getPriorityColor(risk.priority)" class="px-2 py-1 rounded text-xs font-medium">
                  {{ risk.priority }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Action Buttons -->
    <div class="flex gap-4">
      <button class="bg-cyan-600 text-white px-6 py-2 rounded hover:bg-cyan-700 transition">
        Save Assessment
      </button>
      <button @click="$router.back()" class="bg-slate-700 text-white px-6 py-2 rounded hover:bg-slate-600 transition">
        Back
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const showThreatForm = ref(false)
const showVulnForm = ref(false)

const threats = ref([
  { id: 1, name: 'SQL Injection', likelihood: 'High', severity: 'CRITICAL' },
  { id: 2, name: 'Brute Force Attack', likelihood: 'Medium', severity: 'HIGH' },
  { id: 3, name: 'DDoS Attack', likelihood: 'Medium', severity: 'HIGH' }
])

const vulnerabilities = ref([
  { id: 1, name: 'Unpatched Dependencies', type: 'Code', cvss: '8.2' },
  { id: 2, name: 'Weak SSH Configuration', type: 'Config', cvss: '7.5' },
  { id: 3, name: 'Missing Input Validation', type: 'Code', cvss: '7.1' }
])

const riskMatrix = ref([
  { id: 1, asset: 'Web Server', threat: 'SQL Injection', score: 720, priority: 'CRITICAL' },
  { id: 2, asset: 'Database', threat: 'Brute Force', score: 480, priority: 'HIGH' },
  { id: 3, asset: 'Network', threat: 'DDoS', score: 240, priority: 'MEDIUM' }
])

const getPriorityColor = (priority) => {
  const colors = {
    CRITICAL: 'bg-red-600 text-white',
    HIGH: 'bg-orange-600 text-white',
    MEDIUM: 'bg-yellow-600 text-white',
    LOW: 'bg-green-600 text-white'
  }
  return colors[priority] || 'bg-slate-600 text-white'
}
</script>
