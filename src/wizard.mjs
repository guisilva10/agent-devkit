import readline from 'node:readline';
import { log } from './util.mjs';
import { detectAll } from './detect.mjs';
import {
  ADAPTERS, IDS, bold, contentsLine, dim, installTargets, parseOnly,
  printNextSteps, printPlan, printSafety,
} from './cli.mjs';

/**
 * Line-based prompter. Lines are queued as they arrive, so it behaves the same
 * whether a person is typing or the answers are piped in (tests).
 */
function createPrompter(input = process.stdin, output = process.stdout) {
  const terminal = Boolean(input.isTTY && output.isTTY);
  const rl = readline.createInterface({ input, output, terminal });
  const queue = [];
  const waiters = [];
  let closed = false;
  let finished = false;

  rl.on('line', (line) => {
    if (waiters.length) waiters.shift()(line);
    else queue.push(line);
  });
  rl.on('close', () => {
    closed = true;
    while (waiters.length) waiters.shift()(null);
  });
  rl.on('SIGINT', () => cancel());

  function cancel() {
    if (finished) return;
    finished = true;
    rl.close();
    output.write('\n');
    log.warn('Cancelado. Nada foi alterado.');
    process.exit(130);
  }

  return {
    async ask(question) {
      rl.setPrompt(question);
      rl.prompt();
      const answer = await new Promise((resolve) => {
        const deliver = (line) => {
          // Piped answers are not echoed by readline; echo them for a readable log.
          if (!terminal && line !== null) output.write(line + '\n');
          resolve(line);
        };
        if (queue.length) deliver(queue.shift());
        else if (closed) deliver(null);
        else waiters.push(deliver);
      });
      if (answer === null) cancel();
      return answer.trim();
    },
    close() {
      finished = true;
      rl.close();
    },
  };
}

function printChoices(found, checked) {
  IDS.forEach((id, i) => {
    const box = checked.has(id) ? '[x]' : '[ ]';
    const state = found.has(id) ? 'encontrado' : dim('não encontrado');
    log.plain('  ' + box + ' ' + (i + 1) + '. ' + ADAPTERS[id].label.padEnd(26) + state);
  });
}

/** Let the user toggle tools by number. Returns the chosen ids, or null to quit. */
async function chooseTargets(prompter, found, initial) {
  const checked = new Set(initial);
  for (;;) {
    printChoices(found, checked);
    log.plain('');
    log.plain('Aperte Enter para seguir com as marcadas [x].');
    log.plain('Para marcar ou desmarcar, digite os números e aperte Enter (ex: 1 3). Para sair, digite q.');
    const answer = (await prompter.ask('> ')).toLowerCase();
    log.plain('');

    if (answer === 'q' || answer === 'sair') return null;
    if (answer === '') {
      if (checked.size) return IDS.filter((id) => checked.has(id));
      log.warn('Marque pelo menos uma ferramenta.');
      log.plain('');
      continue;
    }

    const picks = answer.split(/[\s,;]+/).filter(Boolean);
    const invalid = picks.filter((p) => !/^[1-9]\d*$/.test(p) || Number(p) > IDS.length);
    if (invalid.length) {
      log.warn('Não entendi "' + invalid.join(' ') + '". Use os números de 1 a ' + IDS.length + '.');
      log.plain('');
      continue;
    }
    for (const p of picks) {
      const id = IDS[Number(p) - 1];
      if (checked.has(id)) checked.delete(id);
      else checked.add(id);
    }
  }
}

async function confirm(prompter, question) {
  for (;;) {
    const a = (await prompter.ask(question + ' (S/n) ')).toLowerCase();
    if (['', 's', 'sim', 'y', 'yes'].includes(a)) return true;
    if (['n', 'nao', 'não', 'no'].includes(a)) return false;
    log.warn('Responda s para sim ou n para não.');
  }
}

export async function runWizard({ only, dryRun } = {}) {
  const forced = parseOnly(only);
  const prompter = createPrompter();

  log.plain('');
  log.plain(bold('agent-devkit') + ': assistente de instalação');
  log.plain(contentsLine() + ',');
  log.plain('prontos para usar no Claude Code, Codex, Antigravity e VS Code.');
  log.plain('');
  log.step('Procurando as ferramentas nesta máquina...');
  log.plain('');

  const found = new Set(detectAll().filter((h) => h.present).map((h) => h.id));
  if (!found.size && !forced) {
    log.warn('Não encontrei nenhuma das ferramentas.');
    log.plain('Se você já usa alguma, marque o número dela abaixo.');
    log.plain('Se ainda não instalou nenhuma, instale primeiro e rode este comando de novo.');
    log.plain('');
  }

  const targets = await chooseTargets(prompter, found, forced || [...found]);
  if (!targets) {
    prompter.close();
    log.warn('Saindo. Nada foi alterado.');
    return;
  }

  printPlan(targets);
  log.plain('');
  printSafety();
  log.plain('');

  if (dryRun) {
    prompter.close();
    log.warn('Modo teste (--dry-run): nada foi alterado.');
    return;
  }

  const go = await confirm(prompter, 'Instalar agora?');
  prompter.close();
  log.plain('');
  if (!go) {
    log.warn('Tudo bem, nada foi alterado.');
    return;
  }

  log.step('Instalando...');
  const results = installTargets(targets, {
    onResult: (r) => {
      if (r.ok) log.ok(r.label);
      else log.err(r.label + ': ' + r.error);
    },
  });
  log.plain('');

  const ok = results.filter((r) => r.ok).map((r) => r.id);
  if (ok.length < results.length) {
    process.exitCode = 1;
    log.warn('Alguma ferramenta deu erro. Rode o comando doctor para conferir os caminhos.');
    log.plain('');
  }
  if (!ok.length) return;

  log.ok(bold('Pronto! O kit foi instalado.'));
  log.plain('');
  printNextSteps(ok);
  log.plain('');
}
