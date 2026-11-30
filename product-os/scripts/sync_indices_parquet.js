#!/usr/bin/env node
/**
 * sync_indices_parquet.js
 * Converte tabelas de product-os/indices/*.md em Parquet + JSONL.
 * Uso: node product-os/scripts/sync_indices_parquet.js
 */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT_DIR = path.resolve(__dirname, '..', '..');
const INDICES_DIR = path.join(ROOT_DIR, 'product-os', 'indices');
const DB_DIR = path.join(INDICES_DIR, '.db');

function parseMarkdownTable(mdContent, sourceName) {
  const lines = mdContent
    .split('\n')
    .map(l => l.trim())
    .filter(l => l.startsWith('|') && l.endsWith('|'));
  if (lines.length < 3) return [];

  const headers = lines[0]
    .slice(1, -1)
    .split('|')
    .map(h =>
      h
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_|_$/g, '')
    );

  const rows = [];
  for (let i = 2; i < lines.length; i++) {
    const cells = lines[i]
      .slice(1, -1)
      .split('|')
      .map(c => c.trim().replace(/^`|`$/g, ''));
    if (cells.length !== headers.length) continue;
    const obj = { index_type: sourceName };
    headers.forEach((h, idx) => {
      obj[h] = cells[idx];
    });
    rows.push(obj);
  }
  return rows;
}

function tryExportParquet(jsonlPath, parquetPath) {
  const src = jsonlPath.replace(/\\/g, '/');
  const dst = parquetPath.replace(/\\/g, '/');
  const sql =
    `COPY (SELECT * FROM read_json_auto('${src}')) ` +
    `TO '${dst}' (FORMAT PARQUET);`;
  const res = spawnSync('duckdb', ['-c', sql], { encoding: 'utf8' });
  return res.status === 0;
}

function main() {
  fs.mkdirSync(DB_DIR, { recursive: true });
  const files = fs
    .readdirSync(INDICES_DIR)
    .filter(f => f.endsWith('.md'));
  let allRecords = [];

  for (const file of files) {
    const type = file.replace(/^indice_de_|\.md$/g, '');
    const fullPath = path.join(INDICES_DIR, file);
    const content = fs.readFileSync(fullPath, 'utf8');
    const rows = parseMarkdownTable(content, type);
    allRecords = allRecords.concat(rows);

    const jsonlPath = path.join(DB_DIR, `${type}.jsonl`);
    const parquetPath = path.join(DB_DIR, `${type}.parquet`);
    const body = rows.map(r => JSON.stringify(r)).join('\n') + '\n';
    fs.writeFileSync(jsonlPath, body, 'utf8');

    const ok = tryExportParquet(jsonlPath, parquetPath);
    const fmt = ok ? 'Parquet + JSONL' : 'JSONL indexado';
    console.log(`📦 [${type}] ${rows.length} itens sincronizados (${fmt}).`);
  }

  const unifiedJsonl = path.join(DB_DIR, 'catalog_unified.jsonl');
  const unifiedParquet = path.join(DB_DIR, 'catalog_unified.parquet');
  const allBody = allRecords.map(r => JSON.stringify(r)).join('\n') + '\n';
  fs.writeFileSync(unifiedJsonl, allBody, 'utf8');
  tryExportParquet(unifiedJsonl, unifiedParquet);

  console.log(
    `✅ Sincronização concluída! Total indexado: ${allRecords.length}`
  );
}

main();
