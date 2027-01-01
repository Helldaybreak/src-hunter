# CSRF / CORS 误配置 / 点击劫持（配置类，低—中危）

> 视角：黑盒。适用指纹：响应头 `Access-Control-Allow-Origin` / `Access-Control-Allow-Credentials` / `Vary: Origin`；Cookie 无 `SameSite`；页面无 `X-Frame-Options` 且 CSP 无 `frame-ancestors`；状态变更接口无 csrf token。

## 1. CORS 误配置（先测，只读、零副作用）

### 1.1 步骤

1. 挑 2 个**只读 GET** 接口（`/api/me`、`/api/user/info`、`/api/list` 之类，需登录的更好但要先看匿名是否放行）
2. 先记正常响应头；再重放同一请求，只替换/追加请求头：
   ```
   Origin: https://evil.example
   ```
3. 观察响应头：
   - `Access-Control-Allow-Origin` 是否**原样反射** `https://evil.example`
   - 是否同时有 `Access-Control-Allow-Credentials: true`
   - 是否有 `Vary: Origin`
4. 有反射线索时，再看预检（只在有线索时做，避免无谓请求）：
   ```
   OPTIONS /api/me
   Origin: https://evil.example
   Access-Control-Request-Method: POST
   Access-Control-Request-Headers: content-type,authorization
   ```
   看 `Access-Control-Allow-Methods` / `Access-Control-Allow-Headers` 是否放行。
5. 对照 Origin：`null`、目标自身子域 `https://sub.<target>`、`https://<target>.evil.example`、`https://evil-<target>`（做后缀匹配错误的对照）。

### 1.2 判定

| 响应 | 判定 |
|---|---|
| `ACAO: *` 且 `ACAC` 不存在/false | 不报（公开接口） |
| 反射任意 Origin + `ACAC: true` + 响应体含用户/会话相关数据 | 中危（跨站读取已登录数据） |
| 反射任意 Origin + `ACAC: true` + 响应体仅公开数据 | 低危或不报（看接口是否有敏感字段） |
| 仅反射固定白名单（含自身子域） | 正常 |
| 无 ACAO | 正常 |

### 1.3 证据

- 请求（含 `Origin` 头）+ 响应头（ACAO / ACAC / Vary）两图
- 返回数据脱敏（≤5 条），Cookie / Authorization 不出现
- 说明前提：需受害者已登录且浏览器发起跨站请求

## 2. CSRF（只用自己账号，写操作需用户明确授权）

1. 找**无 csrf token** 的状态变更接口：改昵称/头像、收藏、加购、关注、设置项等（请求体里没有 `csrf`/`_token`/`X-XSRF-TOKEN`）
2. 看 Cookie 属性：是否带 `SameSite=Lax/Strict`（现代浏览器默认 Lax 会挡跨站 POST）
3. 看后端是否校验 `Origin` / `Referer`
4. 只读阶段到此为止；要证明可利用，需要**用户同意**后用自己的账号做一次无害写操作，观察跨站表单提交是否生效

判定三选三：跨站可触发 + 凭据随请求发送 + 有可观察的影响（自己账号的状态变了）。缺一项不报。

PoC 模板（本地保存，不上传到目标站）：
```html
<form action="https://TARGET/api/ENDPOINT" method="POST" enctype="text/plain">
  <input name='{"key":"' value='value"}'>
  <script>document.forms[0].submit()</script>
</form>
```

## 3. 点击劫持（XFO / CSP frame-ancestors）

- `X-Frame-Options: DENY` 或 `SAMEORIGIN` → 安全
- CSP 含 `frame-ancestors 'self'` / `'none'` → 安全
- 两者都缺，且页面含敏感操作（删除账号、授权、付款确认、设置页）→ 低危；纯展示/登录页不报
- 只做本地 iframe 验证，不诱导他人点击

## 4. 常见误判

- ACAO 反射但无 `ACAC: true`、无敏感数据 → 不报
- 只在 GET（安全方法）上缺 CSRF token → 不算 CSRF
- Bearer Token（Authorization 头）认证而非 Cookie → 传统 CSRF 不成立
- 有 XFO 或 CSP frame-ancestors 任一 → 不算点击劫持
- 接口返回 200 但为 SPA index HTML → 未命中，先确认 Content-Type

## 5. 低扰动

- CORS：每接口 ≤3 条 Origin 试探；预检仅在有反射线索时做 1 次
- CSRF 写操作：用户授权、自己账号、≤2 次；只做无害字段
- 间隔 ≥2.5s，单 host ≤20 条/轮；403 后停该路径
