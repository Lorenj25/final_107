// src/router/index.js
import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/authStore'

import Home from '../views/Home.vue'
import SignIn from '../views/SignIn.vue'
import SignUp from '../views/SignUp.vue'
import Dashboard from '../views/Dashboard.vue'

// Phase 1 Components
import RiskAssessment from '../views/Phase1/RiskAssessment.vue'
import AssetInventory from '../views/Phase1/AssetInventory.vue'
import SecurityControls from '../views/Phase1/SecurityControls.vue'

// Phase 2 Components
import PenetrationTest from '../views/Phase2/PenetrationTest.vue'
import VulnerabilityScanner from '../views/Phase2/VulnerabilityScanner.vue'

// Phase 3 Components
import IncidentResponse from '../views/Phase3/IncidentResponse.vue'
import ComplianceAnalysis from '../views/Phase3/ComplianceAnalysis.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home,
    meta: { requiresAuth: false }
  },
  {
    path: '/signin',
    name: 'SignIn',
    component: SignIn,
    meta: { requiresAuth: false }
  },
  {
    path: '/signup',
    name: 'SignUp',
    component: SignUp,
    meta: { requiresAuth: false }
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: Dashboard,
    meta: { requiresAuth: true }
  },
  // Phase 1 Routes
  {
    path: '/phase1/risk-assessment',
    name: 'RiskAssessment',
    component: RiskAssessment,
    meta: { requiresAuth: true, phase: 1 }
  },
  {
    path: '/phase1/asset-inventory',
    name: 'AssetInventory',
    component: AssetInventory,
    meta: { requiresAuth: true, phase: 1 }
  },
  {
    path: '/phase1/security-controls',
    name: 'SecurityControls',
    component: SecurityControls,
    meta: { requiresAuth: true, phase: 1 }
  },
  // Phase 2 Routes
  {
    path: '/phase2/penetration-test',
    name: 'PenetrationTest',
    component: PenetrationTest,
    meta: { requiresAuth: true, phase: 2 }
  },
  {
    path: '/phase2/vulnerability-scanner',
    name: 'VulnerabilityScanner',
    component: VulnerabilityScanner,
    meta: { requiresAuth: true, phase: 2 }
  },
  // Phase 3 Routes
  {
    path: '/phase3/incident-response',
    name: 'IncidentResponse',
    component: IncidentResponse,
    meta: { requiresAuth: true, phase: 3 }
  },
  {
    path: '/phase3/compliance-analysis',
    name: 'ComplianceAnalysis',
    component: ComplianceAnalysis,
    meta: { requiresAuth: true, phase: 3 }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Navigation Guard
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth)

  if (requiresAuth && !authStore.isAuthenticated) {
    next('/signin')
  } else if ((to.path === '/signin' || to.path === '/signup') && authStore.isAuthenticated) {
    next('/dashboard')
  } else {
    next()
  }
})

export default router
