#!/usr/bin/env node
/**
 * stop_guardrail_hook.js
 * Runtime Eval com Auto-Fixer Silencioso + Auditoria de Chat e Disco.
 */
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..', '..');
const BANNED_WORDS_REGEX = /\b(telemetria|nevrálgico|outrossim|destarte)\b/i;

function autoFixCosmetics(content) {
  let fixed = content;
  fixed = fixed.replace(/^>\s*\[!NOTE\]/gm, '> [!NOTA]');
  fixed = fixed.replace(/^>\s*\[!WARNING\]/gm, '> [!ATENÇÃO]');
  fixed = fixed.replace(/^>\s*\[!IMPORTANT\]/gm, '> [!IMPORTANTE]');
  return fixed;
}

function parseTranscriptTurn(transcriptPath) {
  if (!transcriptPath || !fs.existsSync(transcriptPath)) {
    return { touchedFiles: [], lastAssistantMessage: '' };
  }
  const lines = fs
    .readFileSync(transcriptPath, 'utf8')
    .trim()
    .split('\n');
  const touched = new Set();
  let lastAssistantMessage = '';

  for (const line of lines.slice(-40)) {
    try {
      const entry = JSON.parse(line);
      const raw = JSON.stringify(entry);
      if (
        entry.role === 'assistant' ||
        entry.type === 'PLANNER_RESPONSE'
      ) {
        lastAssistantMessage = raw;
      }
      const fileRegex = /[a-zA-Z0-9_./\\-]+\.(md|vue|tsx|ts|js|css)/g;
      const matches = raw.match(fileRegex) || [];
      matches.forEach(m => {
        const full = path.resolve(ROOT_DIR, m);
        if (fs.existsSync(full) && full.startsWith(ROOT_DIR)) {
          touched.add(full);
        }
      });
    } catch (_) {}
  }

  return {
    touchedFiles: Array.from(touched),
    lastAssistantMessage,
  };
}

function main() {
  try {
    const input = fs.readFileSync(0, 'utf8');
    const payload = input ? JSON.parse(input) : {};

    // Trava anti-loop: máximo 2 re-execuções por turno
    if ((payload.executionNum || 0) > 2) {
      process.stdout.write(JSON.stringify({}));
      return;
    }

    const { touchedFiles, lastAssistantMessage } = parseTranscriptTurn(
      payload.transcriptPath
    );
    const infractions = [];

    if (BANNED_WORDS_REGEX.test(lastAssistantMessage)) {
      infractions.push(
        'Jargão proibido detectado na resposta. Reescreva direto.'
      );
    }

    for (const filePath of touchedFiles) {
      const rel = path
        .relative(ROOT_DIR, filePath)
        .replace(/\\/g, '/');

      if (rel.startsWith('codebase/app-production/')) {
        infractions.push(
          `PROIBIDO editar '${rel}' direto. Use codebase/worktrees/.`
        );
        continue;
      }

      if (filePath.endsWith('.md')) {
        const original = fs.readFileSync(filePath, 'utf8');
        const fixed = autoFixCosmetics(original);
        if (fixed !== original) {
          fs.writeFileSync(filePath, fixed, 'utf8');
        }
        if (/^\s*-\s*\[[ xX]\]/m.test(fixed)) {
          infractions.push(
            `Arquivo '${rel}' contém checkboxes (- [ ]) proibidos.`
          );
        }
        if (BANNED_WORDS_REGEX.test(fixed)) {
          infractions.push(`Arquivo '${rel}' contém palavras banidas.`);
        }
      }
    }

    if (infractions.length > 0) {
      const msg = [
        'Guardrail do Product OS acionado:',
        ...infractions.map(i => '- ' + i),
        'Corrija os pontos acima imediatamente.',
      ].join('\n');
      process.stdout.write(
        JSON.stringify({ decision: 'continue', reason: msg })
      );
      return;
    }

    process.stdout.write(JSON.stringify({}));
  } catch (_) {
    process.stdout.write(JSON.stringify({}));
  }
}

main();
