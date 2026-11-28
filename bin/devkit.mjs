#!/usr/bin/env node
import path from 'node:path';
import { log, readJson, setQuiet } from '../src/util.mjs';
import { REPO_ROOT } from '../src/core.mjs';
import { cmdDoctor, cmdHelp, cmdInstall, cmdStatus, cmdUninstall } from '../src/cli.mjs';
import { runWizard } from '../src/wizard.mjs';

const argv = process.argv.slice(2);
const command = argv.find((a) => !a.startsWith('-'));
const flag = (name) => argv.find((a) => a.startsWith('--' + name + '='))?.split('=')[1];
const has = (...names) => names.some((n) => argv.includes(n.length === 1 ? '-' + n : '--' + n));

const opts = { only: flag('only'), dryRun: has('dry-run') };
const interactive = Boolean(process.stdin.isTTY && process.stdout.isTTY);

setQuiet(has('quiet'));

if (has('version', 'v')) {
  log.plain(readJson(path.join(REPO_ROOT, 'package.json'), {}).version || '?');
} else if (has('help', 'h')) {
  cmdHelp();
} else {
  switch (command) {
    case undefined:
      // No command: --yes installs straight away, a real terminal gets the
      // wizard, and CI (no terminal) gets the help instead of a hanging prompt.
      if (has('yes', 'y')) cmdInstall(opts);
      else if (interactive || has('interactive')) await runWizard(opts);
      else cmdHelp();
      break;
    case 'setup': await runWizard(opts); break;
    case 'install': cmdInstall(opts); break; // --yes is accepted: install never asks
    case 'status': cmdStatus(); break;
    case 'uninstall': cmdUninstall(opts); break;
    case 'doctor': cmdDoctor(); break;
    case 'help': cmdHelp(); break;
    default:
      log.err('Comando desconhecido: ' + command);
      cmdHelp();
      process.exitCode = 1;
  }
}
