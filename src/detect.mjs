import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { HOME, exists } from './util.mjs';

function onPath(bin) {
  const probe = process.platform === 'win32' ? 'where' : 'which';
  const r = spawnSync(probe, [bin], { encoding: 'utf8', timeout: 4000 });
  return r.status === 0;
}

export const HARNESSES = {
  claude: {
    label: 'Claude Code',
    home: path.join(HOME, '.claude'),
    detect: () => exists(path.join(HOME, '.claude')) || onPath('claude'),
  },
  codex: {
    label: 'Codex',
    home: path.join(HOME, '.codex'),
    detect: () => exists(path.join(HOME, '.codex')) || onPath('codex'),
  },
  antigravity: {
    label: 'Antigravity',
    home: path.join(HOME, '.gemini', 'config'),
    detect: () =>
      exists(path.join(HOME, '.gemini', 'config')) ||
      exists(path.join(HOME, '.gemini', 'antigravity')) ||
      exists(path.join(HOME, 'AppData', 'Roaming', 'Antigravity')) ||
      onPath('antigravity'),
  },
  copilot: {
    label: 'VS Code (GitHub Copilot)',
    home: path.join(HOME, '.copilot'),
    detect: () =>
      exists(path.join(HOME, '.copilot')) ||
      exists(vscodeUserDir()) ||
      onPath('code'),
  },
};

export function vscodeUserDir() {
  if (process.platform === 'win32') return path.join(HOME, 'AppData', 'Roaming', 'Code', 'User');
  if (process.platform === 'darwin') return path.join(HOME, 'Library', 'Application Support', 'Code', 'User');
  return path.join(HOME, '.config', 'Code', 'User');
}

export function detectAll() {
  return Object.entries(HARNESSES).map(([id, h]) => ({
    id,
    label: h.label,
    home: h.home,
    present: h.detect(),
  }));
}
