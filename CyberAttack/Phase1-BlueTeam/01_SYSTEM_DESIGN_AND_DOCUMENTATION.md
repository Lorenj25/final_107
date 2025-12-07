# Phase 1: System Design and Documentation (Blue Team)

## 1. Asset Inventory

### Hardware Assets
| Asset ID | Asset Name | Type | Location | Owner | Status |
|----------|-----------|------|----------|-------|--------|
| HW-001 | Web Server | Physical Server | Data Center | IT Team | Active |
| HW-002 | Database Server | Physical Server | Data Center | IT Team | Active |
| HW-003 | Firewall Device | Network Device | Network DMZ | Network Team | Active |
| HW-004 | Admin Workstation | Computer | Office | Security Team | Active |
| HW-005 | Backup Storage | Storage Device | Data Center | IT Team | Active |

### Software Assets
| Asset ID | Software Name | Version | Purpose | License | Status |
|----------|--------------|---------|---------|---------|--------|
| SW-001 | Apache Web Server | 2.4.48 | Web Application Hosting | Open Source | Active |
| SW-002 | MySQL Database | 8.0.28 | Data Storage | Open Source | Active |
| SW-003 | Ubuntu OS | 20.04 LTS | Server Operating System | Open Source | Active |
| SW-004 | Snort IDS | 2.9.20 | Intrusion Detection | Open Source | Active |
| SW-005 | Rsyslog | 8.2006 | Centralized Logging | Open Source | Active |

### Data Assets
| Asset ID | Data Type | Classification | Location | Owner | Sensitivity |
|----------|-----------|-----------------|----------|-------|-------------|
| DA-001 | User Credentials | Confidential | Database | IT Security | Critical |
| DA-002 | Customer PII | Confidential | Database | Privacy Team | Critical |
| DA-003 | Financial Records | Confidential | Database | Finance Team | Critical |
| DA-004 | System Logs | Internal | Syslog Server | IT Team | Medium |
| DA-005 | Configuration Files | Confidential | Web Server | IT Team | High |

## 2. Network Configuration

### Network Diagram
```
                        ┌─────────────────┐
                        │   Internet      │
                        └────────┬────────┘
                                 │
                        ┌────────▼────────┐
                        │   Firewall      │
                        │  (pf/iptables)  │
                        └────────┬────────┘
                                 │
                    ┌────────────┼────────────┐
                    │            │            │
            ┌───────▼────┐  ┌────▼──────┐  ┌─▼────────┐
            │ Web Server │  │   DB      │  │ Syslog   │
            │ 192.168... │  │ 192.168.. │  │ 192.168. │
            │ :80, :443  │  │ :3306     │  │ :514     │
            └────────────┘  └───────────┘  └──────────┘
```

### Network Segments
1. **DMZ (Demilitarized Zone)**
   - Web Server: 192.168.1.10
   - Ports: HTTP (80), HTTPS (443)

2. **Internal Network**
   - Database Server: 192.168.2.20
   - Syslog Server: 192.168.2.30
   - Admin Workstation: 192.168.3.100

3. **Management Network**
   - SSH Access: Limited to specific IPs only
   - VPN Required for remote access

### Firewall Rules
```
# Inbound Rules (DMZ)
Allow HTTP (80) from Any to Web Server
Allow HTTPS (443) from Any to Web Server
Allow SSH (22) from Management Network to Web Server
Block all other inbound traffic

# Outbound Rules (Web Server)
Allow MySQL (3306) to Database Server
Allow Syslog (514) to Syslog Server
Allow DNS (53) to 8.8.8.8 (Google DNS)
Allow NTP (123) to time servers
Block all other outbound traffic
```

## 3. Operating System and Applications

### Operating System
- **Type**: Ubuntu 20.04 LTS
- **Kernel**: Linux 5.4.0-42-generic
- **Architecture**: x86_64
- **Updates**: Regular security patches applied

### Web Application Stack
```
Frontend: HTML5, CSS3, JavaScript
Backend: PHP 7.4 with Apache 2.4.48
Database: MySQL 8.0.28
```

### Security Applications
- **Snort IDS**: Network-based intrusion detection
- **Rsyslog**: Centralized logging and monitoring
- **Auditd**: Linux kernel audit framework
- **Fail2Ban**: Brute-force attack prevention

## 4. Security Controls Implementation

### Access Controls
1. **User Account Management**
   - Principle of Least Privilege (PoLP) enforced
   - Service accounts created for specific applications
   - Regular access reviews conducted quarterly

2. **Authentication**
   - Strong password policy enforced (min 12 chars, complexity)
   - Multi-factor authentication (MFA) for admin accounts
   - SSH key-based authentication preferred over passwords

3. **Authorization**
   - Role-Based Access Control (RBAC) implemented
   - Group policies for privilege management
   - Sudo access restricted to essential operations only

### Firewall Configuration
1. **Stateful Inspection Enabled**
2. **Default Deny Inbound Policy**
3. **Egress Filtering Applied**
4. **Rate Limiting on Web Server**

### Logging Mechanisms
1. **Syslog Server Configuration**
   - Central logging point for all systems
   - Log retention: 90 days minimum
   - Immutable logging where possible

2. **Web Server Logs**
   - Access logs: /var/log/apache2/access.log
   - Error logs: /var/log/apache2/error.log
   - Custom application logs: /var/log/app/app.log

3. **Database Logs**
   - Query logs enabled for audit trail
   - Slow query logs for performance monitoring
   - Error logs for troubleshooting

### Basic SIEM (Security Information and Event Management)
- Log aggregation and correlation
- Alert thresholds for suspicious activities
- Automated reporting and dashboards
- Integration with Snort IDS alerts

## 5. System Hardening Checklist

- [ ] Remove unnecessary services and software
- [ ] Disable unnecessary user accounts (guest, test accounts)
- [ ] Configure firewall with restrictive rules
- [ ] Enable SELinux/AppArmor for MAC (Mandatory Access Control)
- [ ] Configure password policies
- [ ] Enable SSH key authentication and disable password auth
- [ ] Configure sudo access restrictions
- [ ] Enable and configure auditd
- [ ] Configure syslog server
- [ ] Enable file integrity monitoring
- [ ] Install and configure Snort IDS
- [ ] Install and configure Fail2Ban
- [ ] Regular software updates scheduled
- [ ] Documentation of all configurations
- [ ] Baseline security scan completed

## 6. Maintenance and Support

### Regular Maintenance Tasks
- Weekly: Security log review
- Monthly: Access control review
- Quarterly: Vulnerability scanning
- Semi-annually: Penetration testing
- Annually: Disaster recovery drill

### Contact Information
- **System Owner**: IT Security Team
- **Primary Administrator**: [Admin Name]
- **Backup Administrator**: [Backup Admin Name]
- **Security Officer**: [Security Officer Name]
- **Incident Response Lead**: [IR Lead Name]
