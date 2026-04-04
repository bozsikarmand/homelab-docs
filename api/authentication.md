# API: Authentication

Endpoints for user authentication, token management, and API key operations.

## Register

Create a new user account. Only available during initial setup (before the first user is created) or when invitations are enabled.

```
POST /api/auth/register
```

**Request Body:**

```json
{
  "username": "admin",
  "email": "admin@your-domain.com",
  "password": "your-secure-password"
}
```

**Response:** `201 Created`

```json
{
  "data": {
    "user": {
      "id": "clx...",
      "username": "admin",
      "email": "admin@your-domain.com"
    },
    "accessToken": "eyJhbG..."
  }
}
```

The refresh token is set as an HTTP-only cookie.

::: warning
The password is validated against the HIBP database. If the password has appeared in a data breach, a `400` error is returned.
:::

## Login

Authenticate with username/email and password.

```
POST /api/auth/login
```

**Request Body:**

```json
{
  "username": "admin",
  "password": "your-password"
}
```

**Response:** `200 OK`

```json
{
  "data": {
    "user": {
      "id": "clx...",
      "username": "admin",
      "email": "admin@your-domain.com"
    },
    "accessToken": "eyJhbG..."
  }
}
```

**Rate limit:** 5 requests per minute.

## Refresh Token

Exchange a refresh token for a new access token and refresh token pair.

```
POST /api/auth/refresh
```

The refresh token is read from the HTTP-only cookie. No request body is needed.

**Response:** `200 OK`

```json
{
  "data": {
    "accessToken": "eyJhbG..."
  }
}
```

A new refresh token cookie is set. The old refresh token is invalidated (rotation).

**Rate limit:** 10 requests per minute.

## Logout

Invalidate the current session and refresh token.

```
POST /api/auth/logout
```

**Headers:**
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Response:** `204 No Content`

The refresh token cookie is cleared and the token is invalidated server-side.

## Keycloak Token Exchange

Exchange a Keycloak authorization code for Orchestrator tokens. Used by the web UI during the OIDC login flow.

```
POST /api/auth/keycloak/exchange
```

**Request Body:**

```json
{
  "code": "keycloak-authorization-code",
  "redirectUri": "https://orchestrator.your-domain.com/auth/callback"
}
```

**Response:** `200 OK`

```json
{
  "data": {
    "user": {
      "id": "clx...",
      "username": "admin",
      "email": "admin@your-domain.com",
      "keycloakId": "kc-uuid"
    },
    "accessToken": "eyJhbG..."
  }
}
```

## Get Current User

Retrieve the authenticated user's profile.

```
GET /api/auth/me
```

**Headers:**
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Response:** `200 OK`

```json
{
  "data": {
    "id": "clx...",
    "username": "admin",
    "email": "admin@your-domain.com",
    "createdAt": "2026-01-01T00:00:00.000Z"
  }
}
```

## API Keys

### List API Keys

```
GET /api/auth/api-keys
```

**Response:** `200 OK`

```json
{
  "data": [
    {
      "id": "clx...",
      "name": "CI/CD Pipeline",
      "lastUsedAt": "2026-04-04T12:00:00.000Z",
      "expiresAt": "2026-12-31T23:59:59.000Z",
      "createdAt": "2026-01-01T00:00:00.000Z"
    }
  ]
}
```

### Create API Key

```
POST /api/auth/api-keys
```

**Request Body:**

```json
{
  "name": "CI/CD Pipeline",
  "expiresAt": "2026-12-31T23:59:59.000Z"
}
```

**Response:** `201 Created`

```json
{
  "data": {
    "id": "clx...",
    "name": "CI/CD Pipeline",
    "key": "hlo_xxxxxxxxxxxxxxxxxxxxxxxxxxxx",
    "expiresAt": "2026-12-31T23:59:59.000Z"
  }
}
```

::: danger
The `key` value is only returned once at creation time. Store it securely.
:::

### Revoke API Key

```
DELETE /api/auth/api-keys/:id
```

**Response:** `204 No Content`
