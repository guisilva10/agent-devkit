#!/usr/bin/env node
/**
 * Session Context — SessionStart / PreInvocation.
 * Injects the pipeline reminder so the workflow rules stay in front of the
 * agent even in harnesses that do not auto-load every rule file.
 */
'use strict';

const hook = require('./lib/payload');

const REMINDER = [
  'Pipeline padrao para qualquer mudanca de codigo:',
  'contexto -> plan (feature grande) -> implementar -> code review -> build/types/lint/test -> commits por feature -> PR.',
  'Inegociaveis: nunca push direto na main; build tem que passar antes do commit; sem secrets no diff.',
].join(' ');

hook.read((e) => {
  if (e.harness === 'antigravity') {
    // PreInvocation fires before every model call; inject once per conversation.
    const n = e.raw.invocationNum;
    const payload = n === undefined || n <= 1 ? { injectSteps: [{ ephemeralMessage: REMINDER }] } : {};
    process.stdout.write(JSON.stringify(payload));
    process.exit(0);
  }
  // Claude Code / Codex / Copilot: stdout on SessionStart and UserPromptSubmit
  // is appended to the model's context.
  process.stdout.write(REMINDER + '\n');
  process.exit(0);
});
