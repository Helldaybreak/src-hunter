# vendor 层 · hack-skills 桥接契约

> **本层定位**：src-hunter 是"指挥部"（流程 / 优先级 / 证据纪律 / 报告），本层是"军火库"（payload / 命令 / 绕过矩阵 / 框架差异）。
> **本层不参与 skill 注册**，不新增触发点，只在 Phase 4 命中特定信号时按需 Read。
> **未落地时零影响**：`references/vendor/hack-skills/` 为空 → 所有桥接指针自动失效，src-hunter 行为与接入前完全一致。

```
src-hunter/references/vendor/hack-skills/
└── <skill-name>/
    ├── SKILL.md              ← 主手册（分层 ## 编号，按需只读其中几段）
    ├── SCENARIOS.md          ← 场景分支（部分技能有）
    ├── CHECKLIST.md          ← 勾选清单（部分技能有）
    ├── METHODOLOGY.md        ← 方法论（部分技能有）
    ├── WAF_PRODUCT_MATRIX.md ← WAF 产品矩阵（waf-bypass-techniques）
    ├── PORT_SERVICE_MATRIX.md← 端口服务矩阵（unauthorized-access-common-services）
    ├── URL_PARSER_TRICKS.md  ← 各语言 URL 解析器差异（ssrf）
    ├── SQLMAP_ADVANCED.md    ← sqlmap 高级用法（sqli）
    └── ADVANCED_XSS_TRICKS.md← XSS 高级技巧（xss）
```

**必须整目录搬迁**：每个 SKILL.md 的 `##0 路由` 会指向同目录附属文件，只搬 SKILL.md 会导致路由断链。

---

## 一、两级阅读规则（核心）

| 级别 | 文件 | 体量 | 解决的问题 |
|---|---|---|---|
| **第一级** | `references/playbooks/*`（src-hunter 原有） | 1.5–3K 字 | 这个洞值不值得打、优先级、取证要求、合规边界 |
| **第二级** | `references/vendor/hack-skills/*/SKILL.md` 的**指定 `##` 段** | 单段 0.5–3K 字 | 具体 payload、命令、绕过变体、框架差异 |

**默认只读第一级。** 第一级读完能直接出 3 个 payload 且能判断真假 → **不读第二级**。

**升级到第二级的 5 个触发条件**（满足任一）：

1. payload 被过滤 / WAF 拦截，且 `methodology/02-bypass-toolkit.md` 的决策树已走完仍失败
2. 需要"无回显 / 不出网"外带（OOB、盲注、盲 SSRF、盲 XSS）
3. 需要从"能注 / 能传 / 能读"升级到代码执行
4. 目标有明确框架/中间件指纹（Django、Prisma、Ransack、ImageMagick、FFmpeg、Redis、AJP、YARN、Fastjson、Log4j）
5. 拿不准"这个洞到底成不成立"（成功率模型 / 判断标准）

**反模式（禁止）**：
- ❌ 整篇 Read `sqli-sql-injection/SKILL.md`（估计 3–5 万字符，等于 5 份 playbook，直接爆上下文）→ **只 Read 指定的 `##` 段**
- ❌ Phase 1–3（侦察/枚举）阶段读 vendor 层 → 侦察不需要弹药
- ❌ 跳过第一级直接翻 hack-skills → 失去优先级判断，退化成"见洞打洞"
- ❌ 引用 hack-skills 里的"案例"当证据 → 那些案例无编号、不可核验

---

## 二、A 档映射表（src-hunter 已有 playbook，vendor 做深度补充）

| src-hunter playbook | vendor 技能 | 升级触发 | **只读这些 `##` 段** |
|---|---|---|---|
| `playbooks/sqli.md` | `sqli-sql-injection` | 需 OOB / 提权 / 二次注入 / 参数化绕过 | `##5 OOB EXFILTRATION` `##6 ESCALATION—OS CMD` `##7 SECOND-ORDER` `##8 PARAMETERIZED BYPASS` `##11 STORED PROC ABUSE` `##13`+`##14 WAF MATRIX` |
| `playbooks/xss/11-bypass.md` 等 | `xss-cross-site-scripting` | CSP 挡住 / 需盲打 / 要升级到 RCE | `##4 CSP BYPASS` `##7 BLIND XSS` `##8 EXPLOITATION CHAIN` |
| `playbooks/ssrf-cache-host/10-ssrf-core.md` | `ssrf-server-side-request-forgery` | 白名单绕不过 / 云元数据 / 打内网服务 | `##3 CLOUD METADATA` `##4 IP FILTER BYPASS` `##5 URL SCHEME ATTACKS` `##7 INTERNAL SERVICE EXPLOIT` + 附属 `URL_PARSER_TRICKS.md` |
| `playbooks/file-upload/10-upload-bypass.md` | `upload-insecure-files` | 判不准能否利用 / 图像视频处理器 | `##11 成功率模型` `##13 IMAGEMAGICK` `##14 FFMPEG` `##15 云存储` `##16 CONTENT-TYPE BYPASS` |
| `playbooks/arbitrary-x-authz.md`<br>`playbooks/api-rest/10-rest-api.md` | `idor-broken-object-authorization` | 已知框架（Django/Prisma/Ransack）/ 状态机 / 引用链 | `##9 INDIRECT IDOR` `##11 STATE MACHINE ABUSE` `##14 ORM FILTER CHAIN LEAKS` |
| `playbooks/unauth-access.md` | `unauthorized-access-common-services` | 探到 Redis/rsync/PHP-FPM/AJP/YARN/H2/反代错配 | 按端口直接跳 `##2`–`##7`、`##9 反代错配` + 附属 `PORT_SERVICE_MATRIX.md` |
| `methodology/02-bypass-toolkit.md` | `waf-bypass-techniques` | 通用绕过失效，需按厂商打 | `##2 GENERIC BYPASS` `##3 PROTOCOL-LEVEL` + 附属 `WAF_PRODUCT_MATRIX.md` |
| `playbooks/logic-flaws/11-business-logic.md` | `business-logic-vulnerabilities` | 电商/支付/券/订阅类目标 | `##1 PRICE/VALUE 篡改` `##2 RACE CONDITIONS` `##11 两小时全扫` + 附属 `CHECKLIST.md` |
| `playbooks/race-conditions.md` | `race-condition` | 需要 Turbo Intruder 可执行脚本 | 全文 |
| `playbooks/rce/14-ssti.md` | `ssti` | 模板引擎指纹已确认 | 全文 |
| `playbooks/rce/15-xxe.md` | `xxe` | 需 OOB 外带 / 盲 XXE | 全文 |
| `playbooks/rce/12-deserialization.md` | `deserialization-insecure` | 需 gadget 链 / 原生反序列化 | 全文 |
| `playbooks/rce/11-command-injection.md` | `cmdi-command-injection` | 无回显 / 盲打 | 全文 |
| `playbooks/rce/17-prototype-pollution.md` | `prototype-pollution-advanced` | 需 gadget 链 | 全文 |
| `playbooks/intranet-postexp/` | `tunneling-and-pivoting`<br>`reverse-shell-techniques` | 已拿 shell，需稳定回连 / 多层跳 | 全文 |

---

## 三、B 档映射表（src-hunter **空白**，纯增量 → 需新增入口信号）

> 这一档才是"互补"的真正价值：不是加深已有，而是补上没有的攻击面。
> **状态：已落地并已接线** —— 12 个技能已下载到 `references/vendor/hack-skills/`，对应路由行已补进 `SKILL.md` Phase 4 的「B 档直连路由」小表（`SKILL.md:145-157`）。下表保留为原始映射依据。

| 新增入口信号 | vendor 技能 | 为什么 src-hunter 缺 | 状态 |
|---|---|---|---|
| 缓存行为 + 未授权内容泄漏 | `web-cache-deception` | src-hunter 的 `ssrf-cache-host/12-cache.md` 偏缓存投毒，缺"缓存欺骗"这条 | ✅ 已接线 |
| Host / X-Forwarded-Host 参与路由 | `http-host-header-attacks` | src-hunter 无独立 playbook（碎片散在 cache/host 里）| ✅ 已接线 |
| 子域 CNAME 指向第三方 | `subdomain-takeover` | src-hunter 无 | ✅ 已接线 |
| 跳转参数 / next / return_url | `open-redirect` | src-hunter 只有 h1 案例分类，无 playbook | ✅ 已接线 |
| ACAO / 凭证跨域 | `cors-cross-origin-misconfiguration` | src-hunter 仅在 api-rest 内一段 | ✅ 已接线 |
| 弱类型比较 / PHP `==` / JS 隐式转换 | `type-juggling` | src-hunter 无 | ✅ 已接线 |
| WebSocket 握手 / 消息级鉴权 | `websocket-security` | src-hunter 仅 api-rest/13 一段 | ✅ 已接线 |
| ALB / XMLDecoder / JNDI 注入点 | `jndi-injection` | src-hunter 分散在 rce/framework | ✅ 已接线 |
| 需离线还原攻击流量 | `traffic-analysis-pcap` | src-hunter 无 | ✅ 已接线 |
| GraphQL introspection 关闭后 | `graphql-and-hidden-parameters` | src-hunter `graphql.md` 偏查询结构，缺绕过 introspection 的字段发现 | ✅ 已接线（上游仅 1.7KB，薄）|
| 反代 + H2 / CL.TE 变体 | `request-smuggling` | src-hunter `http-smuggling.md` 有基础，缺 H2 变体 | ✅ 已落地，未单独接线（走原 `http-smuggling.md` 后按需升级）|
| 目录穿越 / LFI 到 RCE | `path-traversal-lfi` | src-hunter `path-traversal/` 已覆盖 | ✅ 已落地，未单独接线（A 档式深度补充）|

**已决定不装（勘察后判定）**：`api-recon-and-docs`、`api-authorization-and-bola`、`api-auth-and-jwt-abuse`、`jwt-oauth-token-attacks`、`oauth-oidc-misconfiguration` —— src-hunter 的 `api-rest/` 与 `oauth-saml-jwt/` 已覆盖且更深；`clickjacking`、`authbypass-authentication-flaws` —— src-hunter `authbypass` 相关已覆盖；`llm-prompt-injection`（vendor 版）—— src-hunter 有 `llm-prompt-injection/` 目录版，vendor 版更薄。

---

## 四、C 档（不装：与 src-hunter 重复或与 SRC Web 无关）

| 技能 | 不装理由 |
|---|---|
| `android-pentesting-tricks` / `ios-pentesting-tricks` | src-hunter `playbooks/mobile.md` 已覆盖；移动端不是国内 SRC 主力 |
| `windows-privilege-escalation` / `active-directory-*` | 内网域渗透，超出 SRC Web 边界 |
| `ai-ml-security` | 与 `llm-prompt-injection/` 目录重复 |
| `llm-prompt-injection`（vendor 版） | src-hunter 已有 5 文件版，装了产生选择性竞争 |
| `recon-and-methodology` / `recon-for-sec` | 与 src-hunter Phase 2/3 + `methodology/` 直接冲突，**这是最危险的重复** |

---

## 五、四条冲突消解规则（两套纪律打架时按此裁决）

| # | 冲突点 | 裁决 |
|---|---|---|
| 1 | **"这算不算漏洞"** | 以 `methodology/03-evidence-discipline.md` 为准。hack-skills 在 sqli / xss / idor 上**没有**判断标准，容易自欺 |
| 2 | **用哪个 payload** | 以 vendor 为准（更新、更细、带厂商矩阵）。src-hunter 的 `payloader/` 是扁平清单，遇到具体绕过时让位 |
| 3 | **引案例** | 只引 `references/h1-reports/`（2887 份带编号）。hack-skills 的案例无编号、不可核验，**禁止引用** |
| 4 | **合规边界** | 以 `references/compliance.md` 为准。hack-skills 只有 ssrf / upload 两处提到边界，其余无约束 |

一句话：**判断权归 src-hunter，弹药权归 hack-skills，案例权归 h1-reports，边界权归 compliance。**

---

## 六、端到端示例（证明互补怎么跑）

目标：登录接口 `POST /api/login`，`username` 疑似进 SQL。

```
Phase 3 枚举 → 发现 /api/login
Phase 4 选型 → 命中 "任何用户输入进 DB" → Read playbooks/sqli.md        [第一级]
            → 按其"高频参数表"取 username/password
            → ' and 1=1 -- - 与 ' and 1=2 -- - 响应有差异 → 布尔注入成立
            → 但无回显、无 UNION 位、被 WAF 拦了注释符
            → 触发条件 1+2+4 → Read vendor/hack-skills/sqli-sql-injection/SKILL.md
              只读 ##5 OOB EXFILTRATION（MySQL LOAD_FILE / INTO OUTFILE 通道）
                 + ##8 PARAMETERIZED BYPASS（判断是不是 PDO 伪参数化）
                 + ##13 WAF BYPASS MATRIX（按当前拦截特征选替代写法）
            → 命中数据 → 回 Phase 5
Phase 5 Report → Read compliance.md + templates/report-submission.md      [判断权 + 案例权]
            → 引 h1-reports/raw/reports/*.json 里同类盲注报告作为价值参照
```

**注意中间的界线**：Phase 4 里 vendor 只提供"怎么打进去"，**不提供"要不要继续"**——后者始终由 src-hunter 的时间盒和优先级表决定。
