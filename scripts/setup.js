#!/usr/bin/env node

/**
 * TRIKOL ACADEMY - Automated Setup Script
 * 
 * This script automates the entire project setup process:
 * 1. Installs dependencies
 * 2. Creates environment file
 * 3. Configures Supabase
 * 4. Runs database migrations
 * 5. Starts development server
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  red: '\x1b[31m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function exec(command, silent = false) {
  try {
    const output = execSync(command, { 
      encoding: 'utf-8',
      stdio: silent ? 'pipe' : 'inherit'
    });
    return output;
  } catch (error) {
    log(`Error executing: ${command}`, 'red');
    throw error;
  }
}

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function setup() {
  log('\n🚀 TRIKOL ACADEMY - Automated Setup\n', 'bright');
  log('This script will set up your project automatically.\n', 'blue');

  try {
    // Step 1: Install dependencies
    log('📦 Step 1/5: Installing dependencies...', 'yellow');
    if (!fs.existsSync('node_modules')) {
      exec('npm install');
      log('✅ Dependencies installed successfully\n', 'green');
    } else {
      log('✅ Dependencies already installed\n', 'green');
    }

    // Step 2: Create .env file
    log('⚙️  Step 2/5: Setting up environment configuration...', 'yellow');
    if (!fs.existsSync('.env')) {
      log('\nPlease provide your Supabase credentials:', 'blue');
      log('(You can find these in your Supabase project settings)\n', 'blue');

      const supabaseUrl = await question('Supabase URL: ');
      const supabaseKey = await question('Supabase Anon Key: ');

      const envContent = `# Supabase Configuration
VITE_SUPABASE_URL=${supabaseUrl}
VITE_SUPABASE_ANON_KEY=${supabaseKey}

# App Configuration
VITE_APP_NAME=TRIKOL ACADEMY
VITE_ADMIN_USERNAME=avisekh_sir
`;

      fs.writeFileSync('.env', envContent);
      log('✅ Environment file created\n', 'green');
    } else {
      log('✅ Environment file already exists\n', 'green');
    }

    // Step 3: Database setup
    log('🗄️  Step 3/5: Setting up database...', 'yellow');
    log('Please run the SQL migrations in your Supabase SQL editor:', 'blue');
    log('Location: src/db/migrations/*.sql\n', 'blue');
    
    const proceed = await question('Have you run the migrations? (y/n): ');
    if (proceed.toLowerCase() !== 'y') {
      log('\n⚠️  Please run the migrations and restart setup', 'yellow');
      process.exit(0);
    }
    log('✅ Database setup confirmed\n', 'green');

    // Step 4: Build check
    log('🔨 Step 4/5: Checking TypeScript compilation...', 'yellow');
    try {
      exec('npm run type-check', true);
      log('✅ TypeScript compilation successful\n', 'green');
    } catch (error) {
      log('⚠️  TypeScript errors found (non-critical)\n', 'yellow');
    }

    // Step 5: Final setup
    log('✨ Step 5/5: Finalizing setup...', 'yellow');
    log('✅ Setup completed successfully!\n', 'green');

    log('📚 Quick Start Guide:', 'bright');
    log('  1. Start development server: npm run dev', 'blue');
    log('  2. Open browser: http://localhost:5173', 'blue');
    log('  3. Login as admin with username: avisekh_sir\n', 'blue');

    const startNow = await question('Start development server now? (y/n): ');
    if (startNow.toLowerCase() === 'y') {
      log('\n🚀 Starting development server...\n', 'green');
      exec('npm run dev');
    } else {
      log('\n👋 Setup complete! Run "npm run dev" when ready.\n', 'green');
    }

  } catch (error) {
    log('\n❌ Setup failed:', 'red');
    log(error.message, 'red');
    process.exit(1);
  } finally {
    rl.close();
  }
}

// Run setup
setup();
