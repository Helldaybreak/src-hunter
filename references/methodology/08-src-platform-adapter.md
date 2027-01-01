# SRC 平台适配层：从接单到提交

> 这套适配层不替代原有 playbook；它把「项目规则、速率、查重、双账号、平台报告」串成可执行流程。

## 使用顺序

1. **Phase 0**：按 `references/prompts/00-index.md` 选择公益/企业/平台专属模式。
2. **Phase 1**：复制 `references/templates/platform-profile.md` 到 `notes/scope-<project>.md`，填完四项 checkpoint 和范围表。
3. **起手**：按 `references/templates/rate-limit.md` 选档位（专属/企业默认 R1 低扰动）；按 Phase 1.5 的 `_burp\start-stack.ps1` 建 scope 文件。
4. **Phase 4**：命中候选后先 Read `references/methodology/07-dedupe.md` 查重，在 `notes/findings-ledger.md` 登记；越权类先 Read `references/methodology/06-two-account-authz.md`。
5. **Phase 5**：Read `references/compliance.md` + `references/templates/report-submission.md`，再按 `references/templates/platform-report-mapping.md` 转平台字段。

## 每个项目的产物

```text
notes/
  scope-<project>.md          # 唯一范围与规则事实源
  findings-ledger.md          # 候选/提交台账
  专属冷却记录.md             # 触发冷却时记录
reports/
  <project>-<finding>.md      # 最终报告
```

## 硬规则

- 所有主动请求前确认 `notes/scope-<project>.md` 已存在且资产在 in-scope 表内。
- 速率以项目页为准；没有明确允许时用 R1，不跑无差别全量扫描。
- 查到重复就登记并停止深挖；只有不同根因/不同影响才继续。
- 越权只用自己控制的两个账号，优先只读验证。
- 没有 HTTP 包/截图/可复现证据，不叫漏洞。
