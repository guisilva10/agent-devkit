#!/usr/bin/env node
/**
 * Quality Gate — PostToolUse on file edits.
 * Runs the project's own formatter (Prettier or Biome) against the edited file
 * and reports when it does not pass. No formatter configured means no gate.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const hook = require('./lib/payload');

const CHECKED_EXT = ['.ts', '.tsx', '.js', '.jsx', '.json', '.css', '.scss'];

function findProjectRoot(dir) {
  let current = dir;
  while (current !== path.dirname(current)) {
    if (fs.existsSync(path.join(current, 'package.json'))) return current;
    current = path.dirname(current);
  }
  return null;
}

function detectFormatter(root) {
  if (!root) return null;
  if (fs.existsSync(path.join(root, 'biome.json')) || fs.existsSync(path.join(root, 'biome.jsonc'))) {
    return 'biome';
  }
  const prettierFiles = [
    '.prettierrc', '.prettierrc.json', '.prettierrc.js', '.prettierrc.cjs',
    'prettier.config.js', 'prettier.config.cjs', 'prettier.config.mjs',
  ];
  for (const f of prettierFiles) {
    if (fs.existsSync(path.join(root, f))) return 'prettier';
  }
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
    if (pkg.prettier) return 'prettier';
    if (pkg.devDependencies?.prettier || pkg.dependencies?.prettier) return 'prettier';
    if (pkg.devDependencies?.['@biomejs/biome'] || pkg.dependencies?.['@biomejs/biome']) return 'biome';
  } catch {}
  return null;
}

hook.read((e) => {
  const fp = e.filePath;
  if (!fp || !fs.existsSync(fp)) return hook.done(e.harness);
  if (!CHECKED_EXT.includes(path.extname(fp).toLowerCase())) return hook.done(e.harness);

  const root = findProjectRoot(path.dirname(path.resolve(fp)));
  const formatter = detectFormatter(root);
  if (!formatter || !root) return hook.done(e.harness);

  const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  const args = formatter === 'prettier' ? ['prettier', '--check', fp] : ['biome', 'check', fp];
  const r = spawnSync(npx, args, { cwd: root, encoding: 'utf8', env: process.env, timeout: 15000 });

  if (r.status !== 0) {
    return hook.report(e.harness, '[QualityGate] ' + formatter + ' check falhou: ' + fp);
  }
  return hook.done(e.harness);
});
