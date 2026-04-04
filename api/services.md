# API: Services

Endpoints for managing deployed services, including CRUD operations, deployment, destruction, and credential retrieval.

## List Services

Retrieve all deployed services with optional filtering.

```
GET /api/services
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `status` | string | Filter by status (RUNNING, DEPLOYING, FAILED, etc.) |
| `type` | string | Filter by service type (openbao, traefik, keycloak, etc.) |
| `page` | number | Page number (default: 1) |
| `pageSize` | number | Items per page (default: 20) |

**Response:** `200 OK`

```json
{
  "data": [
    {
      "id": "clx...",
      "name": "OpenBao",
      "type": "openbao",
      "status": "RUNNING",
      "ipAddress": "192.168.100.110",
      "config": {
        "cores": 2,
        "memory": 2048,
        "disk": 40
      },
      "createdAt": "2026-01-01T00:00:00.000Z",
      "updatedAt": "2026-04-04T12:00:00.000Z"
    }
  ],
  "meta": {
    "total": 5,
    "page": 1,
    "pageSize": 20
  }
}
```

## Get Service

Retrieve a single service by ID.

```
GET /api/services/:id
```

**Response:** `200 OK`

```json
{
  "data": {
    "id": "clx...",
    "name": "OpenBao",
    "type": "openbao",
    "status": "RUNNING",
    "ipAddress": "192.168.100.110",
    "vmId": 110,
    "config": {
      "cores": 2,
      "memory": 2048,
      "disk": 40,
      "storagePool": "local-lvm"
    },
    "resources": {
      "cpuUsage": 12.5,
      "memoryUsed": 512,
      "memoryTotal": 2048,
      "diskUsed": 8.2,
      "diskTotal": 40
    },
    "createdAt": "2026-01-01T00:00:00.000Z",
    "updatedAt": "2026-04-04T12:00:00.000Z"
  }
}
```

## Deploy Service

Create and deploy a new service. This creates a database record and enqueues a deployment job.

```
POST /api/services
```

**Request Body:**

```json
{
  "name": "Keycloak",
  "type": "keycloak",
  "ipAddress": "192.168.100.150",
  "config": {
    "cores": 2,
    "memory": 4096,
    "disk": 40,
    "storagePool": "local-lvm",
    "advanced": {
      "adminUsername": "admin",
      "realmName": "homelab"
    }
  }
}
```

**Response:** `201 Created`

```json
{
  "data": {
    "id": "clx...",
    "name": "Keycloak",
    "type": "keycloak",
    "status": "QUEUING",
    "ipAddress": "192.168.100.150",
    "jobId": "job-uuid"
  },
  "message": "Service deployment queued"
}
```

The `jobId` can be used to track deployment progress via WebSocket or polling.

### Available Service Types

| Type | Service |
|------|---------|
| `openbao` | OpenBao secret management |
| `traefik` | Traefik reverse proxy |
| `keycloak` | Keycloak identity management |
| `prometheus` | Prometheus monitoring |
| `apex-db` | Oracle APEX database |
| `apex-web` | Oracle APEX web tier |
| `minecraft` | Minecraft server |
| `valheim` | Valheim server |

## Update Service

Update a service's configuration. Only metadata fields can be updated — resource changes require redeployment.

```
PATCH /api/services/:id
```

**Request Body:**

```json
{
  "name": "Keycloak Production"
}
```

**Response:** `200 OK`

```json
{
  "data": {
    "id": "clx...",
    "name": "Keycloak Production",
    "type": "keycloak",
    "status": "RUNNING"
  }
}
```

## Destroy Service

Destroy a service and its associated VM. This enqueues a destruction job that runs `tofu destroy`.

```
DELETE /api/services/:id
```

**Response:** `200 OK`

```json
{
  "data": {
    "id": "clx...",
    "status": "DESTROYING",
    "jobId": "job-uuid"
  },
  "message": "Service destruction queued"
}
```

::: danger
This permanently deletes the VM and all its data. The operation cannot be undone.
:::

## Get Service Credentials

Retrieve the auto-generated credentials for a service.

```
GET /api/services/:id/credentials
```

**Response:** `200 OK`

```json
{
  "data": {
    "url": "https://keycloak.your-domain.com",
    "adminUrl": "https://keycloak.your-domain.com/admin",
    "username": "admin",
    "password": "auto-generated-password",
    "additionalCredentials": {
      "databaseUrl": "postgresql://keycloak:db-password@192.168.100.150:5432/keycloak"
    }
  }
}
```

::: warning
Credentials are decrypted on demand. Avoid logging or caching this response.
:::

## Get Service Jobs

List all jobs for a specific service.

```
GET /api/services/:id/jobs
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `status` | string | Filter by job status |
| `type` | string | Filter by job type (deploy, destroy) |
| `page` | number | Page number |
| `pageSize` | number | Items per page |

**Response:** `200 OK`

```json
{
  "data": [
    {
      "id": "job-uuid",
      "type": "deploy",
      "status": "completed",
      "duration": 245000,
      "logs": "Initializing OpenTofu...\n...",
      "createdAt": "2026-01-01T00:00:00.000Z",
      "completedAt": "2026-01-01T00:04:05.000Z"
    }
  ]
}
```

## Service Actions

### Stop VM

```
POST /api/services/:id/stop
```

**Response:** `200 OK`

### Start VM

```
POST /api/services/:id/start
```

**Response:** `200 OK`

### Restart VM

```
POST /api/services/:id/restart
```

**Response:** `200 OK`
