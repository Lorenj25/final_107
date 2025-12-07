// src/config/supabase.js
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co'
const supabaseKey = import.meta.env.VITE_SUPABASE_KEY || 'your-anon-key'

export const supabase = createClient(supabaseUrl, supabaseKey)

// Helper functions for database operations
export const db = {
  // Phase 1: Blue Team
  async createRiskAssessment(data) {
    const { data: result, error } = await supabase
      .from('risk_assessments')
      .insert([data])
      .select()
    if (error) throw error
    return result
  },

  async getRiskAssessments(userId) {
    const { data, error } = await supabase
      .from('risk_assessments')
      .select('*')
      .eq('user_id', userId)
    if (error) throw error
    return data
  },

  async updateRiskAssessment(id, data) {
    const { data: result, error } = await supabase
      .from('risk_assessments')
      .update(data)
      .eq('id', id)
      .select()
    if (error) throw error
    return result
  },

  // Phase 2: Red Team
  async createPenetrationTest(data) {
    const { data: result, error } = await supabase
      .from('penetration_tests')
      .insert([data])
      .select()
    if (error) throw error
    return result
  },

  async getPenetrationTests(userId) {
    const { data, error } = await supabase
      .from('penetration_tests')
      .select('*')
      .eq('user_id', userId)
    if (error) throw error
    return data
  },

  // Phase 3: Purple Team
  async createIncidentReport(data) {
    const { data: result, error } = await supabase
      .from('incident_reports')
      .insert([data])
      .select()
    if (error) throw error
    return result
  },

  async getIncidentReports(userId) {
    const { data, error } = await supabase
      .from('incident_reports')
      .select('*')
      .eq('user_id', userId)
    if (error) throw error
    return data
  },

  // Vulnerabilities
  async createVulnerability(data) {
    const { data: result, error } = await supabase
      .from('vulnerabilities')
      .insert([data])
      .select()
    if (error) throw error
    return result
  },

  async getVulnerabilities(assessmentId) {
    const { data, error } = await supabase
      .from('vulnerabilities')
      .select('*')
      .eq('assessment_id', assessmentId)
    if (error) throw error
    return data
  },

  // Teams
  async createTeam(data) {
    const { data: result, error } = await supabase
      .from('teams')
      .insert([data])
      .select()
    if (error) throw error
    return result
  },

  async getTeams(userId) {
    const { data, error } = await supabase
      .from('teams')
      .select('*')
      .eq('owner_id', userId)
    if (error) throw error
    return data
  }
}
