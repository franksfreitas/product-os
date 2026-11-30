#!/usr/bin/env node
/**
 * validate_governance.js
 * Linter determinístico de arquitetura de contexto do Product OS.
 * Uso: node product-os/scripts/validate_governance.js
 */
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..', '..');
const AGENTS_MD = path.join(ROOT_DIR, 'AGENTS.md');
const AGENTS_DIR = path.join(ROOT_DIR, '.gemini', 'agents');
const CONTEXT_DIR = path.join(ROOT_DIR, 'product-os', 'context');

const LIMITS = {
  ROOT_AGENTS_MAX_BYTES: 20 * 1024, // 20 KB
  SUBAGENT_MAX_BYTES: 10 * 1024, // 10 KB
  CONTEXT_FILE_MAX_BYTES: 20 * 1024, // 20 KB
};

const EXPECTED_AGENTS = [
  'ash_ketchum_cos.md',
  'dragonite_pm.md',
  'alakazam_analytics.md',
  'jigglypuff_designer.md',
  'machamp_frontend.md',
  'slowking_tracking.md',
  'ditto_experimentation.md',
  'mr_mime_assistant.md',
];

const FORBIDDEN_IN_AGENTS_PROMPTS = [
  {
    regex: /C:\\Users\\|\/Users\/[a-zA-Z0-9._-]+/i,
    reason: 'Caminho local hardcoded. Use caminhos relativos.',
  },
  {
    regex: /sk-[a-zA-Z0-9]{20,}|ghp_[a-zA-Z0-9]{20,}/,
    reason: 'Possível chave de API/Token vazado no prompt.',
  },
];

let errors = [];
let warnings = [];

function checkFileSize(filePath, maxBytes, label) {
  if (!fs.existsSync(filePath)) {
    const rel = path.relative(ROOT_DIR, filePath);
    errors.push(`[MISSING] Arquivo não encontrado: ${rel}`);
    return;
  }
  const size = fs.statSync(filePath).size;
  const kb = (size / 1024).toFixed(2);
  const maxKb = (maxBytes / 1024).toFixed(1);
  if (size > maxBytes) {
    errors.push(
      `[BUDGET EXCEEDED] ${label} (${kb} KB) > limite de ${maxKb} KB.`
    );
  } else if (size > maxBytes * 0.85) {
    warnings.push(
      `[BUDGET WARNING] ${label} em ${kb} KB (85%+ de ${maxKb} KB).`
    );
  }
}

function validateAgentPrompt(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const rel = path.relative(ROOT_DIR, filePath);
  const hasYaml =
    content.startsWith('---\n') &&
    content.includes('\nname:') &&
    content.includes('\ndescription:');
  if (!hasYaml) {
    errors.push(
      `[YAML SCHEMA] ${rel} requer frontmatter com name e description.`
    );
  }
  for (const rule of FORBIDDEN_IN_AGENTS_PROMPTS) {
    if (rule.regex.test(content)) {
      errors.push(`[DOMAIN LEAK] ${rel}: ${rule.reason}`);
    }
  }
}

console.log('🔍 Validando Governança do Product OS...\n');

checkFileSize(AGENTS_MD, LIMITS.ROOT_AGENTS_MAX_BYTES, 'AGENTS.md');

if (fs.existsSync(AGENTS_DIR)) {
  for (const expected of EXPECTED_AGENTS) {
    const fullPath = path.join(AGENTS_DIR, expected);
    checkFileSize(
      fullPath,
      LIMITS.SUBAGENT_MAX_BYTES,
      `.gemini/agents/${expected}`
    );
    if (fs.existsSync(fullPath)) {
      validateAgentPrompt(fullPath);
    }
  }
} else {
  errors.push('[MISSING DIR] Diretório .gemini/agents/ ausente.');
}

if (fs.existsSync(CONTEXT_DIR)) {
  const mdFiles = fs
    .readdirSync(CONTEXT_DIR)
    .filter(f => f.endsWith('.md'));
  for (const file of mdFiles) {
    checkFileSize(
      path.join(CONTEXT_DIR, file),
      LIMITS.CONTEXT_FILE_MAX_BYTES,
      `context/${file}`
    );
  }
}

if (warnings.length > 0) {
  console.log('⚠️  Avisos de Orçamento de Contexto:');
  warnings.forEach(w => console.log(' ' + w));
  console.log('');
}

if (errors.length > 0) {
  console.error('❌ Falha na validação de governança:');
  errors.forEach(e => console.error(' ' + e));
  process.exit(1);
}

console.log('✅ Governança 100% íntegra! Tetos e fronteiras OK.');
