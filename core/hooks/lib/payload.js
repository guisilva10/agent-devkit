'use strict';
/**
 * Cross-harness hook payload normalizer.
 *
 * Each harness feeds hooks a different JSON shape on stdin and expects a
 * different answer back. This module hides both differences so a hook can be
 * written once and installed everywhere.
 *
 * Harness is passed as `--harness=<name>` by the installer-generated config.
 *
 *   claude      Claude Code       snake_case, tool_input.{file_path,command}
 *   codex       OpenAI Codex      same event names as Claude, snake_case
 *   antigravity Antigravity       camelCase, toolCall.{name,args}, JSON stdout
 *   copilot     VS Code Copilot   Claude Code-compatible
 */

const MAX_STDIN = 1024 * 1024;

const PATH_KEYS = [
  'file_path', 'filePath', 'path', 'target_file', 'TargetFile',
  'absolute_path', 'AbsolutePath', 'notebook_path', 'uri', 'Uri',
];
const COMMAND_KEYS = [
  'command', 'Command', 'command_line', 'CommandLine', 'cmd', 'Cmd', 'script',
];

function harnessFromArgv(argv) {
  const flag = (argv || process.argv).find((a) => a.startsWith('--harness='));
  if (flag) return flag.slice('--harness='.length);
  return process.env.DEVKIT_HARNESS || 'claude';
}

function pick(obj, keys) {
  if (!obj || typeof obj !== 'object') return '';
  for (const k of keys) {
    const v = obj[k];
    if (typeof v === 'string' && v) return v;
  }
  return '';
}

/** Antigravity tool names -> the canonical names hooks match on. */
function canonicalTool(name) {
  const n = String(name || '');
  const table = {
    run_command: 'Bash',
    run_terminal_command: 'Bash',
    edit_file: 'Edit',
    replace_file_content: 'Edit',
    write_file: 'Write',
    write_to_file: 'Write',
    create_file: 'Write',
    view_file: 'Read',
    read_file: 'Read',
    shell: 'Bash',
  };
  return table[n.toLowerCase()] || n;
}

function normalize(raw, harness) {
  const args = raw.toolCall?.args || raw.tool_input || raw.toolInput || raw.arguments || {};
  const toolName =
    raw.toolCall?.name || raw.tool_name || raw.toolName || raw.tool || '';

  return {
    harness,
    event: raw.hook_event_name || raw.hookEventName || raw.event || '',
    tool: canonicalTool(toolName),
    rawTool: toolName,
    filePath: pick(args, PATH_KEYS),
    command: pick(args, COMMAND_KEYS),
    cwd: raw.cwd || (Array.isArray(raw.workspacePaths) ? raw.workspacePaths[0] : '') || process.cwd(),
    error: raw.error || '',
    raw,
  };
}

/** Read stdin, parse JSON, hand a normalized event to `fn`. Never throws. */
function read(fn) {
  const harness = harnessFromArgv();
  let data = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (chunk) => {
    if (data.length < MAX_STDIN) data += chunk.substring(0, MAX_STDIN - data.length);
  });
  process.stdin.on('end', () => {
    let raw = {};
    try {
      raw = data.trim() ? JSON.parse(data) : {};
    } catch {
      raw = {};
    }
    try {
      fn(normalize(raw, harness));
    } catch {
      allow(harness);
    }
  });
  // Harnesses that invoke a hook with no stdin must not hang the agent loop.
  process.stdin.on('error', () => allow(harness));
}

function isJsonProtocol(harness) {
  return harness === 'antigravity';
}

/** Let the action through. */
function allow(harness) {
  if (isJsonProtocol(harness)) process.stdout.write(JSON.stringify({ decision: 'allow' }));
  process.exit(0);
}

/** Block the action and tell the agent why. */
function deny(harness, reason) {
  if (isJsonProtocol(harness)) {
    process.stdout.write(JSON.stringify({ decision: 'deny', reason }));
    process.exit(0);
  }
  process.stderr.write(reason + '\n');
  process.exit(2); // Claude Code / Codex / Copilot: exit 2 blocks and feeds stderr back
}

/** Surface a non-blocking note to the agent. */
function warn(harness, message) {
  if (isJsonProtocol(harness)) {
    process.stdout.write(JSON.stringify({ decision: 'allow', reason: message }));
    process.exit(0);
  }
  process.stderr.write(message + '\n');
  process.exit(2);
}

/** Post-action hooks report findings without gating anything. */
function report(harness, message) {
  if (isJsonProtocol(harness)) {
    process.stdout.write(JSON.stringify({}));
    if (message) process.stderr.write(message + '\n');
    process.exit(0);
  }
  if (message) {
    process.stderr.write(message + '\n');
    process.exit(2);
  }
  process.exit(0);
}

/** Finish silently. */
function done(harness) {
  if (isJsonProtocol(harness)) process.stdout.write(JSON.stringify({}));
  process.exit(0);
}

module.exports = { read, allow, deny, warn, report, done, normalize, harnessFromArgv };
