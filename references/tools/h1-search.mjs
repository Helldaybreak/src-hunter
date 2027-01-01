#!/usr/bin/env node
// src-hunter/h1-search.mjs — 本地 H1 披露报告检索（零依赖，Node >= 18）
// 用法: node h1-search.mjs <keyword> [--limit 10] [--level high|critical] [--file] [--json]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const base = path.resolve(here, '..', 'h1-reports');
const argv = process.argv.slice(2);
const keyword = (argv.find((a) => !a.startsWith('--')) || '').toLowerCase();
if (!keyword) { console.log('usage: node h1-search.mjs <keyword> [--limit 10] [--level high|critical] [--file] [--json]'); process.exit(1); }
const limit = Number(argv.includes('--limit') ? argv[argv.indexOf('--limit') + 1] : 10);
const level = argv.includes('--level') ? (argv[argv.indexOf('--level') + 1] || '').toLowerCase() : '';
const withFile = argv.includes('--file');
const asJson = argv.includes('--json');

const idxPath = path.join(base, 'raw', 'index.json');
const idx = JSON.parse(fs.readFileSync(idxPath, 'utf8'));
const nodes = idx.nodes || [];
const kw = keyword;
const hits = nodes.filter((n) => {
  const t = String(n.report?.title || ''); const c = String(n.cwe || ''); const tm = String(n.team?.name || '');
  const sev = String(n.severity_rating || '').toLowerCase();
  if (level && sev !== level) return false;
  return (t + ' ' + c + ' ' + tm).toLowerCase().includes(kw);
});
const shown = hits.slice(0, limit);

if (asJson) {
  console.log(JSON.stringify(shown.map((n) => ({ title: n.report?.title, url: n.report?.url, severity: n.severity_rating, cwe: n.cwe, team: n.team?.name, disclosed: n.report?.disclosed_at })), null, 2));
  process.exit(0);
}
console.log(`H1 index: ${nodes.length} reports; keyword="${keyword}"${level ? ' level=' + level : ''} → ${hits.length} hits (showing ${shown.length})`);
for (const n of shown) {
  console.log(`[${n.severity_rating || '?'}] ${n.report?.title || '(no title)'} — ${n.report?.url || ''} — ${n.team?.name || ''} — ${String(n.report?.disclosed_at || '').slice(0, 10)}`);
}

if (withFile) {
  const bw = path.join(base, 'by-weakness');
  if (fs.existsSync(bw)) {
    const files = fs.readdirSync(bw).filter((f) => f.endsWith('.md'));
    let shownLines = 0;
    for (const f of files) {
      const lines = fs.readFileSync(path.join(bw, f), 'utf8').split(/\r?\n/);
      lines.forEach((ln, i) => {
        if (shownLines < limit * 2 && ln.toLowerCase().includes(kw)) {
          console.log(`  ${f}:${i + 1}: ${ln.slice(0, 200)}`);
          shownLines++;
        }
      });
    }
    if (!shownLines) console.log('  (by-weakness: no line hits)');
  }
}
