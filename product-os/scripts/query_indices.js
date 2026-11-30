#!/usr/bin/env node
/**
 * query_indices.js
 * Consulta em 1 passo os catálogos de Estudos, Reuniões e Conversas.
 * Uso: node product-os/scripts/query_indices.js "<termo>" [--type=estudos]
 */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT_DIR = path.resolve(__dirname, '..', '..');
const DB_DIR = path.join(ROOT_DIR, 'product-os', 'indices', '.db');
const SYNC_SCRIPT = path.join(__dirname, 'sync_indices_parquet.js');

const args = process.argv.slice(2);
const queryTerm = (
  args.find(a => !a.startsWith('--')) || ''
).toLowerCase();
const typeArg = (
  args.find(a => a.startsWith('--type=')) || ''
).split('=')[1];

// Se o catálogo ainda não foi gerado, sincroniza automaticamente
const unifiedJsonl = path.join(DB_DIR, 'catalog_unified.jsonl');
if (!fs.existsSync(unifiedJsonl)) {
  spawnSync(process.execPath, [SYNC_SCRIPT], { stdio: 'ignore' });
}

const rows = fs.existsSync(unifiedJsonl)
  ? fs
      .readFileSync(unifiedJsonl, 'utf8')
      .trim()
      .split('\n')
      .filter(Boolean)
      .map(l => JSON.parse(l))
  : [];

const filtered = rows.filter(row => {
  if (typeArg && row.index_type !== typeArg) return false;
  if (!queryTerm) return true;
  return JSON.stringify(row).toLowerCase().includes(queryTerm);
});

console.log(
  JSON.stringify(
    {
      query: queryTerm || '*',
      type: typeArg || 'all',
      count: filtered.length,
      results: filtered.slice(0, 15),
    },
    null,
    2
  )
);
