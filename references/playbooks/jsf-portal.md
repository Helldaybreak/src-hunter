# JSF / RichFaces 门户（Podium、DMPOD、ICS、WLS）

> 视角：黑盒。来源：2026-12 货讯通（CargoSmart）实测（booking / mypodium / ics / pop / vdr / dmpod / wls_prs_sps）。
> 适用指纹：`javax.faces.ViewState`、`;jsessionid=`、`RichFaces`、`/pub/common/login/cs_up_web_login.jsf`、`cs_up_forgot_ps.jsf`、`cs_up_sso_login.jsf`、`cs_autologin_sso.jsf`、`cs_sessiontimeout.jsf`、`Welcome to MyPodium/VendorPodium/POPodium/ICS`。

## 1. 识别信号

- 页面 `form action` 带 `;jsessionid=...`，路径多为 `/<app>/pub/common/login/cs_up_web_login.jsf`
- 隐藏字段：`mainForm:username`、`mainForm:password`、`mainForm:mfaToken`、`mainForm:podLSS`、`javax.faces.ViewState`、`mainForm_SUBMIT`
- 内联 JS 变量：`var APP_URL = "..."; var isSSO = true; var frmLocalAutoLoginPage = "<app>/app/common/subapp/user/cs_autologin_sso.jsf"; var frmLogoutPartners=[...]`、`frmLoginPartners=[]`
- 多个产品共用一套登录壳：MyPodium（`/mypodium/`）、VendorPodium（`/vdr/`）、POPodium（`/pop/`）、ICS（`/ics/`）、DMPoD（`/dmpod/`）、WLS（`/wls_prs_sps/`）

## 2. 常见路径（实测发现）

| 路径 | 行为（匿名 GET） |
|---|---|
| `/<app>/` 或 `/<app>` | 302 到登录页（BigIP / Oracle-HTTP-Server） |
| `/<app>/pub/common/login/cs_up_web_login.jsf` | 登录表单（ViewState） |
| `/<app>/pub/common/login/cs_up_forgot_ps.jsf` | 忘记密码页 |
| `/<app>/pub/common/login/cs_up_sso_login.jsf` | 302 到 IdP（见 cas-keycloak-oidc.md） |
| `/<app>/app/common/subapp/user/cs_autologin_sso.jsf` | 未登录 → 200 `STOException` 表单，自动 POST `<app>/pub/common/cs_sessiontimeout.jsf`（**不是**未授权自动登录） |
| `/<app>/pub/common/cs_sysreq.jsf` | 系统要求静态页 |
| `/<app>/pub/common/cs_sessiontimeout.jsf` | 会话超时页 |

## 3. 测试点（只读优先）

1. **JSF 视图状态 / 参数**：匿名 GET 登录页拿到 `ViewState` 后，只做 GET 观察；提交登录表单需用户同意（属账号登录/爆破，默认不做）。
2. **JSF 组件 EL / 资源枚举**：观察 `javax.faces.resource` 路径；不枚举内部组件树。
3. **SSO 自动登录**：`cs_autologin_sso.jsf` 未带会话时返回 `STOException` 页 → 记录为“需 IdP 会话”，不下“可自动登录”结论；对照 `cs_up_sso_login.jsf` 的 302 目标（Keycloak realm/client/redirect_uri）。
4. **忘记密码 / 注册入口**：看是否有 `/register`、`createExternalUser`；有则按项目规则（可注册才测、只用自有账号）。
5. **同源多产品**：同一壳体的 `/mypodium`、`/vdr`、`/pop`、`/ics`、`/dmpod` 逐个看登录页与版本/文案差异（不同产品可能配置不同）。
6. **DWR 混合**：DMPOD 登录页带 `/dmpod/dwr/interface/*.js` 与 `/dmpod/dwr/engine.js` → 转 `dwr.md`。

## 4. 判定

- 登录页 200 + ViewState → 正常，不是漏洞。
- `cs_autologin_sso.jsf` 200 STOException → 正常的未登录处理。
- SSO 302 到 IdP → 正常；若 `redirect_uri` 未校验才可能是开放重定向/账号接管，需要显式对照测试（`redirect_uri=https://evil.example` 是否被拒）。
- 登录页 JSF 403/405 → 正常拦截。

## 5. 证据要求

- 记录 `GET <url>` 状态码、长度、`Set-Cookie` 名、页面关键字段（`ViewState` 只保留前 16 字符）。
- 未登录/已登录对照都要有（已登录需用户授权）。

## 6. 低扰动

- 每入口 1 次 GET；间隔 ≥2.5s；单 host ≤20 条/轮；不做字典爆破；403 后停该路径、10 分钟内不复查。
