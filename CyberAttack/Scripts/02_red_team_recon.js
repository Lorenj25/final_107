#!/usr/bin/env node

/**
 * Red Team: Automated Reconnaissance and Vulnerability Scanning Tool
 * Purpose: Automated information gathering and vulnerability identification
 * Author: Red Team
 * Date: December 2025
 * Note: Demonstration tool for authorized security testing only
 * Database: Supabase
 */

const fs = require('fs');
const dns = require('dns').promises;
const { promisify } = require('util');
const net = require('net');
const { exec } = require('child_process');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

const execAsync = promisify(exec);

class Colors {
  static RED = '\x1b[91m';
  static GREEN = '\x1b[92m';
  static YELLOW = '\x1b[93m';
  static BLUE = '\x1b[94m';
  static RESET = '\x1b[0m';
}

class ReconTool {
  constructor(target, outputFile = null) {
    this.target = target;
    this.timestamp = this.getTimestamp();
    this.outputFile = outputFile || `recon_report_${target}_${this.timestamp}.json`;
    this.report = {
      target: target,
      timestamp: new Date().toISOString(),
      reconnaissance: {},
      vulnerabilities: [],
      notes: []
    };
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
    }
  }

  getTimestamp() {
    const now = new Date();
    return now.toISOString().replace(/[-:T.]/g, '').slice(0, 14);
  }

  printBanner() {
    console.log(`${Colors.GREEN}`);
    console.log(`
    ╔═══════════════════════════════════════════════════╗
    ║   RED TEAM - AUTOMATED RECON TOOL v2.0           ║
    ║   JavaScript Implementation                       ║
    ║   Target: ${this.target.padEnd(31)} ║
    ╚═══════════════════════════════════════════════════╝
    `);
    console.log(`${Colors.RESET}`);
  }

  banner(message) {
    console.log(`\n${Colors.BLUE}[*]${Colors.RESET} ${message}`);
  }

  success(message) {
    console.log(`${Colors.GREEN}[+]${Colors.RESET} ${message}`);
  }

  error(message) {
    console.log(`${Colors.RED}[-]${Colors.RESET} ${message}`);
  }

  warning(message) {
    console.log(`${Colors.YELLOW}[!]${Colors.RESET} ${message}`);
  }

  async portScan(ports = null) {
    this.banner(`Performing port scan on ${this.target}`);

    if (!ports) {
      ports = [20, 21, 22, 23, 25, 53, 80, 110, 143, 443, 445, 3306, 3389, 5432, 8080, 8443];
    }

    const openPorts = [];

    for (const port of ports) {
      try {
        const result = await this.checkPort(this.target, port);
        if (result.isOpen) {
          this.success(`Port ${port} (${result.service}) is OPEN`);
          openPorts.push({
            port: port,
            service: result.service,
            status: 'open'
          });
        }
      } catch (err) {
        this.error(`Error scanning port ${port}: ${err.message}`);
      }
    }

    this.report.reconnaissance.port_scan = openPorts;
    return openPorts;
  }

  async checkPort(host, port) {
    return new Promise((resolve) => {
      const socket = new net.Socket();
      const timeout = 1000;

      socket.setTimeout(timeout);

      socket.on('connect', () => {
        socket.destroy();
        const services = {
          20: 'FTP-DATA', 21: 'FTP', 22: 'SSH', 23: 'Telnet', 25: 'SMTP',
          53: 'DNS', 80: 'HTTP', 110: 'POP3', 143: 'IMAP', 443: 'HTTPS',
          445: 'SMB', 3306: 'MySQL', 3389: 'RDP', 5432: 'PostgreSQL',
          8080: 'HTTP-Alt', 8443: 'HTTPS-Alt'
        };
        resolve({ isOpen: true, service: services[port] || 'Unknown' });
      });

      socket.on('timeout', () => {
        socket.destroy();
        resolve({ isOpen: false, service: 'Unknown' });
      });

      socket.on('error', () => {
        socket.destroy();
        resolve({ isOpen: false, service: 'Unknown' });
      });

      socket.connect(port, host);
    });
  }

  async dnsResolution() {
    this.banner(`Resolving DNS information for ${this.target}`);

    try {
      const addresses = await dns.resolve4(this.target);
      const ip = addresses[0];
      this.success(`IP Address: ${ip}`);
      this.report.reconnaissance.ip_address = ip;

      try {
        const hostnames = await dns.reverse(ip);
        this.success(`Reverse DNS: ${hostnames.join(', ')}`);
        this.report.reconnaissance.reverse_dns = hostnames;
      } catch (err) {
        this.warning('Reverse DNS lookup failed');
      }
    } catch (err) {
      this.error(`DNS resolution failed: ${err.message}`);
    }
  }

  async httpHeaderAnalysis() {
    this.banner('Analyzing HTTP headers for information disclosure');

    try {
      const { stdout } = await execAsync(`curl -I http://${this.target} 2>/dev/null || echo "Failed"`);
      const headers = {};

      stdout.split('\n').forEach(line => {
        if (line.includes(':')) {
          const [key, value] = line.split(':');
          headers[key.trim()] = value.trim();
        }
      });

      const dangerousHeaders = ['Server', 'X-Powered-By', 'X-AspNet-Version', 'X-Runtime'];

      for (const header of dangerousHeaders) {
        if (headers[header]) {
          this.warning(`Information Disclosure: ${header}: ${headers[header]}`);
          this.report.vulnerabilities.push({
            type: 'Information Disclosure',
            severity: 'Low',
            detail: `${header} header reveals: ${headers[header]}`
          });
        }
      }

      this.report.reconnaissance.http_headers = headers;
    } catch (err) {
      this.error(`HTTP header analysis failed: ${err.message}`);
    }
  }

  async directoryEnumeration() {
    this.banner('Enumerating common web directories');

    const commonDirs = [
      '/admin', '/administrator/', '/login', '/user', '/users',
      '/api', '/api/v1', '/config', '/backup', '/backups',
      '/test', '/tmp', '/upload', '/uploads', '/images', '/js', '/css',
      '/.git', '/.env', '/web.config', '/config.php', '/database.sql'
    ];

    const directories = [];

    for (const directory of commonDirs) {
      try {
        const { stdout } = await execAsync(`curl -s -o /dev/null -w "%{http_code}" http://${this.target}${directory} 2>/dev/null || echo "000"`);
        const statusCode = stdout.trim();

        if (statusCode !== '404' && statusCode !== '000') {
          this.success(`Directory found: ${directory} (HTTP ${statusCode})`);
          directories.push({
            path: directory,
            status_code: statusCode
          });
        }
      } catch (err) {
        // Continue on error
      }
    }

    this.report.reconnaissance.directories = directories;
  }

  async generateReport() {
    this.banner(`Generating report: ${this.outputFile}`);

    try {
      // Save to local file
      fs.writeFileSync(this.outputFile, JSON.stringify(this.report, null, 2));
      this.success(`Report saved to ${this.outputFile}`);
      
      // Save to Supabase if enabled
      if (this.supabaseEnabled) {
        await this.saveReportToSupabase();
      }
    } catch (err) {
      this.error(`Failed to save report: ${err.message}`);
    }
  }

  async saveReportToSupabase() {
    try {
      const { error } = await this.supabase
        .from('penetration_tests')
        .insert([{
          target: this.report.target,
          timestamp: this.report.timestamp,
          port_scan: JSON.stringify(this.report.reconnaissance.port_scan || []),
          ip_address: this.report.reconnaissance.ip_address || null,
          reverse_dns: this.report.reconnaissance.reverse_dns ? JSON.stringify(this.report.reconnaissance.reverse_dns) : null,
          http_headers: this.report.reconnaissance.http_headers ? JSON.stringify(this.report.reconnaissance.http_headers) : null,
          directories: JSON.stringify(this.report.reconnaissance.directories || []),
          vulnerabilities: JSON.stringify(this.report.vulnerabilities),
          full_report: JSON.stringify(this.report)
        }]);
      
      if (error) {
        this.error(`Failed to save to Supabase: ${error.message}`);
      } else {
        this.success('Report also saved to Supabase database');
      }
    } catch (err) {
      this.error(`Supabase save error: ${err.message}`);
    }
  }

  async runFullReconnaissance() {
    this.printBanner();
    this.banner(`Starting full reconnaissance scan on ${this.target}`);

    await this.dnsResolution();
    await this.portScan();
    await this.httpHeaderAnalysis();
    await this.directoryEnumeration();

    await this.generateReport();

    console.log(`\n${Colors.GREEN}[✓] Reconnaissance complete!${Colors.RESET}`);
  }
}

// Command line argument parsing
async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.log('Usage: node 02_red_team_recon.js <target> [options]');
    console.log('Options:');
    console.log('  -o, --output <file>  Output file for report');
    console.log('  --ports <ports>      Comma-separated list of ports to scan');
    console.log('');
    console.log('Example:');
    console.log('  node 02_red_team_recon.js example.com');
    console.log('  node 02_red_team_recon.js 192.168.1.1 -o report.json');
    console.log('  node 02_red_team_recon.js example.com --ports 22,80,443');
    process.exit(1);
  }

  const target = args[0];
  let outputFile = null;
  let ports = null;

  for (let i = 1; i < args.length; i++) {
    if ((args[i] === '-o' || args[i] === '--output') && args[i + 1]) {
      outputFile = args[++i];
    } else if (args[i] === '--ports' && args[i + 1]) {
      ports = args[++i].split(',').map(p => parseInt(p.trim()));
    }
  }

  const recon = new ReconTool(target, outputFile);

  try {
    if (ports) {
      await recon.portScan(ports);
    } else {
      await recon.runFullReconnaissance();
    }
  } catch (err) {
    console.error(`${Colors.RED}Fatal error: ${err.message}${Colors.RESET}`);
    process.exit(1);
  }
}

if (require.main === module) {
  main().catch(err => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = ReconTool;
