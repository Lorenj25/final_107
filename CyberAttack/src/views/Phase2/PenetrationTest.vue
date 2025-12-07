<!-- src/views/Phase2/PenetrationTest.vue -->
<template>
  <div>
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-white mb-2">Penetration Testing</h1>
      <p class="text-slate-400">Phase 2: Red Team - Execute and document security tests</p>
    </div>

    <div class="grid md:grid-cols-2 gap-6 mb-8">
      <!-- Test Execution -->
      <div class="bg-slate-800 border border-slate-700 rounded-lg p-6">
        <h2 class="text-xl font-bold text-white mb-4">🎯 Active Tests</h2>
        <div class="space-y-3">
          <div v-for="test in activeTests" :key="test.id" class="bg-slate-700 rounded p-4">
            <div class="flex justify-between items-start mb-2">
              <p class="text-white font-medium">{{ test.name }}</p>
              <span :class="getTestStatusColor(test.status)" class="text-xs px-2 py-1 rounded">
                {{ test.status }}
              </span>
            </div>
            <p class="text-slate-400 text-sm">{{ test.target }}</p>
            <div class="mt-2">
              <div class="w-full bg-slate-600 rounded-full h-2">
                <div class="bg-red-500 h-2 rounded-full" :style="{ width: test.progress + '%' }"></div>
              </div>
            </div>
          </div>
        </div>
        <button @click="showTestForm = true" class="mt-4 w-full bg-red-600 text-white py-2 rounded hover:bg-red-700 transition text-sm">
          + Start New Test
        </button>
      </div>

      <!-- Vulnerabilities Found -->
      <div class="bg-slate-800 border border-slate-700 rounded-lg p-6">
        <h2 class="text-xl font-bold text-white mb-4">🔴 Findings</h2>
        <div class="space-y-2">
          <div class="flex justify-between items-center p-2 bg-slate-700/50 rounded">
            <span class="text-slate-300">Critical</span>
            <span class="bg-red-600 text-white px-2 py-1 rounded text-sm font-bold">{{ findingCounts.critical }}</span>
          </div>
          <div class="flex justify-between items-center p-2 bg-slate-700/50 rounded">
            <span class="text-slate-300">High</span>
            <span class="bg-orange-600 text-white px-2 py-1 rounded text-sm font-bold">{{ findingCounts.high }}</span>
          </div>
          <div class="flex justify-between items-center p-2 bg-slate-700/50 rounded">
            <span class="text-slate-300">Medium</span>
            <span class="bg-yellow-600 text-white px-2 py-1 rounded text-sm font-bold">{{ findingCounts.medium }}</span>
          </div>
          <div class="flex justify-between items-center p-2 bg-slate-700/50 rounded">
            <span class="text-slate-300">Low</span>
            <span class="bg-green-600 text-white px-2 py-1 rounded text-sm font-bold">{{ findingCounts.low }}</span>
          </div>
        </div>
        <button class="mt-4 w-full bg-red-600 text-white py-2 rounded hover:bg-red-700 transition text-sm">
          View All Findings
        </button>
      </div>
    </div>

    <!-- Detailed Results -->
    <div class="bg-slate-800 border border-slate-700 rounded-lg p-6 mb-8">
      <h2 class="text-xl font-bold text-white mb-4">📋 Test Results</h2>
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-slate-700">
              <th class="text-left py-2 px-4 text-slate-300">Test Name</th>
              <th class="text-left py-2 px-4 text-slate-300">Target</th>
              <th class="text-left py-2 px-4 text-slate-300">Type</th>
              <th class="text-left py-2 px-4 text-slate-300">Result</th>
              <th class="text-left py-2 px-4 text-slate-300">Date</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="result in testResults" :key="result.id" class="border-b border-slate-700 hover:bg-slate-700/50">
              <td class="py-2 px-4 text-slate-300">{{ result.name }}</td>
              <td class="py-2 px-4 text-slate-300">{{ result.target }}</td>
              <td class="py-2 px-4 text-slate-300">{{ result.type }}</td>
              <td class="py-2 px-4">
                <span :class="getResultColor(result.result)" class="px-2 py-1 rounded text-xs font-medium">
                  {{ result.result }}
                </span>
              </td>
              <td class="py-2 px-4 text-slate-300">{{ result.date }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- MITRE ATT&CK Coverage -->
    <div class="bg-slate-800 border border-slate-700 rounded-lg p-6 mb-8">
      <h2 class="text-xl font-bold text-white mb-4">⚔️ MITRE ATT&CK Tactics Covered</h2>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-2">
        <div v-for="tactic in mitreTactics" :key="tactic" class="bg-slate-700 rounded p-2 text-center text-xs text-slate-300">
          {{ tactic }}
        </div>
      </div>
    </div>

    <!-- Action Buttons -->
    <div class="flex gap-4">
      <button class="bg-red-600 text-white px-6 py-2 rounded hover:bg-red-700 transition">
        Generate Report
      </button>
      <button @click="$router.back()" class="bg-slate-700 text-white px-6 py-2 rounded hover:bg-slate-600 transition">
        Back
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const showTestForm = ref(false)

const activeTests = ref([
  { id: 1, name: 'SQL Injection Scan', target: 'Web App - Login', status: 'Running', progress: 65 },
  { id: 2, name: 'Network Recon', target: '192.168.1.0/24', status: 'Completed', progress: 100 },
  { id: 3, name: 'Brute Force Test', target: 'SSH Service', status: 'Scheduled', progress: 0 }
])

const findingCounts = ref({
  critical: 2,
  high: 5,
  medium: 12,
  low: 8
})

const testResults = ref([
  { id: 1, name: 'SQL Injection - Login', target: 'Web App', type: 'Injection', result: 'VULNERABLE', date: '2024-01-08' },
  { id: 2, name: 'XSS - Search Box', target: 'Web App', type: 'XSS', result: 'VULNERABLE', date: '2024-01-08' },
  { id: 3, name: 'CSRF Token', target: 'Web App', type: 'CSRF', result: 'PROTECTED', date: '2024-01-07' },
  { id: 4, name: 'Default Credentials', target: 'Admin Panel', type: 'Auth', result: 'VULNERABLE', date: '2024-01-07' }
])

const mitreTactics = ref([
  'Reconnaissance',
  'Resource Development',
  'Initial Access',
  'Execution',
  'Persistence',
  'Privilege Escalation',
  'Defense Evasion',
  'Credential Access'
])

const getTestStatusColor = (status) => {
  const colors = {
    'Running': 'bg-yellow-600',
    'Completed': 'bg-green-600',
    'Scheduled': 'bg-blue-600'
  }
  return colors[status] || 'bg-slate-600'
}

const getResultColor = (result) => {
  const colors = {
    'VULNERABLE': 'bg-red-600 text-white',
    'PROTECTED': 'bg-green-600 text-white',
    'UNKNOWN': 'bg-yellow-600 text-white'
  }
  return colors[result] || 'bg-slate-600 text-white'
}
</script>
