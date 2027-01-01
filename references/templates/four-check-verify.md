# 四格对照表（同接口 × 3 身份 × N 对象）

> 用途：Phase 4「判定门」和 `auto-hunt/runner.md` 规则 26 要求的分级对照表。**没有这张表，不准写 killed，也不准写 verified。**
> 落盘位置：`auto-hunt/runs/<run-id>/evidence/<H-ID>-four-check.md`（或笔记 `notes/` 下同名文件），原始请求响应存 `evidence/eN`。

## 1. 表

接口：`METHOD /path`　参数：`…`　时间：`YYYY-MM-DD HH:MM`　执行者：`…`

| 身份 \ 对象 | 对象 A（A 名下的 id） | 对象 B（B 名下的 id） | 字段位（可选：同对象换字段） |
|---|---|---|---|
| **无凭证** | 期望 401/302；实际：`STATUS` / `CODE` / `msg` | 同左 | 同左 |
| **A（低权自查）** | 期望 200 且归属=A；实际：`…` | **关键格**：期望 403/404 或归属校验；实际：`…` | 实际：`…` |
| **B（另一账号）** | **关键格**：B 读 A 的对象；实际：`…` | 期望 200 且归属=B；实际：`…` | 实际：`…` |

要求：至少 3 身份（无凭证 / A / B）× ≥3 对象或字段位；每格记录 `STATUS + 关键字段`（如 `ownerId`、`total`、`username`）。

## 2. 判定

| 现象 | 结论 | 下一步 |
|---|---|---|
| 无凭证 401/302，A 查 A 200 归属=A，A 查 B 403/404（或 200 但无数据） | 鉴权正常 | 可写 `killed`（需 ≥3 格齐） |
| 无凭证 401，A 查 B **200 且含 B 的字段/数据** | `verified`（越权/BOLA） | 进 Phase 5：保存包、脱敏、查重、填 report |
| 无凭证也能拿到数据 | `verified`（未授权访问） | 同上，先对照 `platform-not-acceptable.md` |
| 200 但响应只有空字段/仅有 "success" 文案 | `inconclusive`，不算命中 | 换参数位/换字段补对照，最多 2 次 |
| 429/503/WAF/验证码页 | 环境信号，不是结果 | 冷却该主机或停域（见 `runner.md` 规则 28） |
| JSON 403 / code 4 / code 1002 / csrf token error / 404 对象不存在 | 业务拒绝（测试结果） | 不冷却；按上表继续判 `killed` / `inconclusive` |

## 3. 填好的例子（本地靶场 lab-vulnshop，2026-12-25）

接口：`GET /api/orders/:id`　对象 A=1002（auditA，ownerId 3）、对象 B=1003（auditB，ownerId 4）

| 身份 \ 对象 | 对象 A 1002 | 对象 B 1003 |
|---|---|---|
| 无凭证 | 401 | 401 |
| A（auditA） | 200 `{"id":1002,"ownerId":3,...}` | **200 `{"id":1003,"ownerId":4,...}`** ← 命中 |
| B（auditB） | 403 | 200 `{"id":1003,"ownerId":4,...}` |

结论：`verified`（H-LAB-001 BOLA）。

## 4. 写 killed 前自查

- [ ] 3 个身份都测了（无凭证 / A / B）
- [ ] ≥3 个对象或字段位（A 的对象、B 的对象、另一个参数/字段）
- [ ] 每格有 STATUS + 关键字段，不是只有"正常/异常"
- [ ] 没有把 429/WAF 当结果、没有把业务 403 当限流
- [ ] 原始包在 `evidence/`，编号与表内一致
