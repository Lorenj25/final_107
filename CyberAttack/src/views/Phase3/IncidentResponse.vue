<!-- src/views/Phase3/IncidentResponse.vue -->
<template>
  <div>
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-white mb-2">Incident Response</h1>
      <p class="text-slate-400">Phase 3: Purple Team - Detect, respond, and recover from incidents</p>
    </div>

    <div class="grid md:grid-cols-2 gap-6 mb-8">
      <!-- Current Incidents -->
      <div class="bg-slate-800 border border-slate-700 rounded-lg p-6">
        <h2 class="text-xl font-bold text-white mb-4">🚨 Active Incidents</h2>
        <div class="space-y-3">
          <div v-for="incident in activeIncidents" :key="incident.id" class="bg-slate-700 rounded p-4 border-l-4" :class="getSeverityBorder(incident.severity)">
            <div class="flex justify-between items-start mb-2">
              <p class="text-white font-medium">{{ incident.title }}</p>
              <span :class="getSeverityColor(incident.severity)" class="text-xs px-2 py-1 rounded">
                {{ incident.severity }}
              </span>
            </div>
            <p class="text-slate-400 text-sm">{{ incident.description }}</p>
            <div class="text-xs text-slate-500 mt-2">Detected: {{ incident.detected }}</div>
          </div>
        </div>
        <button @click="showIncidentForm = true" class="mt-4 w-full bg-purple-600 text-white py-2 rounded hover:bg-purple-700 transition text-sm">
          + Report Incident
        </button>
      </div>

      <!-- Response Metrics -->
      <div class="bg-slate-800 border border-slate-700 rounded-lg p-6">
        <h2 class="text-xl font-bold text-white mb-4">📊 Response Metrics</h2>
        <div class="space-y-4">
          <div>
            <div class="flex justify-between mb-2">
              <span class="text-slate-400">Avg Response Time</span>
              <span class="text-cyan-400 font-bold">14 min</span>
            </div>
            <div class="w-full bg-slate-700 rounded h-2">
              <div class="bg-cyan-500 h-2 rounded" style="width: 65%"></div>
            </div>
          </div>
          <div>
            <div class="flex justify-between mb-2">
              <span class="text-slate-400">Resolution Rate</span>
              <span class="text-green-400 font-bold">89%</span>
            </div>
            <div class="w-full bg-slate-700 rounded h-2">
              <div class="bg-green-500 h-2 rounded" style="width: 89%"></div>
            </div>
          </div>
          <div>
            <div class="flex justify-between mb-2">
              <span class="text-slate-400">MTTR (Mean Time to Resolve)</span>
              <span class="text-blue-400 font-bold">4.2 hours</span>
            </div>
            <div class="w-full bg-slate-700 rounded h-2">
              <div class="bg-blue-500 h-2 rounded" style="width: 75%"></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Incident Timeline -->
    <div class="bg-slate-800 border border-slate-700 rounded-lg p-6 mb-8">
      <h2 class="text-xl font-bold text-white mb-4">📅 Incident Timeline</h2>
      <div class="space-y-4">
        <div v-for="event in timeline" :key="event.id" class="flex gap-4">
          <div class="w-2 h-16 bg-gradient-to-b from-purple-500 to-transparent rounded"></div>
          <div class="pb-4">
            <p class="text-white font-medium">{{ event.time }}</p>
            <p class="text-slate-400 text-sm">{{ event.action }}</p>
            <p class="text-slate-500 text-xs mt-1">{{ event.details }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Response Procedures -->
    <div class="bg-slate-800 border border-slate-700 rounded-lg p-6 mb-8">
      <h2 class="text-xl font-bold text-white mb-4">⚙️ Response Procedures</h2>
      <div class="space-y-3">
        <div v-for="proc in procedures" :key="proc.id" class="bg-slate-700 rounded p-4">
          <div class="flex justify-between items-start mb-2">
            <p class="text-white font-medium">{{ proc.name }}</p>
            <span class="bg-purple-600/20 text-purple-400 px-2 py-1 rounded text-xs">{{ proc.phase }}</span>
          </div>
          <p class="text-slate-400 text-sm">{{ proc.description }}</p>
          <div class="text-xs text-slate-500 mt-2">Owner: {{ proc.owner }}</div>
        </div>
      </div>
    </div>

    <!-- Action Buttons -->
    <div class="flex gap-4">
      <button class="bg-purple-600 text-white px-6 py-2 rounded hover:bg-purple-700 transition">
        Start Response
      </button>
      <button @click="$router.back()" class="bg-slate-700 text-white px-6 py-2 rounded hover:bg-slate-600 transition">
        Back
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const showIncidentForm = ref(false)

const activeIncidents = ref([
  { id: 1, title: 'Suspicious Login Activity', description: 'Multiple failed login attempts from external IP', severity: 'HIGH', detected: '2024-01-08 14:32' },
  { id: 2, title: 'Unusual Network Traffic', description: 'Data exfiltration detected on port 443', severity: 'CRITICAL', detected: '2024-01-08 13:45' },
  { id: 3, title: 'Configuration Change Alert', description: 'Unauthorized firewall rule modification', severity: 'MEDIUM', detected: '2024-01-08 12:10' }
])

const timeline = ref([
  { id: 1, time: '14:32', action: 'Incident Detected', details: 'SIEM alert triggered for suspicious activity' },
  { id: 2, time: '14:35', action: 'Triage & Classification', details: 'Incident classified as HIGH priority' },
  { id: 3, time: '14:40', action: 'Incident Response Team Assembled', details: 'Soc, Network, Security teams engaged' },
  { id: 4, time: '14:55', action: 'Initial Investigation', details: 'Source IP identified and contained' },
  { id: 5, time: '15:30', action: 'Containment Achieved', details: 'Threat isolated, no lateral movement detected' },
  { id: 6, time: '16:00', action: 'Evidence Collection', details: 'Logs and artifacts collected for analysis' }
])

const procedures = ref([
  { id: 1, name: 'Preparation & Prevention', phase: 'Preparation', description: 'Establish IR team, tools, and procedures', owner: 'Security Manager' },
  { id: 2, name: 'Detection & Analysis', phase: 'Detection', description: 'Identify and analyze potential security incidents', owner: 'SOC Team' },
  { id: 3, name: 'Containment & Eradication', phase: 'Response', description: 'Contain threat and remove malicious artifacts', owner: 'Incident Commander' },
  { id: 4, name: 'Recovery & Post-Incident', phase: 'Recovery', description: 'Restore systems and conduct lessons learned', owner: 'Operations Team' }
])

const getSeverityColor = (severity) => {
  const colors = {
    'CRITICAL': 'bg-red-600 text-white',
    'HIGH': 'bg-orange-600 text-white',
    'MEDIUM': 'bg-yellow-600 text-white',
    'LOW': 'bg-green-600 text-white'
  }
  return colors[severity] || 'bg-slate-600 text-white'
}

const getSeverityBorder = (severity) => {
  const borders = {
    'CRITICAL': 'border-red-500',
    'HIGH': 'border-orange-500',
    'MEDIUM': 'border-yellow-500',
    'LOW': 'border-green-500'
  }
  return borders[severity] || 'border-slate-500'
}
</script>
