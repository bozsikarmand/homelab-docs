# API Overview

The Homelab Orchestrator exposes a REST API for all platform operations. The web UI is built entirely on this API, so anything you can do in the UI can also be done programmatically.

## Base URL

```
http://localhost:4000/api
```

In production with Traefik and Cloudflare:

```
https://orchestrator.your-domain.com/api
```

## Authentication

All API endpoints (except login and register) require authentication. Two methods are supported:

### Bearer Token

Include the JWT access token in the `Authorization` header:

```bash
curl -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  http://localhost:4000/api/services
```

### API Key

Include an API key in the `X-API-Key` header:

```bash
curl -H "X-API-Key: YOUR_API_KEY" \
  http://localhost:4000/api/services
```

See [API Authentication](/api/authentication) for details on obtaining tokens and creating API keys.

## Request Format

- **Content-Type**: `application/json` for all request bodies
- **Method**: Standard REST verbs (GET, POST, PUT, PATCH, DELETE)
- **URL Parameters**: Resource IDs in the URL path (e.g., `/api/services/:id`)
- **Query Parameters**: Filtering, pagination, and sorting

## Response Format

All responses are JSON with a consistent structure:

### Success Response

```json
{
  "data": { ... },
  "message": "Operation completed successfully"
}
```

### List Response

```json
{
  "data": [ ... ],
  "meta": {
    "total": 42,
    "page": 1,
    "pageSize": 20
  }
}
```

### Error Response

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input",
    "details": [
      { "field": "name", "message": "Name is required" }
    ]
  }
}
```

## HTTP Status Codes

| Code | Meaning |
|------|---------|
| `200` | Success |
| `201` | Resource created |
| `204` | Success with no content (delete) |
| `400` | Bad request (validation error) |
| `401` | Unauthorized (missing or invalid token) |
| `403` | Forbidden (insufficient permissions) |
| `404` | Resource not found |
| `409` | Conflict (duplicate resource) |
| `429` | Too many requests (rate limited) |
| `500` | Internal server error |

## Rate Limiting

The API enforces rate limits per IP address:

| Endpoint Group | Limit |
|---------------|-------|
| Authentication (`/auth/*`) | 5-10 req/min |
| General API | 100 req/min |

Rate limit headers are included in responses:

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1712234400
```

## WebSocket

Real-time updates are available via WebSocket:

```javascript
const ws = new WebSocket('ws://localhost:4000/ws');

ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  console.log(data.type, data.payload);
};
```

Event types:

| Type | Description |
|------|-------------|
| `service:status` | Service status changed |
| `job:progress` | Job progress update |
| `job:complete` | Job finished |
| `health:update` | Health check result |
| `alert:trigger` | Alert rule triggered |
| `notification` | General notification |

## Health Check Endpoint

```bash
GET /health
```

Returns platform health status (no authentication required):

```json
{
  "status": "ok",
  "version": "1.0.0",
  "uptime": 86400,
  "database": "connected",
  "redis": "connected"
}
```

## API Sections

- [Authentication](/api/authentication) — Login, register, refresh, API keys
- [Services](/api/services) — CRUD, deploy, destroy, credentials
- [Providers](/api/providers) — Provider management and connection testing
