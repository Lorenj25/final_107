<!-- src/views/Phase3/ComplianceAnalysis.vue -->
<template>
  <div>
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-white mb-2">Compliance & Analysis</h1>
      <p class="text-slate-400">Phase 3: Purple Team - Analyze findings and ensure compliance</p>
    </div>

    <!-- Compliance Status -->
    <div class="grid md:grid-cols-2 gap-6 mb-8">
      <!-- Framework Compliance -->
      <div class="bg-slate-800 border border-slate-700 rounded-lg p-6">
        <h2 class="text-xl font-bold text-white mb-4">🏛️ Framework Compliance</h2>
        <div class="space-y-3">
          <div v-for="framework in frameworks" :key="framework.id" class="bg-slate-700 rounded p-4">
            <div class="flex justify-between items-center mb-2">
              <p class="text-white font-medium">{{ framework.name }}</p>
              <span :class="getComplianceColor(framework.compliance)" class="text-xs px-2 py-1 rounded font-bold">
                {{ framework.compliance }}%
              </span>
            </div>
            <div class="w-full bg-slate-600 rounded-full h-2">
              <div class="bg-gradient-to-r from-cyan-500 to-purple-500 h-2 rounded-full" :style="{ width: framework.compliance + '%' }"></div>
            </div>
            <p class="text-slate-400 text-xs mt-2">{{ framework.requirements }} requirements</p>
          </div>
        </div>
      </div>

      <!-- Risk Assessment -->
      <div class="bg-slate-800 border border-slate-700 rounded-lg p-6">
        <h2 class="text-xl font-bold text-white mb-4">📊 Risk Summary</h2>
        <div class="space-y-2">
          <div class="flex justify-between items-center p-2 bg-slate-700/50 rounded">
            <span class="text-slate-300">Critical Risks</span>
            <span class="bg-red-600 text-white px-3 py-1 rounded font-bold">3</span>
          </div>
          <div class="flex justify-between items-center p-2 bg-slate-700/50 rounded">
            <span class="text-slate-300">High Risks</span>
            <span class="bg-orange-600 text-white px-3 py-1 rounded font-bold">8</span>
          </div>
          <div class="flex justify-between items-center p-2 bg-slate-700/50 rounded">
            <span class="text-slate-300">Medium Risks</span>
            <span class="bg-yellow-600 text-white px-3 py-1 rounded font-bold">15</span>
          </div>
          <div class="flex justify-between items-center p-2 bg-slate-700/50 rounded">
            <span class="text-slate-300">Low Risks</span>
            <span class="bg-green-600 text-white px-3 py-1 rounded font-bold">12</span>
          </div>
          <div class="mt-4 pt-4 border-t border-slate-600">
            <p class="text-slate-400 text-sm">Overall Risk Score: <span class="text-red-400 font-bold">6.8/10</span></p>
          </div>
        </div>
      </div>
    </div>

    <!-- Findings by Category -->
    <div class="bg-slate-800 border border-slate-700 rounded-lg p-6 mb-8">
      <h2 class="text-xl font-bold text-white mb-4">🎯 Findings by Category</h2>
      <div class="space-y-3">
        <div v-for="category in findings" :key="category.id" class="bg-slate-700 rounded p-4">
          <div class="flex justify-between items-start mb-3">
            <div>
              <p class="text-white font-medium">{{ category.category }}</p>
              <p class="text-slate-400 text-sm">{{ category.count }} findings</p>
            </div>
            <div class="text-right">
              <p class="text-sm font-medium" :class="getStatusClass(category.status)">{{ category.status }}</p>
              <p class="text-xs text-slate-400">{{ category.percentage }}% resolved</p>
            </div>
          </div>
          <div class="w-full bg-slate-600 rounded-full h-2">
            <div class="bg-cyan-500 h-2 rounded-full" :style="{ width: category.percentage + '%' }"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Recommendations -->
    <div class="bg-slate-800 border border-slate-700 rounded-lg p-6 mb-8">
      <h2 class="text-xl font-bold text-white mb-4">💡 Recommendations</h2>
      <div class="space-y-3">
        <div v-for="rec in recommendations" :key="rec.id" class="bg-slate-700 rounded p-4 border-l-4 border-purple-500">
          <div class="flex justify-between items-start mb-2">
            <p class="text-white font-medium">{{ rec.title }}</p>
            <span :class="getImpactColor(rec.impact)" class="text-xs px-2 py-1 rounded">{{ rec.impact }}</span>
          </div>
          <p class="text-slate-400 text-sm mb-2">{{ rec.description }}</p>
          <div class="flex gap-2 text-xs">
            <span class="bg-slate-600 text-slate-300 px-2 py-1 rounded">{{ rec.timeline }}</span>
            <span class="bg-slate-600 text-slate-300 px-2 py-1 rounded">{{ rec.effort }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Action Buttons -->
    <div class="flex gap-4">
      <button class="bg-purple-600 text-white px-6 py-2 rounded hover:bg-purple-700 transition">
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

const frameworks = ref([
  { id: 1, name: 'NIST Cybersecurity Framework', compliance: 78, requirements: 22 },
  { id: 2, name: 'CIS Critical Security Controls', compliance: 82, requirements: 18 },
  { id: 3, name: 'OWASP Top 10', compliance: 65, requirements: 10 },
  { id: 4, name: 'ISO 27001', compliance: 71, requirements: 32 }
])

const findings = ref([
  { id: 1, category: 'Access Control', count: 12, status: 'Partial', percentage: 42 },
  { id: 2, category: 'Data Protection', count: 8, status: 'In Progress', percentage: 65 },
  { id: 3, category: 'Incident Response', count: 5, status: 'Compliant', percentage: 88 },
  { id: 4, category: 'Security Awareness', count: 6, status: 'Planned', percentage: 15 },
  { id: 5, category: 'Network Security', count: 10, status: 'Partial', percentage: 55 }
])

const recommendations = ref([
  { id: 1, title: 'Implement Multi-Factor Authentication', description: 'Enable MFA for all user accounts, especially privileged accounts', impact: 'HIGH', timeline: 'Q1 2024', effort: 'Medium' },
  { id: 2, title: 'Deploy SIEM Solution', description: 'Centralize security monitoring and incident detection', impact: 'CRITICAL', timeline: 'Q1-Q2 2024', effort: 'High' },
  { id: 3, title: 'Conduct Security Awareness Training', description: 'Annual mandatory training for all staff', impact: 'MEDIUM', timeline: 'Ongoing', effort: 'Low' },
  { id: 4, title: 'Patch Management Program', description: 'Establish automated patching for critical systems', impact: 'HIGH', timeline: 'Q2 2024', effort: 'Medium' },
  { id: 5, title: 'Disaster Recovery Plan', description: 'Create and test comprehensive DR procedures', impact: 'CRITICAL', timeline: 'Q1 2024', effort: 'High' }
])

const getComplianceColor = (compliance) => {
  if (compliance >= 80) return 'bg-green-600 text-white'
  if (compliance >= 60) return 'bg-yellow-600 text-white'
  return 'bg-red-600 text-white'
}

const getStatusClass = (status) => {
  const classes = {
    'Compliant': 'text-green-400',
    'Partial': 'text-yellow-400',
    'In Progress': 'text-cyan-400',
    'Planned': 'text-purple-400'
  }
  return classes[status] || 'text-slate-400'
}

const getImpactColor = (impact) => {
  const colors = {
    'CRITICAL': 'bg-red-600 text-white',
    'HIGH': 'bg-orange-600 text-white',
    'MEDIUM': 'bg-yellow-600 text-white'
  }
  return colors[impact] || 'bg-slate-600 text-white'
}
</script>
