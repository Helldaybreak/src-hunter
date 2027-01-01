# 平台报告字段映射

> 通用三段式见 `references/templates/report-submission.md`；提交前以项目页/平台当前表单为准。
> 先读 `references/compliance.md`，再做脱敏和证据检查。

## 平台速查

| 平台 | 定级 | 语言 | 关键字段 |
|---|---|---|---|
| HackerOne | CVSS → None/Low/Medium/High/Critical | 英文 | Title、Weakness、Severity、Summary、Steps、Impact、Attachments |
| Bugcrowd | VRT → P1–P5 | 英文 | Title、VRT、Severity、Target、Description、Reproduction、Impact、Attachments |
| 补天 | 严重/高/中/低 | 中文 | 标题、漏洞URL、漏洞类型、危害等级、简要描述、详细复现、修复建议 |
| 漏洞盒子 | 严重/高/中/低 | 中文 | 标题、目标、类型、等级、详情、复现、修复建议 |
| CNVD | 超危/高危/中危/低危 | 中文 | 漏洞名称、影响产品/版本、类型、危害级别、影响范围、描述、验证过程、修复方案 |
| 企业 SRC | 按 SOW/项目页 | 中文为主 | 项目编号、资产、类型、等级、复现、影响、修复、附件 |

## HackerOne / Bugcrowd 英文骨架

```markdown
## Summary
One-sentence impact.

## Steps to Reproduce
1. ...
2. ...

## Impact
What an attacker can read/modify/execute and for whom.

## Remediation
Concrete fix.
```

## 中文平台骨架（补天/盒子/CNVD/企业）

```markdown
## 标题
[等级] 端点 + 漏洞类型 + 一句话影响

## 漏洞概要
类型 / 位置 / 等级 / CVSS（若平台要求）/ 前置条件 / 影响范围

## 复现步骤
1. 登录账号 A，访问 ...
2. 修改参数 ...
3. 观察到 ...

## 影响
能访问/修改什么数据、影响哪些用户、是否需要登录。

## 修复建议
服务端鉴权/参数化查询/权限绑定/日志与回归测试。
```

## 提交前

- [ ] 标题 ≤80 字，精确到 endpoint + 类型
- [ ] 资产在 scope 内
- [ ] 请求/响应可复现，已脱敏
- [ ] 与平台字段一一对应，不遗漏平台必填项
- [ ] 已按平台口径查重
