#!/usr/bin/env node
// Mechanical drift check between the context files and the code, run by
// /end-session (`pnpm context:check`). It does not judge prose; it catches
// what slips through memory: paths that no longer exist, and page routes,
// API routes, tables, folders or scripts the docs never mention. Exit code
// 1 when anything is found. Plain Node, no dependencies.
//
// Set CONFIG for the project; a check whose setting is null is skipped.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CONFIG = {
  // Docs that describe the current state (progress-tracker.md is a history
  // log: old paths are legitimate there, so it is not checked).
  docs: [
    'CLAUDE.md',
    'context/architecture.md',
    'context/code-standards.md',
    'context/ui-context.md',
    'context/security.md',
    'context/ai-workflow-rules.md',
    'context/project-overview.md',
    'context/business-card.md',
  ],
  // Where a path written relative to a folder may live.
  bases: ['', 'context/', '.claude/skills/', 'app/', 'components/', 'public/'],
  // Paths mentioned on purpose although they do not exist (planned, local).
  ignoredPaths: ['.env'],
  // Every page lives under the locale segment; routes are reported without
  // it (`/services`, `/work/[slug]`), as architecture.md writes them.
  appDir: 'app/[locale]',
  // No database.
  drizzleSchema: null,
  // Folders whose subfolders must be in code-standards.md → File
  // Organization.
  organizedFolders: ['app', 'components'],
  // Top-level folders that must be in File Organization.
  topLevelFolders: ['app', 'components', 'actions', 'lib', 'hooks', 'public', 'scripts', 'context'],
};

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFileSync(join(ROOT, path), 'utf8');
const exists = (path) => existsSync(join(ROOT, path));
const isDir = (path) => exists(path) && statSync(join(ROOT, path)).isDirectory();
const dirs = (path) => (isDir(path) ? readdirSync(join(ROOT, path)).filter((d) => isDir(`${path}/${d}`)) : []);

const issues = [];
const report = (doc, message) => issues.push(`${doc}: ${message}`);
const docs = Object.fromEntries(CONFIG.docs.filter(exists).map((doc) => [doc, read(doc)]));
const architecture = docs['context/architecture.md'] ?? '';
const standards = docs['context/code-standards.md'] ?? '';
const allDocs = Object.values(docs).join('\n');
const ignored = new Set(CONFIG.ignoredPaths);

// 1. Every repository path written in backticks must exist.
const PATH_LIKE = /`([A-Za-z0-9_.\-[\]()/]+\/[A-Za-z0-9_.\-[\]()/]*)`/g;
for (const [doc, text] of Object.entries(docs)) {
  for (const [, raw] of text.matchAll(PATH_LIKE)) {
    const path = raw.replace(/\/$/, '');
    if (/^(\/|@|~|node_modules|https?:)/.test(raw) || raw.includes('..') || raw.includes('<')) continue;
    if (!/\.(tsx?|mts|mjs|js|json|md|sql|css|yml|yaml|sh|env)$/.test(path) && !raw.endsWith('/')) continue;
    if (ignored.has(raw) || ignored.has(path)) continue;
    if (CONFIG.bases.some((base) => exists(base + path))) continue;
    report(doc, `path \`${raw}\` does not exist`);
  }
}

const mentioned = (route) => architecture.includes(`\`${route}\``) || architecture.includes(` ${route}\``);

// 2. Every page route and API route must be in architecture.md.
if (CONFIG.appDir && isDir(CONFIG.appDir)) {
  const walk = (dir, segments, file) => {
    const found = [];
    for (const entry of readdirSync(join(ROOT, dir))) {
      const full = `${dir}/${entry}`;
      if (isDir(full)) {
        if (entry.startsWith('_') || ['lib', '__tests__', 'components', 'fonts'].includes(entry)) continue;
        found.push(...walk(full, /^\(.*\)$/.test(entry) ? segments : [...segments, entry], file));
      } else if (entry === file) {
        found.push(`/${segments.join('/')}`);
      }
    }
    return found;
  };
  for (const route of walk(CONFIG.appDir, [], 'page.tsx')) {
    if (route !== '/' && !mentioned(route)) report('context/architecture.md', `page route \`${route}\` is not mentioned`);
  }
  for (const route of walk(CONFIG.appDir, [], 'route.ts')) {
    if (!mentioned(route)) report('context/architecture.md', `route \`${route}\` is not mentioned`);
  }
}

// 3. Every table must be in architecture.md.
if (CONFIG.drizzleSchema && exists(CONFIG.drizzleSchema)) {
  for (const [, table] of read(CONFIG.drizzleSchema).matchAll(/pgTable\(\s*['"]([a-z_]+)['"]/g)) {
    if (!architecture.includes(`\`${table}\``)) report('context/architecture.md', `table \`${table}\` is not mentioned`);
  }
}

// 4. Folders must be in code-standards.md → File Organization.
for (const parent of CONFIG.organizedFolders) {
  for (const folder of dirs(parent).filter((d) => d !== '__tests__')) {
    if (!standards.includes(`${folder}/`)) report('context/code-standards.md', `folder \`${parent}/${folder}/\` is not in File Organization`);
  }
}
for (const folder of CONFIG.topLevelFolders.filter(isDir)) {
  if (!standards.includes(`${folder}/`)) report('context/code-standards.md', `folder \`${folder}/\` is not in File Organization`);
}

// 5. Every file in scripts/ must be mentioned in the current docs.
if (isDir('scripts')) {
  for (const file of readdirSync(join(ROOT, 'scripts'))) {
    if (!allDocs.includes(file)) report('context', `script \`scripts/${file}\` is not mentioned in any context file`);
  }
}

if (issues.length === 0) {
  console.log('context:check: no drift found.');
} else {
  console.log(`context:check: ${issues.length} issue(s):`);
  for (const issue of issues) console.log(`  - ${issue}`);
  process.exitCode = 1;
}
