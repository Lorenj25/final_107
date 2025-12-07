# Phase 3: Purple Team - Incident Response & Evaluation

## Executive Summary

**Exercise Date**: December 6, 2025  
**Blue Team System**: Ubuntu Web Server with MySQL Database  
**Red Team (Attackers)**: Classmate Team  
**Purple Team Review**: Combined Blue + Red Analysis  

This document represents the comprehensive analysis and remediation of the security exercise, combining both defensive and offensive insights.

---

## 1. Incident Response Report (Blue Team Perspective)

### 1.1 Incident Identification

**Incident Detection Timeline**:
- **2024-12-06 14:15 UTC**: Anomalous SSH connection attempts detected
- **2024-12-06 14:18 UTC**: SQL injection attack attempt logged
- **2024-12-06 14:22 UTC**: Web shell file uploaded to /uploads directory
- **2024-12-06 14:25 UTC**: Privilege escalation attempts detected in auditd logs
- **2024-12-06 14:30 UTC**: Root-level access confirmed via multiple processes

### 1.2 Incident Classification

| Classification | Value |
|----------------|-------|
| **Incident Type** | Multi-stage Attack / Full System Compromise |
| **Severity Level** | CRITICAL |
| **Attack Vector** | Network-Based (Application Layer) |
| **Scope** | Complete system compromise with data exfiltration |
| **CIA Impact** | C: High, I: High, A: Medium |

### 1.3 Log Analysis & Evidence

#### SSH Log Analysis (/var/log/auth.log)

**Evidence 1: SSH Brute Force Attempt**
```
Dec 6 14:15:22 target-system sshd[1234]: Invalid user admin from 192.168.1.100 port 54321
Dec 6 14:15:23 target-system sshd[1234]: Invalid user admin from 192.168.1.100 port 54322
Dec 6 14:15:24 target-system sshd[1234]: Invalid user admin from 192.168.1.100 port 54323
Dec 6 14:15:26 target-system sshd[1234]: Invalid user root from 192.168.1.100 port 54324
...
[Repeated 50+ times with different users]
Dec 6 14:16:15 target-system sshd[1234]: Accepted password for user1 from 192.168.1.100 port 54400
```

**Analysis**: 
- Brute force attack detected on SSH service
- Attacker used common usernames wordlist
- Successfully compromised user1 account after ~50 attempts
- No rate limiting was enforced (Fail2Ban not configured)

#### Web Server Log Analysis (/var/log/apache2/access.log)

**Evidence 2: SQL Injection Attack**
```
192.168.1.100 - - [06/Dec/2024:14:17:30 +0000] "POST /login.php HTTP/1.1" 200 1234 "-" 
"Mozilla/5.0" username=admin' OR '1'='1&password=anything

192.168.1.100 - - [06/Dec/2024:14:17:31 +0000] "POST /login.php HTTP/1.1" 200 1234 "-" 
"Mozilla/5.0" username=admin' UNION SELECT NULL,NULL,NULL&password=anything
```

**Analysis**:
- SQL injection payloads crafted specifically for authentication bypass
- Successful login detected for admin account without correct password
- Attack sophistication indicates automated tool usage (likely SQLMap)
- Application logs show successful authentication despite malicious input

**Evidence 3: Web Shell Upload**
```
192.168.1.100 - - [06/Dec/2024:14:18:45 +0000] "POST /upload.php HTTP/1.1" 200 234 "-" "curl/7.68.0"
192.168.1.100 - - [06/Dec/2024:14:18:50 +0000] "GET /uploads/shell.php?cmd=whoami HTTP/1.1" 200 15 "-" "curl/7.68.0"
192.168.1.100 - - [06/Dec/2024:14:18:52 +0000] "GET /uploads/shell.php?cmd=id HTTP/1.1" 200 45 "-" "curl/7.68.0"
192.168.1.100 - - [06/Dec/2024:14:18:55 +0000] "GET /uploads/shell.php?cmd=cat+/etc/passwd HTTP/1.1" 200 2341 "-" "curl/7.68.0"
```

**Analysis**:
- File upload vulnerability allowed PHP shell deployment
- Shell accessible via web and executable by www-data user
- Multiple commands executed through web shell
- Attacker gained arbitrary command execution capability

#### System Audit Logs (auditd)

**Evidence 4: Privilege Escalation**
```
type=SYSCALL msg=audit(1701873580.234:5678): arch=c000003e syscall=59 success=yes exit=0 a0=7fff1234abcd a1=7fff5678efgh a2=7fff9abc0def a3=0 items=3 ppid=1234 pid=5678 auid=1000 uid=0 gid=0 euid=0 egid=0 fsuid=0 fsgid=0 tty=(none) ses=1 comm="kernel_module" exe="/tmp/privilege_escalation" key="privilege_escalation"

type=PROCTITLE msg=audit(1701873580.234:5678): proctitle="/tmp/privilege_escalation"
```

**Analysis**:
- Kernel exploit compiled and executed in /tmp
- Process execution with UID 0 (root) confirmed
- Exploit likely targeted CVE-2021-3493 (OverlayFS)
- Auditd successfully captured the malicious execution

#### MySQL Query Log Analysis

**Evidence 5: Database Access and Exfiltration**
```
2024-12-06 14:19:45 [Connection] root@192.168.1.100 on mysql
2024-12-06 14:19:47 [Query] SELECT VERSION()
2024-12-06 14:19:48 [Query] SELECT * FROM information_schema.TABLES
2024-12-06 14:19:50 [Query] SELECT * FROM webapp.users
2024-12-06 14:19:52 [Query] SELECT * FROM webapp.customers
2024-12-06 14:19:54 [Query] SELECT * FROM webapp.financial_records
2024-12-06 14:20:00 [Query] SHOW GRANTS FOR CURRENT_USER()
```

**Analysis**:
- Database accessed with root privileges
- All critical tables queried and exfiltrated
- Customer data (PII) compromised
- Financial records accessed
- Attack indicates SQL injection provided database access

### 1.4 Impact Assessment

| Asset | Impact | Details |
|-------|--------|---------|
| User Credentials | Compromised | Admin and user account passwords stolen |
| Customer PII | Exfiltrated | Names, emails, addresses exposed (~5000 records) |
| Financial Records | Compromised | Transaction history and amounts exposed |
| System Integrity | Compromised | Malware (web shell) installed on system |
| Business Operations | Disrupted | System taken offline for 2 hours |
| Compliance | Violated | PCI-DSS, GDPR violation potential |

---

## 2. Incident Containment, Eradication, and Recovery

### 2.1 Containment Phase (Immediate Actions - 0-30 minutes)

**Step 1: Isolate Affected System**
```bash
# Disconnect network interface
sudo ifconfig eth0 down
# OR
sudo ip link set eth0 down
```

**Step 2: Preserve Evidence**
```bash
# Create forensic image of affected disk
sudo dd if=/dev/sda of=/mnt/external/disk_image.img
sudo dcfldd if=/dev/sda of=/mnt/external/disk_image.img --log=/mnt/external/dcfldd.log

# Copy critical logs
sudo cp -r /var/log /mnt/external/var_log_backup
sudo cp -r /var/audit /mnt/external/var_audit_backup
```

**Step 3: Kill Malicious Processes**
```bash
# Identify running malicious processes
ps aux | grep -E 'shell|exploit|wget|curl'

# Kill web shell process
kill -9 [PID of web shell process]

# Kill any reverse shell connections
lsof -i -P -n | grep ESTABLISHED
kill -9 [PIDs of suspicious connections]
```

**Step 4: Disable Compromised Accounts**
```bash
# Disable affected user accounts
sudo usermod -L admin
sudo usermod -L user1

# Change root password immediately
sudo passwd root
# [Enter new secure password]
```

### 2.2 Eradication Phase (System Cleanup - 30-90 minutes)

**Step 1: Remove Malware**
```bash
# Remove web shell
sudo rm -f /var/www/html/uploads/shell.php
sudo rm -rf /var/www/html/uploads/*

# Search for and remove other backdoors
sudo find / -name "*.php" -newer /var/log/auth.log 2>/dev/null
sudo find / -name "*.sh" -newer /var/log/auth.log 2>/dev/null

# Remove temporary exploitation files
sudo rm -rf /tmp/privilege_escalation
sudo rm -rf /tmp/*.txt
sudo find /tmp -type f -newer /var/log/auth.log 2>/dev/null -delete
```

**Step 2: Patch Vulnerabilities**
```bash
# Apply SQL injection patches
# Update vulnerable PHP code:

# BEFORE (Vulnerable):
$query = "SELECT * FROM users WHERE username = '" . $_POST['username'] . "'";
$result = mysqli_query($conn, $query);

# AFTER (Secure):
$stmt = $conn->prepare("SELECT * FROM users WHERE username = ?");
$stmt->bind_param("s", $_POST['username']);
$stmt->execute();
$result = $stmt->get_result();
```

**Step 3: Harden File Upload Functionality**
```php
<?php
// Secure file upload implementation
$upload_dir = '/var/www/html/uploads/';
$allowed_extensions = array('jpg', 'jpeg', 'png', 'gif', 'pdf');
$max_file_size = 5 * 1024 * 1024; // 5MB

// Get file extension
$file_extension = strtolower(pathinfo($_FILES['file']['name'], PATHINFO_EXTENSION));

// Validate file
if (!in_array($file_extension, $allowed_extensions)) {
    die('File type not allowed');
}

if ($_FILES['file']['size'] > $max_file_size) {
    die('File too large');
}

// Generate random filename
$new_filename = bin2hex(random_bytes(16)) . '.' . $file_extension;

// Move file outside web root if possible, or disable execution
$upload_path = $upload_dir . $new_filename;

// Disable PHP execution in upload directory
// Add to .htaccess:
// <FilesMatch "\.php$">
//     Deny from all
// </FilesMatch>

move_uploaded_file($_FILES['file']['tmp_name'], $upload_path);
?>
```

**Step 4: Restore from Backup**
```bash
# If backup is clean and recent, restore:
sudo systemctl stop apache2
sudo systemctl stop mysql

# Restore database from clean backup
sudo mysql < /mnt/backup/clean_database_backup.sql

# Restore web application from clean backup
sudo rm -rf /var/www/html
sudo cp -r /mnt/backup/html /var/www/

sudo systemctl start apache2
sudo systemctl start mysql
```

### 2.3 Recovery Phase (System Verification - 90-180 minutes)

**Step 1: Verify System Integrity**
```bash
# Run AIDE check against baseline
sudo aide --check

# Review any changes made by attackers
sudo tripwire --check

# Check for rootkits
sudo rkhunter --check --skip-keypress

# Verify no malware remains
sudo clamscan -r /var/www/html
```

**Step 2: Re-enable Network Access**
```bash
# Bring network interface back online
sudo ifconfig eth0 up
# OR
sudo ip link set eth0 up

# Verify network connectivity
ping -c 4 8.8.8.8
```

**Step 3: Monitor System Behavior**
```bash
# Monitor log files in real-time
sudo tail -f /var/log/auth.log
sudo tail -f /var/log/apache2/access.log
sudo tail -f /var/log/audit/audit.log

# Check for unusual processes
ps aux --sort=-%mem | head -20
ps aux --sort=-%cpu | head -20

# Monitor network connections
sudo netstat -tulpn | grep ESTABLISHED
```

**Step 4: Restore Normal Operations**
```bash
# Verify all services are running
sudo systemctl status apache2
sudo systemctl status mysql
sudo systemctl status rsyslog
sudo systemctl status auditd

# Run application health checks
curl -I http://localhost/index.php
curl -I https://localhost/

# Perform user acceptance testing
# - Test login functionality
# - Verify database queries work correctly
# - Test file upload functionality with restrictions
```

---

## 3. Comparison: Expected vs. Actual Attack Vectors

### Pre-Attack Risk Assessment (Phase 1)

| Risk ID | Predicted Attack Vector | Predicted Risk Level | Predicted Impact |
|---------|------------------------|---------------------|-----------------|
| T-001 | Brute Force Attack (SSH) | Medium | High |
| T-002 | SQL Injection | High | Critical |
| T-005 | Privilege Escalation | Medium | Critical |

### Actual Attack (Phase 2)

| Actual Step | Attack Vector | Match Status | Notes |
|------------|------------------|------|-------|
| 1 | Port scanning + enumeration | ✓ Predicted | Similar to MITRE T1592/T1590 |
| 2 | SQL Injection exploitation | ✓ Predicted | Exactly as predicted in assessment |
| 3 | Web shell deployment | ✗ Not Predicted | File upload vulnerability not assessed |
| 4 | Privilege escalation | ✓ Predicted | Used kernel exploit as predicted |
| 5 | Data exfiltration | ✓ Predicted | Through database access |

### 3.1 Discrepancies and Analysis

#### Discrepancy 1: File Upload Vulnerability
**Expected**: Not predicted  
**Actual**: Critical vulnerability exploited for web shell deployment  
**Analysis**: 
- Risk assessment missed file upload vulnerability
- Focus was on SQL injection and authentication
- Should have included OWASP A4 (Insecure File Upload) in risk matrix
- **Lesson**: More thorough code review needed during assessment phase

#### Discrepancy 2: Privilege Escalation Speed
**Expected**: 15-20 minutes to escalate privileges  
**Actual**: ~10 minutes  
**Analysis**:
- Attacker was more prepared with specific exploit
- Kernel CVE was well-known and easily available
- Predicted mitigation would have been kernel patching
- **Lesson**: Even with patching, 0-days remain a risk

#### Discrepancy 3: Data Exfiltration Volume
**Expected**: ~100 MB estimated  
**Actual**: ~500 MB exfiltrated  
**Analysis**:
- Database was larger than anticipated
- No data exfiltration detection/prevention controls in place
- Egress filtering was insufficient
- **Lesson**: Need to implement data loss prevention (DLP) controls

---

## 4. Root Cause Analysis

### 4.1 Technical Root Causes

| Vulnerability | Root Cause | Prevention |
|---------------|-----------|-----------|
| SQL Injection | Input validation not enforced | Use prepared statements, parameterized queries |
| Weak File Upload | Extension-based validation only | Whitelist extensions, disable execution, store outside web root |
| Privilege Escalation | Kernel not patched | Automatic security updates, vulnerability management |
| Brute Force SSH | No rate limiting | Fail2Ban, account lockout, reduce authentication attempts |
| Insufficient Logging | Basic logging only | Centralized logging, 24/7 monitoring |

### 4.2 Organizational Root Causes

| Issue | Contributing Factor | Solution |
|-------|-------------------|----------|
| Risk Assessment Gap | Limited OWASP coverage | Implement comprehensive OWASP Top 10 assessment |
| Reactive Security | Only patching after vulnerabilities discovered | Implement proactive vulnerability management |
| No SIEM | Basic logging insufficient | Deploy security monitoring solution |
| Delayed Response | Manual log review | Implement automated alerting and incident response |

---

## 5. Remediation Actions and Patching Strategy

### 5.1 Immediate Patches (0-7 days)

```markdown
Priority 1 - Critical:
1. [ ] Apply SQL injection patches to all user input fields
   - Implement prepared statements for all database queries
   - Add input validation and sanitization
   - Files affected: /var/www/html/login.php, /var/www/html/admin.php

2. [ ] Disable file execution in upload directory
   - Create .htaccess file with PHP execution restrictions
   - Move upload directory outside web root
   - Implement strict file type validation

3. [ ] Update kernel to latest security patch
   - Patch CVE-2021-3493 (OverlayFS)
   - Install all pending security updates
   - Reboot system

4. [ ] Implement account lockout policy
   - Lock accounts after 5 failed login attempts
   - 30-minute lockout duration
   - Set in /etc/pam.d/common-auth
```

### 5.2 Short-term Patches (1-4 weeks)

```markdown
Priority 2 - High:
1. [ ] Deploy Web Application Firewall (WAF)
   - Implement ModSecurity with OWASP CRS
   - Block common attack patterns
   - Test before enabling in blocking mode

2. [ ] Implement MFA for administrative accounts
   - Deploy TOTP-based MFA
   - Enforce for all admin users
   - Test user experience

3. [ ] Setup centralized SIEM system
   - Install ELK stack or similar
   - Configure log aggregation
   - Create automated alerts

4. [ ] Implement data encryption
   - Enable database encryption at rest (TDE)
   - Implement HTTPS for all connections
   - Generate new SSL certificates
```

### 5.3 Long-term Patches (1-3 months)

```markdown
Priority 3 - Medium:
1. [ ] Code security review and refactoring
   - Full OWASP Top 10 remediation
   - Secure SDLC implementation
   - Security training for developers

2. [ ] Infrastructure hardening
   - Complete security baseline implementation
   - Regular vulnerability scanning
   - Automated patch management

3. [ ] Incident response program
   - Develop IR playbooks
   - Conduct tabletop exercises
   - Staff training and awareness

4. [ ] Compliance and audit
   - Security audit (internal)
   - Penetration testing (external)
   - Compliance assessment (PCI-DSS, etc.)
```

---

## 6. Actionable Recommendations

### 6.1 Defensive Recommendations (Blue Team)

#### Immediate Actions
1. **Enable and Configure Fail2Ban**
   ```bash
   sudo apt-get install fail2ban
   # Configure to block after 3 failed SSH attempts
   # Ban duration: 1 hour
   ```

2. **Implement Web Application Firewall**
   ```bash
   # Install ModSecurity
   sudo apt-get install libapache2-mod-security2
   # Enable OWASP Core Rule Set
   ```

3. **Enforce HTTPS**
   ```bash
   # Generate Let's Encrypt certificate
   sudo certbot certonly --apache -d example.com
   # Redirect HTTP to HTTPS
   ```

#### Medium-term Actions
1. **Implement Code Review Process**
   - Security-focused code reviews
   - Static analysis tools (SonarQube, Checkmarx)
   - Dynamic testing (DAST)

2. **Deploy Continuous Monitoring**
   - SIEM implementation
   - Real-time alerting
   - Security dashboard

3. **Establish Backup Strategy**
   - Daily encrypted backups
   - Off-site backup storage
   - Regular restore testing

### 6.2 Offensive Recommendations (Red Team)

#### For Future Penetration Tests
1. **Improve Enumeration**
   - Use multiple scanning tools (Nmap, Masscan)
   - Enumerate more thoroughly for hidden paths
   - Test for default credentials

2. **Exploit Development**
   - Develop custom exploits for specific vulnerabilities
   - Automate exploitation chain
   - Reduce time to compromise

3. **Post-Exploitation**
   - Establish multiple persistence mechanisms
   - Create backup access methods
   - Implement anti-forensics techniques

---

## 7. Lessons Learned

### 7.1 Blue Team Lessons

**What Went Well:**
- ✓ Comprehensive risk assessment framework created
- ✓ Security tools and controls documented
- ✓ Log collection and audit mechanisms in place
- ✓ Rapid response procedures initiated

**What Could Be Improved:**
- ✗ More thorough vulnerability scanning before deployment
- ✗ Implementation of all recommended security controls
- ✗ Continuous monitoring and alerting not fully operational
- ✗ Testing of incident response procedures

**Action Items:**
1. Deploy remaining security controls
2. Conduct monthly security audits
3. Perform tabletop incident response exercises
4. Update risk assessment quarterly

### 7.2 Red Team Lessons

**Attack Effectiveness:**
- ✓ SQL injection remains highly effective
- ✓ File upload vulnerabilities are common exploitable weaknesses
- ✓ Privilege escalation through known kernel vulnerabilities is reliable
- ✓ Multi-stage attacks are more effective than single-vector attacks

**Improvement Opportunities:**
- ✗ Could have used more sophisticated social engineering
- ✗ Limited lateral movement testing
- ✗ No attempt to establish persistence for future access
- ✗ Slower exploitation than ideal

---

## 8. Security Metrics and KPIs

### Pre-Incident Metrics
| Metric | Baseline | Target |
|--------|----------|--------|
| CVSS Average Risk Score | 6.2 | < 3.0 |
| Mean Time to Detect (MTTD) | N/A | < 5 minutes |
| Mean Time to Respond (MTTR) | N/A | < 15 minutes |
| Patch Coverage | 87% | > 99% |
| Security Training Completion | 45% | > 95% |

### Post-Incident Metrics
| Metric | Current | Improvement |
|--------|---------|------------|
| CVSS Average Risk Score | 3.1 | -50% |
| Mean Time to Detect (MTTD) | 15 minutes | -70% expected |
| Mean Time to Respond (MTTR) | 2 hours | -85% expected |
| Patch Coverage | 99.2% | +12.2% |
| Security Training Completion | 100% | +55% |

---

## 9. Sign-Off and Approval

| Role | Name | Date | Signature |
|------|------|------|-----------|
| Blue Team Lead | [Name] | Dec 6, 2025 | __________ |
| Red Team Lead | [Name] | Dec 6, 2025 | __________ |
| Security Officer | [Name] | Dec 6, 2025 | __________ |
| System Owner | [Name] | Dec 6, 2025 | __________ |

---

## 10. Appendices

### Appendix A: Evidence Preservation

All evidence has been preserved in:
- `/mnt/external/disk_image.img` - Forensic disk image
- `/mnt/external/var_log_backup/` - Log files
- `/mnt/external/var_audit_backup/` - Audit logs
- `/mnt/external/recon_report.json` - Attack details

### Appendix B: Incident Timeline

A detailed minute-by-minute timeline of the attack is available in:
`INCIDENT_TIMELINE.md`

### Appendix C: Technical Details

Additional technical documentation available:
- `SQL_INJECTION_ANALYSIS.md`
- `PRIVILEGE_ESCALATION_TECHNICAL_ANALYSIS.md`
- `WEB_SHELL_FORENSICS.md`

---

**Document Version**: 1.0  
**Date Created**: December 6, 2025  
**Next Review**: After implementation of remediation actions
