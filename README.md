# Respond:Recover — www.gfraser.co.uk

Source for George Fraser's blog. Hugo static site, hosted on GitHub Pages, edited through Pages CMS.

```
 Pages CMS (any browser)  ──commit──▶  main branch  ──GitHub Actions──▶  Hugo build  ──▶  GitHub Pages (HTTPS)
        or git push                                    (build + checks; a failed build never deploys)
```

## Publishing without a computer

1. Go to <https://app.pagescms.org> and sign in with GitHub.
2. Open **gafraser/gfraser** (branch `main`).
3. **Posts**: *Add an entry*, write in Markdown, untick **Draft**, then *Save*.
   **Links**: *Add an entry*, then paste the title and URL and add an optional note and labels.
4. Each save is a commit to `main`. The **Build and deploy site** workflow publishes it, usually within 1–2 minutes.
   Progress is shown under the repository's **Actions** tab.

Images: upload them under **Media** (they're stored in `static/Images/`), then reference them in a post as
`![Description](/Images/file-name.png)`.

New posts start as **drafts**. Drafts and future-dated posts are never published.

## Layout

| Path | What it is |
|---|---|
| `hugo.toml` | Site configuration (menu, social links, Cloudflare analytics token) |
| `content/posts/` | Blog posts (one Markdown file each) |
| `content/links/` | Links page entries: no page of their own, listed on `/links/` and in `/links/index.xml` |
| `content/pages/about.md` | About page (`/pages/about/`; `/about/` redirects here) |
| `layouts/` | Site overrides of the theme: CSP, analytics, Links page, RSS, footer privacy link, comments disabled |
| `assets/` | Links page styles |
| `static/Images/` | Images used in posts |
| `themes/hugo-blog-awesome/` | Theme, a git submodule pinned to commit `5056c6e` (v1.19.0+1) |
| `.pages.yml` | Pages CMS editor configuration |
| `.github/workflows/deploy.yml` | Build and deploy pipeline |

## Working locally (optional)

```sh
git clone --recurse-submodules https://github.com/gafraser/gfraser.git
cd gfraser
hugo server            # needs Hugo extended 0.140.2, the version CI uses
```

## Changing things

- **Analytics:** Cloudflare Web Analytics, which is cookieless, so no consent banner is needed. The token is `params.analytics.cloudflareToken` in `hugo.toml`; set it to `""` to switch analytics off (the CSP tightens automatically). If you change what the site collects, update `content/pages/privacy.md`.
- **Use the visual editor in Pages CMS:** in `.pages.yml`, change the posts `body` field from `type: text` to `type: rich-text`.
  The visual editor rewrites the whole body when it saves, which can alter footnotes and reference-style images in older posts.
- **Update the theme or Hugo:** Dependabot opens pull requests. They're built and checked, but nothing deploys until you merge.
  Theme v2.x may need a newer Hugo; change `HUGO_VERSION` in the workflow in the same PR.

## Rollback

The pre-December-2026 site (pre-built HTML) is preserved on the `master` branch.
To restore it: **Settings → Pages → Build and deployment → Source: Deploy from a branch → `master` / root**.

See `SECURITY.md` for the security design and the checks to repeat.
