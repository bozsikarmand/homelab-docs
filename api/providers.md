# API: Providers

Endpoints for managing infrastructure providers (Proxmox connections), testing connectivity, and querying available resources.

## Get Provider

Retrieve the current provider configuration.

```
GET /api/providers
```

**Response:** `200 OK`

```json
{
  "data": {
    "id": "clx...",
    "type": "proxmox",
    "host": "https://192.168.1.156:8006",
    "node": "tir",
    "tokenId": "terraform@pve!terraform-token",
    "sshHost": "192.168.1.156",
    "sshUser": "root",
    "configured": true,
    "lastTestedAt": "2026-04-04T12:00:00.000Z",
    "lastTestResult": "success"
  }
}
```

::: tip
Sensitive fields (token secret, SSH key path) are never returned in API responses.
:::

## Update Provider

Update the provider configuration.

```
PUT /api/providers
```

**Request Body:**

```json
{
  "host": "https://192.168.1.156:8006",
  "node": "tir",
  "tokenId": "terraform@pve!terraform-token",
  "tokenSecret": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
  "sshHost": "192.168.1.156",
  "sshUser": "root",
  "sshKeyPath": "~/.ssh/terraform-deploy"
}
```

**Response:** `200 OK`

```json
{
  "data": {
    "id": "clx...",
    "type": "proxmox",
    "host": "https://192.168.1.156:8006",
    "node": "tir",
    "configured": true
  },
  "message": "Provider configuration updated"
}
```

## Test Connection

Test the provider connection to verify credentials and accessibility.

```
POST /api/providers/test
```

**Request Body (optional):** If provided, tests with the supplied credentials instead of the stored ones.

```json
{
  "host": "https://192.168.1.156:8006",
  "node": "tir",
  "tokenId": "terraform@pve!terraform-token",
  "tokenSecret": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
}
```

**Response:** `200 OK`

```json
{
  "data": {
    "success": true,
    "version": "8.3.2",
    "node": {
      "name": "tir",
      "status": "online",
      "uptime": 864000
    },
    "checks": {
      "apiConnection": true,
      "nodeExists": true,
      "permissions": true,
      "storageAvailable": true
    }
  }
}
```

**Failed test response:** `200 OK`

```json
{
  "data": {
    "success": false,
    "checks": {
      "apiConnection": false,
      "nodeExists": false,
      "permissions": false,
      "storageAvailable": false
    },
    "error": "Connection refused: https://192.168.1.156:8006"
  }
}
```

::: tip
The test endpoint returns `200 OK` even if the test fails. Check the `success` field in the response to determine the result.
:::

## List Storage Pools

Get available storage pools on the Proxmox node.

```
GET /api/providers/storage
```

**Response:** `200 OK`

```json
{
  "data": [
    {
      "name": "local",
      "type": "dir",
      "content": ["iso", "snippets", "vztmpl"],
      "total": 107374182400,
      "used": 21474836480,
      "available": 85899345920
    },
    {
      "name": "local-lvm",
      "type": "lvmthin",
      "content": ["images", "rootdir"],
      "total": 429496729600,
      "used": 107374182400,
      "available": 322122547200
    }
  ]
}
```

## List VM Templates

Get available VM templates for cloning.

```
GET /api/providers/templates
```

**Response:** `200 OK`

```json
{
  "data": [
    {
      "vmid": 9000,
      "name": "ol9-cloud",
      "description": "Oracle Linux 9 Cloud Image",
      "disk": 10737418240,
      "memory": 2048
    }
  ]
}
```

## Get Node Stats

Get current resource usage for the Proxmox node.

```
GET /api/providers/stats
```

**Response:** `200 OK`

```json
{
  "data": {
    "cpu": {
      "cores": 8,
      "usage": 0.15
    },
    "memory": {
      "total": 34359738368,
      "used": 17179869184,
      "free": 17179869184
    },
    "storage": {
      "total": 536870912000,
      "used": 214748364800,
      "free": 322122547200
    },
    "uptime": 864000,
    "vmsRunning": 5,
    "vmsStopped": 1
    }
}
```

## List VMs

Get all VMs on the Proxmox node.

```
GET /api/providers/vms
```

**Response:** `200 OK`

```json
{
  "data": [
    {
      "vmid": 110,
      "name": "openbao",
      "status": "running",
      "cpu": 0.05,
      "memory": {
        "used": 536870912,
        "total": 2147483648
      },
      "uptime": 432000,
      "ipAddress": "192.168.100.110"
    }
  ]
}
```
