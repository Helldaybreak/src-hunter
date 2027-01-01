# Launch checklist

## 1. Create the GitHub repository
- Name: `src-hunter`
- Description: `A workflow skill for authorized security testing / Bug Bounty / SRC: 5-phase methodology, playbooks, payloads and disclosed-case index.`
- Topics: `bug-bounty`, `security`, `ai-agent`, `skills`, `prompt-engineering`, `security-tools`, `hackerone`, `penetration-testing`, `red-team`, `vulnerability-research`, `payloads`, `agent-skills`
- Visibility: Public

## 2. Push
```bash
cd src-hunter-public
git init -b main
git add .
git commit -m "Initial public release: src-hunter skill (slim)"
git remote add origin https://github.com/Helldaybreak/src-hunter.git
git push -u origin main
```

## 3. Repo settings
- Enable **Secret scanning** and **Private vulnerability reporting**.
- Enable **Discussions**.
- Add repository **topics** (above).
- Create labels: `good first issue`, `help wanted`, `playbook`, `payload`, `docs`, `ci`, `question`.

## 4. Create the first issues
Open 5 issues from `docs/GOOD-FIRST-ISSUES.md`, each labelled `good first issue`.

## 5. Announce (short)
**EN**: `Open-sourced src-hunter — a workflow skill for authorized Bug Bounty/SRC hunting (5 phases, playbooks, payloads, disclosed-case index). Looking for contributors: payloads, CI, translations. https://github.com/Helldaybreak/src-hunter`

**中文**：`开源了 src-hunter——一个面向授权 SRC/Bug Bounty 的漏洞挖掘工作流 skill（5 阶段方法论 + playbook + payload + 公开案例索引）。欢迎一起优化：补 playbook、加 CI、英文翻译。https://github.com/Helldaybreak/src-hunter`

## 6. Where to post
- GitHub (Star/share), Twitter/X, Telegram/Discord security communities
- V2EX / 先知社区 / FreeBuf / 安全客
- AI-agent communities (Claude Code / Codex / Cursor / DSH users)
- Any SRC/bug-bounty group you're in

## 7. First month
- Reply to every issue within 24h.
- Merge small PRs fast; keep the welcome message friendly.
- Thank contributors in release notes.
