#!/usr/bin/env node

/**
 * Script to prepare the project for static export
 * Temporarily moves API routes to allow static export build
 */

const fs = require('fs');
const path = require('path');

const apiDir = path.join(__dirname, '../src/app/api');
const backupDir = path.join(__dirname, '../.api-backup');

function moveApiRoutes() {
  if (fs.existsSync(apiDir)) {
    // Create backup directory
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }

    // Move API directory
    console.log('Moving API routes to backup...');
    fs.renameSync(apiDir, path.join(backupDir, 'api'));
    console.log('✅ API routes moved to backup');
  }
}

function restoreApiRoutes() {
  const backedUpApi = path.join(backupDir, 'api');
  if (fs.existsSync(backedUpApi) && !fs.existsSync(apiDir)) {
    console.log('Restoring API routes from backup...');
    fs.renameSync(backedUpApi, apiDir);
    console.log('✅ API routes restored');
  }
}

const command = process.argv[2];

if (command === 'backup') {
  moveApiRoutes();
} else if (command === 'restore') {
  restoreApiRoutes();
} else {
  console.log('Usage:');
  console.log('  node scripts/prepare-static-export.js backup   - Move API routes for static export');
  console.log('  node scripts/prepare-static-export.js restore  - Restore API routes');
  process.exit(1);
}

