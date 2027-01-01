# 三在不齐时：账号 / 对象 / 入口 怎么凑齐

> 用途：Phase 1 对象门不过（business 线）时按本页把「缺的那一项」补上；补不上就写 `BLOCKED.md`（缺项 + 需要谁）。同时匿名面可另开 middleware 线正常挖（2026-12-26 改：无账号也能挖，可多轮直到信号耗尽），不必原地停测。
> 配套：business 线 `auto-hunt/runs/<run-id>/assets.json` 的 `three_in` 三项都写 `present` 才允许开轮（`python auto-hunt/gate_check.py auto-hunt/runs/<run-id>`，省略 `--track` 时读 run-state 的 track；缺省 business，exit 0 才开轮）。middleware/匿名线只要求 entry present。

---

## 1. 先判缺哪项

| 缺 | 表现 | 怎么补 |
|---|---|---|
| **账号** | 只有一个号，或没有登录态 | 见 §2 |
| **对象** | 有两个号但没有任何业务数据 | 见 §3 |
| **入口** | 有号有对象，但不知道接口在哪 / 打不到 | 见 §4 |

三项里任何一项补不上 → 写 BLOCKED.md（缺什么、需要谁、要多久），business 线本轮结束；匿名/middleware 线不受此限，照常继续。

---

## 2. 账号（A / B 两个）

1. **自己注册两个号**（A、B），用真实可收验证码的邮箱/手机；不要用别人的号、不要用泄露的凭据。
2. **第三方登录也算入口**：微信/抖音/手机号 SSO 能进也是"有账号"；但要在 scope 里标明用哪种。
3. **只做身份对照用**：A 与 B 只用来自建对象、互不共享；不要给 B 加任何 A 的对象权限（否则毁掉对照）。
4. **记下来**：账号 id / 昵称 / 登录方式 / 会话位置（见 `tools/session-export.md`）→ 写 `assets.json` 的 `three_in.account.note`。
5. 注册页面本身也是面：开放注册的公益 SRC 目标最合适（可自由注册），企业 SRC 通常由甲方给测试号。

---

## 3. 对象（至少要一类业务对象）

按"最便宜先建"的顺序，用 A 和 B 各自建一份：

| 对象 | 最短创建路径（示例） | 典型漏洞假设 |
|---|---|---|
| 订单 order_id | 下单 1 件最便宜商品 / 结算页提交 | BOLA 读/改他人订单、改价 |
| 地址 address_id | 个人中心新增收货地址 | IDOR 改他人地址、默认地址越权 |
| 优惠券 coupon_id | 领券中心领一张 / 新人券 | 优惠券叠加、跨单使用、改折扣 |
| 购物车 cart/item | 加购 1 件 | 改数量/价格、交叉删除 |
| 发票 invoice_id | 申请一张电子发票 | 读他人发票 PII |
| 文档 docx_token / wiki_token | 新建文档、开分享 | 无权限访问、分享链接越权 |
| 消息 / 群 chat_id、message_id | 建群、发一条带标记的消息 | 跨群读消息、改群成员 |
| 任务 task_guid | 任务页面新建一条任务 | 跨用户读/改任务 |
| 审批 approval_code | 发起 1 条审批 | 越权查看/审批 |
| 文件 file_token | 上传 1 个小文件 | 用 token 下载他人文件 |
| 评论 / 动态 post_id | 发一条评论/动态 | 越权删/改、XSS |
| 成员 member_id | 拉 B 进自己建的群/项目 | 角色越权、移除他人 |
| 设备 device_serial | 绑定一台测试设备 | 遥测/控制越权 |

**记录要求**：对象 id 写进 `assets.json` 的 `three_in.object.note`（id 类型 + 值 + 谁建的）；截图/响应存 `evidence/`。
**别做的事**：不要读别人的真实对象做样本（平台限 ≤5 组）；不要为了造对象真付钱（可用 0 元单/最低价）。

---

## 4. 入口（能打到后端的面）

1. 已登录浏览器窗口（含调试端口/DevTools 可开）最省事：见 `tools/session-export.md`。
2. 没有登录态 → 先按 Phase 2/3 做只读侦察：首页、登录页 JS、sourcemap。
3. 前端抽接口：`node tools/js-extract.mjs <页面URL> --out <dir>`（见 `tools/js-extract.md`）。
4. 找到候选接口后，先做**鉴权四连验**（无凭证 / A / B / 换 ID）再登记假设；四组没差异不算候选。
5. 接口在 App / 小程序里 → 走 `playbooks/mobile.md`；只有 APK 就用 jadx/strings 抽域名与路径。

---

## 5. 补完的判定

- 三项都 `present` → 更新 `assets.json` → 在 `run-state.json` 写 judgment（问题三问）→ 跑 `gate_check.py` exit 0 → 才开 Phase 2/4。
- 补不上 → `BLOCKED.md`：写清缺账号/对象/入口、为什么补不上、需要用户做什么；**不要**改口说"匿名面也能算"。

**反例（2026-12-25 的真实教训）**：飞书有账号有文档但 B 拿不到 chat_id、开放平台被 21001 封死；抖音商城只有匿名 H5，没对象。两次都是三在不齐仍花多轮——应写 BLOCKED 换面，而不是反复变换请求。
