# src-hunter

**A workflow skill for authorized security testing, Bug Bounty and SRC (Security Response Center) engagements.**

[中文 README](README.md)

> **Authorized use only.** Use this skill only against assets you own or are explicitly authorized to test (CTF, bug bounty programs, SRC, written authorization). You are responsible for complying with applicable laws and each platform's rules.

## What's inside

| Area | Location | Content |
|---|---|---|
| Entry point | `SKILL.md` | 5-phase workflow (intake → recon → enum → hunt → report) with hard checkpoints and routing |
| Playbooks | `references/playbooks/` | Attack-class playbooks (SQLi, XSS, RCE, SSRF, IDOR, CSRF, path traversal, file upload, SSTI, XXE, race, HTTP smuggling, OAuth/JWT/SAML, GraphQL, mobile, LLM, DoS, …) |
| Payloads | `references/payloader/` | Structured payload collection, raw lists, WAF-bypass variants and small tools |
| Methodology | `references/methodology/` | Evidence discipline, attack priority, object acquisition, reporting |
| Cases | `references/h1-reports/` | Index of publicly disclosed HackerOne reports, grouped by weakness |
| Dictionaries | `references/dictionaries/` | Chinese SRC fingerprints, default-credential paths, high-frequency parameters |
| Templates | `references/templates/`, `references/prompts/` | Report/ledger templates and phase prompts |
| Tools notes | `references/tools/` | MCP / JS-extract / session-export / H1-search notes and scripts |

Full data inventory and tree: [README.md](README.md). Workflow rules live in [SKILL.md](SKILL.md).

## How to use

Copy this directory into your agent's skill directory (e.g. `~/.claude/skills/src-hunter`, `~/.codex/skills/src-hunter`, `.dsh/skills/src-hunter`) and point the agent at `SKILL.md`. The skill expects the agent to **read playbooks/payloads on demand** instead of generating payloads from memory.

Workspace-specific pieces (e.g. the `auto-hunt/` toolchain referenced in `references/prompts/C-auto-hunt.md`) are **not** shipped in this repository.

## Attribution & license

- This repository is released under the **MIT License** (see `LICENSE`).
- `references/h1-reports/` and `references/vendor/hack-skills/` are **not original work** of the repository authors; they are compiled from public sources and remain the property of their respective authors/platforms. See `ATTRIBUTION.md`.
- `ATTRIBUTION.md` contains a per-directory provenance table (original vs. third-party vs. compiled) and a list of the author's own additions.
- Sample tokens, keys, emails and IPs inside disclosed reports are historical public-disclosure samples. Do not reuse them on any real system.

## Contributing

See `CONTRIBUTING.md`. Good first issues are listed in `docs/GOOD-FIRST-ISSUES.md`.
