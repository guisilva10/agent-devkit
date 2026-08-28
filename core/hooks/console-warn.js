#!/usr/bin/env node
/**
 * Console Warn — PostToolUse on file edits.
 * Reports console.log left behind in JS/TS files.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const hook = require('./lib/payload');

hook.read((e) => {
  const fp = e.filePath;
  if (!fp || !/\.(ts|tsx|js|jsx)$/.test(fp) || !fs.existsSync(fp)) return hook.done(e.harness);

  const lines = fs.readFileSync(path.resolve(fp), 'utf8').split('\n');
  const matches = [];
  lines.forEach((line, idx) => {
    if (/console\.log/.test(line) && !/\/\/.*console\.log/.test(line)) {
      matches.push('  L' + (idx + 1) + ': ' + line.trim());
    }
  });

  if (!matches.length) return hook.done(e.harness);

  const out = ['[ConsoleWarn] console.log encontrado em ' + fp]
    .concat(matches.slice(0, 5))
    .concat(matches.length > 5 ? ['  ... +' + (matches.length - 5) + ' mais'] : [])
    .concat(['[ConsoleWarn] Remover antes de commitar']);

  return hook.report(e.harness, out.join('\n'));
});
