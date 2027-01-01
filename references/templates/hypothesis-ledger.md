# 假设台账 —— <project>

> 每条假设一行；状态：`idea → testing → verified`（可提交）/ `killed`（否证）/ `inconclusive`（对照没跑完）/ `blocked`（平台策略/对象缺失，未测到）。`blocked` 不算进度，绝不写成 killed。`killed` 的判定门：**business 线**跑完「同接口 × 3 身份（A/B/匿名）× ≥3 对象或字段位」对照；**匿名 middleware 线**跑完「同接口 正常值 / 异常值 / 不存在值 三组对照 + 间隔复测 2 次」；跑不完写 `inconclusive`。
> 进度 = `verified` 数（killed 只用于收口，不计进度），不是接口清单条数，也不是写了多少文档。每轮只追一个假设。
> 每轮**新假设 ≤ 1 条**；登记前必须有**入口证据**（JS 行 / 官方文档 / 页面 URL），写进「入口证据」列，没有不登记。
> **登记闸（2026-12-28 起）**：假设 JSON 须带 `gate7{boundary,reach,input,control,proof,counter,value}`（七问全非空）、`discriminative_field`（成功/失败能区分的字段或行为）、`baseline{identity,field,value}`（登记前先跑一条 A/anon 基线；value 不能 0/null/空/[]/{}）；「判据」列把区分字段与基线一并写进来。`round.py hypo` 与 `gate_check` 都拒不合规。每轮先跑 `coverage.py` 看未测接口；已测接口不要重复立假设（重测写 `retest_reason`）。
> **独立复核（2026-12-28 起）**：verified 前跑 `second_opinion.py <run-dir> --hypothesis H --source manual|subagent --reviewer-id ID --reviewer NAME --evidence <file>[:line] [--transcript <subagent 输出文件>] --verdict pass --checks checks.json`，5 项反证 `ownership/public_field/self_only/static_page/intercept` 逐项 `ok:`/`risk:`，任一 `risk:` 不能 pass；`reviews/<id>.json` 绑定 proof_sha、evidence 与 transcript 的 sha256（source=subagent 必须带 --transcript），proof 改了复核失效。
> 复制路径：`notes/hypothesis-ledger-<project>.md`。
> 开轮前先跑 `python auto-hunt/gate_check.py auto-hunt/runs/<run-id>`（`--track` 省略时读 run-state 的 `track`，缺省 business），exit 0 才开轮。
> **verified（v1 run）还须 `attack` 绑定**：`{"surface":"auth","identity":"A","object":"order_123","baseline_identity":"B","baseline_object":"order_123"}`（公开路径 `surface="public"` 只填 identity）；`proof.file` 必须是该身份真实发过的行；越权读同对象内容一致的 BOLA/IDOR 用 `same_from`（两账号响应字段值相等），不要拿攻击人自己另一个对象的响应当基线。 verified 还须 `vuln_class`（idor/bola/logic/xss）与 `python auto-hunt/replay.py <run-dir> --hypothesis H-xxx` 的当前 proof 重放 ok 记录（gate 独立重放闸）；429/WAF/验证码页由 Hunt/reqlog 自动标 `noise` 写 `cooldowns`，冷却期内不发请求、噪声不计判定。

| # | 假设（会怎样） | 入口证据（JS 行 / 文档 / URL） | 端点 | 对象（A/B、id） | 判据（预期差异） | 证明标准（命中后拿什么出来） | 状态 | 证据路径 | 结论 |
|---|---|---|---|---|---|---|---|---|---|
| H-001 | A 的 token 读取 B 的 orderId | `app.js:58` API.orders；`GET /` HTML 表单 | GET /api/order/{id} | A=u_a, B=order_123 | A token + B id → 200 且返回 B 字段；匿名 401 | B 的 ≥2 个敏感字段（收货人/手机/金额）+ A/B 对照 + 匿名 401；缺则只记 candidate | idea | - | - |

## 判据写法（示例）

- **越权**：A token + B 的 id → 200 且响应含 B 的字段；B token 对照组 200；匿名组 401/403
- **逻辑**：把 quantity 改为负数 / 超大 → 金额随之变化且订单创建成功
- **枚举**：间隔复测 2 次 + 换账号对照，差异稳定才归因
- **信息泄露**：≥3 个敏感字段，或达到平台量级门槛

## 证明标准（登记时就写，写不出不立假设）

判据是「怎么判命中」，证明标准是「命中后我拿什么证明危害」。缺这项的假设不开打：

- 越权：B 的 ≥2 个敏感字段 + A/B 双账号对照响应 + 匿名 401/403
- 逻辑：金额/数量/状态前后差异数值 + 复现步骤 + 对照（正常值）
- 信息泄露：≥3 个非公开敏感字段，且能说明其业务用途（可规模化获取更好）
- 时间盲注：完整库名（如 DB_NAME()='X'）真/假对照 + 长度推进 + HTTP 状态码与耗时；只延时不算

达不到证明标准 → 即使 200 也只在台账记为 candidate（不进报告、不提交）。

## 验证深度（一击不杀）

命中信号（200 + 字段差异 / 报错 / 延时）后，把同一对象族的相关端点走完再判 killed：

- 订单族：detail / logistics / refund / deliveryaddress / invoice / unpaid …
- 每个假设至少：本人（对照 200）+ 换账号 + 匿名（401/403）三组
- 只拿一个已知端点空结果就 killed 之前，先问：同族还有哪些端点没试？还缺哪个对照？
- 有界：单接口 ≤5 次，不爆破、不批量枚举；403/429/WAF 由当轮判断停接口/冷却/停域（业务 JSON 403 是测试结果）。

## 每轮 5 行日志（runner 规则 25）

每轮只交这 5 行，不写原因分析当产出：

```
假设: H-001  B 的 cookie 读 A 的 order_id
请求: GET /api/order/A123  (身份 B)
响应: 200  {"order_id":"A123","receiver":"张三","amount":99}  (字段差 3)
判定: verified
下一动作: 写报告 / 补匿名 401 对照
```

## 判断闸门（runner 规则 28）

开轮前在 run-state.json 写（三项 + round 齐全、round = budget_used.rounds+1 且 verdict=continue 才放行，gate_check.py 检查）；每轮结束必须改写（不得复用上一轮）：

- `q1_can_change_conclusion`：这一轮能改变「有无漏洞」的结论吗？
- `q2_new_info_if_fail`：失败后拿到的是新信息，还是同一句 403/空响应？
- `q3_cost_boundary`：请求数/时间盒/冷却还值不值得？
- `verdict`：`continue` | `stop` | `switch`
- `round`：本轮序号（= `budget_used.rounds` + 1）

## 停止

- 某方向满 1.5 小时无新假设 → 换面；目标不可注册 / 无对象 → 换目标。
- 命中信号为零（全为公开数据/参数错误/空数据）时，当场停并记 `inconclusive`（对照没跑完）或 `killed`（已跑完判定门：business 3×3 对照 / 匿名线 三组对照 + 复测），不靠「再试一轮」等转机。
> 登录态失效（P1-3）：token 过期/401 连续出现 → `run-state.token_state[id]` 标 `stale`，gate 拒绝开轮并提示重新导出 `tokens.json`（cred_hash 变化自动解除）；stale 期间的 401/未登录不得写成 killed，先刷新凭据。
