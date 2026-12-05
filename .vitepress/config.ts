import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'Homelab Orchestrator',
  description: 'Infrastructure orchestration platform for self-hosted environments',

  // Repository files that are not documentation pages (audit/ and CLAUDE.md
  // stay local and untracked; never render them into the site).
  srcExclude: ['README.md', 'CLAUDE.md', 'audit/**'],

  locales: {
    root: {
      label: 'English',
      lang: 'en',
      themeConfig: {
        nav: [
          { text: 'Guide', link: '/guide/' },
          { text: 'User Guide', link: '/user-guide/' },
          { text: 'Operations', link: '/operations/' },
          { text: 'API', link: '/api/' },
        ],
        sidebar: {
          '/guide/': [
            {
              text: 'Getting Started',
              items: [
                { text: 'Introduction', link: '/guide/' },
                { text: 'Architecture', link: '/guide/architecture' },
                { text: 'Installation', link: '/guide/installation' },
                { text: 'Configuration', link: '/guide/configuration' },
                { text: 'First Deploy', link: '/guide/first-deploy' },
              ],
            },
            {
              text: 'Infrastructure',
              items: [
                { text: 'Proxmox Setup', link: '/guide/proxmox' },
                { text: 'Cloudflare Integration', link: '/guide/cloudflare' },
                { text: 'OpenBao Secrets', link: '/guide/openbao' },
                { text: 'Traefik Reverse Proxy', link: '/guide/traefik' },
              ],
            },
            {
              text: 'Security',
              items: [
                { text: 'Authentication', link: '/guide/authentication' },
                { text: 'Hardening', link: '/guide/hardening' },
                { text: 'Network Security', link: '/guide/network-security' },
              ],
            },
          ],
          '/user-guide/': [
            {
              text: 'User Guide',
              items: [
                { text: 'Overview', link: '/user-guide/' },
                { text: 'Setup Wizard', link: '/user-guide/setup-wizard' },
                { text: 'Dashboard', link: '/user-guide/dashboard' },
                { text: 'Marketplace', link: '/user-guide/marketplace' },
                { text: 'Services', link: '/user-guide/services' },
                { text: 'Monitoring', link: '/user-guide/monitoring' },
                { text: 'Backups', link: '/user-guide/backups' },
                { text: 'Settings', link: '/user-guide/settings' },
              ],
            },
          ],
          '/operations/': [
            {
              text: 'Operations',
              items: [
                { text: 'Overview', link: '/operations/' },
                { text: 'VM Migration', link: '/operations/migration' },
                { text: 'Backup & Restore', link: '/operations/backup-restore' },
                { text: 'Upgrading', link: '/operations/upgrading' },
                { text: 'Troubleshooting', link: '/operations/troubleshooting' },
              ],
            },
          ],
          '/api/': [
            {
              text: 'API Reference',
              items: [
                { text: 'Overview', link: '/api/' },
                { text: 'Authentication', link: '/api/authentication' },
                { text: 'Services', link: '/api/services' },
                { text: 'Providers', link: '/api/providers' },
              ],
            },
          ],
        },
      },
    },
    hu: {
      label: 'Magyar',
      lang: 'hu',
      link: '/hu/',
      themeConfig: {
        nav: [
          { text: 'Útmutató', link: '/hu/guide/' },
          { text: 'Felhasználói kézikönyv', link: '/hu/user-guide/' },
          { text: 'Üzemeltetés', link: '/hu/operations/' },
        ],
        sidebar: {
          '/hu/guide/': [
            {
              text: 'Kezdeti lépések',
              items: [
                { text: 'Bevezetés', link: '/hu/guide/' },
                { text: 'Architektúra', link: '/hu/guide/architecture' },
                { text: 'Telepítés', link: '/hu/guide/installation' },
                { text: 'Konfiguráció', link: '/hu/guide/configuration' },
              ],
            },
          ],
          '/hu/user-guide/': [
            {
              text: 'Felhasználói kézikönyv',
              items: [
                { text: 'Áttekintés', link: '/hu/user-guide/' },
                { text: 'Beállítási varázsló', link: '/hu/user-guide/setup-wizard' },
                { text: 'Piactér', link: '/hu/user-guide/marketplace' },
              ],
            },
          ],
        },
      },
    },
  },

  themeConfig: {
    logo: '/logo.svg',
    socialLinks: [
      { icon: 'github', link: 'https://github.com/bozsikarmand/homelab-orchestrator' },
    ],
    footer: {
      message: 'Released under the MIT License.',
    },
    search: {
      provider: 'local',
    },
  },
})
