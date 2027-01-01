#!/usr/bin/env node
// src-hunter/js-extract.mjs — 前端线索抽取（零依赖，Node >= 18）
// 用法: node js-extract.mjs <URL|HTML文件> [--out dir] [--all] [--max 40]
import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const target = argv.find((a) => !a.startsWith('--')) || '';
function flag(name, def) {
  const i = argv.indexOf('--' + name);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : def;
}
if (!target) { console.log('usage: node js-extract.mjs <url|file> [--out dir] [--all] [--max 40]'); process.exit(1); }
const outDir = flag('out', 'recon');
const allCross = argv.includes('--all');
const maxScripts = Number(flag('max', 40));
const traceParam = flag('trace', '');
const isUrl = /^https?:\/\//i.test(target);
const base = isUrl ? new URL(target) : null;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';

async function fetchText(u) {
  const r = await fetch(u, { headers: { 'User-Agent': UA, 'Accept': '*/*' }, redirect: 'follow' });
  const t = await r.text();
  return { status: r.status, text: t };
}
fs.mkdirSync(outDir, { recursive: true });

let html = '';
if (isUrl) { const r = await fetchText(target); html = r.text; console.log('GET', target, r.status, html.length + 'B'); }
else { html = fs.readFileSync(target, 'utf8'); console.log('READ', target, html.length + 'B'); }

const scripts = [];
const srcRe = /<script[^>]+src\s*=\s*["']([^"']+)["']/gi;
let m;
while ((m = srcRe.exec(html))) {
  const raw = m[1];
  try {
    const abs = isUrl ? new URL(raw, base).href : (path.isAbsolute(raw) ? raw : path.resolve(path.dirname(target), raw));
    if (!allCross && isUrl) { const o = new URL(abs).origin; if (o !== base.origin) continue; }
    if (!scripts.includes(abs)) scripts.push(abs);
  } catch {}
}
console.log('scripts found:', scripts.length);

const bundle = [];
let n = 0;
for (const s of scripts.slice(0, maxScripts)) {
  try {
    if (!isUrl) { if (!fs.existsSync(s)) continue; bundle.push(fs.readFileSync(s, 'utf8')); continue; }
    const r = await fetchText(s);
    if (r.status !== 200) { console.log('  skip', s, r.status); continue; }
    const text = r.text.length > 5 * 1024 * 1024 ? r.text.slice(0, 5 * 1024 * 1024) : r.text;
    fs.writeFileSync(path.join(outDir, 'js-' + (++n) + '.js'), text, 'utf8');
    bundle.push(text);
    console.log('  got', s, text.length + 'B → js-' + n + '.js');
  } catch (e) { console.log('  err', s, e.message); }
}
const all = html + '\n' + bundle.join('\n');

const endpoints = [...new Set(matchAll(all, /["'`](\/(?:api|rest|v\d|graphql|gateway|portal|open|internal|admin|user|account|auth)[^"'`\s]{0,120})["'`]/g))];
const urls = [...new Set(matchAll(all, /https?:\/\/[a-zA-Z0-9._-]+(?::\d{1,5})?[^\s"'`<>()\\]*/g))].slice(0, 200);
const params = [...new Set(matchAll(all, /\b(appid|appKey|app_key|sign|signature|access_token|refresh_token|timestamp|nonce|secret|client_secret|apiKey|api_key|password|passwd|Authorization)\b/gi))].map((x) => x.toLowerCase());
const secretHints = [...new Set(matchAll(all, /(?:api[_-]?key|secret|token|password|passwd|sign|secretKey|accessKey)\s*[:=]\s*["']([A-Za-z0-9_\-]{8,})["']/gi))].slice(0, 50);

// --trace <param>：参数溯源 —— 在 page.html 与 js-1..N.js 里找参数名出现位置（file:line + 上下文 160 字），
// 用来判断 proj_id 这类必填参数是「前端硬编码 / 自己账号页可取 / 完全无来源」。
let traceHits = [];
if (traceParam) {
  const targets = [{ name: 'page.html', text: html }].concat(bundle.map((t, i) => ({ name: 'js-' + (i + 1) + '.js', text: t })));
  const esc = traceParam.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  outer: for (const tgt of targets) {
    const re = new RegExp(esc, 'g');
    let m;
    while ((m = re.exec(tgt.text))) {
      const idx = m.index;
      const line = tgt.text.slice(0, idx).split('\n').length;
      const col = idx - Math.max(0, tgt.text.lastIndexOf('\n', idx - 1)) + 1;
      const context = tgt.text.slice(Math.max(0, idx - 160), Math.min(tgt.text.length, idx + traceParam.length + 160)).replace(/\s+/g, ' ');
      traceHits.push({ file: tgt.name, line, col, context });
      if (traceHits.length >= 30) break outer;
      if (m.index === re.lastIndex) re.lastIndex++;
    }
  }
}

const summary = { target, scripts, endpoints, urls, params, secretHints };
if (traceParam) summary.trace = { param: traceParam, hits: traceHits };
fs.writeFileSync(path.join(outDir, 'summary.json'), JSON.stringify(summary, null, 2), 'utf8');
console.log('\n=== endpoints (' + endpoints.length + ') ===');
endpoints.forEach((e) => console.log(e));
console.log('\n=== urls (' + urls.length + ', 业务域名请人工筛选) ===');
urls.slice(0, 30).forEach((u) => console.log(u));
console.log('\n=== param names ===', params.join(', '));
if (traceParam) {
  console.log('\n=== trace ' + traceParam + ' (' + traceHits.length + ', 前 30 条) ===');
  traceHits.forEach((h) => console.log(`  ${h.file}:${h.line}:${h.col}  ${h.context}`));
}
console.log('summary →', path.join(outDir, 'summary.json'));

function matchAll(s, re) { const out = []; let x; while ((x = re.exec(s))) out.push(x[1] !== undefined ? x[1] : x[0]); return out; }
