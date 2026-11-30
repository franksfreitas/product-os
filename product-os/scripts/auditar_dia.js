#!/usr/bin/env node
/**
 * auditar_dia.js
 * Auditoria Pós-Sessão de Conversas e KPIs de AgentOps.
 * Uso: node product-os/scripts/auditar_dia.js
 */
const fs = require('fs');
const path = require('path');
const os = require('os');

const ROOT_DIR = path.resolve(__dirname, '..', '..');
const OUTPUTS_DIR = path.join(ROOT_DIR, 'projects', 'auditorias');
const BRAIN_DIR =
  process.env.ANTIGRAVITY_BRAIN_DIR ||
  path.join(os.homedir(), '.gemini', 'antigravity', 'brain');

const FRICTION_REGEX =
  /\b(tudo errado|achismo|errou de novo|recalcula|alucinou)\b/i;
const BANNED_WORDS_REGEX =
  /\b(telemetria|nevrálgico|outrossim|destarte)\b/i;

function findRecentTranscripts(dir, hours = 24) {
  if (!fs.existsSync(dir)) return [];
  const cutoff = Date.now() - hours * 3600 * 1000;
  const results = [];

  function walk(current) {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (
        entry.name.endsWith('.jsonl') &&
        fs.statSync(full).mtimeMs >= cutoff
      ) {
        results.push(full);
      }
    }
  }

  walk(dir);
  return results;
}

function main() {
  fs.mkdirSync(OUTPUTS_DIR, { recursive: true });
  const files = findRecentTranscripts(BRAIN_DIR, 24);

  let totalUserPrompts = 0;
  let totalAssistantTurns = 0;
  let guardrailBlocks = 0;
  let totalToolCalls = 0;
  const userFrictionEvents = [];
  const policyInfractions = [];

  for (const file of files) {
    const lines = fs.readFileSync(file, 'utf8').trim().split('\n');
    const sessionName = path.basename(path.dirname(file));
    for (const line of lines) {
      if (!line) continue;
      try {
        const row = JSON.parse(line);
        const text = JSON.stringify(row);
        if (row.role === 'user') {
          totalUserPrompts++;
          if (FRICTION_REGEX.test(text)) {
            userFrictionEvents.push({
              file: sessionName,
              snippet: text.slice(0, 100),
            });
          }
        }
        if (
          row.role === 'assistant' ||
          row.type === 'PLANNER_RESPONSE'
        ) {
          totalAssistantTurns++;
          if (BANNED_WORDS_REGEX.test(text)) {
            policyInfractions.push({
              file: sessionName,
              issue: 'Palavra banida detectada',
            });
          }
        }
        if (text.includes('Guardrail do Product OS acionado')) {
          guardrailBlocks++;
        }
        if (row.type === 'TOOL_CALL' || row.tool_calls) {
          totalToolCalls++;
        }
      } catch (_) {}
    }
  }

  const firstTurnPassRate =
    totalAssistantTurns > 0
      ? (
          ((totalAssistantTurns - guardrailBlocks) / totalAssistantTurns) *
          100
        ).toFixed(1)
      : '100.0';
  const pmInterventionRate =
    totalUserPrompts > 0
      ? ((userFrictionEvents.length / totalUserPrompts) * 100).toFixed(1)
      : '0.0';
  const avgToolsPerPrompt =
    totalUserPrompts > 0
      ? (totalToolCalls / totalUserPrompts).toFixed(1)
      : '0.0';

  const today = new Date().toISOString().slice(0, 10);
  const reportPath = path.join(OUTPUTS_DIR, `auditoria-${today}.md`);

  const frictionList =
    userFrictionEvents.length === 0
      ? '* Nenhum atrito detectado nas últimas 24h.'
      : userFrictionEvents
          .map(e => `* **Sessão \`${e.file}\`:** \`${e.snippet}...\``)
          .join('\n');
  const infractionList =
    policyInfractions.length === 0
      ? '* Nenhuma infração detectada.'
      : policyInfractions
          .map(i => `* **Sessão \`${i.file}\`:** ${i.issue}`)
          .join('\n');

  const report = [
    `# Relatório Diário de AgentOps — ${today}`,
    '',
    '## 1. KPIs Quantitativos de Eficiência (Últimas 24h)',
    '| Métrica | Valor Atual | Meta |',
    '| :--- | :--- | :--- |',
    `| **Sessões Analisadas** | ${files.length} | — |`,
    `| **First-Turn Pass Rate** | ${firstTurnPassRate}% | > 90% |`,
    `| **PM Intervention Rate** | ${pmInterventionRate}% | < 5% |`,
    `| **Tool Calls por Prompt** | ${avgToolsPerPrompt} | < 4,0 |`,
    '',
    `## 2. Eventos de Atrito com o PM (${userFrictionEvents.length})`,
    frictionList,
    '',
    `## 3. Infrações de Política (${policyInfractions.length})`,
    infractionList,
    '',
  ].join('\n');

  fs.writeFileSync(reportPath, report, 'utf8');
  console.log(
    `✅ Auditoria concluída! Salvo em: ${path.relative(ROOT_DIR, reportPath)}`
  );
}

main();
