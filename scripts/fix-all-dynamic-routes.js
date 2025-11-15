#!/usr/bin/env node

/**
 * Comprehensive script to fix all dynamic routes for static export
 * Creates layout.tsx files with generateStaticParams for client component routes
 */

const fs = require('fs');
const path = require('path');

const appDir = path.join(__dirname, '../src/app');

function findDynamicRoutes(dir) {
  const routes = [];
  
  function walkDir(currentDir) {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      
      if (entry.isDirectory() && entry.name.startsWith('[') && entry.name.endsWith(']')) {
        // Check if there's a page file
        const pageFile = path.join(fullPath, 'page.tsx');
        const pageFileTs = path.join(fullPath, 'page.ts');
        const hasPage = fs.existsSync(pageFile) || fs.existsSync(pageFileTs);
        
        if (hasPage) {
          routes.push(fullPath);
        }
        
        // Recursively search subdirectories
        walkDir(fullPath);
      } else if (entry.isDirectory() && !entry.name.startsWith('.') && entry.name !== 'api' && entry.name !== 'node_modules') {
        walkDir(fullPath);
      }
    }
  }
  
  walkDir(dir);
  return routes;
}

function createLayoutIfNeeded(routeDir) {
  const layoutFile = path.join(routeDir, 'layout.tsx');
  const layoutFileTs = path.join(routeDir, 'layout.ts');
  
  // Skip if layout already exists
  if (fs.existsSync(layoutFile) || fs.existsSync(layoutFileTs)) {
    return false;
  }

  // Check if page is a client component
  const pageFile = fs.existsSync(path.join(routeDir, 'page.tsx'))
    ? path.join(routeDir, 'page.tsx')
    : path.join(routeDir, 'page.ts');
  
  const pageContent = fs.readFileSync(pageFile, 'utf8');
  const isClientComponent = pageContent.includes("'use client'");

  // Extract route name for comment
  const routeName = path.basename(routeDir).replace(/[\[\]]/g, '');

  const layoutContent = `/**
 * Layout for ${routeName} route
 * Exports generateStaticParams for static export compatibility
 */

// For static export, generate empty params
// Pages will be generated on-demand or use fallback
export async function generateStaticParams() {
  return [];
}

export default function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
`;

  fs.writeFileSync(layoutFile, layoutContent, 'utf8');
  return true;
}

// Main execution
const dynamicRoutes = findDynamicRoutes(appDir);
console.log(`Found ${dynamicRoutes.length} dynamic routes`);

let created = 0;
for (const route of dynamicRoutes) {
  if (createLayoutIfNeeded(route)) {
    created++;
    console.log(`Created layout: ${route}`);
  }
}

console.log(`\nCreated ${created} layout files`);

