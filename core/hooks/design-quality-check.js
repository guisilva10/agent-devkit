#!/usr/bin/env node
/**
 * Design Quality — PostToolUse on frontend files.
 * Flags generic, template-looking UI (AI slop) right after it is written.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const hook = require('./lib/payload');

const FRONTEND_EXT = /\.(tsx|jsx|css|scss|html|svelte|vue|astro)$/i;

const GENERIC_SIGNALS = [
  { pattern: /\bget started\b/i, label: '"Get Started" — CTA generico' },
  { pattern: /\blearn more\b/i, label: '"Learn more" — CTA generico' },
  { pattern: /\bgrid-cols-(3|4)\b/, label: 'Grid uniforme sem variacao' },
  { pattern: /\bbg-gradient-to-[trbl]/, label: 'Gradiente stock do Tailwind' },
  { pattern: /\bfrom-purple.*to-blue\b/i, label: 'Gradiente purple-to-blue (AI slop)' },
  { pattern: /\bfrom-blue.*to-purple\b/i, label: 'Gradiente blue-to-purple (AI slop)' },
  { pattern: /\brounded-full\b.*\brounded-full\b/i, label: 'Excesso de rounded-full' },
  { pattern: /\bbackdrop-blur\b/i, label: 'Glass morphism — verificar se tem proposito' },
  { pattern: /\btext-center\b.*\btext-5xl\b/i, label: 'Hero generico centralizado' },
  { pattern: /\bLorem ipsum\b/i, label: 'Placeholder text — trocar por conteudo real' },
];

const CHECKLIST = [
  'Hierarquia visual com contraste real',
  'Ritmo de espacamento intencional',
  'Profundidade, camadas ou sobreposicao',
  'Hover/focus states com proposito',
  'Cores e tipografia especificas (nao default)',
];

hook.read((e) => {
  const fp = e.filePath;
  if (!fp || !FRONTEND_EXT.test(fp) || !fs.existsSync(fp)) return hook.done(e.harness);

  const content = fs.readFileSync(path.resolve(fp), 'utf8');
  const findings = GENERIC_SIGNALS.filter((s) => s.pattern.test(content)).map((s) => s.label);
  if (!findings.length) return hook.done(e.harness);

  const out = ['[DesignCheck] ' + fp, '[DesignCheck] Sinais de UI generica:']
    .concat(findings.map((f) => '  - ' + f))
    .concat(['[DesignCheck] Verificar:'])
    .concat(CHECKLIST.map((c) => '  - ' + c));

  return hook.report(e.harness, out.join('\n'));
});
