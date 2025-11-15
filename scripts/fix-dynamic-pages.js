#!/usr/bin/env node

/**
 * Script to add generateStaticParams to dynamic page routes
 * Required for static export compatibility
 */

const fs = require('fs');
const path = require('path');

const appDir = path.join(__dirname, '../src/app');

function findDynamicPages(dir) {
  const pages = [];
  
  function walkDir(currentDir) {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      
      if (entry.isDirectory() && entry.name.startsWith('[') && entry.name.endsWith(']')) {
        const pageFile = path.join(fullPath, 'page.tsx');
        if (fs.existsSync(pageFile)) {
          pages.push(pageFile);
        }
        // Recursively search subdirectories
        walkDir(fullPath);
      } else if (entry.isDirectory() && !entry.name.startsWith('.') && entry.name !== 'api') {
        walkDir(fullPath);
      }
    }
  }
  
  walkDir(dir);
  return pages;
}

function addGenerateStaticParams(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Skip if already has generateStaticParams
  if (content.includes('generateStaticParams')) {
    return false;
  }

  // Note: Client components cannot export generateStaticParams
  // For client components, we need to either:
  // 1. Convert to server component wrapper
  // 2. Use layout.tsx with generateStaticParams
  // 3. Accept that pages won't be pre-rendered
  // For now, we'll skip client components
  if (content.includes("'use client'")) {
    return false;
  }

  // Find insertion point - after 'use client' if present, or after imports
  let insertPoint = 0;
  
  // Check for 'use client'
  const useClientMatch = content.match(/^'use client'[\s\n]*/);
  if (useClientMatch) {
    insertPoint = useClientMatch[0].length;
  }
  
  // Find imports after 'use client'
  const afterUseClient = content.slice(insertPoint);
  const importMatch = afterUseClient.match(/^(import[\s\S]*?from[\s\S]*?;[\s\n]*)+/m);
  if (importMatch) {
    insertPoint += importMatch[0].length;
  }

  const generateStaticParams = `
// Generate static params for static export
// For static export, we need to pre-generate all possible pages
export async function generateStaticParams() {
  try {
    // TODO: Fetch all IDs at build time from your data source
    // For now, return empty array (pages will be generated on-demand)
    return [];
  } catch (error) {
    console.error('Error generating static params:', error);
    return [];
  }
}

`;

  content = content.slice(0, insertPoint) + generateStaticParams + content.slice(insertPoint);
  
  fs.writeFileSync(filePath, content, 'utf8');
  return true;
}

// Main execution
const dynamicPages = findDynamicPages(appDir);
console.log(`Found ${dynamicPages.length} dynamic page routes`);

let fixed = 0;
for (const page of dynamicPages) {
  if (addGenerateStaticParams(page)) {
    fixed++;
    console.log(`Fixed: ${page}`);
  }
}

console.log(`\nFixed ${fixed} pages`);

