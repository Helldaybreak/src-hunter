#!/usr/bin/env node
// src-hunter/session-export.mjs — 从已登录浏览器的调试端口导出 cookie（Node >= 22，全局 WebSocket）
// 用法: node session-export.mjs --port 9224 [--out tokens.json] [--host target.example]
// 输出只打印数量与域名，不打印 cookie 值。
import fs from 'node:fs';
const argv = process.argv.slice(2);
function flag(n, d) { const i = argv.indexOf('--' + n); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; }
const port = Number(flag('port', '9224'));
const out = flag('out', 'tokens.json');
const hostFilter = flag('host', '');

const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const page = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl) || list[0];
if (!page) { console.error('no page target; open a tab in that browser'); process.exit(1); }
const ws = new WebSocket(page.webSocketDebuggerUrl);
let id = 0;
const pending = new Map();
ws.addEventListener('message', (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
});
function send(method, params) { return new Promise((res, rej) => { const i = ++id; pending.set(i, (m) => m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result)); ws.send(JSON.stringify({ id: i, method, params })); }); }

await new Promise((res, rej) => { ws.addEventListener('open', res, { once: true }); ws.addEventListener('error', rej, { once: true }); });
const { cookies } = await send('Storage.getCookies', {});
const filtered = hostFilter ? cookies.filter((c) => (c.domain || '').includes(hostFilter)) : cookies;
const dumped = filtered.map((c) => ({ name: c.name, value: c.value, domain: c.domain, path: c.path, expires: c.expires, httpOnly: c.httpOnly, secure: c.secure, sameSite: c.sameSite }));
fs.writeFileSync(out, JSON.stringify({ port, host: hostFilter || null, exportedAt: new Date().toISOString(), cookies: dumped }, null, 2), 'utf8');
console.log('exported cookies:', dumped.length, '→', out);
const byDomain = {};
for (const c of dumped) byDomain[c.domain] = (byDomain[c.domain] || 0) + 1;
console.log('by domain:', JSON.stringify(byDomain));
ws.close();
