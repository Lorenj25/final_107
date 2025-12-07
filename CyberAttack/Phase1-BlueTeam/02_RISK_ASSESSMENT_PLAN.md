# Phase 1: Risk Assessment Plan (Blue Team)

## 1. Executive Summary

This Risk Assessment document outlines the critical assets, potential threats, vulnerabilities, and residual risks of the target system after implementing initial security controls. The assessment follows a customized version of NIST and MITRE ATT&CK frameworks to identify and prioritize security risks.

**Assessment Date**: December 6, 2025
**System**: Ubuntu Web Server with MySQL Database
**Assessment Scope**: Network, Systems, and Application Layer

---

## 2. CIA Triad Classification of Critical Assets

### Confidentiality (C) - Protection from unauthorized disclosure
**High Priority Assets**:
- User Credentials (DA-001)
- Customer PII (DA-002)
- Financial Records (DA-003)
- Configuration Files (DA-005)

**Risk**: Data breach, identity theft, regulatory violations
**Target**: Database server, configuration files

### Integrity (I) - Protection from unauthorized modification
**High Priority Assets**:
- Application Code
- Database Records
- System Configuration Files
- Audit Logs

**Risk**: Data corruption, malware injection, system compromise
**Target**: Web server, database, backup systems

### Availability (A) - Continuous system and service accessibility
**High Priority Assets**:
- Web Server (HW-001)
- Database Server (HW-002)
- Network Infrastructure (HW-003)
- Backup Storage (HW-005)

**Risk**: DoS attacks, service interruption, business disruption
**Target**: All systems, network connections

---

## 3. Threat Analysis Using Custom Matrix

### 3.1 Threat Identification

| Threat ID | Threat Description | Category | Likelihood | Severity | Target Assets |
|-----------|-------------------|----------|------------|----------|---------------|
| T-001 | Brute Force Attack (SSH/Web) | Network Attack | Medium | High | HW-001, SW-003 |
| T-002 | SQL Injection | Application Attack | High | Critical | SW-002, DA-001, DA-002, DA-003 |
| T-003 | Cross-Site Scripting (XSS) | Application Attack | Medium | High | SW-001, Web App |
| T-004 | DDoS/DoS Attack | Network Attack | Medium | High | HW-003, HW-001 |
| T-005 | Privilege Escalation | Local Attack | Medium | Critical | HW-001, SW-003 |
| T-006 | Man-in-the-Middle (MITM) | Network Attack | Low | High | Network Traffic |
| T-007 | Physical Access/Theft | Physical Attack | Low | Critical | HW-001, HW-002, HW-005 |
| T-008 | Malware/Ransomware | Malicious Code | Low | Critical | All Systems |
| T-009 | Insider Threat | Human Factor | Low | Critical | All Assets |
| T-010 | Backup Failure/Corruption | Operational | Medium | High | HW-005, DA-002, DA-003 |

### 3.2 Vulnerability Identification

| Vuln ID | Vulnerability | Affected Component | CVSS Score | Risk Level | Exploitability |
|---------|---------------|-------------------|-----------|-----------|-----------------|
| V-001 | Weak SSH Configuration | Web Server | 7.5 | High | Easy |
| V-002 | Unpatched Dependencies | Web App | 8.2 | Critical | Medium |
| V-003 | SQL Injection (CWE-89) | Database Layer | 9.8 | Critical | Medium |
| V-004 | Insufficient Input Validation | Web App | 7.1 | High | Easy |
| V-005 | Missing HTTPS on Login | Web Server | 6.5 | Medium | Easy |
| V-006 | Weak File Permissions | File System | 6.2 | Medium | Medium |
| V-007 | Missing Rate Limiting | Web App | 5.3 | Medium | Easy |
| V-008 | Insufficient Logging | System | 4.0 | Low | Hard |
| V-009 | No Encryption at Rest | Database | 8.1 | Critical | Hard |
| V-010 | Test Accounts Enabled | System | 6.5 | Medium | Easy |

---

## 4. Risk Calculation Matrix

### Risk Formula: Risk = Likelihood × Impact × Vulnerability Exposure

**Scale**: 1-10 (1=Low, 10=Critical)

| Asset | Threat | Vulnerability | Likelihood | Impact | Exposure | Risk Score | Priority |
|-------|--------|---------------|-----------|--------|----------|-----------|----------|
| Web Server | Brute Force | Weak SSH | 6 | 8 | 7 | 336 | Critical |
| Database | SQL Injection | Input Validation | 8 | 10 | 9 | 720 | Critical |
| Web Server | XSS | Missing Validation | 7 | 7 | 7 | 343 | High |
| Web App | Unpatched Code | Dependencies | 8 | 9 | 8 | 576 | Critical |
| Web Server | Privilege Escalation | Weak Perms | 6 | 10 | 8 | 480 | Critical |
| Network | DDoS | No Rate Limiting | 5 | 8 | 6 | 240 | High |
| Database | Encryption Missing | No Encryption | 7 | 10 | 7 | 490 | Critical |
| System | Test Accounts | Accounts Enabled | 5 | 7 | 6 | 210 | Medium |
| Backup | Failure | No Testing | 6 | 9 | 7 | 378 | High |
| All | Insider Threat | All Controls | 3 | 10 | 8 | 240 | High |

---

## 5. MITRE ATT&CK Framework Mapping

### Likely Attack Techniques Against This System

```
Reconnaissance
├── T1592: Gather Victim Host Information
├── T1589: Gather Victim Identity Information
└── T1590: Gather Victim Network Information

Initial Access
├── T1200: Exploitation of Remote Services
└── T1566: Phishing

Execution
├── T1203: Exploitation for Client Execution
├── T1059: Command and Scripting Interpreter
└── T1129: Shared Modules

Persistence
├── T1098: Account Manipulation
├── T1136: Create Account
└── T1543: Create or Modify System Process

Privilege Escalation
├── T1134: Access Token Manipulation
├── T1548: Abuse Elevation Control Mechanism
└── T1053: Scheduled Task/Job

Defense Evasion
├── T1036: Masquerading
├── T1578: Modify Cloud Compute Infrastructure
└── T1562: Impair Defenses

Credential Access
├── T1110: Brute Force
├── T1187: Forced Authentication
└── T1056: Input Capture

Discovery
├── T1087: Account Discovery
├── T1087: Service Discovery
└── T1526: Cloud Service Discovery

Collection
├── T1557: Adversary-in-the-Middle
└── T1056: Input Capture

Exfiltration
├── T1041: Exfiltration Over C2 Channel
└── T1020: Automated Exfiltration
```

---

## 6. Current Security Controls Assessment

### Implemented Controls (Before Attack Phase)

| Control ID | Control Name | Type | Status | Effectiveness | Gaps |
|----------|-------------|------|--------|----------------|------|
| C-001 | Firewall Configuration | Preventive | Implemented | 85% | Egress rules need tightening |
| C-002 | Access Control Lists | Preventive | Implemented | 80% | Sudo access too permissive |
| C-003 | Password Policy | Preventive | Partial | 70% | MFA not enforced for all accounts |
| C-004 | SSH Key Authentication | Preventive | Implemented | 90% | Password auth still allowed for some users |
| C-005 | Web Application Firewall | Preventive | Not Implemented | N/A | Critical Gap |
| C-006 | Centralized Logging | Detective | Implemented | 75% | Log analysis not automated |
| C-007 | Antivirus/Malware Detection | Preventive | Not Implemented | N/A | Critical Gap |
| C-008 | File Integrity Monitoring | Detective | Partial | 60% | Only critical files monitored |
| C-009 | Data Encryption (at rest) | Protective | Not Implemented | N/A | Critical Gap |
| C-010 | Backup and Recovery | Protective | Implemented | 70% | No regular recovery testing |

---

## 7. Residual Risk Assessment

### Pre-Control Risk Scores (Theoretical - Before Any Controls)
- Highest Risk: SQL Injection (Risk = 900)
- Average Risk: 450

### Post-Control Risk Scores (Current Implementation)
- Highest Risk: SQL Injection (Risk = 720) - Vulnerability: Input Validation
- Average Risk: 320

### Residual Risk Reduction: ~29%

### Remaining Critical Risks
1. **SQL Injection (Risk: 720)**
   - Requires: Input validation hardening, prepared statements, WAF

2. **Unpatched Dependencies (Risk: 576)**
   - Requires: Dependency scanning tools, automated patching

3. **Privilege Escalation (Risk: 480)**
   - Requires: Strict file permission auditing, privilege monitoring

4. **No Encryption at Rest (Risk: 490)**
   - Requires: Database encryption implementation, key management

5. **Brute Force Attacks (Risk: 336)**
   - Requires: Rate limiting, account lockout policies, 2FA

---

## 8. Recommendations for Reducing Residual Risk

### Immediate Actions (0-30 days)
1. Implement Web Application Firewall (WAF)
2. Apply all pending security patches
3. Enable database encryption at rest
4. Implement input validation for all user inputs
5. Enable MFA for all administrative accounts

### Short-term Actions (1-3 months)
1. Implement SIEM with automated alerting
2. Conduct security awareness training
3. Implement file integrity monitoring for all critical files
4. Set up automated vulnerability scanning
5. Conduct internal penetration test

### Long-term Actions (3-12 months)
1. Implement EDR (Endpoint Detection and Response)
2. Establish security baseline and continuous monitoring
3. Implement automated incident response playbooks
4. Conduct regular penetration tests (quarterly)
5. Establish security metrics and KPIs dashboard

---

## 9. Attack Scenarios and Expected Response

### Scenario 1: SQL Injection Attack
**Expected Attack Path**: 
- Reconnaissance → Vulnerability Scanning → SQL Injection Payload → Database Access → Data Exfiltration

**Detection Method**: 
- WAF rules, Database query monitoring, Snort IDS alerts

**Response Time Target**: < 5 minutes

### Scenario 2: Brute Force SSH Attack
**Expected Attack Path**: 
- Reconnaissance → SSH Enumeration → Brute Force Attempt → Account Compromise → Privilege Escalation

**Detection Method**: 
- Fail2Ban, SSH logs, Syslog aggregation

**Response Time Target**: < 1 minute (automated blocking)

### Scenario 3: Privilege Escalation via Sudo
**Expected Attack Path**: 
- Initial Access → Local Enumeration → Weak Sudo Configuration → Root Access

**Detection Method**: 
- Auditd logs, Sudo access logging, File permission changes

**Response Time Target**: < 10 minutes

---

## 10. Sign-Off

| Role | Name | Date | Signature |
|------|------|------|-----------|
| Blue Team Lead | [Name] | Dec 6, 2025 | __________ |
| System Owner | [Name] | Dec 6, 2025 | __________ |
| Security Officer | [Name] | Dec 6, 2025 | __________ |

---

**Document Version**: 1.0
**Last Updated**: December 6, 2025
**Next Review Date**: After Phase 2 Attack Completion
