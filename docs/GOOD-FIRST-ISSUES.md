# Good first issues

Copy these into GitHub Issues and label each with `good first issue`, `help wanted`.

1. **Add an English index for `references/playbooks/`** — translate `references/playbooks/00-index.md` (route table) to English and link each playbook.
2. **Validate every JSON under `references/payloader/`** — add a small script + CI job that runs `python -c "import json; json.load(open(f))"` over all `.json` files, report and fix invalid ones.
3. **Secret-scanning CI** — add a GitHub Actions workflow using gitleaks (or equivalent) to flag credential-like strings on every pull request. (Do not remove public-disclosure samples; only flag them for review.)
4. **Split/extend a playbook** — pick one attack class with the fewest entries (e.g. mobile / LLM) and add a structured playbook following the existing template (checklist, verification criteria, evidence format).
5. **Docs: "first 30 minutes" walkthrough** — write a short Getting Started example showing a full Phase 0–4 run against a local training target (no live targets), referencing exact files and commands.

## Labels to create

`good first issue`, `help wanted`, `playbook`, `payload`, `docs`, `ci`, `question`.
