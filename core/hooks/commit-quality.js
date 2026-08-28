#!/usr/bin/env node
/**
 * Commit Quality — PreToolUse on shell commands.
 * Blocks commits carrying secrets or .env files; warns on console.log and
 * non-conventional commit subjects.
 */
'use strict';

const { spawnSync } = require('child_process');
const hook = require('./lib/payload');

const SECRET_PATTERNS = [
  /sk[-_]live[-_][a-zA-Z0-9]{20,}/,
  /sk[-_]test[-_][a-zA-Z0-9]{20,}/,
  /sk[-_]proj[-_][a-zA-Z0-9]{20,}/,
  /AKIA[0-9A-Z]{16}/,
  /ghp_[a-zA-Z0-9]{36}/,
  /gho_[a-zA-Z0-9]{36}/,
  /xoxb-[0-9]{10,}/,
  /-----BEGIN (RSA |EC )?PRIVATE KEY-----/,
  /password\s*[:=]\s*["'][^"']{8,}["']/i,
];

const CONVENTIONAL_PREFIXES = [
  'feat', 'fix', 'refactor', 'chore', 'docs', 'test', 'style', 'perf', 'ci', 'build', 'revert',
];

function extractCommitMsg(cmd) {
  const match = cmd.match(/-m\s+["']([^"']+)["']/);
  return match ? match[1] : null;
}

function git(args, cwd) {
  return spawnSync('git', args, { cwd, encoding: 'utf8', timeout: 5000 });
}

hook.read((e) => {
  if (!/git\s+commit/.test(e.command)) return hook.allow(e.harness);

  const warnings = [];
  const staged = git(['diff', '--cached', '--name-only'], e.cwd);

  if (staged.stdout) {
    const names = staged.stdout.trim().split('\n').filter(Boolean);

    const envFiles = names.filter((f) => /\.env(?!\.example|\.template)/.test(f));
    if (envFiles.length) {
      return hook.deny(
        e.harness,
        '[CommitQuality] BLOQUEADO: arquivo .env no staging:\n' +
          envFiles.map((f) => '  - ' + f).join('\n') +
          '\n[CommitQuality] Remova do staging: git reset HEAD ' + envFiles.join(' ')
      );
    }

    for (const file of names.filter((f) => /\.(ts|tsx|js|jsx)$/.test(f))) {
      const diff = git(['diff', '--cached', file], e.cwd);
      if (!diff.stdout) continue;

      for (const pattern of SECRET_PATTERNS) {
        if (pattern.test(diff.stdout)) {
          return hook.deny(
            e.harness,
            '[CommitQuality] BLOQUEADO: possivel secret/API key em ' + file +
              '\n[CommitQuality] Remova secrets antes de commitar. Use variaveis de ambiente.'
          );
        }
      }

      const added = diff.stdout
        .split('\n')
        .filter((l) => l.startsWith('+') && !l.startsWith('+++'));
      for (const line of added) {
        if (/console\.log/.test(line)) {
          warnings.push('[CommitQuality] console.log em ' + file + ': ' + line.substring(1).trim());
        }
      }
    }
  }

  const msg = extractCommitMsg(e.command);
  if (msg) {
    const firstLine = msg.split('\n')[0];
    const hasPrefix = CONVENTIONAL_PREFIXES.some(
      (p) => firstLine.startsWith(p + ':') || firstLine.startsWith(p + '(')
    );
    if (!hasPrefix) {
      warnings.push('[CommitQuality] Subject sem prefixo conventional: "' + firstLine + '"');
      warnings.push('[CommitQuality] Use: feat:|fix:|refactor:|chore:|docs:|test:|style:|perf:');
    }
    if (firstLine.length > 72) {
      warnings.push('[CommitQuality] Subject longa (' + firstLine.length + '/72 chars)');
    }
  }

  if (warnings.length) return hook.warn(e.harness, warnings.join('\n'));
  return hook.allow(e.harness);
});
