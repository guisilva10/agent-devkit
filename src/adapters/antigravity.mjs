import fs from 'node:fs';
import path from 'node:path';
import { HOME, ensureDir, exists, listFiles, readJson, readText, writeJson, writeText } from '../util.mjs';
import { HOOK_PLAN, agentAsSkill, buildMergedInstructions, hookCmd, paths, splitFrontmatter } from '../core.mjs';

const CONFIG = path.join(HOME, '.gemini', 'config');
const PLUGIN = path.join(CONFIG, 'plugins', 'agent-devkit');

export const id = 'antigravity';
export const label = 'Antigravity';

/** Folders this adapter writes to, shown before installing. */
export const where = [PLUGIN];

/** Antigravity names its tools differently; hooks match on those names. */
const TOOL_MATCHER = {
  Bash: 'run_command|run_terminal_command|shell',
  'Edit|Write': 'edit_file|write_file|replace_file_content|create_file|write_to_file',
};

export function install({ mcp }) {
  ensureDir(PLUGIN);
  const done = [];

  writeJson(path.join(PLUGIN, 'plugin.json'), {
    name: 'agent-devkit',
    description: 'Agentes, skills, comandos, regras e hooks compartilhados do time.',
  });

  // Rules: a single consolidated AGENTS.md is the documented shape.
  writeText(path.join(PLUGIN, 'rules', 'AGENTS.md'), buildMergedInstructions());
  done.push('rules/AGENTS.md (instruções + regras)');

  const skillsDir = path.join(PLUGIN, 'skills');
  if (exists(skillsDir)) fs.rmSync(skillsDir, { recursive: true, force: true });
  ensureDir(skillsDir);

  let count = 0;
  for (const name of fs.readdirSync(paths.skills)) {
    copyTree(path.join(paths.skills, name), path.join(skillsDir, name));
    count++;
  }
  // No subagents and no slash commands here — both become skills.
  for (const file of listFiles(paths.agents)) {
    const skill = agentAsSkill(file);
    writeText(path.join(skillsDir, skill.id, 'SKILL.md'), skill.content);
    count++;
  }
  for (const file of listFiles(paths.commands)) {
    const { meta, body } = splitFrontmatter(readText(path.join(paths.commands, file)));
    const name = 'cmd-' + file.replace(/\.md$/, '');
    writeText(
      path.join(skillsDir, name, 'SKILL.md'),
      '---\nname: ' + name + '\ndescription: >-\n  ' +
        (meta.description || 'Comando ' + file.replace(/\.md$/, '')).replace(/\s+/g, ' ') +
        '\n---\n\n' + body.trim() + '\n'
    );
    count++;
  }
  done.push(count + ' skills (incluindo agentes e comandos)');

  writeJson(path.join(PLUGIN, 'hooks.json'), buildHooks());
  done.push('hooks.json (' + HOOK_PLAN.length + ' hooks)');

  writeJson(path.join(PLUGIN, 'mcp_config.json'), { mcpServers: stripDescriptions(mcp) });
  done.push('mcp_config.json (' + Object.keys(mcp).length + ' servers)');

  // Make sure the plugin is switched on in the global config.
  const cfgPath = path.join(CONFIG, 'config.json');
  const cfg = readJson(cfgPath, {}) || {};
  cfg.plugins = { ...(cfg.plugins || {}), 'agent-devkit': { enabled: true } };
  writeJson(cfgPath, cfg);
  done.push('config.json (plugin habilitado)');

  return done;
}

function stripDescriptions(mcp) {
  const out = {};
  for (const [name, cfg] of Object.entries(mcp)) {
    const { description, ...rest } = cfg;
    out[name] = rest;
  }
  return out;
}

function buildHooks() {
  const out = {};
  for (const plan of HOOK_PLAN) {
    const name = plan.file.replace(/\.js$/, '');
    const handler = { type: 'command', command: hookCmd(plan.file, 'antigravity'), timeout: plan.timeout };

    if (plan.event === 'SessionStart') {
      // Antigravity has no SessionStart; PreInvocation is the closest hook and
      // the handler itself only injects on the first invocation.
      out[name] = { PreInvocation: [handler] };
      continue;
    }
    out[name] = {
      [plan.event]: [{ matcher: TOOL_MATCHER[plan.matcher] || plan.matcher || '*', hooks: [handler] }],
    };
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
  if (!exists(PLUGIN)) return [];
  fs.rmSync(PLUGIN, { recursive: true, force: true });
  const cfgPath = path.join(CONFIG, 'config.json');
  const cfg = readJson(cfgPath, null);
  if (cfg?.plugins?.['agent-devkit']) {
    delete cfg.plugins['agent-devkit'];
    writeJson(cfgPath, cfg);
  }
  return ['plugins/agent-devkit'];
}

export function status() {
  const skillsDir = path.join(PLUGIN, 'skills');
  const hooks = readJson(path.join(PLUGIN, 'hooks.json'), {}) || {};
  return {
    installed: exists(path.join(PLUGIN, 'plugin.json')),
    hooks: Object.keys(hooks).length,
    skills: exists(skillsDir) ? fs.readdirSync(skillsDir).length : 0,
  };
}
