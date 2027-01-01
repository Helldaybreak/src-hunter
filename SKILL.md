---
name: src-hunter
description: 实战 SRC / 众测 / Bug bounty 漏洞挖掘工作流 skill。包含：5 阶段方法论（intake → recon → enum → hunt → report）、19 个攻击类 playbook（SQLi/XSS/RCE/SSRF/IDOR/CSRF/Path Traversal/File Upload/SSTI/XXE/Race/HTTP Smuggling/OAuth/JWT/SAML/GraphQL/Mobile/LLM/DoS）、305 个结构化 payload、303 个 WAF/EDR 绕过变体、2887 份 HackerOne 真实 High/Critical 已披露案例、88,636 份 WooYun 案例统计、国产 OA / 中间件指纹库、银行 / 电信行业垂直 playbook。当用户提到 "src 挖洞 / src 漏洞挖掘 / bug bounty / 众测 / hackerone / 漏洞赏金 / SRC / 任意 X 漏洞 / 渗透测试" 或问"如何挖某个目标 / 怎么测某个 API / 如何绕过 WAF" 时触发。
argument-hint: "<target-or-program-or-phase>"
level: 2
---

# SRC Hunter — 实战漏洞挖掘工作流

这是一个**带强制 checkpoint 的工作流**,不是参考手册。每个阶段有 MUST 输出,未通过不进下一阶段。详细 payload / playbook / H1 案例**按需 Read**,不准凭记忆生成。

数据规模、目录树、工具索引见 `README.md`,本文件只管"做什么 / 何时做 / 何时去读哪个文件"。

---

## 触发条件

命中任一即进入:
- "src 挖洞 / 漏洞赏金 / bug bounty / 众测 / hackerone / Security Response Center"
- "如何挖 / 怎么测 / 怎么打 + 某目标 / 某接口 / 某参数"
- "WAF 绕过 / 任意账号 / 任意修改 / 密码重置 / 未授权访问 / 默认凭据"
- 用户给一个 URL / API endpoint / APK 让你测

**不应触发**:纯白盒源码审计 → `code-audit` skill;漏洞修复问答 → 通用对话;CTF → 通用对话。

---

## 反幻觉硬约束(全程适用)

1. **不准凭记忆出 payload**。要给 SQLi/RCE/SSRF/XSS 任何 payload 前,先 Read 对应 `references/playbooks/<type>.md`(或 `<type>/00-index.md` + 具体子文件,见下表)。Phase 4 的 payload 必须能在文件里查到出处。
2. **不准编造案例编号**。引用 H1/WooYun 案例前必须 Read `references/h1-reports/by-weakness/` 下的实际文件。说不出文件路径就别引。
3. **无证据不下结论**。无 HTTP 包/截图/视频时只能写"待验证 / 假设",不写"已确认 / 发现漏洞"。
4. **出 scope 立即停**。任何时候发现要测的资产不在 Phase 1 已确认的 in-scope 列表 → 立即停手,回到 Phase 1 重核。

---

## 价值原则（2026-12-24 · 对象优先 / 假设驱动 / 按危害链收口）

- **对象优先**：能注册 A/B 双账号 + 有至少一类业务对象（订单/地址/发票/分享/消息/设备/成员）的目标适合深挖（越权/逻辑类）；**没有账号/对象不等于停测**——匿名面照常挖，可多轮，直到信号耗尽（见 Phase 3 匿名面规则）。
- **四类优先**：越权/IDOR > 业务逻辑（钱）> 信息泄露（达量级门槛）> 提权/账号接管。匿名面（未授权接口、默认凭据、Swagger/actuator、报错页、JS 暴露的 API）是一等测试线：匿名拿到可复现的敏感数据/越权照样可报；只拿到登录页/参数错误这类无数据候选才不提交。
- **假设驱动**：每个假设写进 `notes/hypothesis-ledger-<project>.md`（模板 `references/templates/hypothesis-ledger.md`），带判据；不满足判据按判定门判（business 线：同接口 × 3 身份 × ≥3 对象/字段位；匿名 middleware 线：同接口 正常值 / 异常值 / 不存在值 三组对照 + 间隔复测 2 次），跑得完才记 killed，跑不完记 inconclusive 并在下一轮收口。进度 = verified 数（同 `auto-hunt/runner.md` 规则 25；killed 只用于收口，不计进度），不是接口清单条数。
- **提交闸门**：Phase 5 前必须对照 `references/dictionaries/platform-not-acceptable.md` 三问；命中不收清单 → 只登记 rejected，不写报告。
- **禁止默认动作**：目录/路径字典批量扫描（ffuf/gobuster/feroxbuster 大字典）、特征 payload 批量、把未授权接口清单条数当产出。

---

## SRC 平台适配层（2026-12-23）

以下资料用于把项目规则、速率、查重、双账号验证和平台报告固化成可执行流程：

- 项目范围/规则卡：`references/templates/platform-profile.md`（复制到 `notes/scope-<project>.md`）
- 速率与扰动控制卡：`references/templates/rate-limit.md`
- 候选/提交台账：`references/templates/findings-ledger.md`
- 假设台账：`references/templates/hypothesis-ledger.md`
- 不收录/不提交清单：`references/dictionaries/platform-not-acceptable.md`
- 平台报告字段映射：`references/templates/platform-report-mapping.md`
- 双账号越权测试：`references/methodology/06-two-account-authz.md`
- 必查重流程：`references/methodology/07-dedupe.md`
- 总流程：`references/methodology/08-src-platform-adapter.md`

---

## Phase 0 · 交付模式选择(公益 / 企业)

**进入条件**:Phase 1 之前,先判断这是哪一类项目——两者的 Phase 1 与 Phase 5 **不一样**。

| 判据 | 公益 SRC | 企业 SRC |
|---|---|---|
| 资产谁给 | 我自己选(平台首页翻的) | 甲方给定(SOW / 项目书 / 群公告) |
| 有合同吗 | 没有,靠平台测试规范 | 有 |
| 归属证明 | **必须自证**(ICP + 证书 O + 页脚) | 不需要 |
| 越界后果 | 打错公司 = 白干 | 打错资产 = **违约事故** |
| 交付物 | 平台提交单(补天 / 盒子 / CNVD) | 甲方验收报告(含复测指引) |

**MUST Read**(二选一,选错会导致 Phase 1 与 Phase 5 全错):

- 公益 / 自选目标 / CNVD 转交 → Read `references/prompts/A-public-src.md`
- 企业 SRC / 众测 / 授权红队 → Read `references/prompts/B-enterprise-src.md`
- 拿不准 → Read `references/prompts/00-index.md`(含判断口诀)

**两者都有**(企业项目同时挂公益 SRC) → **按企业走**,约束更严的一方优先。

**第三种：平台专属 SRC（补天「厂商专属 SRC」等）**——资产由厂商在平台给定、无合同，交付物仍是**平台提交单**（补天表单）。按本文的「企业 SRC」更严约束走 Phase 1/5，但 Phase 5 交付格式用平台模板（补天表单：标题/URL/类型/等级/简要/详细/复现/修复），规则以项目页的资产范围 + 禁止行为为准。

两篇都继承本文件的:四条反幻觉硬约束、Phase 1 四项 checkpoint、Phase 3 三条执行纪律、Phase 4 路由表、Phase 5 先读 compliance.md。差别只在 **Phase 1 谁定范围** 与 **Phase 5 交付给谁**。

---

## Phase 1 · Intake(接单)

**进入条件**:用户首次给出目标 / 程序名 / URL,且 Phase 0 已选定模式。

**MUST 输出 checkpoint**(五项缺一不进 Phase 2,缺什么向用户问什么,不要假设；auto-hunt 模式除外，见文末):

- [ ] **In-scope**:可测域名 / IP 段 / app / endpoint(逐条列)
- [ ] **Out-of-scope**:禁测项(逐条列)
- [ ] **规则**:payout tier / disclosure window / safe-harbor / 测试 header(如 `X-Bug-Bounty:<handle>`)
- [ ] **时间盒**:6h / 单日 / HVV / 月度
- [ ] **对象门**:能否注册 A/B 两个账号？能否拿到至少一类业务对象（orderId/addressId/invoiceId/shareId/msgId/deviceSerial）？两者皆无 → 走**匿名面线**照常挖（公益/自选，可多轮）；只是越权/需登录的业务逻辑不在可选范围。企业项目 → 上报阻塞并停手。**三在不齐（账号/对象/入口缺一项）时先读 `references/methodology/09-object-acquisition.md` 补缺；补不上就写 BLOCKED 并说明缺项，但匿名面（若入口存在）可另开一条线继续。**

**项目卡（强制落地）**：五项 checkpoint 确认后，按 `references/templates/platform-profile.md` 写入 `notes/scope-<project>.md`（auto-hunt 模式由 `auto-hunt/scopes/<project>.yaml` 提供）；之后测试前先核对该文件，范围不明或不在卡内的资产立即停手。

**自动模式**：`auto-hunt` 模式下 Phase 1 checkpoint 全部从 `auto-hunt/scopes/<project>.yaml` 读取（scope 须写 `track:` business|middleware），缺项不向用户发问：business 线缺项写 `runs/<run-id>/BLOCKED.md` 并结束本次 run；入口在的匿名 middleware 线照常开跑（见文末 Auto-hunt 模式）。

**10 分钟可行性实测（2026-12-26 加，必做）**：对象门/三在的状态不许拍脑袋写 `present`，进 Phase 2 之前先真做三件事并各 ≤10 分钟：F1 **真登录一次**目标（现有账号；不行就看能否注册/验证码能否收到；再看租户/平台策略有没有把 API 封死——feishu 个人版 `tenant_access_token` 21001 就是这类）；F2 **真建一个业务对象**（下一单/建文档/建应用/发消息/领券/加购物车）；F3 **真调一个业务 API**（首页 JS 里找一条真实端点，用自带凭证真发一次——拿到 401/403 也算「入口通」）。把三项结果（present/missing + 依据 + 时间）写进 `assets.json` 的 `three_in` 与 `notes/scope-<project>.md` 的「10 分钟可行性实测」段。完整表格 + 价值评分卡（14 分，≥6 才开 run）见 `auto-hunt/target-screen.md`；`run-state.json` 记 `screen_score` 与 `feasibility`。

**优先级声明**:项目专属规则(项目提示词、`notes\专属SRC测试纪律.md`、项目页的禁止行为)**优先级高于本 skill 的阶段示例**。skill 里的 `ffuf -t 5 -rate 20` / `nuclei` 示例只适用于无低扰动约束的公益项目;专属 SRC 默认:请求间隔 ≥2.5s、单 host ≤20 条/轮、单接口样本 ≤5 条（scope 有 `rate` / `interval_seconds` / `max_requests_per_round` 时以 scope 为准）、只读优先、429/418/WAF/连接异常才冷却该主机(单个 URL 的 403/404 不算 WAF),冷却记 `notes\专属冷却记录.md`。

**速率档案**：按 `references/templates/rate-limit.md` 选档位（专属/企业默认 R1 低扰动），项目专属规则更严时取更严。

**仅当用户问"哪个最值得先测"** → Read `references/methodology/05-srctimebox-priority.md`。

---

## Phase 1.5 · 环境起手(Burp + scope)

**进入条件**:Phase 1 五项 checkpoint 齐、in-scope 已逐条列明（business 线另须对象门全过；匿名 middleware 线只需入口在）。

**动作**(一条命令):

```powershell
powershell -ExecutionPolicy Bypass -File .\_burp\start-stack.ps1 -Target <host:port>
```

生成 `_burp\scope-<target>.txt` 与 `_burp\autorize-state-<target>.json`,并拉起本地靶场/Burp;随后在 Burp 里各点一次:`Target → Scope → Load...`(选 scope 文件)、`Autorize → Settings/Restore` 里的 `Save/Restore → Restore`(选 state 文件),确认 `Autorize is on`。

CE 的 BApp/详情面板是内嵌浏览器视图,**不接自动化点击**,这两步必须人工点。

**为什么**:Autorize 的越权自动比对与 Burp 的 scope 都要求目标先声明;漏了这步,Phase 4 的 `Bypassed` 结论会缺 history 证据,报告只能写"待验证"。

**禁止**:scope 文件里只能放 Phase 1 确认过的 in-scope 资产;出 scope 资产写进去 = 违反上面的反幻觉硬约束 4。

---

## Phase 2 · Recon(被动侦察)

**进入条件**:Phase 1 checkpoint 五项齐（business 线另须对象门全过；匿名 middleware 线只需入口在）。

**禁止**:任何主动发包(端口扫描 / 路径爆破 / payload 测试)。

**MUST 输出**:不发包给目标得到的资产清单 + 历史信息,来源 ≥3 种:
- CT 日志(crt.sh / Censys)
- Wayback / CommonCrawl 历史快照
- GitHub dorks(`org:target` + `password|api_key|SECRET|.env`)
- FOFA / Shodan favicon hash
- SecurityTrails / DNS 历史
- ASN / IP 段(bgp.he.net)

---

## Phase 3 · Enum(主动探测)

**进入条件**:Phase 2 资产清单非空。

**MUST 输出**:活资产矩阵——`域 → 端口 → 服务 → 指纹 → JS endpoint`。

**执行纪律(踩过坑,必守)**:

1. **先探承压,再定并发**。目标若非标准 Web 栈(单线程 BaseHTTP / 嵌入式 / IoT 管理页),高并发目录爆破会大面积连接重置(返回码 `000`),结果全假。做法:先 `curl` 单发 3 次测延迟与稳定性,再 `ffuf -t 5 -rate 20`,稳定后逐级加并发;`000` 一律当网络噪声丢弃,不计入命中。
2. **nuclei 按 tag 跑,不跑全量**。模板数万级时 `-tl` 与全量扫描都极慢,且多数模板与本目标无关。先按指纹选 tag(`-t technologies,exposures,cves`),靶场/无洞目标不必全量。
3. **被动读取优先于主动探测**。目标首页、`/static/*.js`、`robots.txt` 这类"只读不猜"的请求先跑,它们常直接给出 API 路径与密钥,比爆破更省时间且更安全。

**标准打法(前端线索 → 同类枚举 → 鉴权四连验)**——本项目默认流程:

1. **前端线索**:抓首页/登录页的 JS bundle、sourcemap、DWR/接口 JS,提取 API 路径、网关前缀、参数名与签名字段(如 `/api`、`/portal`、`/gateway`、`/ccrm`、`/dwr`、`baseURL`、`apiPrefix`)。工具：`node references/tools/js-extract.mjs <页面URL> --out recon`（见 `references/tools/js-extract.md`）。
2. **同类枚举**:同一控制器的兄弟接口、同前缀 REST 资源、DWR 服务方法清单;只枚举 JS/文档里出现过的路径,不爆破。
3. **鉴权四连验**:同一接口做 ① 无凭证 ② 带自有低权凭证 ③ 换身份/换角色 ④ 参数/ID 对照(自有之外的另 1 组);四者响应有差异才构成候选,401/403/404 是正常拦截,不下结论。
4. **防误判**:响应文案可能因限流/频控变化(例:某接口高频时统一返回「请登录后再充值！」,低频才区分存在/不存在)——必须间隔复测 2 次以上 + 换身份对照,才能把差异归因到鉴权。
5. **响应信号分类（判定用，非自动阈值）**：① 环境信号（整域 429/503/Retry-After、WAF/验证码挑战页、连接重置、连续超时）→ 当轮自行判断冷却还是停域，整域/单接口分开看；（auto-hunt 中 429/503+Retry-After、WAF 头、验证码页由 Hunt/reqlog 自动标 `noise` 并写 `cooldowns[host]`，冷却期内拒发；噪声响应不计判定、不能当 proof）② 业务拒绝（JSON 403 无权限、code 4、code 1002、csrf token error、404 对象不存在）→ 是测试结果，不冷却、不判死，按对照走；③ 命中信号（200 + 字段/状态差异）→ 推同族；④ 平台策略封死（21001 等）→ 停面换靶。
6. 命中后按 Phase 4 对应 playbook 做取证。

**匿名面规则（2026-12-26 改，用户明确「以后没账号可以挖」）**：没有账号/没有对象时，匿名面是**正式、可多轮的测试线**，不再限「只做一轮」。每轮只验 1 个假设；继续、换面还是停由当轮自己判断（写进 judgment，不按固定轮数自动停）。**不限一轮这条改写覆盖全文旧「匿名面只做一轮」表述**。底线不变：只读、不爆破、不写删、不触发短信/邮件发送、R1 2.6s、预算内、遇 429/503/WAF 由当轮判断是否停域/冷却。**本条只适用于 `track: middleware`**：business 线缺账号/对象/凭据时写 BLOCKED 并要资源，不得借匿名面无限开轮，更不得把 root/首页主机探测当假设（gate 行为轨道闸 / 假设原料闸）。

**条件触发 Read**(命中就必读,不命中不读):

| 命中信号 | MUST Read |
|---|---|
| 指纹含 `weaver/seeyon/tongda/landray/yongyou/kingdee/hikvision/dahua` | `references/dictionaries/chinese-srcfingerprints.md` + `references/dictionaries/default-credentials-cn.md` |
| 资产含 银行 / 支付 / 网银 / 第三方支付聚合 | `references/industry/banking-finance.md` |
| 资产含 运营商 / BOSS / 网管 / 物联网卡 | `references/industry/telecom-isp.md` |

---

## Phase 4 · Hunt(漏洞探测)

**进入条件**:Phase 3 矩阵 ≥1 个候选目标。

**入口顺序（对象优先，2026-12-24）**：
1. 越权/BOLA/IDOR（`arbitrary-x-authz.md` + `api-rest/00-index.md`）——先双账号、换 id
2. 业务逻辑/钱（`logic-flaws/00-index.md`）——金额、数量、优惠券、支付回调、退款
3. 信息泄露（达量级：PII/凭据/可导出）——仅符合 `platform-not-acceptable.md`「可以提交」栏
4. 提权/账号接管
匿名面与默认凭据类：拿到可复现的未授权数据（达到第 3 条信息泄露标准）照样进 Phase 5；只记录不提交的是「只看到登录页/参数错误/无数据」这类无危害候选。

**假设驱动**：在发任何 payload 前，往 `notes/hypothesis-ledger-<project>.md` 写一行（假设 / 端点 / 对象 A-B / 预期差异 / 判据 / **证明标准**），状态 `idea → testing`；验证 → `verified` 并进 Phase 5。**判定门**：不满足判据时，**business 线**须先做完「同接口 ×3 身份（无凭证/A/B）×≥3 对象或字段位」对照才可写 `killed`；**匿名 middleware 线**无 A/B 时改为「同接口 正常值 / 异常值 / 不存在值 三组对照 + 间隔复测 2 次」，否则只能写 `inconclusive`；`blocked` 不算进度。每轮只追一个假设。business 线每条 `idea`/`testing` 假设必须带具体入口路径、`entry_evidence`（JS 行 / 页面 / 文档）、`created_round`，禁止一跳列 ≥3 台主机；`inconclusive` 下一轮必须收口（gate 悬空收口闸）。对照表照 `references/templates/four-check-verify.md` 填并落 `evidence/`。

**假设流水线（2026-12-28 加，四条硬机制）**：
1. **覆盖账本**：`python auto-hunt/coverage.py <run-dir>` 生成 `coverage.md` / `coverage.json`（候选接口 = endpoint-candidates + endpoint-routes + evidence/recon/*.json 已按 scope 过滤 + 假设 endpoint；已测 = requests.jsonl）。`round.py next` 输出 `coverage` 与未测 Top；`round.py hypo` 拒收已测过的接口（不同角度重测须在假设里写 `retest_reason`）。每轮先看未测 Top，别反复打同一条。
2. **登记前 7 问 + 可区分基线**：新假设 JSON 必须带 `gate7{boundary,reach,input,control,proof,counter,value}`（七项非空）、`discriminative_field`（成功/失败能区分的字段或行为，如 `ownerId` / `code 100002`）、`baseline{identity,field,value}`（登记前先跑 1 个 A/anon 基线请求；`value` 为 0/null/空 → 拒）。`round.py hypo` 与 `gate_check` 都卡。
3. **参数溯源**：接口参数先跑 `node references/tools/js-extract.mjs <url|html> --out recon --trace <param>`（输出 `file:line:col` + 上下文 30 条；summary.json 带 `trace.hits`），把结果写进 `params_source`；找不到来源不得直接判 inconclusive，应换假设或标 `blocked`。
4. **verified 前独立复核**：`python auto-hunt/second_opinion.py <run-dir> --hypothesis H --source subagent|manual --reviewer-id ID --reviewer <复核者> --evidence <file>[:line] [--transcript <subagent 输出文件>] --verdict pass|reject --checks checks.json`（`reviews/<H>.json` 绑定当前 `proof_sha`、evidence 与 transcript 的 sha256；source=subagent 必须带 --transcript）；5 项反证清单 `ownership / public_field / self_only / static_page / intercept` 逐项以 `ok:` 或 `risk:` 开头，任一 `risk:` → verdict 不能 pass。`round.py judge --status verified` 与 `gate_check` 都会卡；proof 变了复核失效要重做。

**强制流程(每个候选目标走一遍)**:
1. 看目标信号,从下表选 1 个 playbook
2. **Read 该 playbook 文件**(不准跳过、不准凭记忆替代)
3. 按 playbook 的"参数频率表"挑入口
4. 按 playbook 的"payload 库"探测——payload 来自文件,不来自训练记忆
5. 被 WAF 拦 → Read `references/methodology/02-bypass-toolkit.md` 决策树
6. 命中后立即保存 HTTP 包 / 截图 → 进 Phase 5 候选
7. **打不深时升级 vendor 层**(仅当 `references/vendor/hack-skills/` 存在):按 `references/vendor/00-bridge.md` 的 A/B 档映射,**只 Read 指定的 `##` 段**——不整篇 Read,不在 Phase 1-3 读
8. **先查重再深挖**：Read `references/methodology/07-dedupe.md`，在 `notes/findings-ledger.md` 登记端点/类型/参数/状态；查案例/打法用 `node references/tools/h1-search.mjs "<keyword>" --limit 10`（见 `references/tools/h1-search.md`），引用必须带 report URL
9. **越权类先双账号**：命中 IDOR/BOLA/任意 X 时先 Read `references/methodology/06-two-account-authz.md`，只用自己控制的 A/B 两个账号，按矩阵验证
10. **提交前对照不收录清单**：Read `references/dictionaries/platform-not-acceptable.md`，命中不收条目 → 只登记，不进 Phase 5

| 入口信号 | MUST Read |
|---|---|
| Actuator / Swagger / 默认端口 / 弱密码 | `references/playbooks/unauth-access.md` |
| .git / .svn / .env / heapdump / 路径列举 | `references/playbooks/info-disclosure.md` |
| 用户态 ID 可遍历 / 任意 X 越权 | `references/playbooks/arbitrary-x-authz.md` |
| 密码重置 / 支付 / 验证码 / 订单 / 提现 | `references/playbooks/logic-flaws/00-index.md` |
| OAuth / SAML / JWT / redirect_uri | `references/playbooks/oauth-saml-jwt/00-index.md` |
| REST API / BOLA / Mass Assignment / 速率 | `references/playbooks/api-rest/00-index.md` |
| 任何用户输入进 DB | `references/playbooks/sqli.md` |
| 反序列化 / SSTI / XXE / 原型链 / 框架 RCE | `references/playbooks/rce/00-index.md` |
| URL 入参 / 缓存 / Host 注入 | `references/playbooks/ssrf-cache-host/00-index.md` |
| 文件路径入参 / LFI / RFI | `references/playbooks/path-traversal/00-index.md` |
| 上传点 + 解析漏洞 | `references/playbooks/file-upload/00-index.md` |
| 用户输入回显到 HTML / JS | `references/playbooks/xss/00-index.md` |
| 反代 + Content-Length / TE | `references/playbooks/http-smuggling.md` |
| GraphQL endpoint / introspection | `references/playbooks/graphql.md` |
| 并发 / TOCTOU | `references/playbooks/race-conditions.md` |
| ReDoS / 资源不限速 / 算法爆炸 | `references/playbooks/dos.md` |
| APK / IPA / 移动端 | `references/playbooks/mobile.md` |
| LLM agent / prompt 入口 / 工具调用 | `references/playbooks/llm-prompt-injection/00-index.md` |
| 已拿到 shell / 凭据 / 内网 | `references/playbooks/intranet-postexp/00-index.md` |
| JSF/RichFaces 门户（ViewState、`;jsessionid`、`cs_up_web_login.jsf`、`cs_autologin_sso.jsf`） | `references/playbooks/jsf-portal.md` |
| DWR（`/dwr/interface/*.js`、`/dwr/call/plaincall/`、`testPreAuthorize`） | `references/playbooks/dwr.md` |
| CAS / Keycloak / OIDC（`/cas/login`、`/auth/realms/*`、`client_id`、`redirect_uri`） | `references/playbooks/cas-keycloak-oidc.md` |
| Spotfire Server（`/spotfire/ui/`、`/spotfire/rest/`、`headerConfig`、`checkSession`） | `references/playbooks/spotfire.md` |
| SharePoint（`_layouts/15`、`_catalogs/masterpage`、`/_api/web`） | `references/playbooks/sharepoint.md` |
| 匿名 AI 客服网关（`/fin/start`、`anonymousSignature`、`conversationId` 归属） | `references/playbooks/ai-chat-anon.md` |
| 跨站请求 / 跨域响应头 / 页面可被 iframe（ACAO、ACAC、SameSite、XFO、frame-ancestors） | `references/playbooks/csrf-cors-clickjack.md` |
| 子域 CNAME 指向 S3/OSS/GitHub Pages/Azure 等且返回未配置错误页 | `references/playbooks/subdomain-takeover.md` |
| WebSocket / Socket.IO（`ws://`、`/socket.io/`、101、Origin、消息级 IDOR） | `references/playbooks/websocket.md` |
| FineReport / 国产报表与 OA/ERP（`/webroot/decision`、`/system/info`、version、frontSM4Key） | `references/playbooks/cn-report-middleware.md` |
| 已拿到密钥/凭据/token（SM4 key、JWT secret、DB/云 AK/SK、.env）需判定真假与危害 | `references/playbooks/leaked-secret-usage.md` |

**B 档直连路由**(src-hunter 无对应 playbook,命中即 Read vendor 原文):仅当上表无匹配、或目标信号明确指向下列攻击面时进入。**不替代上表的 playbook**,是空白区补位。

| 入口信号 | MUST Read |
|---|---|
| 子域 CNAME 指向已释放云服务 / 404 页带 `NoSuchBucket` `Heroku` `GitHub Pages` 文案 | `references/vendor/hack-skills/subdomain-takeover/SKILL.md` |
| `redirect_uri` / `return_url` / `next=` / `callback` 类参数 | `references/vendor/hack-skills/open-redirect/SKILL.md` |
| `Access-Control-Allow-Origin` 反射 / `null` origin / 跨域带凭据 | `references/vendor/hack-skills/cors-cross-origin-misconfiguration/SKILL.md` |
| PHP 弱类型比较 / `==` / 数组传参 / JSON 类型混淆 | `references/vendor/hack-skills/type-juggling/SKILL.md` |
| WebSocket 升级 / `Sec-WebSocket-Protocol` / socket.io | `references/vendor/hack-skills/websocket-security/SKILL.md` |
| 有 pcap 需还原明文 / TLS 抓包分析 | `references/vendor/hack-skills/traffic-analysis-pcap/SKILL.md` |
| CDN 层出现 `X-Cache: HIT` / `Age:` / 缓存键可推断 | `references/vendor/hack-skills/web-cache-deception/SKILL.md` |
| 需构造 Host 头攻击 / 密码重置投毒 / 绝对 URL 生成 | `references/vendor/hack-skills/http-host-header-attacks/SKILL.md` |
| Java 应用 + JNDI lookup / Log4j / Fastjson 回显 | `references/vendor/hack-skills/jndi-injection/SKILL.md` |
| GraphQL 存在但 introspection 关闭 | `references/vendor/hack-skills/graphql-and-hidden-parameters/SKILL.md` |

**两步 Read 模式(已拆分的 playbook)**:目录形式的 playbook(`rce/` / `oauth-saml-jwt/` / `ssrf-cache-host/` / `api-rest/` / `logic-flaws/` / `file-upload/` / `path-traversal/` / `xss/` / `llm-prompt-injection/` / `intranet-postexp/`)第一步只 Read `00-index.md`——它含**子文件路由表**和通用方法论。**不要把 00-index 当 payload 库用**,据子文件路由定位到具体场景后**再 Read 对应子文件**(如 `rce/14-ssti.md` / `oauth-saml-jwt/12-jwt.md`)。单文件形式的 playbook(`sqli.md` / `xxx.md`)直接 Read 即可。

**vendor 深度层**(hack-skills,可选):`references/vendor/00-bridge.md` 是桥接契约——A 档=已有 playbook 的深度补充(指定 `##` 段)、B 档=src-hunter 空白的攻击面(需在该表确认后再进本路由表)、C 档=不装。**只在第一级 payload 失效 / 需 OOB 外带 / 需升级 RCE / 有明确框架指纹时进入**。冲突裁决:判断权归 `methodology/03-evidence-discipline.md`,案例权归 `h1-reports/`,边界权归 `compliance.md`。

**通用方法论**(仅在卡壳时 Read,不要预加载):
- 不知道下一步打什么 → `references/methodology/01-attack-priority.md`
- 被 WAF / EDR 拦 → `references/methodology/02-bypass-toolkit.md`
- 怀疑自己幻觉 / 想检查证据链 → `references/methodology/03-evidence-discipline.md`
- 找不到漏洞点 → `references/methodology/04-control-gap-hunting.md`

---

## Phase 5 · Report(提交)

**进入条件**:Phase 4 至少一个 finding 已具备可重现 HTTP 包 / 截图 / 视频。

**提交闸门（三问，任一否不进报告）**：
1. **能证明危害吗？** 读到他人数据 / 改价成功 / 绕过支付 / 控制账号 / 拿到可利用凭据；只有"能访问/能看"不算
2. **在收录标准内吗？** 对照 `references/dictionaries/platform-not-acceptable.md` 与项目页
3. **查重了吗？** 按 `references/methodology/07-dedupe.md` 查平台站内/搜索引擎/公告
三问有一否 → 写进 `notes/findings-ledger.md`（rejected/archived），不写报告。

**MUST 流程**(顺序执行):
1. Read `references/compliance.md` 核对合规红线(不准跳)
2. Read `references/templates/report-submission.md` 取通用模板；再按 `references/templates/platform-report-mapping.md` 转成目标平台字段（项目页模板优先）
3. 三段式输出:
   - **标题**:≤80 字,精确到 endpoint + 漏洞类型
   - **重现步骤**:每步可执行,带 HTTP 包 / curl / 截图
   - **影响 + 修复建议**:CVSS 3.1 / 4.0 vector(按平台字段;补天用 3.1) + 业务影响段

---

## Auto-hunt 模式（自动跑 · 2026-12-24）

**触发**：prompt 含 `auto-hunt` 或 `src 自动挖`。**执行提示词模板**：`references/prompts/C-auto-hunt.md`（新会话可整段粘贴；闸门与工具命令以 `auto-hunt/runner.md` 为准）。

**企业项目合并（2026-12-27）**：scope 写 `mode: enterprise` 即走「企业 SRC 外壳 + Auto-hunt 引擎」——Phase 1/5 按 `references/prompts/B-enterprise-src.md` 的 SOW 六项 checkpoint 与甲方十节验收报告，Phase 2–4 走本引擎。企业闸（gate 自动卡）：必须写 `sow_ref`、`sow_assets`（覆盖 `in_scope`）、`contact`、`timebox_until`、`allowed_methods`；`allowed_methods` 必须显式写（建议 `[GET]`；缺省不写=拒），写操作须先报备甲方、用户确认后改 scope 并重新 `scope_lock`，否则 Hunt/reqlog 直接拒发、gate 拒开轮；过 `timebox_until` 拒开轮；请求命中 `out_of_scope` 直接拒。`report.py` 对 enterprise 生成「企业 SRC 验收报告（自动草稿）」（含 SOW 编号/对接人/时间盒/复测指引），提交前人工复核。`mode` 缺省按 public（公益）处理，不触发企业闸。

**阿里云先知合规（2026-12-27）**：scope 写 `compliance: aliyun-xianzhi` 或 in_scope 命中 `*.aliyun.com` / `*.aliyuncs.com` 时自动启用（`auto-hunt/lib/xianzhi.py`，gate/Hunt/reqlog 同一套闸）。闸门：报备字段齐全且请求时间在报备窗口内（filing_ref / filing_at / filing_valid_until / testing_uids / egress_ips）；单接口间隔 ≥ min_interval_seconds（默认 1.0s，公告 30 单接口 ≤1 QPS）；PageSize 类参数 ≤ max_page_size（默认 10，Hunt/reqlog 预发送直接拒）；verified 须带 `human_verification{verifier,reproduced,impact,steps,poc,screenshots}`（公告 28：AI 产出的报告提交前必须人工验证并复现，含危害说明/详细复现步骤/完整 PoC/关键步骤与结果截图）+ `found_at` 与 24h 内 `report_submitted_at`（公告 30：发现后 24h 内提交先知、报告含全部风险、确认后删本地留存数据与测试内容）；RCE 攻击行只允许 whoami（禁止深入利用）。报告自动生成「5d. 阿里云先知提交前合规」段；scope 模板 `auto-hunt/scope.xianzhi-example.yaml`；规则见 `auto-hunt/runner.md` 规则 24 ⑲。
- **不询问确认**：Phase 1 的五项 checkpoint 从 `auto-hunt/scopes/<project>.yaml` 读取（scope 须写 `track:`）；business 线缺项或对象门不过 → 写 `auto-hunt/runs/<run-id>/BLOCKED.md` 说明原因并结束本次 run；入口在的匿名 middleware 线照常开跑（见 Phase 3 匿名面规则）。**开跑前先做 Phase 1 的 10 分钟可行性实测**（见 Phase 1「10 分钟可行性实测」+ `auto-hunt/target-screen.md`），三在状态以实测为准。
- **状态**：`auto-hunt/runs/<run-id>/run-state.json`（schema：`auto-hunt/run-state.schema.json`）；每轮先读它，再只做一个动作循环（选假设 → 读命中 playbook 子文件 → 执行 → 写证据 → 更新台账与 state）。
- **每轮开轮硬闸门（2026-12-25，2026-12-26 补 round + 请求日志 + 预算上限）**：本轮发请求前，先在 run-state.json 写 `judgment`（`q1_can_change_conclusion` / `q2_new_info_if_fail` / `q3_cost_boundary` / `verdict` ∈ continue|stop|switch / `round` = 本轮序号 = budget_used.rounds+1），再跑 `python auto-hunt/gate_check.py auto-hunt/runs/<run-id>`（`--track` 省略时读 run-state.json 的 `track`，再缺省 business）。exit 0 才允许发请求；exit 2 → 本轮不开、写清缺什么（三在不齐 / judgment 缺或 round 不对 / run 已停）。**每发一个请求用 `python auto-hunt/reqlog.py <run-dir> --round N --hypothesis H --identity A|B|anon --method --url --status [--fetch]` 记一行到 `requests.jsonl` 并自增 `budget_used.requests`；gate 校验日志条数 == budget_used.requests、scope 的 `max_rounds`/`max_requests` 未耗尽、本轮尚未有请求日志、每轮条数 ≤ `max_requests_per_round`、verified 假设有 evidence 文件。** **2026-12-26 晚新增三道硬闸（gate 自动卡）：⑦ 行为轨道闸（business 线：A/B/登录态请求 <20% 或最近两轮全匿名 → 拒绝）；⑧ 假设原料闸（具体入口路径 + entry_evidence + created_round，endpoint 列 ≥3 主机 → 拒绝）；⑨ 悬空 inconclusive 收口闸（created_round ≤ rounds-1 的 inconclusive 必须收口才能开新轮）。** 规则原文在 `auto-hunt/runner.md` 规则 1/8/9/13/15/25/26/28。每轮结束把 judgment 改写为下一轮（round 改、verdict 改 stop/switch 或清空），并把「假设 → 请求 → 响应 → 判定 → 下一动作」5 行写进台账。每轮新假设 ≤1 条且须先有入口证据（台账「入口证据」列）。**2026-12-26 深夜再增两道硬闸（gate 自动卡）：⑩ 请求结构闸（business：最近完成轮须有业务接口请求 + ≥1 条 2xx + ≥2 身份类含登录态 + 非 GET 写请求或 ≥2 个对象值 GET 对照；root/首页/静态资源不算业务请求；round 0 体检轮不查）；⑪ 身份凭据闸（登录态请求须带 `cred_hash` 且 A/B 不得共用同一凭据哈希；统一走 `auto-hunt/lib/http.py` 或 `reqlog.py --fetch`，身份只认 `tokens.json`）。** **2026-12-28 三条（gate 自动卡）：⑫ 登记闸（idea/testing 假设须带 gate7 七问 + discriminative_field + baseline{identity,field,value}，否则拒开轮）；⑬ 独立复核闸（verified 须有 `reviews/<id>.json` verdict=pass、reviewer 非空、proof_sha 与当前 proof 一致、5 项反证清单全 `ok:`；否则拒开轮）；⑭ 覆盖账本（每轮先跑 `coverage.py` 看未测 Top，`round.py next` 输出 coverage；`round.py hypo` 拒收已测接口，除非写 retest_reason）；⑮ 登记内容闸（gate7 每项 ≥6 字非占位、discriminative_field 非空、baseline 须绑 `request_row`/`resp_sha256` 且值在响应体里、同接口历史 killed 硬拦）；⑯ 覆盖价值分（`coverage.py` 未测按 `value_score` 排序，`coverage-ignore.txt` 忽略噪声接口；`round.py prep` 自动取未测 Top 发 1 条基线并出空壳 draft）。**
- **入口证据 / 判定 / 证明的机器复核（2026-12-26 深夜 P0）**：`entry_evidence` 须为 `{artifact, excerpt, line?, url?}`，artifact 在 `evidence/manifest.json` 登记且 sha256 一致、excerpt 是 artifact 原文（手工落盘用 `python auto-hunt/lib/evidence.py <run-dir> add <file> --url ... --status 200`；Hunt `save=True` / reqlog `--fetch --save` 自动登记并写 `saved`/`resp_sha256`）。`killed` 须能按 `hypothesis=<id>` 从 `requests.jsonl` 复算（business：≥2 身份类且 ≥2 套不同 `cred_hash` + ≥1 匿名 + ≥3 对象值/变化字段位；middleware：≥4 条、≥3 不同 URL）。`verified` 须带结构化 `proof`：`{"file":"evidence/http/.../resp.json","status":200,"contains":"...","equals":{"data.ownerId":"1002"},"diff_from":{"file":"evidence/http/.../baseline.json","fields":["data.ownerId"]}}`（至少一个断言；`file`/`diff_from.file` 必须是日志 `saved` 过的响应，gate 重读响应体复核并比对 `resp_sha256`）。`python auto-hunt/scope_lock.py <run-dir>` 把 scope 原文 sha256 写进 run-state，文件改动即拒；`three_in.*=present` 须带 `evidence`/`note`；business 须有 `screen_score ≥ 6` 且 `feasibility.f1/f2/f3 = pass`。**（2026-12-27 三次）verified 还须 `attack` 绑定**：`{"surface":"auth","identity":"A","object":"1003","baseline_identity":"B","baseline_object":"1003"}`（public 路径 `surface="public"` 只填 identity）；proof.file 须是该身份真发过、URL 对象匹配的行；auth 面 proof 需 `diff_from` 或 `same_from`（BOLA/IDOR 两账号同对象同数据时 `same_from:{"file":"...","fields":[...]}`），基线必须来自 baseline_identity、同接口、同对象，不能拿攻击身份自己另一个对象的响应当基线；`matrix.py` 行记 `object`。
- **真实调用清单（2026-12-27）**：HAR / performance 资源 → `python auto-hunt/har2inventory.py <run-dir> <file.har|urls.json>` → `evidence/api-inventory.jsonl`（method/host/path 模板、query/body 参数、`object_params`、`signed`、`surface_score` 0–5、refs 可回查）；`extract.py` 默认只把 API 写进 `endpoint-candidates.jsonl`，SPA 路由写 `endpoint-routes.jsonl`（`--include-routes` 才合并）；**business 线假设 `params_source` 必填**（引用真实调用点/参数，否则开轮闸门拒绝）；Hunt 在 R1 档位预拒同轮单接口 >5 条/单 host >20 条。**入口与对照的执行辅助（2026-12-26 P1）**：入口候选先抽再立——`python auto-hunt/extract.py <run-dir> <file-or-dir> [--url ... --status 200]` 扫已抓取（并经 manifest 登记）的 JS/HTML/JSON，输出 `evidence/endpoint-candidates.jsonl`（每条 `endpoint`/`params`/`method_hint` + `refs[].artifact/line/excerpt`，可直接填 `entry_evidence`；只是候选，仍需自己证实）。对照矩阵一条命令跑完——`python auto-hunt/matrix.py <run-dir> --round N --hypothesis H-xxx --method GET --url "https://host/api/orders/{object}" --objects id1,id2,id3 --identities A,B,anon [--body-json '{"id":"{object}"}'] [--headers '{...}'] [--no-dedupe]`：内部走 Hunt（身份注入、cred_hash、按假设记账、`save=True` 归档并登记 manifest、GET 去重），打印每条 status/bytes/brief 与 A 基线 vs 其他身份的同路径字段差异，结果写 `evidence/matrix-<round>-<hid>.json`。该结果文件只供写 proof/判定草稿，不是 gate 认可的 proof 文件（`proof.file` 仍须是 `requests.jsonl` 里 `saved` 的响应）。
- **P0 工具链（2026-12-27）**：建 run 与体检轮 `python auto-hunt/init.py init <project> --screen-score 8 [--track <scope 的 track>]`（自动建 run、上 scope 锁、写 state/assets/台账骨架，重名不覆盖）→ 填 `runs/<run-id>/tokens.json` → `python auto-hunt/init.py round0 <run-dir> --plan <plan.json>`（plan 的 steps 含 method/url/identity/note/save/json_body/data/headers/mark=account|object|entry/token_to+token_path/extract，全部走 Hunt 记账；round0 重入默认拒绝，要重跑必须加 `--reset-round0`）。每轮顺序：① `python auto-hunt/round.py judge <run-dir> --hypothesis H-xxx --status testing --verdict continue --q1 .. --q2 .. --q3 ..` → ② `python auto-hunt/round.py next <run-dir>`（rc=0 才发请求；rc=2 按 stdout 的 `hints` 修）→ ③ `matrix.py`/Hunt 发请求 → ④ `python auto-hunt/round.py finish <run-dir>`（登记 rounds=N，自动跑 consistency 与 gate 预检）。结论：`python auto-hunt/proof.py suggest <run-dir> --hypothesis H-xxx --best` 拿草稿 → `python auto-hunt/proof.py add <run-dir> --hypothesis H-xxx --proof @proof.json --conclusion "……"`（`verify_proof` 不过不改状态）；`proof.py list <run-dir>` 复查全部 verified 的 proof。停/换面用 `round.py judge ... --verdict stop|switch`；收尾 `python auto-hunt/round.py close <run-dir> --reason "……"`；报告（P1-4 自动化，2026-12-27 五次）：`python auto-hunt/report.py <run-dir> [--force]`（生成 report.md / run-summary.md，数字自动对账；按 vuln_class（未填则按假设文本推断）生成建议标题/影响/修复建议草稿，复现步骤含 request_body、attack 绑定、基线与独立重放命令；提交前人工复核 saved 响应，截图人工补全）。登记新假设用 `python auto-hunt/round.py hypo <run-dir> --file h.json`（禁止一次性脚本改 run-state）；close 缺 report/summary 自动生成、失败回滚；reqlog --fetch 与 matrix 整批同过 R1 预发送限额；business 的 init round0 mark=object 与 gate 的 three_in.object 证据都须命中 scope.object_gate.objects（`order_id=…` / `"order_id": N` 均可，空值/`undefined`/`null`/`none`/`nan` 不算，cursor/has_more 不算对象）；对象门提示见 gate_check 的 action_hints。**（2026-12-27 二次）** `matrix.py` 新增 `--cells "A:1001,B:1001,anon:1001"`（按格指定身份×对象）与 `--plan-rounds`（R1 下只做跨轮配额编排：按 requests.jsonl 已用条数拆轮、输出每轮 --cells 与现成命令、不发请求；整批会被 R1 预检拒时也会附分轮方案）；`round.py next` 输出 `rate_quota`（每接口已用/剩余）；对象 ID 自动落证 `python auto-hunt/object_ids.py <run-dir> --spec object_probe.json [--plan-out plan-object.json] [--plan-only]`（spec={"identity":"A","probes":[{name,method,url,identity,extract_ids,headers,json_body,data}]}；extract_ids 缺省按 scope.object_gate.objects 扫响应 JSON；命中写 assets.three_in.object + feasibility.f2=pass，rounds>0 拒绝）；全链路 mock 演练 `python auto-hunt/selftest_verified_e2e.py`（36 项：init→round0→hypo→judge→next→matrix 分轮/预检→5 格→proof suggest→judge verified→replay→finish→report→close）、`python auto-hunt/selftest_object_ids.py`（11 项）。
- **P1/P2 加固（2026-12-27 二次）**：① `requests.jsonl` 每行带 `row_hash`/`prev_hash` 哈希链，gate 重算并拒绝被改过/删过行的日志（旧 run 无链字段自动放行）；② proof 新增 `content_type` 断言，`diff_from` 优先选同 URL 模板基线；2026-12-27 三次加 proof 攻击行绑定（`attack`+`same_from`，见上）与 matrix 不二次编码已有 %XX；③ `report.py` 自动从 `hypotheses[].proof` 串出「入口来源 / 请求样例 / 复现步骤（自动草稿）/ 对照断言 / 基线」，读不到断言的留占位提示人工补，影响/截图仍需人工；④ 回归自检 `python auto-hunt/selftest_p0_tools.py`（44 项，含哈希链篡改检测、round0 重入拒绝与 --reset-round0、content_type 断言不符被拒、report 自动段、reqlog --fetch 接链、attack 四类负例与 same_from、lab-01 v1 复核）。
- **防速率/噪声/重放/类校验（2026-12-27 四次）**：`Hunt`/`reqlog --fetch` 遇 429（或 503+`Retry-After`）/WAF 响应头/验证码挑战页 → 行标 `noise/noise_kind`，写 `run-state.json.cooldowns[host]`（默认 60s，上限 3600s），冷却期内拒发、gate 拒绝开轮、噪声行不进 saved_index/证明；`python auto-hunt/replay.py <run-dir> --hypothesis H-xxx --json` 按当前 proof+attack 独立重放并复核断言（不记账，写 `replays.jsonl`；proof 一改就必须重放，gate 的「独立重放闸」要求当前 `proof_sha256` 有 ok 记录）；`verified` 假设记 `vuln_class` 并过「漏洞类校验闸」：支持 idor/bola/logic/xss/sqli/rce/ssrf/path_traversal/xxe/info_leak/unauth/file_upload/csrf/ssti（idor/bola ≥2 字段断言+敏感字段名、bola 要 same_from/diff_from；xss 要 HTML content_type+脚本字面量；logic 要 diff_from 数值差异；sqli/rce/ssrf/path_traversal/xxe 要 proof.contains 匹配该类响应特征；info_leak ≥3 敏感字段断言或 contains 含 3 个敏感键；unauth 要 attack.surface=public + 敏感字段断言；file_upload 要 POST/PUT/PATCH + request_body 含 multipart/filename；csrf 要字段断言；ssti 要模板语法载荷+回显断言）；写了未支持的 vuln_class 会被拒，未列出的类省略 vuln_class 走通用 proof（别名：lfi→path_traversal、unauthorized→unauth、infoleak→info_leak、upload→file_upload、sql_injection→sqli、cmdi→rce）。
- **规划 / 复用 / 体验（2026-12-27 六次）**：`matrix.py --cells "A:1,B:2" --plan-rounds [--shell pwsh|bash|cmd] [--out plan.json]` 输出带 `argv` 的逐轮计划（可直接交给 `python auto-hunt/plan_exec.py <run-dir> --plan plan.json [--dry-run]` 执行；plan_exec 只跑 `budget.rounds+1` 那一轮、过 gate 与本轮已有日志检查、不写判定）；`scope.rate_limits: {per_endpoint, per_host}` 覆盖 R1 默认 5/20（gate/Hunt/matrix/`round.py next` 的 `rate_quota` 全跟随）；`extract.py` 也扫无引号 URL 列表 / performance resource JSON（保留 `/orders/{order_id}` 模板）；`har2inventory.py` 把 `signature|sig` 也认成签名参数；`round.py hypo` 校验 `vuln_class` 在支持列表内；`python auto-hunt/killed_index.py [--find 关键词] [--json]` 汇总跨 run 历史 killed（`auto-hunt/killed-index.json`），`round.py next` 输出 `killed_prior` 并提示同接口别再重复打。自检：`selftest_plan_exec.py`、`selftest_killed_index.py`、`selftest_har2inventory.py`、`selftest_extract_urls.py`、`selftest_verified_e2e.py`。 **七次（2026-12-27）**：① `scope.max_requests_per_round` 对所有 rate 档位生效（`matrix.py --plan-rounds` 也按它拆轮、整批超 cap 预检拒 rc2）；② R1 限额预检（`reqlog.py --fetch` / `matrix.py` / `round.py next` 的 `rate_quota`）全跟随 `scope.rate_limits` 覆盖值；③ `plan_exec.py` 执行前校验 plan 的 `--hypothesis` 必须已登记且 `status=testing`；④ `extract.py` 候选带 `in_scope` 字段（scope.in_scope 匹配），`--in-scope-only` 丢弃 out-of-scope；⑤ `har2inventory.py` 签名墙按参数名整 token 判（`signal=`/`design=`/`resign=` 不再误判，`sign=`/`sig=`/`a_bogus`/`msToken` 仍认）；⑥ `gate_check.py` 的 `hints` 也带 `killed_prior`；自检 `selftest_plan_exec.py`（35 项）、`selftest_extract_urls.py`（10）、`selftest_har2inventory.py`（23）、`selftest_killed_index.py`（12）。

- **登录态生命周期（P1-3，2026-12-27）**：`Hunt`/`reqlog --fetch`/`replay` 自动查 `run-state.token_state`：token 过期/401/「请登录」连续出现（2 个不同路径，或曾成功的路径再 401）→ 标 `stale`，之后该身份拒发、gate 拒绝开轮并提示重新导出 `tokens.json`（不把 401/未登录当 killed 依据）；`tokens.json` 凭据更新（cred_hash 变化）自动解除；dict 凭据可写 `expires_at` 或 `issued_at`+`ttl_seconds` 自带到到期判定；403 无权限不算过期。自检 `python auto-hunt/selftest_token_lifecycle.py`。
- **每轮收尾自检**：跑 `python auto-hunt/check_consistency.py <run-dir>`（state ↔ requests.jsonl ↔ run-summary 数字必须一致，报告数字抄 `--numbers`）；改规则后跑 `python auto-hunt/lint_rules.py`（0 命中才提交）。**skill 复盘**：`python auto-hunt/review.py <run-dir>`（或 `--all --since YYYY-MM-DD`，只读）汇总登录态占比、假设状态分布、verified 是否带 proof、入口证据是否结构化、空 hypothesis 请求数、gate 首个拒绝原因，并按 `AUTH_RATIO_LOW / ANON_STREAK / PROOF_MISSING / ENTRY_UNSTRUCTURED / OPEN_INCONCLUSIVE / NO_REQUEST_LOG / BLOCKED_NO_YIELD / UNLINKED_REQUESTS` 等线索指出该回头改 skill/提示词/目标筛选的地方。**2026-12-28**：每轮先跑 `python auto-hunt/coverage.py <run-dir>`（看 `coverage.md` 未测 Top）；verified 前 `python auto-hunt/second_opinion.py <run-dir> --hypothesis H --source subagent|manual --reviewer-id ID --reviewer NAME --evidence <file>[:line] [--transcript <subagent 输出文件>] --verdict pass --checks checks.json`（5 项反证 + 证据/transcript sha256）；提交前 `python auto-hunt/hygiene.py <run-dir> --docs-only`（脱敏 0 命中）。
- **跳过 Phase 1.5 人工 Burp**：证据用原始 HTTP 包（.hreq/.hresp 或 raw 文本）落盘到 `auto-hunt/runs/<run-id>/evidence/`；需要浏览器会话时用 headless/已登录浏览器。
- **速率**：按 scope 文件的 `rate` 档位与 `interval_seconds`（没写 interval_seconds 按 rate 兜底：R0 0.5s / R1 2.5s / R2 1.0s；in_scope 为空/无法解析 → Hunt/reqlog/gate 一律 fail-closed 拒发拒开轮；R1 另由 gate 强制单 host ≤20 条/轮、单接口样本 ≤5 条/轮；公益 `timebox_hours` 超时 gate 拒开新轮）。**429/503+Retry-After、WAF 头、验证码页由 Hunt/reqlog 自动标 noise 并写 cooldown（冷却期内拒发、噪声不计判定）；其余冷却与停止仍由当轮自己判断（信号只是依据，不是自动阈值），不是见 403 就停**：① 环境信号（整域 429/503/Retry-After、WAF/验证码挑战页、连接重置、连续超时）→ 当轮判断冷却、停域还是换接口，写进 judgment 或 `stop_reason`；② 业务拒绝（JSON 403 无权限、code 4、code 1002、`csrf token error`、404 对象不存在）→ 是测试结果，不是限流信号：不冷却、不判死，按对照走并判 inconclusive/killed；③ 命中信号（200 + 字段/状态差异）→ 推同族；④ 平台策略封死（如 21001 Access denied due to platform policy）→ 停该假设停该面，换靶。两者分不清时以响应体为准。
- **停止不是按数字自动触发**：scope 的 `max_rounds` / `max_requests` / timebox 是硬上限（gate 卡）；其余（连续多轮无新假设、连续多轮全部 killed、命中 verified 等）只是给判断的事实输入，停不停由当轮 judgment 决定（verdict=stop 时写 `runs/<run-id>/report.md`（未 verified 时写 `run-summary.md`）并记 `stop_reason`）。
- **进度口径**：`verified` 数（killed 只用于收口，不计进度；`blocked` / `inconclusive` / `idea` / 写文档不计进度，接口清单条数不计）。判定门仍按 `auto-hunt/runner.md` 规则 26 执行。
- **runner 提示词**：`auto-hunt/runner.md`（可整段作为 goal / schedule 的 prompt）。
- **第 2 版改进（2026-12-25 · 三在原则 / 面预筛 / 凭据体检）**：
  - 假设准入 = 对象在 + 凭据在 + 入口在（见 `runs/<run-id>/assets.json`），缺一不登记；IDOR 类须有跨账号对象且历史未否证。
  - 换面前先查 `notes/` 覆盖与 `auto-hunt/dead-hosts.md`；测试环境类假设每 run 最多 1 轮、单轮 ≤3 主机；整域首页被判无面时 403/404/NXDOMAIN/超时/静态壳即停该域（单接口的业务 403/404 不在此列，按上面的响应信号判断）。
  - run 起点先做凭据体检（cookie / localStorage / sessionStorage / accessToken），能导出先导出（`auto-hunt/token-export.md`；已登录浏览器用 `node references/tools/session-export.mjs --port 9224 --out tokens.json`，见 `references/tools/session-export.md`）；依赖缺失凭据的假设直接不立。
  - 每轮结束把未测端点/参数写入 `runs/<run-id>/candidates.md`；离线 JS 提取优先，批量扫描禁止。

**已复核打法与判定样例（2026-12-25）**：`references/tools/verified-playbooks.md`（本地靶场 4 个 verified 打法的结论与四格对照示例；真实目标结论只作防重复参考）。

---

## MCP 工具集成

默认 `mcp__jshook__search_tools` + `mcp__jshook__activate_tools` 按需激活(~3K token)。完整索引仅在用户问"用什么工具 / Burp / Frida / adb"时 Read:`references/tools/mcp-jshook.md`。
