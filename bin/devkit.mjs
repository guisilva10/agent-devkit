#!/usr/bin/env node
import path from 'node:path';
import { log, readJson, setQuiet } from '../src/util.mjs';
import { REPO_ROOT } from '../src/core.mjs';
import { cmdDoctor, cmdHelp, cmdInstall, cmdStatus, cmdUninstall } from '../src/cli.mjs';

const argv = process.argv.slice(2);
const command = argv.find((a) => !a.startsWith('-'));
const flag = (name) => argv.find((a) => a.startsWith('--' + name + '='))?.split('=')[1];
const has = (...names) => names.some((n) => argv.includes(n.length === 1 ? '-' + n : '--' + n));

const opts = { only: flag('only'), dryRun: has('dry-run') };

setQuiet(has('quiet'));

if (has('version', 'v')) {
  log.plain(readJson(path.join(REPO_ROOT, 'package.json'), {}).version || '?');
} else if (has('help', 'h')) {
  cmdHelp();
} else {
  switch (command) {
    case undefined:
      if (has('yes', 'y')) cmdInstall(opts);
      else cmdHelp();
      break;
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
