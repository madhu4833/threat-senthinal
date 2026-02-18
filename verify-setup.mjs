#!/usr/bin/env node

/**
 * Threat Sentinel - System Verification Script
 * Checks if everything is set up correctly
 */

import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs/promises';
import path from 'path';

const execAsync = promisify(exec);

const checks = [];
let passed = 0;
let failed = 0;

function log(message, type = 'info') {
  const colors = {
    success: '\x1b[32m✓\x1b[0m',
    error: '\x1b[31m✗\x1b[0m',
    info: '\x1b[34mℹ\x1b[0m',
    warn: '\x1b[33m⚠\x1b[0m'
  };
  console.log(`${colors[type] || colors.info} ${message}`);
}

async function checkNodeVersion() {
  try {
    const { stdout } = await execAsync('node --version');
    const version = parseInt(stdout.trim().substring(1));
    if (version >= 20) {
      log(`Node.js ${stdout.trim()} detected`, 'success');
      passed++;
    } else {
      log(`Node.js ${stdout.trim()} - Need 20+`, 'error');
      failed++;
    }
  } catch (error) {
    log('Node.js not found', 'error');
    failed++;
  }
}

async function checkFileExists(filePath, description) {
  try {
    await fs.access(filePath);
    log(`${description} exists`, 'success');
    passed++;
    return true;
  } catch {
    log(`${description} missing`, 'error');
    failed++;
    return false;
  }
}

async function checkDependencies(dir) {
  const nodeModulesPath = path.join(dir, 'node_modules');
  try {
    await fs.access(nodeModulesPath);
    log(`Dependencies installed in ${dir}`, 'success');
    passed++;
    return true;
  } catch {
    log(`Dependencies not installed in ${dir}`, 'warn');
    log(`  Run: cd ${dir} && npm install`, 'info');
    failed++;
    return false;
  }
}

async function main() {
  console.log('\n🛡️  Threat Sentinel - System Verification\n');
  console.log('='.repeat(50));
  console.log('\n📋 Running checks...\n');

  // Check Node.js
  await checkNodeVersion();

  // Check critical files
  await checkFileExists('package.json', 'Frontend package.json');
  await checkFileExists('server/package.json', 'Backend package.json');
  await checkFileExists('server/src/index.ts', 'Backend server');
  await checkFileExists('server/src/engines/phishingDetector.ts', 'Phishing engine');
  await checkFileExists('server/src/engines/malwareDetector.ts', 'Malware engine');
  await checkFileExists('server/src/engines/urlReputationEngine.ts', 'URL engine');

  // Check dependencies
  await checkDependencies('.');
  await checkDependencies('server');

  // Summary
  console.log('\n' + '='.repeat(50));
  console.log(`\n📊 Results: ${passed} passed, ${failed} failed\n`);

  if (failed === 0) {
    log('All checks passed! Ready to start.', 'success');
    console.log('\n🚀 Quick Start:\n');
    console.log('  Terminal 1:  cd server && npm run dev');
    console.log('  Terminal 2:  npm run dev\n');
    console.log('  Frontend:    http://localhost:5173');
    console.log('  Backend API: http://localhost:8081/api\n');
  } else {
    log('Some checks failed. Please fix the issues above.', 'error');
    if (failed > 0) {
      console.log('\n💡 Quick Fix:\n');
      console.log('  npm install');
      console.log('  cd server && npm install\n');
    }
  }

  process.exit(failed > 0 ? 1 : 0);
}

main();
