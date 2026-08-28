#!/usr/bin/env node
/**
 * Config Protection — PreToolUse on file edits.
 * Blocks edits to linter/formatter/tsconfig files so the agent fixes source
 * code instead of weakening the rules. First-time creation is allowed.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const hook = require('./lib/payload');

const PROTECTED_FILES = new Set([
  '.eslintrc', '.eslintrc.js', '.eslintrc.cjs', '.eslintrc.json', '.eslintrc.yml',
  'eslint.config.js', 'eslint.config.mjs', 'eslint.config.cjs',
  'eslint.config.ts', 'eslint.config.mts',
  '.prettierrc', '.prettierrc.json', '.prettierrc.js', '.prettierrc.cjs',
  'prettier.config.js', 'prettier.config.cjs', 'prettier.config.mjs',
  'biome.json', 'biome.jsonc',
  '.stylelintrc', '.stylelintrc.json',
  '.markdownlint.json', '.markdownlint.yaml',
  'tsconfig.json',
]);

hook.read((e) => {
  if (!e.filePath) return hook.allow(e.harness);
  const basename = path.basename(e.filePath);
  if (!PROTECTED_FILES.has(basename)) return hook.allow(e.harness);

  try {
    fs.lstatSync(e.filePath);
  } catch (err) {
    if (err.code === 'ENOENT') return hook.allow(e.harness); // creating it is fine
  }

  return hook.deny(
    e.harness,
    'BLOQUEADO: modificar ' + basename + ' nao permitido. ' +
      'Corrija o codigo-fonte pra satisfazer as regras do linter/formatter ' +
      'em vez de enfraquecer a config.'
  );
});
