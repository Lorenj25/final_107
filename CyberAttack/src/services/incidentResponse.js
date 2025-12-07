// src/services/incidentResponse.js
/**
 * Incident Response Service
 * Handles incident detection, response, and recovery procedures
 */

export const IncidentResponseService = {
  /**
   * Incident severity levels
   */
  severityLevels: {
    LOW: { score: 1, responseTime: '48 hours', team: 'Level 1' },
    MEDIUM: { score: 2, responseTime: '4 hours', team: 'Level 2' },
    HIGH: { score: 3, responseTime: '1 hour', team: 'Level 2-3' },
    CRITICAL: { score: 4, responseTime: '15 minutes', team: 'Full IR' }
  },

  /**
   * Classify incident by severity
   */
  classifyIncident(incident) {
    let severity = 'LOW'
    let score = 0

    // Data sensitivity factor
    if (incident.dataAffected?.includes('PII') || incident.dataAffected?.includes('Financial')) {
      score += 2
    }

    // User impact factor
    if (incident.usersAffected > 100) score += 2
    else if (incident.usersAffected > 10) score += 1

    // System criticality factor
    if (incident.systemsCritical) score += 2

    // Determine severity
    if (score >= 6) severity = 'CRITICAL'
    else if (score >= 4) severity = 'HIGH'
    else if (score >= 2) severity = 'MEDIUM'
    else severity = 'LOW'

    return {
      severity,
      score,
      responseTime: this.severityLevels[severity].responseTime,
      assignedTeam: this.severityLevels[severity].team
    }
  },

  /**
   * Create incident response plan
   */
  createResponsePlan(incident) {
    const classification = this.classifyIncident(incident)
    
    return {
      incidentId: this.generateIncidentId(),
      createdAt: new Date().toISOString(),
      classification,
      phases: {
        preparation: this.getPrepPhase(),
        detection: this.getDetectionPhase(incident),
        analysis: this.getAnalysisPhase(incident),
        containment: this.getContainmentPhase(incident),
        eradication: this.getEradicationPhase(incident),
        recovery: this.getRecoveryPhase(incident),
        postIncident: this.getPostIncidentPhase()
      },
      stakeholders: this.getStakeholders(classification.severity),
      timeline: this.generateTimeline(classification)
    }
  },

  getPrepPhase() {
    return {
      title: 'Preparation',
      steps: [
        'Ensure IR team is trained and ready',
        'Verify incident response tools are functional',
        'Confirm communication channels',
        'Activate incident command center if needed'
      ],
      owner: 'IR Manager',
      duration: 'Ongoing'
    }
  },

  getDetectionPhase(incident) {
    return {
      title: 'Detection & Analysis',
      steps: [
        'Confirm incident alert authenticity',
        'Gather initial logs and evidence',
        'Determine incident type and scope',
        'Classify severity level'
      ],
      owner: 'SOC Analyst',
      duration: '15-30 minutes',
      detectedVia: incident.detectionMethod || 'SIEM Alert',
      indicators: incident.indicators || []
    }
  },

  getAnalysisPhase(incident) {
    return {
      title: 'Deep Dive Analysis',
      steps: [
        'Reconstruct timeline of events',
        'Identify attack vector and entry point',
        'Determine compromise scope',
        'Assess business impact',
        'Document all findings'
      ],
      owner: 'Incident Commander',
      duration: '1-4 hours'
    }
  },

  getContainmentPhase(incident) {
    return {
      title: 'Containment',
      steps: [
        'Isolate affected systems',
        'Prevent lateral movement',
        'Preserve evidence',
        'Block known attack paths',
        'Monitor for continuation'
      ],
      owner: 'Technical Team',
      duration: '30 minutes - 2 hours',
      actions: this.getContainmentActions(incident)
    }
  },

  getContainmentActions(incident) {
    const actions = []
    
    if (incident.type?.includes('malware')) {
      actions.push('Isolate infected hosts from network')
      actions.push('Block malicious IPs at firewall')
    }

    if (incident.type?.includes('compromise')) {
      actions.push('Reset compromised credentials')
      actions.push('Revoke active sessions')
    }

    if (incident.type?.includes('ddos')) {
      actions.push('Activate DDoS mitigation')
      actions.push('Rate limiting on affected services')
    }

    return actions
  },

  getEradicationPhase(incident) {
    return {
      title: 'Eradication',
      steps: [
        'Remove malware and attacker tools',
        'Patch exploited vulnerabilities',
        'Remove attacker credentials',
        'Harden systems against similar attacks',
        'Verify complete removal'
      ],
      owner: 'Hardening Team',
      duration: '2-24 hours'
    }
  },

  getRecoveryPhase(incident) {
    return {
      title: 'Recovery',
      steps: [
        'Restore systems from clean backups',
        'Rebuild compromised systems',
        'Restore services gradually',
        'Verify system functionality',
        'Re-enable network access'
      ],
      owner: 'Operations Team',
      duration: '4-48 hours'
    }
  },

  getPostIncidentPhase() {
    return {
      title: 'Post-Incident Activities',
      steps: [
        'Conduct lessons learned session',
        'Document improvements needed',
        'Update incident response procedures',
        'Share findings with relevant teams',
        'Schedule follow-up assessments'
      ],
      owner: 'Security Manager',
      duration: '1-2 weeks'
    }
  },

  getStakeholders(severity) {
    const baseStakeholders = [
      { role: 'Incident Commander', responsibility: 'Overall coordination' },
      { role: 'SOC Manager', responsibility: 'Technical response' },
      { role: 'Communications Lead', responsibility: 'Internal/external comms' }
    ]

    if (severity === 'CRITICAL') {
      baseStakeholders.push(
        { role: 'CISO', responsibility: 'Strategic decisions' },
        { role: 'Legal Counsel', responsibility: 'Compliance/legal matters' },
        { role: 'Executive Sponsor', responsibility: 'Executive oversight' }
      )
    }

    return baseStakeholders
  },

  generateTimeline(classification) {
    return {
      initialResponse: classification.responseTime,
      fullMobilization: '30 minutes from initial alert',
      containmentTarget: this.getContainmentTarget(classification.severity),
      recoveryTarget: this.getRecoveryTarget(classification.severity),
      totalDuration: this.getTotalDuration(classification.severity)
    }
  },

  getContainmentTarget(severity) {
    const targets = {
      CRITICAL: '1 hour',
      HIGH: '4 hours',
      MEDIUM: '24 hours',
      LOW: '72 hours'
    }
    return targets[severity] || '72 hours'
  },

  getRecoveryTarget(severity) {
    const targets = {
      CRITICAL: '4 hours',
      HIGH: '24 hours',
      MEDIUM: '72 hours',
      LOW: '1 week'
    }
    return targets[severity] || '1 week'
  },

  getTotalDuration(severity) {
    const durations = {
      CRITICAL: '4-12 hours',
      HIGH: '24-72 hours',
      MEDIUM: '1-2 weeks',
      LOW: '2-4 weeks'
    }
    return durations[severity] || '2-4 weeks'
  },

  /**
   * Track incident metrics
   */
  calculateMetrics(incidents) {
    const metrics = {
      totalIncidents: incidents.length,
      averageResponseTime: this.calcAvgResponseTime(incidents),
      averageResolutionTime: this.calcAvgResolutionTime(incidents),
      mtbf: this.calculateMTBF(incidents),
      mttr: this.calculateMTTR(incidents),
      incidentsResolved: incidents.filter(i => i.status === 'Resolved').length,
      averageSeverity: this.calcAvgSeverity(incidents),
      trends: this.analyzeTrends(incidents)
    }
    return metrics
  },

  calcAvgResponseTime(incidents) {
    if (incidents.length === 0) return 0
    const totalTime = incidents.reduce((sum, i) => {
      return sum + (new Date(i.respondedAt) - new Date(i.detectedAt)) || 0
    }, 0)
    return Math.round(totalTime / incidents.length / 60000) // minutes
  },

  calcAvgResolutionTime(incidents) {
    const resolved = incidents.filter(i => i.resolvedAt)
    if (resolved.length === 0) return 0
    const totalTime = resolved.reduce((sum, i) => {
      return sum + (new Date(i.resolvedAt) - new Date(i.detectedAt)) || 0
    }, 0)
    return Math.round(totalTime / resolved.length / 3600000) // hours
  },

  calculateMTBF(incidents) {
    if (incidents.length < 2) return 0
    const dates = incidents.map(i => new Date(i.detectedAt)).sort((a, b) => a - b)
    const gaps = []
    for (let i = 1; i < dates.length; i++) {
      gaps.push((dates[i] - dates[i-1]) / 3600000) // hours
    }
    const avgGap = gaps.reduce((a, b) => a + b, 0) / gaps.length
    return Math.round(avgGap * 24) // days
  },

  calculateMTTR(incidents) {
    return this.calcAvgResolutionTime(incidents)
  },

  calcAvgSeverity(incidents) {
    const severityMap = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1 }
    const totalSeverity = incidents.reduce((sum, i) => sum + (severityMap[i.severity] || 0), 0)
    return (totalSeverity / incidents.length).toFixed(1)
  },

  analyzeTrends(incidents) {
    const types = {}
    incidents.forEach(i => {
      types[i.type] = (types[i.type] || 0) + 1
    })
    return types
  },

  /**
   * Utility functions
   */
  generateIncidentId() {
    return `INC-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }
}

export default IncidentResponseService
