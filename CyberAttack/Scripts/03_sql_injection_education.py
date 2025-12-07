#!/usr/bin/env python3
"""
SQL Injection Exploitation Example Script
FOR EDUCATIONAL PURPOSES ONLY
Part of Blue Team / Red Team / Purple Team Exercise

This script demonstrates how SQL injection attacks work
to help developers understand and prevent them.
"""

import sys

def vulnerable_login(username, password):
    """
    VULNERABLE: Example of SQL injection vulnerability
    DO NOT USE THIS IN PRODUCTION CODE
    """
    # This is vulnerable to SQL injection
    query = f"SELECT * FROM users WHERE username = '{username}' AND password = '{password}'"
    print(f"[VULNERABLE] Executing query: {query}")
    return query

def secure_login(username, password):
    """
    SECURE: Example of properly defended SQL injection
    This is the correct way to handle user input
    """
    # Using parameterized query (prepared statement)
    query = "SELECT * FROM users WHERE username = ? AND password = ?"
    print(f"[SECURE] Using prepared statement with parameters:")
    print(f"  Query: {query}")
    print(f"  Parameters: ['{username}', '{password}']")
    return query

def demonstrate_sql_injection():
    """
    Demonstrate common SQL injection attack vectors
    """
    print("=" * 70)
    print("SQL INJECTION VULNERABILITY DEMONSTRATION")
    print("=" * 70)
    print("\nThis script shows how SQL injection attacks work and how to prevent them.\n")
    
    # Test Case 1: Simple authentication bypass
    print("\n" + "=" * 70)
    print("TEST CASE 1: Authentication Bypass")
    print("=" * 70)
    
    username_payload = "admin' --"
    password_payload = "anything"
    
    print(f"\nPayload:")
    print(f"  Username: {username_payload}")
    print(f"  Password: {password_payload}")
    
    print(f"\n[VULNERABLE CODE RESULT]:")
    vulnerable_query = vulnerable_login(username_payload, password_payload)
    print(f"  Result: User 'admin' logged in without correct password!")
    print(f"  Explanation: The '--' comments out the password check")
    
    print(f"\n[SECURE CODE RESULT]:")
    secure_query = secure_login(username_payload, password_payload)
    print(f"  Result: Treats payload as literal string, no bypass")
    print(f"  Explanation: Prepared statements separate code from data")
    
    # Test Case 2: Union-based injection
    print("\n" + "=" * 70)
    print("TEST CASE 2: Data Extraction via UNION")
    print("=" * 70)
    
    username_payload2 = "admin' UNION SELECT username, password FROM users --"
    password_payload2 = "x"
    
    print(f"\nPayload:")
    print(f"  Username: {username_payload2}")
    
    print(f"\n[VULNERABLE CODE RESULT]:")
    vulnerable_query2 = vulnerable_login(username_payload2, password_payload2)
    print(f"  Result: Attacker can extract all user credentials!")
    print(f"  Explanation: UNION combines results from different queries")
    
    # Test Case 3: Time-based blind injection
    print("\n" + "=" * 70)
    print("TEST CASE 3: Time-Based Blind SQL Injection")
    print("=" * 70)
    
    username_payload3 = "admin' OR SLEEP(5) --"
    
    print(f"\nPayload:")
    print(f"  Username: {username_payload3}")
    
    print(f"\n[VULNERABLE CODE RESULT]:")
    vulnerable_query3 = vulnerable_login(username_payload3, password_payload)
    print(f"  Result: Database delays 5 seconds = SQL injection confirmed")
    print(f"  Explanation: SLEEP() allows blind testing of vulnerability")
    
    # Test Case 4: Command injection
    print("\n" + "=" * 70)
    print("TEST CASE 4: Second-Order SQL Injection")
    print("=" * 70)
    
    username_payload4 = "admin'); DROP TABLE users; --"
    
    print(f"\nPayload:")
    print(f"  Username: {username_payload4}")
    
    print(f"\n[VULNERABLE CODE RESULT]:")
    vulnerable_query4 = vulnerable_login(username_payload4, password_payload)
    print(f"  Result: CRITICAL - Database table could be deleted!")
    print(f"  Explanation: Attacker executes administrative commands")

def show_prevention_strategies():
    """
    Show best practices for preventing SQL injection
    """
    print("\n" + "=" * 70)
    print("SQL INJECTION PREVENTION STRATEGIES")
    print("=" * 70)
    
    strategies = """
1. PREPARED STATEMENTS (Parameterized Queries)
   ✓ BEST: Separate SQL code from data
   Example (Python):
   cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
   
2. INPUT VALIDATION
   ✓ Validate all user input against expected format
   ✓ Whitelist allowed characters
   ✓ Reject unexpected input
   Example:
   - Email: regex pattern
   - ID: numeric only
   - Username: alphanumeric + underscore
   
3. PRINCIPLE OF LEAST PRIVILEGE
   ✓ Database user with minimal required permissions
   ✓ Separate read-only user for SELECT queries
   ✓ No DELETE/DROP permissions for application user
   
4. ESCAPING (Not Recommended - Use Parameterization Instead)
   ✗ WEAK: Character escaping can be bypassed
   ✓ Use parameterized queries instead
   
5. STORED PROCEDURES
   ✓ Encapsulate SQL logic in database
   ✓ Reduces injection surface area
   ✓ Better performance and maintainability
   
6. WEB APPLICATION FIREWALL (WAF)
   ✓ Detect and block SQL injection attempts
   ✓ Defense-in-depth approach
   ✓ Does not replace secure coding
   
7. SECURITY TESTING
   ✓ SAST (Static Application Security Testing)
   ✓ DAST (Dynamic Application Security Testing)
   ✓ Penetration testing and code review
   
8. ERROR HANDLING
   ✓ Don't expose database error messages
   ✓ Log errors securely for debugging
   ✓ Show generic error to users
    """
    print(strategies)

def show_remediation_code():
    """
    Show actual remediation code examples
    """
    print("\n" + "=" * 70)
    print("REMEDIATION CODE EXAMPLES")
    print("=" * 70)
    
    remediation = """
VULNERABLE PYTHON CODE:
═══════════════════════════════════════════════════════════════════
def login_vulnerable(username, password):
    query = f"SELECT * FROM users WHERE username = '{username}' AND password = '{password}'"
    cursor.execute(query)
    return cursor.fetchone()


SECURE PYTHON CODE - Option 1 (sqlite3):
═══════════════════════════════════════════════════════════════════
def login_secure_sqlite(username, password):
    query = "SELECT * FROM users WHERE username = ? AND password = ?"
    cursor.execute(query, (username, password))
    return cursor.fetchone()


SECURE PYTHON CODE - Option 2 (mysql-connector):
═══════════════════════════════════════════════════════════════════
def login_secure_mysql(username, password):
    query = "SELECT * FROM users WHERE username = %s AND password = %s"
    cursor.execute(query, (username, password))
    return cursor.fetchone()


SECURE PYTHON CODE - Option 3 (ORM - SQLAlchemy):
═══════════════════════════════════════════════════════════════════
def login_secure_orm(username, password):
    user = User.query.filter_by(
        username=username, 
        password=password
    ).first()
    return user


SECURE PHP CODE:
═══════════════════════════════════════════════════════════════════
function loginSecure($pdo, $username, $password) {
    $stmt = $pdo->prepare('SELECT * FROM users WHERE username = ? AND password = ?');
    $stmt->execute([$username, $password]);
    return $stmt->fetch();
}


SECURE JAVASCRIPT/NODE.JS CODE:
═══════════════════════════════════════════════════════════════════
async function loginSecure(username, password) {
    const query = 'SELECT * FROM users WHERE username = ? AND password = ?';
    const [rows] = await connection.execute(query, [username, password]);
    return rows[0];
}
    """
    print(remediation)

def main():
    """
    Main execution function
    """
    print("\n")
    print("╔══════════════════════════════════════════════════════════════════════╗")
    print("║     SQL INJECTION VULNERABILITY EDUCATION SCRIPT                    ║")
    print("║     Purpose: Demonstrate attacks & prevention for learning          ║")
    print("║     Usage: For authorized security training only                    ║")
    print("╚══════════════════════════════════════════════════════════════════════╝")
    print("\n")
    
    demonstrate_sql_injection()
    show_prevention_strategies()
    show_remediation_code()
    
    print("\n" + "=" * 70)
    print("SUMMARY")
    print("=" * 70)
    print("""
✓ SQL Injection is one of the most dangerous web vulnerabilities
✓ It allows attackers to:
  - Bypass authentication
  - Extract sensitive data
  - Modify or delete data
  - Execute administrative operations
  
✓ Prevention requires:
  - Secure coding practices
  - Input validation
  - Parameterized queries (MOST IMPORTANT)
  - Least privilege database access
  - Security testing and code review
  
✓ Remember: Security is everyone's responsibility!
  - Developers: Write secure code
  - Security: Test and review code
  - Management: Allocate resources for security
  - All staff: Follow security best practices
    """)
    
    print("\n" + "=" * 70)
    print("END OF DEMONSTRATION")
    print("=" * 70 + "\n")

if __name__ == "__main__":
    main()
