<!-- src/views/Phase1/AssetInventory.vue -->
<template>
  <div>
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-white mb-2">Asset Inventory</h1>
      <p class="text-slate-400">Phase 1: Blue Team - Document and track all organizational assets</p>
    </div>

    <div class="bg-slate-800 border border-slate-700 rounded-lg p-6 mb-8">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-xl font-bold text-white">📦 Assets</h2>
        <button @click="showAddForm = true" class="bg-cyan-600 text-white px-4 py-2 rounded hover:bg-cyan-700 transition">
          + Add Asset
        </button>
      </div>

      <div class="grid gap-4">
        <div v-for="asset in assets" :key="asset.id" class="bg-slate-700 rounded p-4 border border-slate-600 hover:border-cyan-500 transition">
          <div class="flex justify-between items-start mb-2">
            <div>
              <p class="text-white font-bold">{{ asset.name }}</p>
              <p class="text-slate-400 text-sm">{{ asset.type }}</p>
            </div>
            <span class="bg-cyan-600/20 text-cyan-400 px-2 py-1 rounded text-xs">{{ asset.criticality }}</span>
          </div>
          <div class="grid grid-cols-2 gap-4 text-sm mt-3">
            <div>
              <p class="text-slate-500">Owner</p>
              <p class="text-slate-200">{{ asset.owner }}</p>
            </div>
            <div>
              <p class="text-slate-500">Location</p>
              <p class="text-slate-200">{{ asset.location }}</p>
            </div>
            <div>
              <p class="text-slate-500">Status</p>
              <p class="text-slate-200">{{ asset.status }}</p>
            </div>
            <div>
              <p class="text-slate-500">Last Updated</p>
              <p class="text-slate-200">{{ asset.updated }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Asset Categories -->
    <div class="grid md:grid-cols-3 gap-4 mb-8">
      <div class="bg-slate-800 border border-slate-700 rounded-lg p-6 text-center">
        <p class="text-3xl font-bold text-cyan-400">{{ assetCounts.servers }}</p>
        <p class="text-slate-400">Servers</p>
      </div>
      <div class="bg-slate-800 border border-slate-700 rounded-lg p-6 text-center">
        <p class="text-3xl font-bold text-cyan-400">{{ assetCounts.databases }}</p>
        <p class="text-slate-400">Databases</p>
      </div>
      <div class="bg-slate-800 border border-slate-700 rounded-lg p-6 text-center">
        <p class="text-3xl font-bold text-cyan-400">{{ assetCounts.applications }}</p>
        <p class="text-slate-400">Applications</p>
      </div>
    </div>

    <!-- Action Buttons -->
    <div class="flex gap-4">
      <button class="bg-cyan-600 text-white px-6 py-2 rounded hover:bg-cyan-700 transition">
        Export Inventory
      </button>
      <button @click="$router.back()" class="bg-slate-700 text-white px-6 py-2 rounded hover:bg-slate-600 transition">
        Back
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const showAddForm = ref(false)

const assets = ref([
  { id: 1, name: 'Web Server 01', type: 'Server', criticality: 'CRITICAL', owner: 'John Doe', location: 'Data Center A', status: 'Active', updated: '2024-01-08' },
  { id: 2, name: 'PostgreSQL DB', type: 'Database', criticality: 'CRITICAL', owner: 'Jane Smith', location: 'Data Center A', status: 'Active', updated: '2024-01-08' },
  { id: 3, name: 'API Gateway', type: 'Application', criticality: 'HIGH', owner: 'Dev Team', location: 'Cloud', status: 'Active', updated: '2024-01-07' },
  { id: 4, name: 'VPN Server', type: 'Network', criticality: 'HIGH', owner: 'Network Team', location: 'Data Center B', status: 'Active', updated: '2024-01-06' },
  { id: 5, name: 'Backup Storage', type: 'Storage', criticality: 'MEDIUM', owner: 'Ops Team', location: 'Offsite', status: 'Active', updated: '2024-01-08' }
])

const assetCounts = ref({
  servers: 2,
  databases: 1,
  applications: 2
})
</script>
