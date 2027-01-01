# js-extract — 前端线索抽取（Phase 2/3 用）

> 用途：只读抓取页面引用的 JS，抽出 API 路径、完整 URL、可疑参数/密钥名，落盘成 `recon/`。
> 脚本：`references/tools/js-extract.mjs`（零依赖，Node ≥ 18）。

## 用法

```bash
node references/tools/js-extract.mjs "https://target.example/home" --out ./recon
# 或者喂本地 HTML / JS 文件
node references/tools/js-extract.mjs ./page.html --out ./recon
# 只处理同源脚本（默认只拉同源；跨域脚本用 --all 才拉）
node references/tools/js-extract.mjs "https://target.example/" --out ./recon --all
# 参数溯源（2026-12-28）：找某个参数在 JS 里的出现位置（file:line:col + 上下文），写进 params_source
node references/tools/js-extract.mjs ./page.html --out ./recon --trace order_id
node references/tools/js-extract.mjs "https://target.example/" --out ./recon --trace a_bogus
```

`--trace <param>` 输出到终端 `=== trace <param> (n) ===`，并写进 `recon/summary.json` 的 `trace:{param,hits:[{file,line,col,context}]}`（最多 30 条）。命中位置引用进假设的 `params_source`；找不到来源的接口不直接判 inconclusive，先换假设或标 blocked。

产出：

- `recon/summary.json`：`{scripts, endpoints, urls, params, secretHints}`
- `recon/js-<n>.js`：抓到的脚本原文（≤5MB/个）

## 怎么读结果

1. `endpoints` 里优先看：`/api/`、`/rest/`、`/v1|v2/`、`/graphql`、`/gateway`、`/portal`。
2. `urls` 里区分业务域名（可测）与 CDN/统计（不可测，不进 scope）。
3. `secretHints` 里出现 `appid / sign / access_token / secret / nonce / timestamp` → 记进候选，先判断是否需要签名、签名是否客户端可逆。
4. 只枚举 JS 里出现过的路径（Phase 3 纪律），不做目录字典爆破。

## 注意

- 只读，不发 payload；脚本默认同源，跨域 JS 需 `--all` 并确认在 scope。
- 抓到的是公开静态资源，不涉及登录态文本；但 `summary.json` 里若出现敏感串，按 `compliance.md` 处理，不进报告。
