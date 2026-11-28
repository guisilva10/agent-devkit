import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

export const HOME = os.homedir();

/** Everything the devkit owns lives here; harness configs point back at it. */
export const DEVKIT_HOME = path.join(HOME, '.agent-devkit');

export const MARK_START = '# >>> agent-devkit (managed) >>>';
export const MARK_END = '# <<< agent-devkit (managed) <<<';

let quiet = false;
export function setQuiet(v) { quiet = v; }

/**
 * The classic Windows console font has no ✓/✗ glyphs (they show up as boxes);
 * Windows Terminal and the VS Code terminal do. Same rule as log-symbols.
 */
const unicode = process.platform !== 'win32' ||
  Boolean(process.env.WT_SESSION || process.env.TERM_PROGRAM === 'vscode' ||
    process.env.TERM === 'xterm-256color' || process.env.TERM === 'alacritty');

export const symbols = unicode ? { ok: '✓', err: '✗' } : { ok: '√', err: '×' };

/** Colors only on a real terminal, and never when NO_COLOR is set. */
const useColor = Boolean(process.stdout.isTTY) && !('NO_COLOR' in process.env);
const paint = (code) => (s) => (useColor ? '\x1b[' + code + 'm' + s + '\x1b[0m' : s);

export const color = {
  red: paint(31), green: paint(32), yellow: paint(33), cyan: paint(36), bold: paint(1), dim: paint(2),
};

export const log = {
  step: (m) => !quiet && console.log(color.cyan('•') + ' ' + m),
  ok: (m) => !quiet && console.log(color.green(symbols.ok) + ' ' + m),
  warn: (m) => !quiet && console.log(color.yellow('!') + ' ' + m),
  err: (m) => console.error(color.red(symbols.err) + ' ' + m),
  plain: (m) => !quiet && console.log(m),
};

export function exists(p) {
  try { fs.accessSync(p); return true; } catch { return false; }
}

export function ensureDir(p) {
  fs.mkdirSync(p, { recursive: true });
}

export function readJson(p, fallback = null) {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return fallback; }
}

export function writeJson(p, obj) {
  ensureDir(path.dirname(p));
  fs.writeFileSync(p, JSON.stringify(obj, null, 2) + '\n');
}

export function readText(p, fallback = '') {
  try { return fs.readFileSync(p, 'utf8'); } catch { return fallback; }
}

export function writeText(p, s) {
  ensureDir(path.dirname(p));
  fs.writeFileSync(p, s);
}

/** Copy a file or a whole directory tree, overwriting the destination. */
export function copy(src, dest) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    ensureDir(dest);
    for (const entry of fs.readdirSync(src)) {
      copy(path.join(src, entry), path.join(dest, entry));
    }
    return;
  }
  ensureDir(path.dirname(dest));
  fs.copyFileSync(src, dest);
}

/** Keep one timestamped backup before overwriting a file the user may own. */
export function backup(p) {
  if (!exists(p)) return null;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const dest = p + '.bak-devkit-' + stamp;
  fs.copyFileSync(p, dest);
  return dest;
}

/**
 * Replace (or append) the devkit-owned block inside a text config file, so the
 * user's own configuration in the same file survives every reinstall.
 */
export function upsertBlock(content, block) {
  const start = content.indexOf(MARK_START);
  const end = content.indexOf(MARK_END);
  const managed = MARK_START + '\n' + block.trim() + '\n' + MARK_END;
  if (start !== -1 && end !== -1 && end > start) {
    return content.slice(0, start) + managed + content.slice(end + MARK_END.length);
  }
  const sep = content && !content.endsWith('\n') ? '\n\n' : content ? '\n' : '';
  return content + sep + managed + '\n';
}

export function removeBlock(content) {
  const start = content.indexOf(MARK_START);
  const end = content.indexOf(MARK_END);
  if (start === -1 || end === -1 || end < start) return content;
  return (content.slice(0, start) + content.slice(end + MARK_END.length)).replace(/\n{3,}/g, '\n\n');
}

/** List immediate subdirectory names. */
export function listDirs(p) {
  if (!exists(p)) return [];
  return fs.readdirSync(p, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
}

/** List file names matching an extension. */
export function listFiles(p, ext = '.md') {
  if (!exists(p)) return [];
  return fs.readdirSync(p, { withFileTypes: true })
    .filter((d) => d.isFile() && d.name.endsWith(ext))
    .map((d) => d.name);
}

/** Minimal TOML emitter for the flat MCP server tables Codex expects. */
export function tomlValue(v) {
  if (Array.isArray(v)) return '[' + v.map(tomlValue).join(', ') + ']';
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  return JSON.stringify(String(v));
}
