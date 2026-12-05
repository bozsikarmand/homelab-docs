# Homelab Orchestrator documentation

Source of the documentation site for [Homelab Orchestrator](https://github.com/bozsikarmand/homelab-orchestrator), built with [VitePress](https://vitepress.dev/). The site is bilingual: English at the root, Hungarian under `hu/`.

The pages describe installation, configuration and day-2 operations of the orchestrator. Most of those procedures (Proxmox, OpenBao, Keycloak, Cloudflare, Traefik) **require real infrastructure**. Building and previewing the site **needs none**: only Node.js and pnpm.

## Layout

| Path | Content |
| --- | --- |
| `index.md` | Landing page |
| `guide/` | Installation, configuration, architecture, Proxmox, OpenBao, Traefik, Cloudflare, authentication, hardening |
| `user-guide/` | Setup wizard, dashboard, marketplace, services, backups, monitoring, settings |
| `operations/` | Backup and restore, migration, upgrading, troubleshooting |
| `api/` | API overview: authentication, providers, services |
| `hu/` | Hungarian translation of `guide/` and `user-guide/` |
| `.vitepress/config.ts` | Navigation, sidebars and locales |

## Prerequisites

- Node.js 22 (LTS; newer versions also work)
- pnpm 9 (`npm install -g pnpm@9`, or `corepack enable` where corepack is available)

## Reviewer quick start

```bash
git clone https://github.com/bozsikarmand/homelab-docs.git
cd homelab-docs
pnpm install --frozen-lockfile
pnpm build      # static site in .vitepress/dist/; fails on dead internal links
pnpm preview    # serves the built site, default http://localhost:4173
```

For live editing, run `pnpm dev` instead (default http://localhost:5173).

There are no unit tests in this repository. The build is the check: VitePress fails it on dead internal links. CI (`.github/workflows/ci.yml`) runs the same install and build on every push and pull request.

## Contributing

- A new page needs a sidebar entry in `.vitepress/config.ts`, separately for each locale.
- Keep `hu/` in step with the English `guide/` and `user-guide/` pages.
