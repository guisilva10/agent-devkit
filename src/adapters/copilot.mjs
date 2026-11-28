import fs from 'node:fs';
import path from 'node:path';
import { HOME, backup, ensureDir, exists, listFiles, readJson, readText, writeJson, writeText } from '../util.mjs';
import { HOOK_PLAN, buildMergedInstructions, hookCmd, paths, splitFrontmatter } from '../core.mjs';
import { vscodeUserDir } from '../detect.mjs';

const ROOT = path.join(HOME, '.copilot');
const DEVKIT_TAG = '.agent-devkit';

export const id = 'copilot';
export const label = 'VS Code (GitHub Copilot)';

/** Folders this adapter writes to, shown before installing. */
export const where = [ROOT, path.join(vscodeUserDir(), 'mcp.json')];

export function install({ mcp }) {
  ensureDir(ROOT);
  const done = [];

  const agentsMd = path.join(ROOT, 'AGENTS.md');
  const current = readText(agentsMd);
  if (current && !current.includes('Agent Devkit — Configuração Global')) backup(agentsMd);
  writeText(agentsMd, buildMergedInstructions());
  done.push('AGENTS.md (instruções + regras)');

  // Rules also ship as scoped instruction files so they attach by file type.
  const instrDir = path.join(ROOT, 'instructions');
  ensureDir(instrDir);
  for (const file of listFiles(paths.rules)) {
    const name = file.replace(/\.md$/, '');
    const { body } = splitFrontmatter(readText(path.join(paths.rules, file)));
    writeText(
      path.join(instrDir, name + '.instructions.md'),
      '---\napplyTo: "' + applyToFor(name) + '"\n---\n\n' + body.trim() + '\n'
    );
  }
  done.push(listFiles(paths.rules).length + ' instructions (applyTo por tipo de arquivo)');

  const promptsDir = path.join(ROOT, 'prompts');
  ensureDir(promptsDir);
  for (const file of listFiles(paths.commands)) {
    const name = file.replace(/\.md$/, '');
    const { meta, body } = splitFrontmatter(readText(path.join(paths.commands, file)));
    writeText(
      path.join(promptsDir, name + '.prompt.md'),
      '---\nmode: agent\ndescription: "' +
        String(meta.description || name).replace(/"/g, "'").replace(/\s+/g, ' ') +
        '"\n---\n\n' + body.trim() + '\n'
    );
  }
  done.push(listFiles(paths.commands).length + ' prompt files (slash commands)');

  const agentsDir = path.join(ROOT, 'agents');
  ensureDir(agentsDir);
  for (const file of listFiles(paths.agents)) {
    const { meta, body } = splitFrontmatter(readText(path.join(paths.agents, file)));
    const name = meta.name || file.replace(/\.md$/, '');
    const description = String(meta.description || name)
      .replace(/<example>[\s\S]*?<\/example>/g, '')
      .replace(/\s+/g, ' ')
      .replace(/"/g, "'")
      .trim()
      .slice(0, 600);
    writeText(
      path.join(agentsDir, name + '.agent.md'),
      '---\nname: ' + name + '\ndescription: "' + description + '"\n---\n\n' + body.trim() + '\n'
    );
  }
  done.push(listFiles(paths.agents).length + ' custom agents (.agent.md)');

  const skillsDir = path.join(ROOT, 'skills');
  if (exists(skillsDir)) fs.rmSync(skillsDir, { recursive: true, force: true });
  ensureDir(skillsDir);
  for (const name of fs.readdirSync(paths.skills)) {
    copyTree(path.join(paths.skills, name), path.join(skillsDir, name));
  }
  done.push(fs.readdirSync(paths.skills).length + ' skills');

  // Hooks use the Claude Code contract, which Copilot mirrors.
  const hooksPath = path.join(ROOT, 'hooks.json');
  const hooksFile = readJson(hooksPath, {}) || {};
  hooksFile.hooks = mergeHooks(hooksFile.hooks || {});
  writeJson(hooksPath, hooksFile);
  done.push('hooks.json (' + HOOK_PLAN.length + ' hooks)');

  // MCP servers go in the VS Code user profile.
  const userDir = vscodeUserDir();
  if (exists(userDir)) {
    const mcpPath = path.join(userDir, 'mcp.json');
    const cfg = readJson(mcpPath, {}) || {};
    cfg.servers = { ...(cfg.servers || {}), ...toVsCodeServers(mcp) };
    writeJson(mcpPath, cfg);
    done.push('mcp.json do perfil VS Code (' + Object.keys(mcp).length + ' servers)');
  } else {
    done.push('perfil do VS Code não encontrado, MCP não configurado');
  }

  return done;
}

function applyToFor(rule) {
  const map = {
    'typescript-react': '**/*.{ts,tsx,js,jsx}',
    'react-patterns': '**/*.{tsx,jsx}',
    accessibility: '**/*.{tsx,jsx,html,vue,svelte}',
    'design-quality': '**/*.{tsx,jsx,css,scss}',
    performance: '**/*.{ts,tsx,js,jsx,sql}',
    'database-best-practices': '**/*.{sql,prisma,ts}',
    testing: '**/*.{test,spec}.{ts,tsx,js,jsx,py}',
  };
  return map[rule] || '**';
}

function toVsCodeServers(mcp) {
  const out = {};
  for (const [name, cfg] of Object.entries(mcp)) {
    out[name] = { type: 'stdio', command: cfg.command, args: cfg.args || [] };
  }
  return out;
}

function mergeHooks(existing) {
  const out = {};
  for (const [event, groups] of Object.entries(existing)) {
    const kept = (groups || [])
      .map((g) => ({ ...g, hooks: (g.hooks || []).filter((h) => !String(h.command || '').includes(DEVKIT_TAG)) }))
      .filter((g) => (g.hooks || []).length > 0);
    if (kept.length) out[event] = kept;
  }
  for (const plan of HOOK_PLAN) {
    const entry = { type: 'command', command: hookCmd(plan.file, 'copilot'), timeout: plan.timeout };
    const group = plan.matcher ? { matcher: plan.matcher, hooks: [entry] } : { hooks: [entry] };
    out[plan.event] = (out[plan.event] || []).concat([group]);
  }
  return out;
}

function copyTree(src, dest) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    ensureDir(dest);
    for (const e of fs.readdirSync(src)) copyTree(path.join(src, e), path.join(dest, e));
    return;
  }
  ensureDir(path.dirname(dest));
  fs.copyFileSync(src, dest);
}

export function uninstall() {
  const removed = [];
  for (const dir of ['instructions', 'prompts', 'agents', 'skills']) {
    const p = path.join(ROOT, dir);
    if (exists(p)) { fs.rmSync(p, { recursive: true, force: true }); removed.push(dir); }
  }
  for (const f of ['AGENTS.md', 'hooks.json']) {
    const p = path.join(ROOT, f);
    if (exists(p)) { fs.rmSync(p, { force: true }); removed.push(f); }
  }
  return removed;
}

export function status() {
  const hooks = readJson(path.join(ROOT, 'hooks.json'), {}) || {};
  const count = Object.values(hooks.hooks || {})
    .flat()
    .flatMap((g) => g.hooks || [])
    .filter((h) => String(h.command || '').includes(DEVKIT_TAG)).length;
  const skillsDir = path.join(ROOT, 'skills');
  return {
    installed: exists(path.join(ROOT, 'AGENTS.md')),
    hooks: count,
    skills: exists(skillsDir) ? fs.readdirSync(skillsDir).length : 0,
  };
}
