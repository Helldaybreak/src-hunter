# 匿名 AI 客服 / 对话网关（会话归属与签名）

> 视角：黑盒。来源：2026-12 货讯通 `freightsmart.oocl.com` 加载的 AI 客服网关（`iacb-copilot-svc-gw.digital.oocl.com`，前缀 `/finsvc`）。
> 指纹：`ai-logistics-manager-bootstrapper.umd.js`、`window.ailm.getUserToken()`、`/fin/start`、anonymousId/anonymousSignature、conversationId、`window.ailm`。

## 1. 前端线索

- bootstrapper JS 里找：`finAgentBotHost`、`finAgentBotHostWithTokenValidate`、`Authorization: Bearer ${token}`、`getUserToken()`。
- 匿名流程：`POST /fin/start` body 空身份 `{anonymousId:"",anonymousSignature:"",appChannel:"FS",entryPoint:"home",countryRegionCode:"CN",countryRegionName:"China"}` → 返回 `{anonymousId, conversationId, anonymousSignature}`。
- 消息与详情接口：`/fin/messages`、`/fin/conversation/messages`（带 conversationId）、`/fin/file/{id}`、`/fin/conversation/ids`、`/fin/quick-start/questions`。

## 2. 归属/签名验证法（只用自己创建的空会话）

1. 建 **2 个自有匿名会话**（会话 1、会话 2），不发送任何消息。
2. 用会话 1 的 `anonymousId + anonymousSignature` 读会话 1 的消息 / 会话消息 → 期望 200 `No messages found`（或自己的消息）。
3. 同身份读会话 2 的 `conversationId` → 期望 **403 Access denied**；若 200 → 越权读（严重）。
4. 改签名 1 位 → 期望 400 `anonymousId is required or signature is invalid`。
5. 假 `conversationId`（如 24 个 0）→ 期望 404 `Conversation not found`。
6. 列表接口缺参 → 400 `Missing required parameter: pageSize/page`（正常校验）。

## 3. 判定

| 结果 | 判定 |
|---|---|
| 跨会话 403 / 错签 400 / 假会话 404 | 鉴权正常，记录并停止 |
| 跨会话 200 + 他人消息 | 高危越权（≤5 条，停手） |
| 匿名可发给他人会话 / 可读 `/fin/file/{id}` 任意文件 | 按影响定级，需要授权确认 |

## 4. 禁止

- 不向匿名会话发送消息（会产生业务数据、可能触发人工）。
- 不枚举 `conversationId`、不遍历 `fileId`。
- 不把匿名会话返回的签名/ID 写进公开报告前先脱敏。

## 5. 低扰动

- 会话只建 2 个；每接口 ≤3 次；间隔 ≥4s；发现 403 后停止该接口族。
