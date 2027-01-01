# WebSocket / Socket.IO 接口（ws:// · wss://）

> 视角：黑盒。适用指纹：前端 JS 里 `new WebSocket(`、`io(`、`SockJS(`、`/socket.io/`、`/ws`、`/websocket`、响应 `101 Switching Protocols`、`Upgrade: websocket`。
> 实测样本：2026-12 巨人网络 `file.ggsafe.com` 前端出现 `socket.io("http://HOST:10210/zhuanzhuan?uid=…&token=…")`（需 uid+token）；常见 Socket.IO 握手 `GET /socket.io/?EIO=4&transport=polling` 返回 `0{"sid":"…"}`。

## 1. 从前端找入口

- grep 打包 JS：`new WebSocket(`、`wss?://`、`socket.io`、`io(`、`SockJS`、`/ws`、`/socket`
- 常见鉴权方式：**查询参数** `?token=` / `?uid=`、Cookie（握手也会带）、`Sec-WebSocket-Protocol`、首条消息里 login
- Socket.IO 还有 HTTP 轮询回退：`/socket.io/?EIO=4&transport=polling`（无 Upgrade 头也能看到握手响应）

## 2. 只读测试（默认不动写消息）

1. **握手鉴权**：不带任何凭据连一次（WebSocket 客户端或 `curl -i -N -H "Connection: Upgrade" -H "Upgrade: websocket" -H "Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==" -H "Sec-WebSocket-Version: 13" <wss-url>`）
   - 看是否 101；101 后是否立刻收到数据（未授权订阅？）
   - 401/403 → 正常拦截
2. **Origin 校验**：握手加 `Origin: https://evil.example`，看是否同样 101（跨站 WebSocket 劫持）
3. **消息级 IDOR**（需自己账号、用户同意）：协议里有 `userId` / `conversationId` / `roomId` 字段时，用**两个自有账号**对照（只做只读订阅/查询，≤2 条）
4. **Socket.IO**：`GET /socket.io/?EIO=4&transport=polling` 拿 sid → 后续 `POST /socket.io/?EIO=4&transport=polling&sid=…` 发 `40`（连接）看是否要求鉴权

## 3. 判定

| 现象 | 判定 |
|---|---|
| 匿名握手 101 且收到业务数据 | 视数据而定：仅公开广播 → 不报；含用户/私信/订单 → 中高危 |
| 握手 401/403 / 连上后被立刻断开（`4401`） | 正常 |
| Origin 任意值都能 101 且服务端信任 Cookie | 跨站 WebSocket 劫持（需结合数据判定） |
| 消息里改他人 ID 能拿到他人数据 | 越权（≤5 条，停手） |
| 只有公网广播/心跳/状态 | 不报 |

## 4. 证据

- 握手请求 / 响应（状态行 `101`、`Sec-WebSocket-Accept`）截图
- 收到数据的首条样本（脱敏）
- 若为跨站：`Origin: https://evil.example` 的请求与 `101` 对照
- 不发命令/不写消息/不连内网地址

## 5. 低扰动

- 每 WS 地址连接 ≤2 次、每次 <10s、发送消息 ≤3 条（仅只读订阅）
- 间隔 ≥4s；发现 403/断开/429 即停该地址
- 不遍历 roomId / conversationId；不订阅他人频道
