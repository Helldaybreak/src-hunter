# Playbooks — Master Index

> Every playbook takes a black-box perspective — assume only a URL and parameters, no source code.

---

## Reading guide

Read in order of "SRC value / ease of getting a bug accepted":

| Priority | Playbook | One-line value |
|----------|----------|----------------|
| 🔴 P0 | [`unauth-access.md`](unauth-access.md) | Default credentials / Redis-Mongo-ES / Actuator / Swagger / .git — free P0 at the start |
| 🔴 P0 | [`rce/00-index.md`](rce/00-index.md) | Log4Shell / Spring4Shell / Fastjson / Struts2 / command-injection fingerprint library (subdirs: framework / cmd-inj / deserialize / file-chain / ssti / xxe / supply / proto-pollution) |
| 🔴 P0 | [`file-upload/00-index.md`](file-upload/00-index.md) | Parser bugs + editor bugs + truncation bypass |
| 🔴 P0 | [`path-traversal/00-index.md`](path-traversal/00-index.md) | `../etc/passwd` plus 6 encodings + WEB-INF / web.config |
| 🟠 P1 | [`info-disclosure.md`](info-disclosure.md) | .git / .svn / backup files / phpinfo / logs / OSS buckets |
| 🟠 P1 | [`logic-flaws/00-index.md`](logic-flaws/00-index.md) | Password-reset 4 patterns / IDOR / broken authorization / captcha / payment |
| 🟠 P1 | [`arbitrary-x-authz.md`](arbitrary-x-authz.md) | Arbitrary-X sub-authorization (arbitrary account 86.4% / arbitrary operation 72.5%) |
| 🟠 P1 | [`oauth-saml-jwt/00-index.md`](oauth-saml-jwt/00-index.md) | redirect_uri / state / JWT alg / kid / SAML wrapping |
| 🟠 P1 | [`sqli.md`](sqli.md) | Distilled from 27,732 real cases, with a high-frequency parameter table |
| 🟠 P1 | [`ssrf-cache-host/00-index.md`](ssrf-cache-host/00-index.md) | Internal network probing + cloud metadata + Host header / cache poisoning |
| 🟡 P1/P2 | [`api-rest/00-index.md`](api-rest/00-index.md) | BOLA / Mass Assignment / rate limiting / CORS |
| 🟡 P1/P2 | [`graphql.md`](graphql.md) | Introspection / nested IDOR / DoS |
| 🟡 P2 | [`race-conditions.md`](race-conditions.md) | Coupon double-spend / balance overdraw / limit bypass |
| 🟡 P2 | [`xss/00-index.md`](xss/00-index.md) | 7,532 real cases, context bypass table |
| 🟡 P2 | [`http-smuggling.md`](http-smuggling.md) | CL.TE / TE.CL / H2→H1 |
| 🟡 P2 | [`mobile.md`](mobile.md) | Android exported components / Intent / WebView / Pinning |
| 🟡 P2 | [`llm-prompt-injection/00-index.md`](llm-prompt-injection/00-index.md) | Prompt injection / RAG poisoning / Agent tools |
| 🟢 P2 | [`jsf-portal.md`](jsf-portal.md) | JSF/RichFaces portals (Podium / DMPOD / ICS / WLS): entry points and SSO auto-login detection |
| 🟢 P2 | [`dwr.md`](dwr.md) | DWR interface JS → plaincall format → anonymous-call detection |
| 🟢 P2 | [`cas-keycloak-oidc.md`](cas-keycloak-oidc.md) | CAS / Keycloak / OIDC login entry points and redirect_uri validation |
| 🟢 P2 | [`spotfire.md`](spotfire.md) | Spotfire Server admin console (/spotfire/ui, /spotfire/rest 403/401) |
| 🟢 P2 | [`sharepoint.md`](sharepoint.md) | SharePoint public sites (_layouts/15, _catalogs, /_api/web) |
| 🟢 P2 | [`ai-chat-anon.md`](ai-chat-anon.md) | Anonymous AI customer-service gateway (/fin/start, anonymousSignature, conversationId ownership) |
| 🟠 P1 | [`csrf-cors-clickjack.md`](csrf-cors-clickjack.md) | CORS reflection with credentials / CSRF / clickjacking (XFO, frame-ancestors) configuration screening |
| 🟠 P1 | [`subdomain-takeover.md`](subdomain-takeover.md) | Dangling subdomain CNAME (S3/OSS/GitHub Pages/Azure…); high medium-severity yield |
| 🟢 P2 | [`websocket.md`](websocket.md) | WebSocket / Socket.IO handshake auth, Origin checks, message-level IDOR |
| 🟠 P1 | [`cn-report-middleware.md`](cn-report-middleware.md) | Chinese-report/OA/ERP middleware: FineReport `/webroot/decision/system/info` and similar generic entry points → version/key leaks → exploit-chain triage |
| 🟠 P1 | [`leaked-secret-usage.md`](leaked-secret-usage.md) | Verifying leaked credentials/keys and minimal validation (SM4 key, JWT secret, DB/cloud credentials) to avoid false positives and inflated severity |

---

## Standard structure of every playbook

```
1. One sentence: what it is + why SRC cares
2. High-frequency entry points (parameter names / paths / headers), with statistics
3. Probe technique — payload + response signature + out-of-band / timing / diff
4. Bypass matrix (encoding, obfuscation, WAF, filter bypass)
5. Escalation / lateral movement (from trigger to increased impact)
6. Real-case fingerprints (CVE/WooYun ID + one-line version signature + detection payload)
7. Reproduction / evidence points (HTTP packets, key CVSS vector, impact wording)
8. What not to do (compliance boundaries / data protection)
```

---

## Relationship to the methodology

```
methodology/01-attack-priority   →  decide which playbook to try first
methodology/04-control-gap       →  classify the endpoint → open the matching playbook
methodology/02-bypass-toolkit    →  generic bypasses when a payload is blocked
methodology/03-evidence          →  evidence discipline before writing the report
playbooks/<type>.md              →  probe/exploit details for a specific class
templates/report-submission.md   →  H1/Bugcrowd three-part submission template
```

---

Chinese original: [`00-index.md`](00-index.md)
