#!/usr/bin/env node

/**
 * Temporary script to add generateStaticParams to dynamic API routes
 * This is needed for static export compatibility
 * TODO: Remove when converting to client-side data fetching in Phase 3
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const apiDir = path.join(__dirname, '../src/app/api');

function findDynamicRoutes(dir) {
  const routes = [];
  
  function walkDir(currentDir) {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      
      if (entry.isDirectory()) {
        // Check if this directory or any parent has brackets (dynamic route)
        const hasBrackets = fullPath.split(path.sep).some(part => 
          part.startsWith('[') && part.endsWith(']')
        );
        
        // Check for route.ts in this directory
        const routeFile = path.join(fullPath, 'route.ts');
        if (fs.existsSync(routeFile) && hasBrackets) {
          routes.push(routeFile);
        }
        
        // Recursively search subdirectories
        walkDir(fullPath);
      }
    }
  }
  
  walkDir(dir);
  return routes;
}

function addGenerateStaticParams(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Skip if already has generateStaticParams
  if (content.includes('generateStaticParams')) {
    return false;
  }

  // Find the first export after imports
  const importEnd = content.lastIndexOf('import');
  const importEndLine = content.substring(0, importEnd).lastIndexOf('\n');
  
  // Check if dynamic export exists
  const hasDynamic = content.includes('export const dynamic');
  
  // Insert generateStaticParams after imports
  const insertPoint = hasDynamic 
    ? content.indexOf('export const dynamic') + content.substring(content.indexOf('export const dynamic')).indexOf('\n') + 1
    : importEndLine + 1;

  const generateStaticParams = `
// Temporary: Required for static export (will be removed when converting to client-side)
export async function generateStaticParams() {
  return [];
}
`;

  content = content.slice(0, insertPoint) + generateStaticParams + content.slice(insertPoint);
  
  fs.writeFileSync(filePath, content, 'utf8');
  return true;
}

// Main execution
const dynamicRoutes = findDynamicRoutes(apiDir);
console.log(`Found ${dynamicRoutes.length} dynamic API routes`);

let fixed = 0;
for (const route of dynamicRoutes) {
  if (addGenerateStaticParams(route)) {
    fixed++;
    console.log(`Fixed: ${route}`);
  }
}

console.log(`\nFixed ${fixed} routes`);

