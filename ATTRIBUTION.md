# 第三方内容与归属

> **原创性说明**：本仓库中 `references/h1-reports/`、`references/vendor/hack-skills/` 等内容**不是仓库作者的原创**，而是整理/汇编自公开披露来源，版权归原作者与平台所有。仓库作者原创的内容是 `SKILL.md`、`references/playbooks/`（引用外部出处处除外）、`references/methodology/` 及工作流/模板部分。

## 逐目录归属表

| 路径 | 来源 | 许可 | 备注 |
|---|---|---|---|
| `SKILL.md` | 作者自研 | MIT | 工作流唯一入口：5 阶段 + 硬约束 + 路由表 |
| `references/playbooks/` | 作者自研（引用外部出处者除外） | MIT | 按漏洞类型的判断层手册（78 个 md） |
| `references/methodology/` | 作者自研 | MIT | 方法论 10 篇（含 06-two-account-authz / 07-dedupe / 08-src-platform-adapter / 09-object-acquisition） |
| `references/templates/` | 作者自研 | MIT | 报告 / 台账 / 四格对照模板 |
| `references/prompts/` | 作者自研 | MIT | Phase 0 交付模式提示词（公益 / 企业） |
| `references/industry/` | 作者整理 | MIT | 银行金融 / 电信 ISP 行业垂直 playbook |
| `references/dictionaries/` | 作者整理 | MIT | 国产指纹 / 默认凭据 / 不收录清单；文中提及 SecLists，但未分发其文件 |
| `references/tools/` | 作者自研脚本 + 工具地图整理 | MIT | 4 个零依赖 Node 脚本（js-extract / session-export / h1-search）与 verified-playbooks；`mcp-jshook.md` 为 jshookmcp 工具地图的整理 |
| `references/payloader/` | 作者整理汇编（公开 payload 知识） | MIT（条目版权归原权利人） | 177+128+114 条结构化 payload 与 303 个绕过变体；条目未逐条标注出处 |
| `references/h1-reports/` | **第三方**：HackerOne 公开披露报告汇编 | 归原作者 / HackerOne 所有 | 142 个 md 汇编文件；`raw/` 下 2888 个历史 JSON 不入库（见 `.gitignore`） |
| `references/vendor/hack-skills/` | **第三方**：外部 hack-skills 技能资料 | 无独立 LICENSE（28 个目录清单见下） | 非作者原创，仅按需引用 |
| `scripts/`、`.github/`、`docs/` | 作者自研（2027-01-02 发布准备） | MIT | JSON 校验脚本、CI、发布清单、good-first issues |
| `README.md` / `README.en.md` / `LICENSE` / `CHANGELOG.md` / `CONTRIBUTING.md` / `SECURITY.md` / `ATTRIBUTION.md` | 作者自研 | MIT | — |

## 作者新增/自研内容（按更新记录）

- **2026-12-25**：`references/methodology/09-object-acquisition.md`；`references/tools/js-extract.mjs`、`session-export.mjs`、`h1-search.mjs`（各带 `.md` 说明）；`references/templates/four-check-verify.md`；`references/tools/verified-playbooks.md`；`SKILL.md` 对应接入。
- **2026-12-18**：6 个实测型 playbook（`jsf-portal` / `dwr` / `cas-keycloak-oidc` / `spotfire` / `sharepoint` / `ai-chat-anon`）、3 个配置/长连接类 playbook（`csrf-cors-clickjack` / `subdomain-takeover` / `websocket`）；`references/templates/project-prompt-template.md`；`methodology/03-evidence-discipline.md` 第 11 节；`SKILL.md` 新增路由与表述。
- **其他自研/整理条目**：`references/methodology/06-two-account-authz.md`、`07-dedupe.md`、`08-src-platform-adapter.md`；`references/templates/hypothesis-ledger.md`；`references/playbooks/cn-report-middleware.md`、`leaked-secret-usage.md`；`references/dictionaries/platform-not-acceptable.md`；`references/prompts/A-public-src.md`。

> 以上清单基于仓库内的更新记录与文件整理，不代表逐行代码的著作权归属；如对某一条目的来源有异议，请按 `SECURITY.md` 联系。

本仓库的 `references/` 下包含来自公开渠道的参考资料。以下内容版权归原作者/平台所有，本仓库仅作学习、研究与**经授权测试**参考：

- `references/h1-reports/`：汇编自 HackerOne 公开披露（disclosed）的安全报告，版权归各报告作者及 HackerOne 所有。报告文本中出现的邮箱、token、密钥、内网 IP 等均为历史公开披露的样本，**不可用于任何真实系统**。
- `references/vendor/hack-skills/`：并入的外部 hack-skills 技能内容，保留其原有归属与结构说明（见 `references/vendor/00-bridge.md`）。
- WooYun 案例统计、SecLists（仅提及，未随仓库分发）等外部资料的版权归各自权利人所有。

若你是权利人且认为某内容不应被转载，请按 `SECURITY.md` 中的方式联系，我们会尽快处理。

## references/vendor/hack-skills 清单（28 个目录，均未随附 LICENSE/COPYING 文件）

business-logic-vulnerabilities、cmdi-command-injection、cors-cross-origin-misconfiguration、deserialization-insecure、graphql-and-hidden-parameters、http-host-header-attacks、idor-broken-object-authorization、jndi-injection、open-redirect、path-traversal-lfi、prototype-pollution-advanced、race-condition、request-smuggling、reverse-shell-techniques、sqli-sql-injection、ssrf-server-side-request-forgery、ssti-server-side-template-injection、subdomain-takeover、traffic-analysis-pcap、tunneling-and-pivoting、type-juggling、unauthorized-access-common-services、upload-insecure-files、waf-bypass-techniques、web-cache-deception、websocket-security、xss-cross-site-scripting、xxe-xml-external-entity

以上内容取自公开的 hack-skills 技能资料，仓库作者非原创；目录内未发现独立的许可证文件。若原权利人提出异议，将按 `SECURITY.md` 的方式联系后删除或替换。

## 不入库的目录

- `references/h1-reports/raw/`（2888 个历史 JSON，约 32MB）已加入 `.gitignore`，不随仓库分发；仓库只保留精选与索引文件。历史报告中的 token/密钥/邮箱/IP 均为公开披露样本，不保证有效。
