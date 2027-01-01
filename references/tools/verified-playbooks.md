# 已验证打法清单（2026-12-25）

> 口径：**「已验证」只在本地靶场（lab-vulnshop，127.0.0.1）成立**，用来证明流程能跑通（四格对照 → 判定 → 取证 → 报告）；**不等于真实目标可提交**。
> 真实目标的结果全部登记在对应 `run-summary.md` / `hypothesis-ledger-*.md`，这里只列结论，不重复证据。

## 一、本地靶场验证（lab-vulnshop-20261225-01，1 轮 12 请求）

| 编号 | 打法 | 接口 | 判定依据 | 状态 |
|---|---|---|---|---|
| H-LAB-001 | BOLA（同接口换对象 id） | `GET /api/orders/:id` | A 的 token 读 B 的 1003 → 200 ownerId=4 | verified |
| H-LAB-002 | IDOR（读他人信息） | `GET /api/users/:id` | A 读 /api/users/4 → 200 username=auditB、phone=… | verified |
| H-LAB-003 | 业务逻辑（优惠券重复叠加） | `POST /api/orders/:id/coupon` | A 对自己订单反复提交 HALF：total 99→50→25 | verified |
| H-LAB-004 | 反射型 XSS | `GET /search?q=` | `<script>alert(1)</script>` 原样反射 | verified（低危，仅记录） |

**复盘要点**：4 个洞全部来自「前端 JS 抽端点 → 无凭证/A/B 三身份对照」；没有用字典爆破、没有用 payload 列表、没有核弹模板。上线的关键动作是 `assets.json` 三在全 present + `gate_check.py` exit 0 + 四格对照表。

## 二、真实目标的结果（不算已验证，只防重复踩坑）

| 项目 / run | 结论 | 关键事实 |
|---|---|---|
| 飞书 feishu-bytesrc-20261225-01 | 收尾，0 verified | H-FS-001/002 killed（B 只能读 meta，members code 4，改分享 code 4）；H-FS-003 blocked（个人版租户 `tenant_access_token` 一律 21001 平台策略）；H-FS-004/005/006 blocked（无 task_guid / 无 chat_id 读取面 / export code 1002） |
| 今日头条 toutiao-bytesrc-20261225-01 | blocked 收尾 | 无头条号账号 → 三在不齐 |
| 抖音商城 douyin-mall-bytesrc-20261225-01 | blocked 收尾 | 只有匿名 H5 商品页；加入购物车需去抖音 App；无对象、无登录态可测 |
| 特变电工 sunoasis | 1 个 SQLi 已报（时间盲，库名对照） | 补正报告已填好，停在提交前 |

## 三、还没被本地验证、但流量里常见的打法（优先级）

1. 越权 BOLA/IDOR（api-rest / arbitrary-x-authz）—— 成功率最高
2. 业务逻辑/钱（logic-flaws）—— 优惠券、退款、订单改价
3. 信息泄露（info-disclosure）—— PII/凭据，达量级才报
4. 提权 / 账号接管（oauth-saml-jwt / 任意 X）

## 四、复用规则

- 每次开新目标，先在 `references/methodology/09-object-acquisition.md` 过三在门；
- 新打法的第一发必须读对应 playbook（反幻觉约束 1），打完后把结论追加到本文件「一、」区（标注 lab / 真实目标）。
- 本文件只记"哪条打法被验证过 + 一句证据"，不复制 payload/报告正文。
