# src-hunter · 数据规模 / 目录树 / 工具索引

> 这是 `SKILL.md` 第 12 行引用的 README：只放「有什么、放哪儿、怎么找」，流程与硬约束仍以 `SKILL.md` 为准。

## 关于本仓库

**src-hunter** 是一个面向授权安全测试、公益/企业 SRC 与 Bug Bounty 的工作流 skill：5 阶段方法论 + 攻击类 playbook + 结构化 payload + 公开披露案例索引。

- **许可**：MIT（见 `LICENSE`）；第三方参考资料归属见 `ATTRIBUTION.md`。
- **使用前提**：仅用于**经授权**的测试、CTF 与自有资产。使用者自行确认目标范围与平台规则。
- **贡献**：欢迎一起优化，见 `CONTRIBUTING.md`。
- **敏感内容反馈**：见 `SECURITY.md`。
- **English README**：见 `README.en.md`；发布清单见 `docs/LAUNCH.md`。

> 说明：这是 slim 发布版。`references/h1-reports/` 与 `references/vendor/hack-skills/` **并非作者原创**，整理自公开披露来源，版权归原作者（详见 `ATTRIBUTION.md`）；`h1-reports/` 中出现的邮箱、token、密钥、IP 等均为历史公开披露样本，作者不对其有效性作任何保证，禁止用于真实系统。

## 一、数据规模（2026-12-25 重新统计）

| 目录 | md 文件 | 行数 | 内容 |
|---|---:|---:|---|
| `references/playbooks/` | 79 | 23,588 | 自研攻击类 playbook：单文件 + 多文件子目录（含 00-index 路由） |
| `references/vendor/hack-skills/` | 49 | 14,661 | 并入的外部 hack-skills 技能（弹药层） |
| `references/payloader/` | 50 | 34,003 | 结构化 payload 分类库 + 原始清单（web/intranet/tools 数组）+ 工具 |
| `references/h1-reports/` | 141 | 150,100 | 2887 份 HackerOne High/Critical 披露报告（by-weakness 141 md + raw/index.json 2.6MB 等 3029 文件） |
| `references/methodology/` | 10 | 1,039 | 5 阶段方法论 + 证据纪律 + 09-object-acquisition（三在补缺） |
| `references/dictionaries/` | 4 | 672 | 国产指纹 / 默认口令 / 不收录清单等 |
| `references/industry/` | 3 | 556 | 银行金融 / 电信 ISP 垂直 playbook |
| `references/templates/` | 8 | 552 | 报告/台账/速率/四格对照模板等 |
| `references/prompts/` | 3 | 263 | Phase 0 交付模式提示词（公益 / 企业） |
| `references/tools/` | 5 | 253 | jshook 地图 + js-extract / session-export / h1-search 脚本与说明 + verified-playbooks |
| **合计**（references） | **352** | **~225,700** | 3,250 文件，约 43.8 MB（含 raw JSON） |

> 口径：md 行数不含 mjs 脚本；目录内非 md 文件（raw JSON、脚本）计入"文件数"。数据由 PowerShell 于 2026-12-25 实测。

## 二、目录树

```
src-hunter/
├── SKILL.md                      # 5 阶段工作流 + 硬约束 + 路由表（唯一入口）
├── README.md                     # 本文件
└── references/
    ├── compliance.md             # 边界权：合规 / 数据保护 / 提交红线
    ├── playbooks/                # 第一级（判断层）：打不打、优先级、取证、边界
    │   ├── 00-index.md           #   playbook 总目录
    │   ├── sqli.md  xss/  rce/  ssrf-cache-host/  path-traversal/
    │   ├── file-upload/  arbitrary-x-authz.md  logic-flaws/  oauth-saml-jwt/
    │   ├── api-rest/  graphql.md  race-conditions.md  http-smuggling.md
    │   ├── dos.md  info-disclosure.md  unauth-access.md  mobile.md
    │   ├── llm-prompt-injection/  intranet-postexp/
    │   ├── jsf-portal.md  dwr.md  cas-keycloak-oidc.md  spotfire.md
    │   ├── sharepoint.md  ai-chat-anon.md
    │   └── csrf-cors-clickjack.md  subdomain-takeover.md  websocket.md
    ├── vendor/
    │   ├── 00-bridge.md          # 第二级桥接契约（A/B 档映射、四权分立）
    │   └── hack-skills/          # 28 个外部技能目录（不注册、只按需 Read）
    ├── payloader/                # index.md + by-category/ + raw/ + tools/
    ├── h1-reports/               # by-weakness/ + raw/
    ├── methodology/              # 01-attack-priority … 09-object-acquisition（三在不齐补缺）
    ├── dictionaries/             # 00-index / chinese-srcfingerprints / default-credentials-cn
    ├── industry/                 # 00-index / banking-finance / telecom-isp
    ├── prompts/                  # A-public-src / B-enterprise-src / 00-index
    ├── templates/                # report-submission / project-prompt-template / four-check-verify …
    └── tools/                    # mcp-jshook.md + js-extract(.md/.mjs) / session-export(.md/.mjs) / h1-search(.md/.mjs) / verified-playbooks.md
```

## 三、两级阅读规则（摘要）

| 级别 | 文件 | 何时读 |
|---|---|---|
| 第一级 | `references/playbooks/*` | Phase 4 选型命中一行 → 强制 Read |
| 第二级 | `references/vendor/hack-skills/*/SKILL.md` 的指定 `##` 段 | 第一级判不了/被拦截/需深度绕过时（条件见 `vendor/00-bridge.md`） |

四权分立：判断权归 `playbooks` + `methodology/03-evidence-discipline.md`；弹药权归 `vendor/hack-skills`；案例权归 `h1-reports`（带编号可核验）；边界权归 `compliance.md`。

## 四、工具索引

- **`references/tools/mcp-jshook.md`** — jshookmcp 的 36 域 / 134+ 工具地图（adb-bridge、browser、debugger、hooks、network、proxy、evidence、graphql 等）；实际调用用 `mcp__jshook__<tool>`，工具名以 `.omc/tool-manifest.json` 为准。
- **`references/tools/js-extract.md` + `js-extract.mjs`** — 抓页面引用的同源 JS，抽 API 路径/完整 URL/参数名/密钥名，输出 `recon/summary.json`（Phase 2/3 用）。
- **`references/tools/session-export.md` + `session-export.mjs`** — 从已登录浏览器的调试端口（9224 等）导出 cookie 到本地 `tokens.json`；备选 DevTools 控制台同源 fetch。
- **`references/tools/h1-search.md` + `h1-search.mjs`** — 本地检索 H1 披露报告（raw/index.json + by-weakness），输出带 report URL 的可引用结果。
- **`references/tools/verified-playbooks.md`** — 已验证打法清单（本地靶场 4 个 verified 的打法与判定依据；真实目标结论只作防重复参考）。
- **`references/payloader/tools/`** — payload 库配套小工具。
- 外部 harness：`tools/guard.py`（低扰动请求守卫，在工作区 `tools/` 不在 skill 目录下）——所有探测脚本走它。

## 五、维护规则

- 新增 playbook：写入 `references/playbooks/<name>.md` → 在 `SKILL.md` Phase 4 路由表加一行 → 在 `playbooks/00-index.md` 加一行（本 README 的目录树同步）。
- 新增 vendor 技能：整目录放进 `references/vendor/hack-skills/<name>/`（保留其附属文件，避免 `##0 路由` 断链），在 `vendor/00-bridge.md` 映射表登记；不新增 skill 触发点。
- 不凭记忆加 payload/案例：案例只引 `h1-reports/`。
- `SKILL.md` 引用的数据以本文件为准；数据变化后同步本文件。

## 六、最近更新（2026-12-25）

- 新增 `references/methodology/09-object-acquisition.md`：三在不齐（账号/对象/入口）时怎么补、对象创建表（订单/地址/券/发票/文档/消息/任务/审批/文件/评论/成员/设备）、补完判定与反例（飞书、抖音商城）。
- 新增工具脚本（零依赖 Node）：`tools/js-extract.mjs`（前端线索抽取）、`tools/session-export.mjs`（CDP 导出已登录 cookie）、`tools/h1-search.mjs`（H1 案例本地检索），各自带 `.md` 说明。
- 新增 `references/templates/four-check-verify.md`：四格对照表（同接口 ×3 身份 ×≥3 对象/字段位）+ killed/verified 判定规则 + 填好的例子。
- 新增 `references/tools/verified-playbooks.md`：本地靶场（lab-vulnshop）4 个 verified 打法 + 真实目标结论速查。
- `SKILL.md` 已接入：Phase 1 对象门→09-object-acquisition、Phase 3 前端线索→js-extract、Phase 4 假设驱动→four-check-verify、Phase 4 查重→h1-search、Auto-hunt 凭据体检→session-export、末尾→verified-playbooks。

## 七、上一次更新（2026-12-18）

- 新增 6 个实测型 playbook：`jsf-portal` / `dwr` / `cas-keycloak-oidc` / `spotfire` / `sharepoint` / `ai-chat-anon`
- 新增 3 个配置/长连接类 playbook：`csrf-cors-clickjack` / `subdomain-takeover` / `websocket`
- 新增 `references/templates/project-prompt-template.md`（专属 SRC 项目提示词模板）
- `methodology/03-evidence-discipline.md` 新增第 11 节「响应误判：限流 / 方法限制 / 鉴权」
- `SKILL.md` 增加「第三种：平台专属 SRC」、优先级声明、标准打法（前端线索 → 同类枚举 → 鉴权四连验）、CVSS 3.1/4.0 表述、6+3 条新路由
