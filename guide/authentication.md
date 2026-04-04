# Authentication

The Homelab Orchestrator supports two authentication modes: **bootstrap JWT** for initial setup and **Keycloak OIDC** for production use. This page explains both modes and how to transition between them.

## Authentication Flow Overview

```
┌──────────────┐     ┌───────────────────┐     ┌──────────────┐
│   Web UI     │────▶│  Orchestrator API  │────▶│  Keycloak    │
│              │     │                    │     │  (OIDC)      │
│  Login Form  │     │  JWT Validation    │     │              │
│  or          │     │  Session Mgmt      │     │  MFA         │
│  Keycloak    │     │  Token Refresh     │     │  User Mgmt   │
│  Redirect    │     │                    │     │              │
└──────────────┘     └───────────────────┘     └──────────────┘
```

## Bootstrap JWT Authentication

When the Orchestrator is first installed, it uses its own JWT-based authentication. This is the default mode before Keycloak is deployed.

### How It Works

1. User registers or logs in with email and password
2. The API validates credentials against the database (bcrypt-hashed passwords)
3. On success, the API issues:
   - **Access token** — Short-lived JWT (15 minutes)
   - **Refresh token** — Long-lived token (7 days) stored as an HTTP-only cookie
4. The access token is sent in the `Authorization: Bearer` header for API requests
5. When the access token expires, the client uses the refresh token to obtain a new pair

### Token Security

- Access tokens are signed with `JWT_SECRET` using HS256
- Refresh tokens are **hashed with SHA-256** before storage in the database
- Refresh tokens are rotated on each use (rotation invalidates the old token)
- The password is checked against [HIBP](https://haveibeenpwned.com/) during registration

::: warning
Bootstrap authentication is intended for initial setup only. For production use, deploy Keycloak and switch to OIDC authentication.
:::

## Keycloak OIDC Authentication

After deploying Keycloak through the marketplace, you can switch to OpenID Connect authentication for enterprise-grade identity management.

### What Keycloak Provides

- **Single Sign-On (SSO)** — One login for all homelab services
- **Multi-Factor Authentication (MFA)** — TOTP, WebAuthn, SMS
- **User Federation** — LDAP, Active Directory
- **Social Login** — GitHub, Google, etc.
- **Session Management** — Centralized session control
- **Brute Force Protection** — Account lockout after failed attempts

### Setup Steps

1. Deploy Keycloak from the Marketplace
2. Access the Keycloak admin console
3. Create a realm (e.g., `homelab`)
4. Create a client:
   - **Client ID**: `orchestrator`
   - **Client Protocol**: `openid-connect`
   - **Access Type**: `confidential`
   - **Valid Redirect URIs**: `https://orchestrator.your-domain.com/*`
5. Copy the client secret from the **Credentials** tab
6. Configure the Orchestrator:
   ```bash
   KEYCLOAK_URL=https://keycloak.your-domain.com
   KEYCLOAK_REALM=homelab
   KEYCLOAK_CLIENT_ID=orchestrator
   KEYCLOAK_CLIENT_SECRET=your-client-secret
   ```
7. In **Settings > Authentication**, switch from Bootstrap to Keycloak

### Token Exchange

When using Keycloak, the authentication flow changes:

1. User is redirected to Keycloak's login page
2. After successful login, Keycloak redirects back with an authorization code
3. The Orchestrator API exchanges the code for Keycloak tokens
4. The API validates the Keycloak ID token and issues its own session tokens
5. Subsequent API calls are validated against the Orchestrator's JWT

This hybrid approach allows the Orchestrator to maintain its own session management while delegating authentication to Keycloak.

## Session Management

### Active Sessions

Users can view their active sessions in the UI:

- Browser/device information
- Last activity timestamp
- IP address
- Option to revoke individual sessions

### Session Expiry

| Token | Lifetime | Renewable |
|-------|----------|-----------|
| Access token | 15 minutes | Via refresh token |
| Refresh token | 7 days | Rotated on use |
| Keycloak session | Configurable | Via Keycloak settings |

### API Keys

For programmatic access (CI/CD, scripts), create API keys:

1. Go to **Settings > API Keys**
2. Click **Create Key**
3. Set a name and optional expiry
4. Copy the key — it will not be shown again

API keys are sent in the `X-API-Key` header and bypass the JWT flow.

## Multi-Factor Authentication

When using Keycloak, MFA is configured in the Keycloak admin console:

1. Navigate to **Authentication > Required Actions**
2. Enable **Configure OTP** as a default action
3. Users will be prompted to set up TOTP on next login

Supported MFA methods:

- **TOTP** — Google Authenticator, Authy, etc.
- **WebAuthn** — Hardware security keys (YubiKey, etc.)
- **Recovery Codes** — One-time backup codes

## Troubleshooting

### "Invalid credentials" with correct password

- Clear browser cookies and try again
- Check that the user exists in the database
- Verify `JWT_SECRET` has not changed (this invalidates all tokens)

### Keycloak redirect loop

- Verify `KEYCLOAK_URL` is reachable from both the browser and the API server
- Check that the redirect URI in Keycloak matches your Orchestrator URL exactly
- Ensure the Keycloak realm name is correct

### Token refresh fails

- The refresh token may have been rotated by another session
- The refresh token may have expired (7 days)
- Log out and log in again

## Next Steps

- [Hardening](/guide/hardening) — Security best practices
- [Cloudflare Integration](/guide/cloudflare) — Edge authentication with Access
- [API Authentication](/api/authentication) — API endpoint reference
