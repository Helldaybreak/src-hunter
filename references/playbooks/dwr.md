# DWR（Direct Web Remoting）

> 视角：黑盒。来源：2026-12 货讯通 DMPOD（booking / bookingwise / dcs / cosfreocs / uatbooking 等）实测。
> 指纹：`/dwr/interface/<Class>.js`、`/dwr/engine.js`、`/dwr/call/plaincall/...`、`_path = '/dmpod/dwr'`、方法列表形如 `Class.method = function(p0, callback) { return dwr.engine._execute(...) }`。

## 1. 线索收集（只读）

1. 页面引用的 `/dwr/interface/*.js` 全部抓下来（GET，低频）；解析：
   - `_path`（DWR 端点前缀，例 `/dmpod/dwr`）
   - 每个 `Class.method = function(...)` 的参数个数（去掉末尾 callback）
   - 关注：`testPreAuthorize`、`testAuthority`、`testContextUserId`、`searchUsers`、`getUserById`、`getUsersByUserIds`、`searchCustomer`、`queryProvider`、`downloadFile`
2. `/dwr/engine.js` 确认 DWR 版本与 engine 行为。
3. 页面内联脚本搜 `DWR` 调用，确认参数形态（对象/字符串/数组）。

## 2. plaincall 请求格式（实测 DWR 2.x）

```
POST /<ctx>/dwr/call/plaincall/<Class>.<method>.dwr
Content-Type: text/plain
Referer: https://<host>/<page>

callCount=1
page=/<page>
httpSessionId=
scriptSessionId=<任意随机串，如 16 位字母数字>
c0-scriptName=<Class>
c0-methodName=<method>
c0-id=0
c0-param0=string:<arg0>
c0-param1=string:<arg1>
batchId=0
```

- 无参方法（如 `testPreAuthorize`、`testAuthority`）省略 `c0-param*`。
- 返回常见两种：
  - 成功：`var s0=...; dwr.engine._remoteHandleCallback('0','0',...);`
  - 被拦截：HTTP 403 `application/json`，Spring Security 风格：
    `{"timestamp":"...","status":403,"error":"Forbidden","path":"/<ctx>/dwr/call/plaincall/..."}`
- `405 Method Not Allowed` 一般是方法/路径不匹配（GET 访问或 method 名写错）。
- 参数类型可用 `string:`、`number:`、`boolean:`、`null:`；对象用 `Object_Object:{...}`（少用，先确认参数结构）。

## 3. 测试顺序（只读/低扰动）

1. 0 参测试方法（`testPreAuthorize`、`testAuthority`）各 1 次 → 看是 200 还是 403。
2. 若返回 200 且有内容 → 再考虑 1 个只读方法（`getUserById`/`searchUsers`）小样本（≤5 条）。
3. 若返回 403 → 结论：DWR 被 Spring Security 拦截，停止，不再穷举方法。
4. 严禁：写方法（`cancel*`、`update*`、`create*`、`delete*`）、批量查询、循环遍历。

## 4. 判定

- 403 Forbidden（Spring JSON）→ 鉴权正常；`200 + 业务 JSON` → 免鉴权可调用，需按“越权/未授权”取证。
- 看到方法名清单 ≠ 漏洞（interface JS 本就公开）。
- 与登录页同源的 `/dwr/interface/*.js` 中大量业务方法名可作为后续（获授权登录后）的测试地图。

## 5. 证据要求

- 原始请求（含 body）与响应（状态码、前 300 字节）；403 的 JSON 一并保存。
- 标记“未做登录/写操作”。
