# 会话 / 凭据导出（已登录浏览器 → 可用的 cookie / token）

> 用途：Phase 1/2 前确认「账号在」，或者四连验要换身份时拿到 A/B 的 cookie。
> **敏感边界**：cookie / token 只落本地 `tokens.json`（不进 `evidence/`、不进报告、不进 git）；报告里引用时用 `Cookie: ***` 脱敏。

## 1. 先确认登录态

- 浏览器地址栏直接开 `https://<site>/`（已登录窗口），或 DevTools → Application → Cookies / Local Storage。
- 只读：`document.cookie` 只能看到非 HttpOnly 的 cookie；HttpOnly 的要看 DevTools 或 CDP。

## 2. 三条路（按可靠性排序）

### A. CDP（最可靠，推荐）

1. 用独立 `--user-data-dir` 起一个带调试端口的浏览器窗口（不要动用户正在用的窗口）：
   ```powershell
   & "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --remote-debugging-port=9224 --user-data-dir="$PWD\.edge-A" https://target.example/
   ```
   （如果 pwsh 里起的进程随 pwsh 退出而消失 → 改用 `mcp__wincu__windows_computer_use_launch_app` 起，或让用户手动开。）
2. 在这个窗口里手动登录 A 账号。
3. 导出 cookie：
   ```bash
   node references/tools/session-export.mjs --port 9224 --out tokens.json
   ```
4. **验证**：用导出的 cookie 请求一个需要登录的接口，401 → 没导到，重做；200 → `assets.json` 的 `three_in.account.status = present`。

### B. DevTools 控制台同源 fetch（不导出也能测）

已登录页面 F12 → Console，直接同源请求（cookie 自动带）：
```js
await (await fetch('/api/me', { credentials: 'include' })).text()
```
需要写请求时带 CSRF 头；先看页面 cookie 名（如 `_csrf_token`、`swp_csrf_token`）。
注意：地址栏 `javascript:` URL 在新版 Edge 常被忽略；**用 F12 控制台**。

### C. 手动复制 Cookie 头

DevTools → Network → 任意请求 → Request Headers → 复制 `Cookie:` 整行；**只存本地**。

## 3. 导出物长什么样

`tokens.json`（本地，权限自管）：
```json
{ "port": 9224, "host": "target.example", "cookies": [ { "name": "...", "value": "...", "domain": "...", "httpOnly": true } ] }
```
不要打印 value；不要在聊天里贴 cookie。

## 4. 常见坑

| 现象 | 原因 | 解法 |
|---|---|---|
| 9224 连不上 | 进程未持久（随 shell 退出）/ 端口被占 | 用 launch_app 起，或换端口；检查 `/json/version` |
| 导出 0 条或全是营销 cookie | 该窗口没登录 | 在窗口里登录后重导 |
| 地址栏 javascript: 不执行 | Edge 忽略 | 改 F12 Console |
| 上传/新建按钮点了没反应 | 浮层被忽略/跨域 iframe | 用 DevTools Elements 看真实按钮，或改用 API 直接调用 |
| CSRF 403 | 缺 X-CSRFToken | 从 cookie 取 `_csrf_token`，作为 `X-CSRFToken` / `X-Csrf-Token` 头发送 |
