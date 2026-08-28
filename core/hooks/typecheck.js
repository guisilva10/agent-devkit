#!/usr/bin/env node
/**
 * TypeCheck — PostToolUse on TS/TSX edits.
 * Runs tsc --noEmit on the owning project and reports type errors.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const hook = require('./lib/payload');

function findProjectRoot(dir) {
  let current = dir;
  while (current !== path.dirname(current)) {
    if (fs.existsSync(path.join(current, 'tsconfig.json'))) return current;
    current = path.dirname(current);
  }
  return null;
}

hook.read((e) => {
  const fp = e.filePath;
  if (!fp || !/\.(ts|tsx)$/.test(fp)) return hook.done(e.harness);

  const root = findProjectRoot(path.dirname(path.resolve(fp)));
  if (!root) return hook.done(e.harness);

  const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  const r = spawnSync(npx, ['tsc', '--noEmit', '--pretty', 'false'], {
    cwd: root, encoding: 'utf8', timeout: 30000, env: process.env,
  });
  if (r.status === 0 || !r.stdout) return hook.done(e.harness);

  const errors = r.stdout.split('\n').filter((l) => /error TS/.test(l));
  if (!errors.length) return hook.done(e.harness);

  const out = ['[TypeCheck] ' + errors.length + ' erro(s):']
    .concat(errors.slice(0, 5).map((x) => '  ' + x))
    .concat(errors.length > 5 ? ['  ... +' + (errors.length - 5) + ' mais'] : []);

  return hook.report(e.harness, out.join('\n'));
});
