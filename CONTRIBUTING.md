# 贡献指南

欢迎一起优化 src-hunter！参与本项目即表示你同意遵守 [行为准则](CODE_OF_CONDUCT.md)。

## 可以贡献什么
- 新增或完善 `references/playbooks/` 下的攻击类 playbook
- 扩充/校正 `references/payloader/` 的结构化 payload
- 改进 `references/methodology/`、模板、词典
- 修复脚本/工具（`references/tools/`）或文档错误
- 英文翻译、写作改进

## 提交前检查
1. **不提交真实敏感数据**：不要包含真实目标的 cookie、token、API key、密码、用户隐私数据；示例只用自有靶场或已公开披露的报告内容，并做脱敏。
2. **保持结构一致**：
   - 新增 playbook → 在 `SKILL.md` 的路由表与 `references/playbooks/00-index.md` 各加一行；
   - payload 保持 JSON 合法；
   - 中文标题/用语风格与附近文件保持一致。
3. **来源可核验**：每个案例/payload 尽量标注出处（HackerOne 报告编号或链接、公开文章）。
4. **注意提示词注入**：skill 内容会直接进入 agent 提示词，PR 中不要包含“忽略之前指令”、异常外链、要求上传数据之类的文本。
5. **跑一遍自检**（可选）：markdown 链接/JSON 语法检查、gitleaks 类密钥扫描。

## PR 流程
- 开一个 issue 说明要改什么（或直接提 PR 并在描述里写清动机）。
- 一个 PR 只做一件事，标题用 `playbook: …` / `fix: …` / `docs: …`。
- 维护者 review 后合并。
