// src/services/securityAssessment.js
/**
 * Security Assessment Service
 * Provides utilities for cybersecurity analysis and assessment
 */

export const SecurityAssessmentService = {
  /**
   * Calculate risk score based on threat likelihood and asset value
   */
  calculateRiskScore(likelihood, impact) {
    const likelihoodMap = { Low: 1, Medium: 2, High: 3, Critical: 4 }
    const impactMap = { Low: 1, Medium: 2, High: 3, Critical: 4 }
    
    const likelihoodValue = likelihoodMap[likelihood] || 0
    const impactValue = impactMap[impact] || 0
    
    return likelihoodValue * impactValue * 100 / 16
  },

  /**
   * Prioritize risks by score
   */
  prioritizeRisks(risks) {
    return [...risks].sort((a, b) => b.score - a.score)
  },

  /**
   * Assess asset criticality
   */
  assessAssetCriticality(asset) {
    const factors = {
      dataClassification: this.getDataClassificationScore(asset.dataType),
      userDependency: asset.usersDependent * 5,
      businessImpact: this.getBusinessImpactScore(asset.businessFunction),
      recoverabilityTime: 100 - asset.rtoHours * 5
    }
    
    const totalScore = Object.values(factors).reduce((a, b) => a + b, 0) / 4
    
    if (totalScore >= 75) return 'CRITICAL'
    if (totalScore >= 50) return 'HIGH'
    if (totalScore >= 25) return 'MEDIUM'
    return 'LOW'
  },

  getDataClassificationScore(dataType) {
    const scores = {
      'Confidential': 100,
      'Private': 80,
      'Internal': 50,
      'Public': 20
    }
    return scores[dataType] || 0
  },

  getBusinessImpactScore(function_name) {
    const scores = {
      'Critical Infrastructure': 100,
      'Payment Processing': 95,
      'Authentication': 90,
      'Data Storage': 85,
      'Analytics': 50,
      'Support Systems': 30
    }
    return scores[function_name] || 50
  },

  /**
   * Generate risk matrix from threats and vulnerabilities
   */
  generateRiskMatrix(threats, vulnerabilities, assets) {
    const matrix = []
    
    for (const asset of assets) {
      for (const threat of threats) {
        for (const vuln of vulnerabilities) {
          if (vuln.affected === asset.type) {
            const riskScore = this.calculateRiskScore(threat.likelihood, vuln.cvss / 10)
            matrix.push({
              asset: asset.name,
              threat: threat.name,
              vulnerability: vuln.name,
              score: riskScore,
              priority: this.getRiskPriority(riskScore)
            })
          }
        }
      }
    }
    
    return this.prioritizeRisks(matrix)
  },

  getRiskPriority(score) {
    if (score >= 75) return 'CRITICAL'
    if (score >= 50) return 'HIGH'
    if (score >= 25) return 'MEDIUM'
    return 'LOW'
  },

  /**
   * Compliance framework checker
   */
  checkFrameworkCompliance(findings, framework) {
    const requirements = this.getFrameworkRequirements(framework)
    const compliant = findings.filter(f => f.status === 'Mitigated' || f.status === 'Compliant').length
    const percentage = (compliant / requirements.length) * 100
    
    return {
      framework,
      requirements: requirements.length,
      compliant,
      percentage: Math.round(percentage),
      gaps: requirements.filter(r => !this.isRequirementMet(r, findings))
    }
  },

  getFrameworkRequirements(framework) {
    const requirements = {
      'NIST Cybersecurity Framework': [
        'Identify Assets', 'Protect Systems', 'Detect Threats',
        'Respond Incidents', 'Recover Systems', 'Governance',
        'Risk Management', 'Supply Chain Security', 'Data Protection',
        'Access Control', 'Incident Response', 'Security Awareness',
        'Vulnerability Management', 'Network Segmentation', 'Encryption',
        'Backup & Recovery', 'Audit Logging', 'Patch Management',
        'Security Testing', 'Threat Intelligence', 'Identity Management',
        'Authentication'
      ],
      'CIS Critical Security Controls': [
        'Inventory & Control of Hardware', 'Inventory & Control of Software',
        'Data Protection', 'Secure Configuration Management',
        'Access Control Management', 'Automated Defense Infra',
        'Email & Web Browser Protections', 'Malware Defenses',
        'Limitation & Control of Network Ports', 'Data Recovery',
        'Secure Configurations for Network Devices', 'Boundary Defense',
        'Data Protection', 'Controlled Access Based on Need',
        'Wireless Access Point Management', 'Account Monitoring'
      ],
      'OWASP Top 10': [
        'Injection Prevention', 'Authentication Security',
        'Sensitive Data Protection', 'XML External Entities',
        'Broken Access Control', 'Security Misconfiguration',
        'Cross-Site Scripting (XSS)', 'Insecure Deserialization',
        'Known Vulnerabilities', 'Insufficient Logging'
      ]
    }
    return requirements[framework] || []
  },

  isRequirementMet(requirement, findings) {
    return findings.some(f => 
      f.status === 'Mitigated' && 
      f.description.toLowerCase().includes(requirement.toLowerCase())
    )
  },

  /**
   * Analyze vulnerability distribution
   */
  analyzeVulnerabilities(vulnerabilities) {
    const distribution = {
      bySeverity: {
        Critical: 0,
        High: 0,
        Medium: 0,
        Low: 0
      },
      byType: {},
      avgCVSS: 0,
      totalCount: vulnerabilities.length
    }

    let totalCVSS = 0

    for (const vuln of vulnerabilities) {
      const cvss = vuln.cvss_score || 0
      totalCVSS += cvss

      if (cvss >= 9) distribution.bySeverity.Critical++
      else if (cvss >= 7) distribution.bySeverity.High++
      else if (cvss >= 4) distribution.bySeverity.Medium++
      else distribution.bySeverity.Low++

      distribution.byType[vuln.type] = (distribution.byType[vuln.type] || 0) + 1
    }

    distribution.avgCVSS = vulnerabilities.length > 0 ? (totalCVSS / vulnerabilities.length).toFixed(1) : 0

    return distribution
  },

  /**
   * Generate security report summary
   */
  generateReportSummary(phase_data) {
    return {
      timestamp: new Date().toISOString(),
      phase: phase_data.phase,
      summary: {
        assets: phase_data.assets?.length || 0,
        threats: phase_data.threats?.length || 0,
        vulnerabilities: phase_data.vulnerabilities?.length || 0,
        controlsImplemented: phase_data.controls?.filter(c => c.status === 'Implemented').length || 0,
        incidentsResolved: phase_data.incidents?.filter(i => i.status === 'Resolved').length || 0
      },
      recommendations: this.generateRecommendations(phase_data)
    }
  },

  generateRecommendations(data) {
    const recommendations = []

    if ((data.vulnerabilities?.filter(v => v.cvss_score >= 9).length || 0) > 0) {
      recommendations.push({
        priority: 'CRITICAL',
        title: 'Address Critical Vulnerabilities',
        description: 'Immediate action required for critical severity vulnerabilities',
        timeline: 'Immediate'
      })
    }

    if ((data.assets?.length || 0) > 10) {
      recommendations.push({
        priority: 'HIGH',
        title: 'Implement Asset Management System',
        description: 'Deploy automated asset tracking and inventory management',
        timeline: 'Q1 2024'
      })
    }

    if (((data.controls?.filter(c => c.status === 'Implemented').length || 0) / (data.controls?.length || 1)) < 0.6) {
      recommendations.push({
        priority: 'HIGH',
        title: 'Accelerate Control Implementation',
        description: 'Prioritize implementation of remaining security controls',
        timeline: 'Q1-Q2 2024'
      })
    }

    recommendations.push({
      priority: 'MEDIUM',
      title: 'Conduct Security Awareness Training',
      description: 'Annual mandatory training for all staff members',
      timeline: 'Ongoing'
    })

    return recommendations
  }
}

export default SecurityAssessmentService
