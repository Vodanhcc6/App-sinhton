import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const TEST_GLOB = 'src/**/*.test.ts';
const SKIP = new Set([
  'node_modules', 'android', 'ios', '.expo', 'dist', 'build', 'web-build', 'coverage', '.cache',
]);
const { workspaces } = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const errors = [];
let count = 0;

function entries(dir) {
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter((entry) => !entry.isDirectory() || !SKIP.has(entry.name));
}

function checkTests(workspace, dir = '') {
  for (const entry of entries(path.join(ROOT, workspace, dir))) {
    const file = path.posix.join(dir, entry.name);
    if (entry.isDirectory()) {
      checkTests(workspace, file);
    } else if (/\.test\.tsx?$/.test(file) && !path.posix.matchesGlob(file, TEST_GLOB)) {
      errors.push(`${workspace}/${file} is not covered by ${TEST_GLOB}`);
    }
  }
}

function checkScripts(workspace) {
  const manifest = path.join(ROOT, workspace, 'package.json');
  if (!fs.existsSync(manifest)) {
    errors.push(`${workspace} is missing package.json`);
    return;
  }

  let scripts;
  try {
    scripts = JSON.parse(fs.readFileSync(manifest, 'utf8')).scripts;
  } catch (error) {
    errors.push(`${workspace}/package.json: ${error.message}`);
    return;
  }
  for (const name of ['test', 'typecheck']) {
    const command = scripts?.[name];
    if (typeof command !== 'string' || !command.trim()) {
      errors.push(`${workspace} is missing the "${name}" script`);
    } else if (/^\s*@?echo\b/i.test(command)) {
      errors.push(`${workspace} has an echo placeholder for "${name}"`);
    }
  }
}

for (const pattern of workspaces) {
  const parent = path.posix.dirname(pattern);
  for (const entry of entries(path.join(ROOT, parent))) {
    const workspace = path.posix.join(parent, entry.name);
    if (!entry.isDirectory() || !path.posix.matchesGlob(workspace, pattern)) continue;
    count++;
    checkScripts(workspace);
    checkTests(workspace);
  }
}

if (errors.length) {
  for (const error of errors) console.error(`[workspaces] ${error}`);
  process.exitCode = 1;
} else {
  console.log(`[workspaces] Checked ${count} workspaces, no issues.`);
}
