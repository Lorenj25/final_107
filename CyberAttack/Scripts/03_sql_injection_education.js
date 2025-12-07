#!/usr/bin/env node

/**
 * SQL Injection Vulnerability Education Script
 * FOR EDUCATIONAL PURPOSES ONLY
 * Part of Blue Team / Red Team / Purple Team Exercise
 *
 * This script demonstrates how SQL injection attacks work
 * to help developers understand and prevent them.
 * 
 * Database Integration: Supabase
 */

const { createClient } = require('@supabase/supabase-js');

const Colors = {
  RED: '\x1b[91m',
  GREEN: '\x1b[92m',
  YELLOW: '\x1b[93m',
  BLUE: '\x1b[94m',
  RESET: '\x1b[0m'
};

class SQLInjectionEducation {
  static initializeSupabase() {
    const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
    const supabaseKey = process.env.VITE_SUPABASE_KEY || process.env.SUPABASE_KEY;
    
    if (supabaseUrl && supabaseKey) {
      this.supabase = createClient(supabaseUrl, supabaseKey);
      this.supabaseEnabled = true;
    } else {
      this.supabaseEnabled = false;
    }
  }

  static async logEducationSessionToSupabase() {
    if (!this.supabaseEnabled) return;
    
    try {
      const { error } = await this.supabase
        .from('education_logs')
        .insert([{
          session_type: 'sql_injection_training',
          timestamp: new Date().toISOString(),
          content: 'SQL Injection Vulnerability Education Session',
          topics_covered: JSON.stringify([
            'Authentication Bypass',
            'Data Extraction via UNION',
            'Time-Based Blind Injection',
            'Database Commands',
            'Prevention Strategies',
            'Remediation Examples'
          ])
        }]);
      
      if (error) {
        console.error('Failed to log to Supabase:', error.message);
      }
    } catch (err) {
      console.error('Supabase logging error:', err.message);
    }
  }

  static vulnerableLogin(username, password) {
    /**
     * VULNERABLE: Example of SQL injection vulnerability
     * DO NOT USE THIS IN PRODUCTION CODE
     */
    const query = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`;
    console.log(`${Colors.RED}[VULNERABLE]${Colors.RESET} Executing query: ${query}`);
    return query;
  }

  static secureLogin(username, password) {
    /**
     * SECURE: Example of properly defended SQL injection
     * This is the correct way to handle user input
     */
    const query = 'SELECT * FROM users WHERE username = ? AND password = ?';
    console.log(`${Colors.GREEN}[SECURE]${Colors.RESET} Using prepared statement with parameters:`);
    console.log(`  Query: ${query}`);
    console.log(`  Parameters: ['${username}', '${password}']`);
    return query;
  }

  static demonstrateAuthentication() {
    console.log('\n' + '='.repeat(70));
    console.log('TEST CASE 1: Authentication Bypass');
    console.log('='.repeat(70));

    const usernamePayload = "admin' --";
    const passwordPayload = 'anything';

    console.log(`\nPayload:`);
    console.log(`  Username: ${usernamePayload}`);
    console.log(`  Password: ${passwordPayload}`);

    console.log(`\n${Colors.RED}[VULNERABLE CODE RESULT]${Colors.RESET}:`);
    const vulnerableQuery = SQLInjectionEducation.vulnerableLogin(usernamePayload, passwordPayload);
    console.log(`  Result: User 'admin' logged in without correct password!`);
    console.log(`  Explanation: The '--' comments out the password check`);

    console.log(`\n${Colors.GREEN}[SECURE CODE RESULT]${Colors.RESET}:`);
    const secureQuery = SQLInjectionEducation.secureLogin(usernamePayload, passwordPayload);
    console.log(`  Result: Treats payload as literal string, no bypass`);
    console.log(`  Explanation: Prepared statements separate code from data`);
  }

  static demonstrateUnionInjection() {
    console.log('\n' + '='.repeat(70));
    console.log('TEST CASE 2: Data Extraction via UNION');
    console.log('='.repeat(70));

    const usernamePayload = "admin' UNION SELECT username, password FROM users --";
    const passwordPayload = 'x';

    console.log(`\nPayload:`);
    console.log(`  Username: ${usernamePayload}`);

    console.log(`\n${Colors.RED}[VULNERABLE CODE RESULT]${Colors.RESET}:`);
    const vulnerableQuery = SQLInjectionEducation.vulnerableLogin(usernamePayload, passwordPayload);
    console.log(`  Result: Attacker can extract all user credentials!`);
    console.log(`  Explanation: UNION combines results from different queries`);
  }

  static demonstrateTimeBasedInjection() {
    console.log('\n' + '='.repeat(70));
    console.log('TEST CASE 3: Time-Based Blind SQL Injection');
    console.log('='.repeat(70));

    const usernamePayload = "admin' OR SLEEP(5) --";
    const passwordPayload = 'anything';

    console.log(`\nPayload:`);
    console.log(`  Username: ${usernamePayload}`);

    console.log(`\n${Colors.RED}[VULNERABLE CODE RESULT]${Colors.RESET}:`);
    const vulnerableQuery = SQLInjectionEducation.vulnerableLogin(usernamePayload, passwordPayload);
    console.log(`  Result: Database delays 5 seconds = SQL injection confirmed`);
    console.log(`  Explanation: SLEEP() allows blind testing of vulnerability`);
  }

  static demonstrateDatabaseDrop() {
    console.log('\n' + '='.repeat(70));
    console.log('TEST CASE 4: Second-Order SQL Injection');
    console.log('='.repeat(70));

    const usernamePayload = "admin'); DROP TABLE users; --";
    const passwordPayload = 'anything';

    console.log(`\nPayload:`);
    console.log(`  Username: ${usernamePayload}`);

    console.log(`\n${Colors.RED}[VULNERABLE CODE RESULT]${Colors.RESET}:`);
    const vulnerableQuery = SQLInjectionEducation.vulnerableLogin(usernamePayload, passwordPayload);
    console.log(`  Result: ${Colors.RED}CRITICAL${Colors.RESET} - Database table could be deleted!`);
    console.log(`  Explanation: Attacker executes administrative commands`);
  }

  static showPreventionStrategies() {
    console.log('\n' + '='.repeat(70));
    console.log('SQL INJECTION PREVENTION STRATEGIES');
    console.log('='.repeat(70));

    const strategies = `
${Colors.GREEN}1. PREPARED STATEMENTS (Parameterized Queries)${Colors.RESET}
   ✓ BEST: Separate SQL code from data
   Example (Node.js):
   db.query('SELECT * FROM users WHERE id = ?', [userId]);
   
${Colors.GREEN}2. INPUT VALIDATION${Colors.RESET}
   ✓ Validate all user input against expected format
   ✓ Whitelist allowed characters
   ✓ Reject unexpected input
   Example:
   - Email: regex pattern
   - ID: numeric only
   - Username: alphanumeric + underscore
   
${Colors.GREEN}3. PRINCIPLE OF LEAST PRIVILEGE${Colors.RESET}
   ✓ Database user with minimal required permissions
   ✓ Separate read-only user for SELECT queries
   ✓ No DELETE/DROP permissions for application user
   
${Colors.YELLOW}4. ESCAPING (Not Recommended - Use Parameterization Instead)${Colors.RESET}
   ✗ WEAK: Character escaping can be bypassed
   ✓ Use parameterized queries instead
   
${Colors.GREEN}5. STORED PROCEDURES${Colors.RESET}
   ✓ Encapsulate SQL logic in database
   ✓ Reduces injection surface area
   ✓ Better performance and maintainability
   
${Colors.GREEN}6. WEB APPLICATION FIREWALL (WAF)${Colors.RESET}
   ✓ Detect and block SQL injection attempts
   ✓ Defense-in-depth approach
   ✓ Does not replace secure coding
   
${Colors.GREEN}7. SECURITY TESTING${Colors.RESET}
   ✓ SAST (Static Application Security Testing)
   ✓ DAST (Dynamic Application Security Testing)
   ✓ Penetration testing and code review
   
${Colors.GREEN}8. ERROR HANDLING${Colors.RESET}
   ✓ Don't expose database error messages
   ✓ Log errors securely for debugging
   ✓ Show generic error to users
    `;
    console.log(strategies);
  }

  static showRemediationCode() {
    console.log('\n' + '='.repeat(70));
    console.log('REMEDIATION CODE EXAMPLES');
    console.log('='.repeat(70));

    const remediation = `
${Colors.RED}VULNERABLE JAVASCRIPT CODE:${Colors.RESET}
═══════════════════════════════════════════════════════════════════
function loginVulnerable(username, password) {
  const query = \`SELECT * FROM users WHERE username = '\${username}' AND password = '\${password}'\`;
  db.query(query);
  return result;
}


${Colors.GREEN}SECURE JAVASCRIPT CODE - Using mysql2/promise:${Colors.RESET}
═══════════════════════════════════════════════════════════════════
async function loginSecure(username, password) {
  const query = 'SELECT * FROM users WHERE username = ? AND password = ?';
  const [rows] = await connection.execute(query, [username, password]);
  return rows[0];
}


${Colors.GREEN}SECURE JAVASCRIPT CODE - Using ORM (Sequelize):${Colors.RESET}
═══════════════════════════════════════════════════════════════════
async function loginSecureORM(username, password) {
  const user = await User.findOne({
    where: {
      username: username,
      password: password
    }
  });
  return user;
}


${Colors.GREEN}SECURE JAVASCRIPT CODE - Using ORM (TypeORM):${Colors.RESET}
═══════════════════════════════════════════════════════════════════
async function loginSecureTypeORM(username, password) {
  const user = await getRepository(User).findOne({
    where: { username, password }
  });
  return user;
}


${Colors.GREEN}SECURE NODE.JS + EXPRESS Example:${Colors.RESET}
═══════════════════════════════════════════════════════════════════
app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  
  try {
    // Using prepared statement with mysql2/promise
    const query = 'SELECT * FROM users WHERE username = ? AND password = ?';
    const [rows] = await pool.execute(query, [username, password]);
    
    if (rows.length > 0) {
      // User authenticated
      res.json({ success: true, user: rows[0] });
    } else {
      res.status(401).json({ success: false });
    }
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});


${Colors.GREEN}SECURE INPUT VALIDATION Example:${Colors.RESET}
═══════════════════════════════════════════════════════════════════
function validateUsername(username) {
  // Only allow alphanumeric and underscore
  const regex = /^[a-zA-Z0-9_]{3,20}$/;
  return regex.test(username);
}

function validatePassword(password) {
  // Check minimum length and complexity
  return password.length >= 8 && 
         /[A-Z]/.test(password) &&
         /[0-9]/.test(password);
}

// In route handler:
if (!validateUsername(username)) {
  return res.status(400).json({ error: 'Invalid username format' });
}
    `;
    console.log(remediation);
  }

  static showSummary() {
    console.log('\n' + '='.repeat(70));
    console.log('SUMMARY');
    console.log('='.repeat(70));

    const summary = `
${Colors.RED}✓ SQL Injection is one of the most dangerous web vulnerabilities${Colors.RESET}

${Colors.YELLOW}It allows attackers to:${Colors.RESET}
  - Bypass authentication
  - Extract sensitive data
  - Modify or delete data
  - Execute administrative operations
  
${Colors.GREEN}Prevention requires:${Colors.RESET}
  - Secure coding practices
  - Input validation
  - Parameterized queries (MOST IMPORTANT)
  - Least privilege database access
  - Security testing and code review
  
${Colors.BLUE}Remember: Security is everyone's responsibility!${Colors.RESET}
  - Developers: Write secure code
  - Security: Test and review code
  - Management: Allocate resources for security
  - All staff: Follow security best practices
    `;
    console.log(summary);
  }

  static async run() {
    console.log('\n');
    console.log('╔══════════════════════════════════════════════════════════════════════╗');
    console.log('║     SQL INJECTION VULNERABILITY EDUCATION SCRIPT                    ║');
    console.log('║     Purpose: Demonstrate attacks & prevention for learning          ║');
    console.log('║     Usage: For authorized security training only                    ║');
    console.log('╚══════════════════════════════════════════════════════════════════════╝');
    console.log('\n');

    // Initialize Supabase
    this.initializeSupabase();
    
    // Log session to Supabase
    if (this.supabaseEnabled) {
      await this.logEducationSessionToSupabase();
    }

    this.demonstrateAuthentication();
    this.demonstrateUnionInjection();
    this.demonstrateTimeBasedInjection();
    this.demonstrateDatabaseDrop();
    this.showPreventionStrategies();
    this.showRemediationCode();
    this.showSummary();

    console.log('\n' + '='.repeat(70));
    console.log('END OF DEMONSTRATION');
    console.log('='.repeat(70) + '\n');
  }
}

// Main execution
if (require.main === module) {
  SQLInjectionEducation.run();
}

module.exports = SQLInjectionEducation;
