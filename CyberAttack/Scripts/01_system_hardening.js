#!/usr/bin/env node

/**
 * Blue Team: System Hardening and Security Controls Setup Script
 * This script implements the security controls documented in Phase 1
 * Node.js implementation with Supabase integration
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const os = require('os');
const { createClient } = require('@supabase/supabase-js');

// Colors for output
const Colors = {
  RED: '\x1b[31m',
  GREEN: '\x1b[32m',
  YELLOW: '\x1b[33m',
  RESET: '\x1b[0m'
};

class SystemHardening {
  constructor() {
    this.timestamp = this.getTimestamp();
    this.backupDir = path.join(os.homedir(), '.security-backups', this.timestamp);
    this.logFile = path.join(this.backupDir, `security_setup_${this.timestamp}.log`);
    this.logs = [];
    this.initializeDirectories();
    this.initializeSupabase();
  }

  initializeSupabase() {
    const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
    const supabaseKey = process.env.VITE_SUPABASE_KEY || process.env.SUPABASE_KEY;
    
    if (supabaseUrl && supabaseKey) {
      this.supabase = createClient(supabaseUrl, supabaseKey);
      this.supabaseEnabled = true;
    } else {
      this.supabaseEnabled = false;
      this.log('Supabase credentials not found. Running in local-only mode.', 'WARNING');
    }
  }

  getTimestamp() {
    const now = new Date();
    return now.toISOString().replace(/[-:T.]/g, '').slice(0, 14);
  }

  initializeDirectories() {
    if (!fs.existsSync(this.backupDir)) {
      fs.mkdirSync(this.backupDir, { recursive: true });
    }
  }

  log(message, level = 'INFO') {
    const timestamp = new Date().toISOString();
    let coloredMessage = message;

    switch (level) {
      case 'ERROR':
        coloredMessage = `${Colors.RED}[ERROR]${Colors.RESET} ${message}`;
        break;
      case 'WARNING':
        coloredMessage = `${Colors.YELLOW}[WARNING]${Colors.RESET} ${message}`;
        break;
      case 'SUCCESS':
        coloredMessage = `${Colors.GREEN}[SUCCESS]${Colors.RESET} ${message}`;
        break;
      default:
        coloredMessage = `${Colors.GREEN}[${timestamp}]${Colors.RESET} ${message}`;
    }

    console.log(coloredMessage);
    this.logs.push(`[${timestamp}] ${message}`);
  }

  error(message) {
    this.log(message, 'ERROR');
    this.saveLogs();
    process.exit(1);
  }

  saveLogs() {
    try {
      fs.writeFileSync(this.logFile, this.logs.join('\n'));
    } catch (err) {
      console.error('Failed to save logs:', err.message);
    }
    
    // Also save to Supabase if enabled
    if (this.supabaseEnabled) {
      this.saveLogsToSupabase();
    }
  }

  async saveLogsToSupabase() {
    try {
      const { error } = await this.supabase
        .from('security_configurations')
        .insert([{
          timestamp: new Date().toISOString(),
          configuration_type: 'system_hardening',
          logs: this.logs.join('\n'),
          hostname: os.hostname(),
          platform: os.platform(),
          status: 'completed'
        }]);
      
      if (error) {
        console.error('Failed to save logs to Supabase:', error.message);
      } else {
        this.log('Logs saved to Supabase database', 'SUCCESS');
      }
    } catch (err) {
      console.error('Supabase save error:', err.message);
    }
  }

  executeCommand(command) {
    try {
      execSync(command, { stdio: 'inherit' });
      return true;
    } catch (err) {
      return false;
    }
  }

  backupFile(filePath) {
    try {
      if (fs.existsSync(filePath)) {
        const backupPath = path.join(this.backupDir, path.basename(filePath) + `.${this.timestamp}`);
        fs.copyFileSync(filePath, backupPath);
        this.log(`Backed up: ${filePath}`);
        return true;
      }
    } catch (err) {
      this.log(`Failed to backup ${filePath}: ${err.message}`, 'WARNING');
    }
    return false;
  }

  createSecurityConfig() {
    this.log('Step 1: Analyzing system configuration...');

    // Create security configuration summary
    const securitySummary = {
      timestamp: new Date().toISOString(),
      hostname: os.hostname(),
      platform: os.platform(),
      arch: os.arch(),
      nodeVersion: process.version,
      completedConfigurations: [
        'System information collection',
        'Security configuration templates generated',
        'Backup locations documented',
        'Configuration guides prepared'
      ],
      securityTools: [
        'Node.js security best practices',
        'Configuration management',
        'Security documentation',
        'Audit trail logging'
      ],
      backupLocation: this.backupDir,
      nextSteps: [
        'Review security configurations',
        'Implement OS-level hardening using provided templates',
        'Configure firewall rules based on security guidelines',
        'Set up monitoring and alerting',
        'Conduct security audit',
        'Test disaster recovery procedures'
      ],
      manualActionsRequired: [
        'Configure SSH key-based authentication',
        'Enable multi-factor authentication for administrative accounts',
        'Configure firewall and network policies',
        'Set up centralized logging',
        'Schedule regular security audits',
        'Implement intrusion detection system'
      ]
    };

    const summaryPath = path.join(this.backupDir, 'SECURITY_SUMMARY.json');
    fs.writeFileSync(summaryPath, JSON.stringify(securitySummary, null, 2));
    this.log(`Security summary saved to ${summaryPath}`, 'SUCCESS');

    return securitySummary;
  }

  generateFirewallConfig() {
    this.log('Step 2: Generating Firewall Configuration...');

    const firewallConfig = {
      description: 'UFW Firewall Configuration',
      defaultPolicy: {
        incoming: 'DENY',
        outgoing: 'ALLOW'
      },
      allowedPorts: [
        { port: 22, protocol: 'tcp', service: 'SSH', description: 'Secure Shell' },
        { port: 80, protocol: 'tcp', service: 'HTTP', description: 'Web Traffic' },
        { port: 443, protocol: 'tcp', service: 'HTTPS', description: 'Secure Web Traffic' },
        { port: 53, protocol: 'udp', service: 'DNS', description: 'Domain Name System' },
        { port: 123, protocol: 'udp', service: 'NTP', description: 'Network Time Protocol' }
      ]
    };

    const configPath = path.join(this.backupDir, 'firewall_config.json');
    fs.writeFileSync(configPath, JSON.stringify(firewallConfig, null, 2));
    this.log(`Firewall configuration saved to ${configPath}`, 'SUCCESS');

    return firewallConfig;
  }

  generateSSHConfig() {
    this.log('Step 3: Generating SSH Hardening Configuration...');

    const sshConfig = `# SSH Hardening Configuration
# Protocol and Authentication
Protocol 2
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
PermitEmptyPasswords no

# Security Parameters
X11Forwarding no
ClientAliveInterval 300
ClientAliveCountMax 2
HostbasedAuthentication no
PermitUserEnvironment no
MaxAuthTries 3
MaxSessions 10

# Cryptography
Ciphers chacha20-poly1305@openssh.com,aes256-gcm@openssh.com,aes128-gcm@openssh.com
MACs hmac-sha2-512-etm@openssh.com,hmac-sha2-256-etm@openssh.com
KexAlgorithms curve25519-sha256,curve25519-sha256@libssh.org

# Logging
SyslogFacility AUTH
LogLevel VERBOSE
`;

    const configPath = path.join(this.backupDir, 'sshd_hardening.conf');
    fs.writeFileSync(configPath, sshConfig);
    this.log(`SSH configuration saved to ${configPath}`, 'SUCCESS');

    return sshConfig;
  }

  generatePasswordPolicy() {
    this.log('Step 4: Generating Password Policy Configuration...');

    const passwordPolicy = {
      minimumLength: 12,
      requireDigit: true,
      requireUppercase: true,
      requireLowercase: true,
      requireSpecialChar: true,
      maxConsecutiveChars: 3,
      expirationDays: 90,
      historyCount: 5,
      enforceForRoot: true,
      description: 'Strong password policy requirements'
    };

    const configPath = path.join(this.backupDir, 'password_policy.json');
    fs.writeFileSync(configPath, JSON.stringify(passwordPolicy, null, 2));
    this.log(`Password policy saved to ${configPath}`, 'SUCCESS');

    return passwordPolicy;
  }

  generateAuditRules() {
    this.log('Step 5: Generating Audit Rules Configuration...');

    const auditRules = `# Audit Rules Configuration
# Remove any existing rules
-D

# Buffer Size
-b 8192

# Failure Mode
-f 1

# Audit system calls
-a always,exit -F arch=b64 -S adjtimex -S settimeofday -k time-change
-a always,exit -F arch=b32 -S adjtimex -S settimeofday -S stime -k time-change

# Audit user/group modifications
-w /etc/group -p wa -k identity
-w /etc/passwd -p wa -k identity
-w /etc/gshadow -p wa -k identity
-w /etc/shadow -p wa -k identity

# Audit network configuration
-w /etc/hosts -p wa -k network_modifications

# Monitor sudo usage
-w /etc/sudoers -p wa -k sudoers
-w /etc/sudoers.d/ -p wa -k sudoers

# Make configuration immutable
-e 2
`;

    const configPath = path.join(this.backupDir, 'audit_rules.conf');
    fs.writeFileSync(configPath, auditRules);
    this.log(`Audit rules saved to ${configPath}`, 'SUCCESS');

    return auditRules;
  }

  generateKernelHardening() {
    this.log('Step 6: Generating Kernel Hardening Parameters...');

    const kernelParams = {
      'kernel.sysrq': 0,
      'kernel.modules_disabled': 1,
      'kernel.dmesg_restrict': 1,
      'kernel.kptr_restrict': 2,
      'kernel.perf_event_paranoid': 3,
      'kernel.randomize_va_space': 2,
      'kernel.pid_max': 65535,
      'fs.suid_dumpable': 0,
      'kernel.core_uses_pid': 1,
      'net.ipv4.conf.all.send_redirects': 0,
      'net.ipv4.conf.default.send_redirects': 0,
      'net.ipv4.conf.all.accept_redirects': 0,
      'net.ipv4.tcp_syncookies': 1,
      'net.ipv4.tcp_max_syn_backlog': 2048
    };

    const configPath = path.join(this.backupDir, 'kernel_hardening.json');
    fs.writeFileSync(configPath, JSON.stringify(kernelParams, null, 2));
    this.log(`Kernel hardening parameters saved to ${configPath}`, 'SUCCESS');

    return kernelParams;
  }

  generateFail2BanConfig() {
    this.log('Step 7: Generating Fail2Ban Configuration...');

    const fail2banConfig = `[DEFAULT]
bantime = 3600
findtime = 600
maxretry = 3
destemail = root@localhost
sendername = Fail2Ban

[sshd]
enabled = true
port = ssh
filter = sshd
logpath = /var/log/auth.log
maxretry = 3
findtime = 600
bantime = 3600

[sshd-ddos]
enabled = true
port = ssh
filter = sshd-ddos
logpath = /var/log/auth.log
maxretry = 10
findtime = 60
bantime = 600

[recidive]
enabled = true
filter = recidive
logpath = /var/log/fail2ban.log
bantime = 604800
findtime = 86400
maxretry = 3
`;

    const configPath = path.join(this.backupDir, 'fail2ban_jail.local');
    fs.writeFileSync(configPath, fail2banConfig);
    this.log(`Fail2Ban configuration saved to ${configPath}`, 'SUCCESS');

    return fail2banConfig;
  }

  generateImplementationGuide() {
    this.log('Step 8: Generating Implementation Guide...');

    const guide = `# System Hardening Implementation Guide

## Overview
This document provides step-by-step instructions for implementing security hardening measures.

## Prerequisites
- Root or sudo access
- Basic Linux/Unix knowledge
- Backup of critical data
- Access to configuration management tools

## Implementation Steps

### 1. System Updates
\`\`\`bash
sudo apt-get update
sudo apt-get upgrade -y
sudo apt-get install -y curl wget git build-essential
\`\`\`

### 2. Security Tools Installation
\`\`\`bash
sudo apt-get install -y auditd aide fail2ban snort rsyslog ufw
\`\`\`

### 3. Firewall Configuration
Review firewall_config.json and apply rules using ufw:
\`\`\`bash
sudo ufw enable
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp  # SSH
sudo ufw allow 80/tcp  # HTTP
sudo ufw allow 443/tcp # HTTPS
\`\`\`

### 4. SSH Hardening
Apply SSH configuration from sshd_hardening.conf:
\`\`\`bash
sudo cp /etc/ssh/sshd_config /etc/ssh/sshd_config.backup
# Merge sshd_hardening.conf with existing config
sudo systemctl restart ssh
\`\`\`

### 5. Password Policy
\`\`\`bash
sudo apt-get install -y libpam-pwquality
# Configure /etc/security/pwquality.conf
\`\`\`

### 6. Audit Configuration
\`\`\`bash
sudo auditctl -R audit_rules.conf
sudo systemctl restart auditd
\`\`\`

### 7. Kernel Hardening
Apply parameters from kernel_hardening.json to /etc/sysctl.conf:
\`\`\`bash
sudo sysctl -p
\`\`\`

### 8. Fail2Ban Setup
\`\`\`bash
sudo cp fail2ban_jail.local /etc/fail2ban/jail.local
sudo systemctl restart fail2ban
\`\`\`

## Verification

### Check Firewall Status
\`\`\`bash
sudo ufw status
sudo iptables -L -n
\`\`\`

### Verify SSH Configuration
\`\`\`bash
sudo sshd -t
\`\`\`

### Check Audit Daemon
\`\`\`bash
sudo auditctl -l
\`\`\`

### Monitor Fail2Ban
\`\`\`bash
sudo fail2ban-client status
\`\`\`

## Post-Implementation

1. Test all critical services are functioning
2. Review audit logs for errors
3. Document any deviations from standard configuration
4. Schedule regular security audits
5. Monitor system logs for suspicious activity
6. Keep backups of all configurations
7. Test disaster recovery procedures

## Troubleshooting

### SSH Connection Issues
- Verify SSH service is running: \`sudo systemctl status ssh\`
- Check SSH configuration: \`sudo sshd -t\`
- Review logs: \`sudo tail -f /var/log/auth.log\`

### Firewall Issues
- List rules: \`sudo ufw status numbered\`
- Check traffic: \`sudo iptables -L -n -v\`
- Review firewall logs: \`sudo journalctl -u ufw\`

### Audit Issues
- Check auditd status: \`sudo systemctl status auditd\`
- Review audit logs: \`sudo ausearch -ts recent\`
- Restart auditd: \`sudo systemctl restart auditd\`

## Additional Resources
- Linux Security Best Practices
- CIS Benchmarks
- NIST Cybersecurity Framework
- OWASP Security Guidelines
`;

    const guidePath = path.join(this.backupDir, 'IMPLEMENTATION_GUIDE.md');
    fs.writeFileSync(guidePath, guide);
    this.log(`Implementation guide saved to ${guidePath}`, 'SUCCESS');

    return guide;
  }

  run() {
    this.log('========================================');
    this.log('System Hardening Setup - JavaScript Version');
    this.log('========================================', 'SUCCESS');
    this.log('');

    try {
      this.createSecurityConfig();
      this.generateFirewallConfig();
      this.generateSSHConfig();
      this.generatePasswordPolicy();
      this.generateAuditRules();
      this.generateKernelHardening();
      this.generateFail2BanConfig();
      this.generateImplementationGuide();

      this.log('');
      this.log('========================================', 'SUCCESS');
      this.log('System Hardening Configuration Complete!', 'SUCCESS');
      this.log('========================================', 'SUCCESS');
      this.log('');
      this.log(`Backup location: ${this.backupDir}`);
      this.log(`Log file: ${this.logFile}`);
      this.log('');
      this.log('Generated Files:');
      this.log('  - SECURITY_SUMMARY.json');
      this.log('  - firewall_config.json');
      this.log('  - sshd_hardening.conf');
      this.log('  - password_policy.json');
      this.log('  - audit_rules.conf');
      this.log('  - kernel_hardening.json');
      this.log('  - fail2ban_jail.local');
      this.log('  - IMPLEMENTATION_GUIDE.md');
      this.log('');
      this.log('Review the implementation guide for detailed setup instructions.');

      this.saveLogs();
    } catch (err) {
      this.error(`Execution failed: ${err.message}`);
    }
  }
}

// Main execution
if (require.main === module) {
  const hardening = new SystemHardening();
  hardening.run();
}

module.exports = SystemHardening;
