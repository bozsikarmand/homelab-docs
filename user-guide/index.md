# User Guide Overview

This section covers the day-to-day use of the Homelab Orchestrator web interface. Whether you are deploying new services, monitoring health, or managing backups, this guide walks you through every feature.

## Navigating the UI

The web interface is organized with a sidebar navigation:

| Section | Description |
|---------|-------------|
| **Dashboard** | Server stats, recent jobs, quick actions |
| **Marketplace** | Browse and deploy services from the catalog |
| **Services** | Manage deployed services |
| **Monitoring** | Health checks, alerts, and metrics |
| **Backups** | Backup schedules and history |
| **Settings** | Platform configuration |

## Language Switching

The UI supports multiple languages. To change the language:

1. Click the language selector in the top navigation bar
2. Choose your preferred language:
   - **English** (default)
   - **Magyar** (Hungarian)

The language setting is persisted in your browser and applies immediately to all UI elements.

## Theme

The UI supports light and dark themes. Toggle the theme in **Settings > Appearance** or use the theme switcher in the navigation bar.

## Real-Time Updates

The UI uses WebSocket connections for real-time updates:

- **Service status** changes appear instantly
- **Job progress** is streamed live
- **Health check** results update automatically
- **Notifications** pop up in the sidebar bell icon

You do not need to refresh the page to see status changes.

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `/` | Focus search |
| `g d` | Go to Dashboard |
| `g m` | Go to Marketplace |
| `g s` | Go to Services |

## Pages in This Section

- [Setup Wizard](/user-guide/setup-wizard) — Initial platform configuration
- [Dashboard](/user-guide/dashboard) — Overview and stats
- [Marketplace](/user-guide/marketplace) — Deploy new services
- [Services](/user-guide/services) — Manage deployed services
- [Monitoring](/user-guide/monitoring) — Health checks and alerts
- [Backups](/user-guide/backups) — Backup management
- [Settings](/user-guide/settings) — Platform configuration
