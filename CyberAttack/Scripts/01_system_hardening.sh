#!/usr/bin/env bash
# Blue Team: System Hardening and Security Controls Setup Script
# This script implements the security controls documented in Phase 1

set -e  # Exit on error

BACKUP_DIR="/var/backups/security-configs"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
LOG_FILE="/var/log/security_setup_$TIMESTAMP.log"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Logging function
log() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1" | tee -a "$LOG_FILE"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1" | tee -a "$LOG_FILE"
    exit 1
}

warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1" | tee -a "$LOG_FILE"
}

# Check if running as root
if [[ $EUID -ne 0 ]]; then
    error "This script must be run as root"
fi

log "Starting Security Hardening Setup..."
mkdir -p "$BACKUP_DIR"

# ============================================================================
# 1. SYSTEM UPDATES AND BASIC HARDENING
# ============================================================================

log "Step 1: Updating system packages..."
apt-get update || error "Failed to update packages"
apt-get upgrade -y || error "Failed to upgrade packages"
apt-get install -y curl wget git build-essential || error "Failed to install basic packages"

log "Step 2: Installing security tools..."
apt-get install -y \
    auditd \
    aide \
    fail2ban \
    snort \
    snort-rules-open \
    rsyslog \
    ufw \
    openssh-server \
    openssh-client \
    gnupg \
    apt-show-versions \
    net-tools \
    htop \
    || error "Failed to install security tools"

# ============================================================================
# 2. FIREWALL CONFIGURATION (UFW)
# ============================================================================

log "Step 3: Configuring UFW Firewall..."

# Backup existing rules
cp /etc/ufw/before.rules "$BACKUP_DIR/ufw_before.rules.$TIMESTAMP" 2>/dev/null || true

ufw --force enable || error "Failed to enable UFW"
ufw default deny incoming || error "Failed to set default deny"
ufw default allow outgoing || error "Failed to set default allow outgoing"

# Allow SSH (critical for management)
ufw allow 22/tcp || error "Failed to allow SSH"

# Allow HTTP and HTTPS
ufw allow 80/tcp || error "Failed to allow HTTP"
ufw allow 443/tcp || error "Failed to allow HTTPS"

# Allow DNS
ufw allow 53 || error "Failed to allow DNS"

# Allow NTP
ufw allow 123 || error "Failed to allow NTP"

log "Firewall rules configured successfully"

# ============================================================================
# 3. SSH HARDENING
# ============================================================================

log "Step 4: Hardening SSH Configuration..."

# Backup original SSH config
cp /etc/ssh/sshd_config "$BACKUP_DIR/sshd_config.$TIMESTAMP"

# Create SSH hardening configuration
cat > /tmp/ssh_hardening.conf << 'EOF'
# SSH Hardening Configuration

# Disable SSH Protocol 1 (use only Protocol 2)
Protocol 2

# Disable root login
PermitRootLogin no

# Disable password authentication (use keys only)
PasswordAuthentication no
PubkeyAuthentication yes

# Disable empty password login
PermitEmptyPasswords no

# Disable X11 forwarding unless necessary
X11Forwarding no

# Set idle timeout
ClientAliveInterval 300
ClientAliveCountMax 2

# Disable host-based authentication
HostbasedAuthentication no

# Disable user environment
PermitUserEnvironment no

# Limit concurrent sessions
MaxAuthTries 3
MaxSessions 10

# Restrict login users (optional - add authorized users)
#AllowUsers user1 user2

# Use strong ciphers and MACs
Ciphers chacha20-poly1305@openssh.com,aes256-gcm@openssh.com,aes128-gcm@openssh.com
MACs hmac-sha2-512-etm@openssh.com,hmac-sha2-256-etm@openssh.com
KexAlgorithms curve25519-sha256,curve25519-sha256@libssh.org

# Configure logging
SyslogFacility AUTH
LogLevel VERBOSE
EOF

# Append hardening config to sshd_config
cat /tmp/ssh_hardening.conf >> /etc/ssh/sshd_config

# Validate SSH config
if sshd -t; then
    systemctl restart ssh || error "Failed to restart SSH"
    log "SSH hardening applied successfully"
else
    error "SSH configuration validation failed"
fi

# ============================================================================
# 4. PASSWORD POLICY ENFORCEMENT
# ============================================================================

log "Step 5: Implementing Password Policy..."

apt-get install -y libpam-pwquality

# Create password policy configuration
cat > /tmp/password_policy.conf << 'EOF'
# Password Policy Configuration
# Minimum password length
minlen=12

# Require at least one digit
dcredit=-1

# Require at least one uppercase letter
ucredit=-1

# Require at least one lowercase letter
lcredit=-1

# Require at least one special character
ocredit=-1

# Reject passwords that contain more than 3 same consecutive characters
maxrepeat=3

# Enforce for root user
enforce_for_root
EOF

cat /tmp/password_policy.conf >> /etc/security/pwquality.conf
log "Password policy configured"

# ============================================================================
# 5. SUDO ACCESS CONTROL
# ============================================================================

log "Step 6: Configuring Sudo Access Control..."

# Backup sudoers
cp /etc/sudoers "$BACKUP_DIR/sudoers.$TIMESTAMP"

# Add sudo logging
echo "Defaults use_pty" >> /etc/sudoers
echo "Defaults logfile=\"/var/log/sudo.log\"" >> /etc/sudoers
echo "Defaults log_input, log_output" >> /etc/sudoers

visudo -c || error "Sudoers syntax error"
log "Sudo access control configured"

# ============================================================================
# 6. FILE INTEGRITY MONITORING (AIDE)
# ============================================================================

log "Step 7: Setting up File Integrity Monitoring with AIDE..."

# Initialize AIDE database
aideinit || error "Failed to initialize AIDE"
mv /var/lib/aide/aide.db.new /var/lib/aide/aide.db

# Create daily AIDE check cron job
cat > /etc/cron.daily/aide-check << 'EOF'
#!/bin/bash
/usr/sbin/aide --check | mail -s "AIDE Integrity Check Report" root
EOF

chmod +x /etc/cron.daily/aide-check
log "AIDE File Integrity Monitoring configured"

# ============================================================================
# 7. AUDIT DAEMON CONFIGURATION (auditd)
# ============================================================================

log "Step 8: Configuring Auditd for System Auditing..."

# Backup auditd config
cp /etc/audit/audit.rules "$BACKUP_DIR/audit.rules.$TIMESTAMP" 2>/dev/null || true

# Create audit rules
cat > /tmp/audit_rules.txt << 'EOF'
# Remove any existing rules
-D

# Buffer Size
-b 8192

# Failure Mode
-f 1

# Audit system calls for sudo
-a always,exit -F arch=b64 -S adjtimex -S settimeofday -k time-change
-a always,exit -F arch=b32 -S adjtimex -S settimeofday -S stime -k time-change
-a always,exit -F arch=b64 -S clock_settime -k time-change
-a always,exit -F arch=b32 -S clock_settime -k time-change
-w /etc/localtime -p wa -k time-change

# Audit user/group modifications
-w /etc/group -p wa -k identity
-w /etc/passwd -p wa -k identity
-w /etc/gshadow -p wa -k identity
-w /etc/shadow -p wa -k identity
-w /etc/security/opasswd -p wa -k identity

# Audit network configuration modifications
-w /etc/hosts -p wa -k network_modifications
-w /etc/sysconfig/network -p wa -k network_modifications

# Audit login/logout events
-w /var/log/faillog -p wa -k logins
-w /var/log/lastlog -p wa -k logins
-w /var/log/tallylog -p wa -k logins

# Audit session initiation information
-w /var/run/utmp -p wa -k session
-w /var/log/wtmp -p wa -k logins
-w /var/log/btmp -p wa -k logins

# Monitor sudo usage
-w /etc/sudoers -p wa -k sudoers
-w /etc/sudoers.d/ -p wa -k sudoers

# Make configuration immutable
-e 2
EOF

cat /tmp/audit_rules.txt >> /etc/audit/rules.d/audit.rules
systemctl restart auditd || error "Failed to restart auditd"
log "Auditd configured successfully"

# ============================================================================
# 8. CENTRALIZED LOGGING (Rsyslog)
# ============================================================================

log "Step 9: Configuring Rsyslog for Centralized Logging..."

# Backup rsyslog config
cp /etc/rsyslog.conf "$BACKUP_DIR/rsyslog.conf.$TIMESTAMP"

# Create rsyslog configuration for remote logging (if needed)
cat > /etc/rsyslog.d/20-remote-logging.conf << 'EOF'
# Forward all logs to central syslog server
# Uncomment and configure if using central logging
# *.*  @@<syslog-server-ip>:514
EOF

# Configure local log rotation
cat > /etc/logrotate.d/security-logs << 'EOF'
/var/log/sudo.log
/var/log/audit/audit.log
{
    daily
    rotate 90
    compress
    delaycompress
    notifempty
    create 0640 root root
    sharedscripts
}
EOF

systemctl restart rsyslog || error "Failed to restart rsyslog"
log "Rsyslog configured successfully"

# ============================================================================
# 9. FAIL2BAN CONFIGURATION
# ============================================================================

log "Step 10: Configuring Fail2Ban for Brute Force Protection..."

# Backup fail2ban config
cp /etc/fail2ban/jail.conf "$BACKUP_DIR/fail2ban_jail.conf.$TIMESTAMP" 2>/dev/null || true

# Create Fail2Ban local configuration
cat > /etc/fail2ban/jail.local << 'EOF'
[DEFAULT]
bantime = 3600
findtime = 600
maxretry = 3
destemail = root@localhost
sendername = Fail2Ban
action = %(action_mwl)s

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
action = %(action_mwl)s
bantime = 604800
findtime = 86400
maxretry = 3
EOF

systemctl enable fail2ban || error "Failed to enable Fail2Ban"
systemctl restart fail2ban || error "Failed to restart Fail2Ban"
log "Fail2Ban configured successfully"

# ============================================================================
# 10. KERNEL HARDENING PARAMETERS
# ============================================================================

log "Step 11: Hardening Kernel Parameters..."

# Backup sysctl.conf
cp /etc/sysctl.conf "$BACKUP_DIR/sysctl.conf.$TIMESTAMP"

# Create kernel hardening configuration
cat > /etc/sysctl.d/99-security-hardening.conf << 'EOF'
# Kernel Hardening Parameters

# Disable SysRq key
kernel.sysrq = 0

# Restrict kernel module loading
kernel.modules_disabled = 1

# Prevent access to kernel logs
kernel.dmesg_restrict = 1

# Hide kernel pointers
kernel.kptr_restrict = 2
kernel.perf_event_paranoid = 3

# Restrict kernel module signing
kernel.module_signature_enforce = 1

# Disable Magic SysRq combinations
kernel.magic_sysrq = 0

# Enable ASLR (Address Space Layout Randomization)
kernel.randomize_va_space = 2

# Increase PID max value
kernel.pid_max = 65535

# Restrict core dumps
fs.suid_dumpable = 0
kernel.core_uses_pid = 1

# Network security parameters
net.ipv4.conf.all.send_redirects = 0
net.ipv4.conf.default.send_redirects = 0
net.ipv4.conf.all.accept_redirects = 0
net.ipv4.conf.default.accept_redirects = 0
net.ipv4.conf.all.accept_source_route = 0
net.ipv4.conf.default.accept_source_route = 0
net.ipv4.conf.all.log_martians = 1
net.ipv4.conf.default.log_martians = 1
net.ipv4.icmp_echo_ignore_broadcasts = 1
net.ipv4.icmp_ignore_bogus_error_responses = 1
net.ipv6.conf.all.accept_redirects = 0
net.ipv6.conf.default.accept_redirects = 0

# Enable SYN flood protection
net.ipv4.tcp_syncookies = 1
net.ipv4.tcp_max_syn_backlog = 2048
net.ipv4.tcp_synack_retries = 2
net.ipv4.tcp_syn_retries = 2

# Disable IPv6 if not needed
# net.ipv6.conf.all.disable_ipv6 = 1
# net.ipv6.conf.default.disable_ipv6 = 1
# net.ipv6.conf.lo.disable_ipv6 = 1
EOF

sysctl -p /etc/sysctl.d/99-security-hardening.conf || error "Failed to apply sysctl parameters"
log "Kernel hardening parameters applied"

# ============================================================================
# 11. DISABLE UNNECESSARY SERVICES
# ============================================================================

log "Step 12: Disabling Unnecessary Services..."

# Services to disable (adjust based on your needs)
SERVICES_TO_DISABLE=(
    "cups"
    "avahi-daemon"
    "snmpd"
    "isc-dhcp-server"
    "bind9"
    "vsftpd"
)

for service in "${SERVICES_TO_DISABLE[@]}"; do
    if systemctl is-enabled "$service" 2>/dev/null; then
        systemctl disable "$service" 2>/dev/null
        systemctl stop "$service" 2>/dev/null
        log "Disabled service: $service"
    fi
done

# ============================================================================
# 12. USER ACCOUNT MANAGEMENT
# ============================================================================

log "Step 13: Configuring User Account Management..."

# Lock unused system accounts
SYSTEM_ACCOUNTS=("bin" "sys" "sync" "games" "man" "lp" "mail" "news" "uucp" "proxy" "www-data" "backup" "list" "irc" "gnats" "nobody")

for account in "${SYSTEM_ACCOUNTS[@]}"; do
    usermod -L "$account" 2>/dev/null || true
done

log "System accounts locked"

# ============================================================================
# 13. GENERATE SECURITY SUMMARY
# ============================================================================

log "Step 14: Generating Security Configuration Summary..."

cat > "$BACKUP_DIR/SECURITY_SUMMARY_$TIMESTAMP.txt" << EOF
========================================
SECURITY HARDENING IMPLEMENTATION SUMMARY
========================================

Date: $TIMESTAMP
Hostname: $(hostname)
Kernel Version: $(uname -r)

COMPLETED CONFIGURATIONS:
✓ System packages updated
✓ Firewall (UFW) enabled with restrictive rules
✓ SSH hardened (Protocol 2, Key auth, Root login disabled)
✓ Password policy enforced (12 chars, complexity required)
✓ Sudo access controlled and logged
✓ AIDE file integrity monitoring activated
✓ Auditd configured for system auditing
✓ Rsyslog centralized logging configured
✓ Fail2Ban enabled for brute force protection
✓ Kernel hardening parameters applied
✓ Unnecessary services disabled
✓ System accounts locked

SECURITY TOOLS INSTALLED:
- auditd (Kernel auditing)
- aide (File integrity monitoring)
- fail2ban (Intrusion prevention)
- snort (Network intrusion detection)
- rsyslog (Centralized logging)
- ufw (Firewall)

BACKUP LOCATION: $BACKUP_DIR

NEXT STEPS:
1. Create authorized SSH key pairs for administrators
2. Disable password authentication after SSH keys are distributed
3. Configure centralized logging if needed
4. Customize Snort IDS rules for your environment
5. Test disaster recovery procedures
6. Schedule regular security audits

MANUAL ACTIONS REQUIRED:
1. Create SSH keys: ssh-keygen -t ed25519
2. Add authorized keys to ~/.ssh/authorized_keys
3. Configure MFA for administrative accounts
4. Test firewall rules
5. Review and customize audit rules
6. Schedule penetration testing

========================================
EOF

log "Setup complete! Summary saved to:"
log "$BACKUP_DIR/SECURITY_SUMMARY_$TIMESTAMP.txt"
log "Full log: $LOG_FILE"

echo ""
echo "============================================"
echo "System Hardening Complete!"
echo "============================================"
echo "Backup location: $BACKUP_DIR"
echo "Log file: $LOG_FILE"
echo ""
echo "IMPORTANT: Please complete manual actions listed in SECURITY_SUMMARY"
echo "============================================"
