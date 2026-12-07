# Security design

A static site with no server-side code, database, forms or comments. The main risks are
**unauthorised changes to content** (via GitHub or the CMS), **supply-chain compromise of the build**,
**DNS or domain takeover**, and **script injection into pages**. Controls are listed below.

## Controls in this repository

| Risk | Control |
|---|---|
| Script injection via content | Raw HTML in Markdown is not rendered (`markup.goldmark.renderer.unsafe = false`). The Links page only outputs `http(s)` URLs. |
| Script injection / third-party script | Content Security Policy (meta tag): `script-src 'self'` plus `static.cloudflareinsights.com` (and `connect-src` `cloudflareinsights.com`) only when analytics is on; `object-src 'none'`; `base-uri 'self'`; `form-action 'none'`; `upgrade-insecure-requests`. No inline scripts; the CI build fails if one appears. |
| Subresource tampering | Theme JS is fingerprinted and loaded with Subresource Integrity (`integrity=`). The Cloudflare analytics beacon can't be pinned this way, because Cloudflare updates it in place; it is the one third-party script on the site and is limited by the CSP. |
| Privacy / PECR | Cloudflare Web Analytics stores nothing on visitors' devices, so no consent banner is needed. The only device storage is the theme's light/dark choice, written only when a visitor clicks the toggle and covered by the 'appearance' exception. Both are explained on `/pages/privacy/`, linked from every page footer. |
| Comment spam / third-party tracking | Disqus removed; the `comments.html` partial is replaced with an empty override. |
| Referrer leakage | `Referrer-Policy: strict-origin-when-cross-origin` (meta). External links use `rel="noopener noreferrer"`. |
| Build supply chain | Actions pinned to full commit SHAs; Hugo binary verified against the release SHA-256 checksums; theme pinned by submodule commit; Dependabot PRs are built but never auto-deployed. |
| Over-privileged CI | Workflow token is read-only by default; only the deploy job has `pages: write` / `id-token: write`; checkout does not persist credentials. |
| Unreviewed publishing | Drafts and future-dated posts are never built. New CMS posts default to Draft. |

## Controls configured in GitHub / DNS (not in code; see the go-live runbook)

- GitHub account: 2FA with a passkey or security key; review sessions and authorised OAuth apps and GitHub Apps.
- Pages CMS GitHub App installed on **this repository only**.
- Repository ruleset on `main`: block force pushes and deletion.
- Pages: custom domain `www.gfraser.co.uk`, **Enforce HTTPS** on, domain **verified** at account level (prevents takeover).
- Environment `github-pages`: deployments limited to `main`.
- DNS: apex A/AAAA to GitHub Pages, `www` CNAME to `gafraser.github.io`, no wildcard records; CAA limiting issuance to Let's Encrypt; DNSSEC and registrar lock on if the registrar supports them.

## Known limits (GitHub Pages)

GitHub Pages cannot send custom response headers. As a result:
- No HSTS header is sent for custom domains (custom security headers are a long-standing open feature request:
  github.com/orgs/community/discussions/4444). With **Enforce HTTPS** on, `http://` requests are redirected to `https://`,
  but a browser's first visit over plain HTTP is still exposed to interception before the redirect. Confirm
  after go-live with `curl -sI https://www.gfraser.co.uk | grep -i strict`.
- CSP is delivered by a meta tag, so `frame-ancestors` (clickjacking protection) is unavailable. The site has no
  state-changing actions, so the clickjacking risk is low.
- `X-Content-Type-Options`, `Permissions-Policy` and similar headers cannot be set.

If these become necessary, put Cloudflare (free plan) in front, or move hosting to it, and set the headers there.

## Periodic checks (quarterly)

- <https://securityheaders.com/?q=www.gfraser.co.uk> and <https://www.ssllabs.com/ssltest/analyze.html?d=www.gfraser.co.uk>
- Review GitHub **Settings → Applications** and **Security log** for unexpected access.
- Merge or close open Dependabot PRs.
