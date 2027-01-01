# Spotfire Server（Administration Console / 分析入口）

> 视角：黑盒。来源：2026-12 货讯通 `olpspotfireprd.oocllogistics.com` 实测。
> 指纹：`/spotfire/ui/index.html`（title「Administration Console」或 `Spotfire Server`）、`<tss-root>`、`/spotfire/ui/main.<hash>.js`、`apiPrefix:"/spotfire/"`、`/spotfire/wp/OpenAnalysis`、`/spotfire/rest/...`。

## 1. 线索收集（只读）

1. `GET /spotfire/ui/index.html` → 200 时记录 page 大小、title、脚本列表（`main.*.js` 常 500KB~1MB）。
2. 抓 `main.*.js` 搜：`apiPrefix`、`rest/`、`security/`、`login`、`sf_security_check`、`rest/pub/`。
   实测常见：
   - `GET {apiPrefix}rest/pub/headerConfig` → 403（无公共配置）
   - `GET {apiPrefix}rest/security/checkSession` → 401（无会话）
   - `POST {apiPrefix}sf_security_check`（`sf_username=...&sf_password=...`，表单编码）→ 登录
   - `POST {apiPrefix}rest/security/login` / `logout`、`POST rest/errors/report`、`GET rest/pub/l/<locale>/<app>`
3. 根 `/spotfire/ui/` 通常会 302 到 `/spotfire/ui/index.html`。
4. 服务端入口 `/spotfire/`（非 `/ui`）也可能有 302（`/spotfire/redirect.asp` 之类），只记录不跟。

## 2. 测试点（只读，禁止登录尝试/爆破）

| 请求 | 期望 | 结论 |
|---|---|---|
| `GET /spotfire/ui/index.html` | 200 SPA | 正常，前端公开 |
| `GET /spotfire/rest/pub/headerConfig` | 403/401 | 无公共配置；403 时不下“信息泄露”结论 |
| `GET /spotfire/rest/security/checkSession` | 401 | 正常，未登录 |
| `GET /spotfire/wp/OpenAnalysis` | 302/401 | 未登录被拦截 |
| `POST /spotfire/rest/errors/report` | 不测（写操作） | — |

## 3. 误判提醒

- `403` + 空 body（0B）+ `Server: Spotfire Server` 是正常的 Spring Security / Tomcat 拦截，不是 WAF 封禁。
- 不要因为“管理控制台”标题就当漏洞：Spotfire 管理 UI 本来就可匿名加载前端，只是数据接口要登录。

## 4. 进阶（需授权/登录后）

- Spotfire 分析库（`/spotfire/library`、`/spotfire/wp/`）的匿名访问、库权限（`rest/library/permissions/modify`）通常要账号，按项目规则决定是否注册。
- 版本号：若发现 `/spotfire/rest/pub/` 有版本/服务器信息接口，再比对厂商公告；**本 playbook 不引用具体 CVE**。

## 5. 低扰动

- 每个路径 1 次 GET；间隔 ≥2.5s；不枚举分析库 ID；403/401 后停止该路径。
