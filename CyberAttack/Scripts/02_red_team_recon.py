#!/usr/bin/env python3
"""
Red Team: Automated Reconnaissance and Vulnerability Scanning Tool
Purpose: Automated information gathering and vulnerability identification
Author: Red Team
Date: December 6, 2025
"""

import socket
import sys
import os
import argparse
import subprocess
import json
from datetime import datetime
import re

class Colors:
    RED = '\033[91m'
    GREEN = '\033[92m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    RESET = '\033[0m'

class ReconTool:
    def __init__(self, target, output_file=None):
        self.target = target
        self.output_file = output_file or f"recon_report_{target}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
        self.report = {
            'target': target,
            'timestamp': datetime.now().isoformat(),
            'reconnaissance': {},
            'vulnerabilities': [],
            'notes': []
        }

    def print_banner(self):
        print(f"{self.GREEN}")
        print("""
        ╔═══════════════════════════════════════════════════╗
        ║   RED TEAM - AUTOMATED RECON TOOL v1.0           ║
        ║   Target: {} ║
        ╚═══════════════════════════════════════════════════╝
        """.format(self.target.ljust(34)))
        print(f"{self.RESET}")

    def banner(self, message):
        print(f"\n{self.BLUE}[*]{self.RESET} {message}")

    def success(self, message):
        print(f"{self.GREEN}[+]{self.RESET} {message}")

    def error(self, message):
        print(f"{self.RED}[-]{self.RESET} {message}")

    def warning(self, message):
        print(f"{self.YELLOW}[!]{self.RESET} {message}")

    def port_scan(self, ports=None):
        """Scan common ports on target"""
        self.banner(f"Performing port scan on {self.target}")
        
        if ports is None:
            ports = [20, 21, 22, 23, 25, 53, 80, 110, 143, 443, 445, 3306, 3389, 5432, 8080, 8443]
        
        open_ports = []
        
        for port in ports:
            try:
                sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
                sock.settimeout(1)
                result = sock.connect_ex((self.target, port))
                
                if result == 0:
                    service = socket.getservbyport(port, 'tcp')
                    self.success(f"Port {port} ({service}) is OPEN")
                    open_ports.append({'port': port, 'service': service, 'status': 'open'})
                
                sock.close()
            except Exception as e:
                self.error(f"Error scanning port {port}: {str(e)}")
        
        self.report['reconnaissance']['port_scan'] = open_ports
        return open_ports

    def dns_resolution(self):
        """Resolve DNS information"""
        self.banner(f"Resolving DNS information for {self.target}")
        
        try:
            ip = socket.gethostbyname(self.target)
            self.success(f"IP Address: {ip}")
            self.report['reconnaissance']['ip_address'] = ip
            
            try:
                hostnames, aliases, ips = socket.gethostbyaddr(ip)
                self.success(f"Reverse DNS: {hostnames}")
                self.report['reconnaissance']['reverse_dns'] = hostnames
            except:
                self.warning("Reverse DNS lookup failed")
        
        except socket.gaierror as e:
            self.error(f"DNS resolution failed: {str(e)}")

    def http_header_analysis(self):
        """Analyze HTTP headers for information disclosure"""
        self.banner("Analyzing HTTP headers for information disclosure")
        
        try:
            result = subprocess.run(
                ['curl', '-I', f'http://{self.target}'],
                capture_output=True,
                text=True,
                timeout=5
            )
            
            headers = {}
            for line in result.stdout.split('\n'):
                if ':' in line:
                    key, value = line.split(':', 1)
                    headers[key.strip()] = value.strip()
            
            # Look for information disclosure
            dangerous_headers = ['Server', 'X-Powered-By', 'X-AspNet-Version', 'X-Runtime']
            
            for header in dangerous_headers:
                if header in headers:
                    self.warning(f"Information Disclosure: {header}: {headers[header]}")
                    self.report['vulnerabilities'].append({
                        'type': 'Information Disclosure',
                        'severity': 'Low',
                        'detail': f"{header} header reveals: {headers[header]}"
                    })
            
            self.report['reconnaissance']['http_headers'] = headers
        
        except Exception as e:
            self.error(f"HTTP header analysis failed: {str(e)}")

    def ssl_certificate_analysis(self):
        """Analyze SSL/TLS certificate information"""
        self.banner("Analyzing SSL/TLS certificate information")
        
        try:
            result = subprocess.run(
                ['openssl', 's_client', '-connect', f'{self.target}:443', '-showcerts'],
                input='Q\n',
                capture_output=True,
                text=True,
                timeout=5
            )
            
            # Extract certificate information
            cert_info = {}
            for line in result.stdout.split('\n'):
                if 'subject=' in line or 'issuer=' in line or 'notBefore=' in line or 'notAfter=' in line:
                    cert_info[line] = True
                    self.success(f"Certificate Info: {line[:80]}")
            
            self.report['reconnaissance']['ssl_certificate'] = "Certificate analysis completed"
        
        except FileNotFoundError:
            self.warning("OpenSSL not installed, skipping certificate analysis")
        except Exception as e:
            self.error(f"SSL analysis failed: {str(e)}")

    def directory_enumeration(self):
        """Enumerate common web directories"""
        self.banner("Enumerating common web directories")
        
        common_dirs = [
            '/admin', '/admin/', '/administrator/', '/login', '/user', '/users',
            '/api', '/api/v1', '/config', '/configuration', '/backup', '/backups',
            '/test', '/tmp', '/upload', '/uploads', '/images', '/js', '/css',
            '/.git', '/.env', '/web.config', '/config.php', '/database.sql'
        ]
        
        directories = []
        
        for directory in common_dirs:
            try:
                result = subprocess.run(
                    ['curl', '-s', '-o', '/dev/null', '-w', '%{http_code}', f'http://{self.target}{directory}'],
                    timeout=3
                )
                
                if '404' not in result.stdout:
                    self.success(f"Directory found: {directory} (HTTP {result.stdout})")
                    directories.append({
                        'path': directory,
                        'status_code': result.stdout.decode().strip() if isinstance(result.stdout, bytes) else result.stdout
                    })
            except Exception as e:
                pass
        
        self.report['reconnaissance']['directories'] = directories

    def generate_report(self):
        """Generate and save report"""
        self.banner(f"Generating report: {self.output_file}")
        
        try:
            with open(self.output_file, 'w') as f:
                json.dump(self.report, f, indent=2)
            
            self.success(f"Report saved to {self.output_file}")
        except Exception as e:
            self.error(f"Failed to save report: {str(e)}")

    def run_full_reconnaissance(self):
        """Run complete reconnaissance"""
        self.print_banner()
        self.banner(f"Starting full reconnaissance scan on {self.target}")
        
        self.dns_resolution()
        self.port_scan()
        self.http_header_analysis()
        self.ssl_certificate_analysis()
        self.directory_enumeration()
        
        self.generate_report()
        
        print(f"\n{self.GREEN}[✓] Reconnaissance complete!{self.RESET}")

def main():
    parser = argparse.ArgumentParser(description='Red Team Automated Recon Tool')
    parser.add_argument('target', help='Target hostname or IP address')
    parser.add_argument('-o', '--output', help='Output file for report', default=None)
    parser.add_argument('--ports', help='Comma-separated list of ports to scan', default=None)
    
    args = parser.parse_args()
    
    recon_tool = ReconTool(args.target, args.output)
    
    if args.ports:
        ports = [int(p) for p in args.ports.split(',')]
        recon_tool.port_scan(ports)
    else:
        recon_tool.run_full_reconnaissance()

if __name__ == '__main__':
    main()
