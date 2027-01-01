# CAS / Keycloak / OIDC 登录入口

> 视角：黑盒。来源：2026-12 货讯通实测（tmssp.weikayun.com CAS、iamfw.home.oocllogistics.com / iamfw.home.oocl.com Keycloak、sappas 302、ctw /wls_prs_sps/v2/）。
> 指纹：`/cas/login?service=...`、`/auth/realms/<realm>/protocol/openid-connect/auth`、`/realms/<realm>/.well-known/openid-configuration`、`client_id=`、`redirect_uri=`、`response_type=code`。

## 1. 被动收集（只读）

1. **CAS**：`GET /cas/login?service=<url>`（或业务 302 的 Location）→ 记录登录页 title、表单字段（`username`、`password`、`execution`、`_eventId`、`lt`）、JS（`jsencrypt.min.js`、`cas.js`、`captcha.js`）→ `execution` 为 CAS 流程票据。
2. **Keycloak**：
   - 302 Location 中的整条授权 URL：`response_type=code&scope=openid&client_id=...&redirect_uri=...`
   - `GET /auth/realms/<realm>/.well-known/openid-configuration` → 公开 JSON：`issuer`、`authorization_endpoint`、`token_endpoint`、`registration_endpoint`、`scopes_supported`、`grant_types_supported`（标准公开信息，不是漏洞）。
3. **业务入口**：`cs_up_sso_login.jsf`、`oauth2/authorization/*` 之类 redirect 壳页的 Location。

## 2. 测试点（只读，需授权；默认不做写操作）

| 测试 | 方法 | 通过判据 |
|---|---|---|
| `redirect_uri` 校验 | 把业务 302 的 `redirect_uri` 换成 `https://evil.example/cb` 后 GET 授权页 | IdP 是否返回 400 `invalid_redirect_uri`；若直接 302 回外部域 → 开放重定向/可能 token 泄露 |
| `client_id` 枚举 | 只在 Location 里已出现的 client 上改错 | 是否报 `client not found`（信息量低，别批量） |
| `registration_endpoint` | 只 GET，不做注册写入 | 200/401/403；不发送 client 注册请求 |
| 默认 `scope` | 观察授权页是否直接展示同意页 | 需登录，不做 |
| CAS `service` 参数 | 是否原样回显/可跳外域 | 观察 Location 与页面回显，不提交票据 |
| `autologin_sso.jsf` 等自定义端点 | 未登录 GET | 正常返回 STOException / 302 超时；不当漏洞 |

**边界**：不要注册账号、不提交登录表单、不试默认口令、不获取 token 换用户信息。

## 3. 判定

- 302 → IdP 授权页：正常。
- discovery JSON 公开：正常（OIDC 规范要求）。
- `redirect_uri` 被接受 → 需进一步证明能拿到 code/token 并登录他人账号，否则只写“待验证”。
- 401 `invalid_grant`/`unauthorized_client` 等：正常错误。

## 4. 证据要求

- 原始 302 的完整 `Location`（可截断参数但保留 `client_id`、`redirect_uri` 域名）。
- 对照请求（正常 redirect_uri vs 异常 redirect_uri）的状态码与响应头。

## 5. 低扰动

- 每 host ≤10 条；间隔 ≥2.5s；discovery 只取 1 次；不遍历 realm/client。
