# Proxmox Setup

The Homelab Orchestrator uses Proxmox VE as its hypervisor. This guide covers creating the required user, API token, permissions, and network configuration.

## Create a Terraform User

Create a dedicated user for the Orchestrator to avoid using the root account:

```bash
# SSH into your Proxmox host
ssh root@your-proxmox-host

# Create the user
pveum user add terraform@pve

# Create an API token (privilege separation disabled)
pveum user token add terraform@pve terraform-token --privsep 0
```

::: warning Privilege Separation
The token **must** be created with `--privsep 0` (privilege separation disabled). With privilege separation enabled, the token gets its own limited permission set and cannot inherit the user's permissions, which prevents VM operations from working correctly.
:::

Save the token output — you will need the **Token ID** and **Secret** for configuration:

```
┌──────────────┬──────────────────────────────────────┐
│ key          │ value                                │
╞══════════════╪══════════════════════════════════════╡
│ full-tokenid │ terraform@pve!terraform-token        │
│ info         │ {"privsep":"0"}                      │
│ value        │ xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx │
└──────────────┴──────────────────────────────────────┘
```

## Assign Permissions

Grant the Terraform user the required permissions:

```bash
# Assign the PVEAdmin role at the root level
pveum aclmod / -user terraform@pve -role PVEAdmin
```

For a more restrictive setup, create a custom role:

```bash
# Create a custom role with only needed privileges
pveum role add TerraformOperator -privs \
  "VM.Allocate VM.Clone VM.Config.CDROM VM.Config.CPU VM.Config.Cloudinit \
   VM.Config.Disk VM.Config.HWType VM.Config.Memory VM.Config.Network \
   VM.Config.Options VM.Console VM.Migrate VM.Monitor VM.PowerMgmt \
   VM.Snapshot VM.Snapshot.Rollback VM.Audit \
   Datastore.AllocateSpace Datastore.AllocateTemplate Datastore.Audit \
   SDN.Use Sys.Audit Sys.Modify Pool.Audit"

# Assign the custom role
pveum aclmod / -user terraform@pve -role TerraformOperator
```

::: tip
The `VM.GuestAgent.Audit` permission may show a warning in some Proxmox versions. This is non-blocking and can be safely ignored.
:::

## Configure Storage

Ensure your storage pool supports VM disk images:

1. Open the Proxmox web UI at `https://your-proxmox-ip:8006`
2. Navigate to **Datacenter > Storage**
3. Verify you have a storage pool that supports **Disk image** and **ISO image** content types
4. Note the storage pool name (e.g., `local-lvm`, `local-zfs`) — you will need it in the provider configuration

### Recommended Storage Layout

| Storage | Content | Purpose |
|---------|---------|---------|
| `local` | ISO, Snippets, Templates | Cloud-init templates and ISOs |
| `local-lvm` | Disk images | VM disks |

## Network Configuration

### Create an Isolated Bridge

The Orchestrator deploys VMs on an isolated network to separate service traffic from your LAN. Create a new Linux bridge in Proxmox:

1. Navigate to **Node > Network**
2. Click **Create > Linux Bridge**
3. Configure:
   - **Name**: `vmbr1`
   - **IPv4/CIDR**: `192.168.100.1/24`
   - **Comment**: `Homelab isolated network`
4. Click **Create** and then **Apply Configuration**

::: warning
Do NOT assign a gateway to `vmbr1`. It is a local-only bridge. Outbound internet access for VMs is handled by NAT or routing on the Proxmox host.
:::

### Enable NAT for Internet Access

VMs on `vmbr1` need internet access to install packages. Configure NAT on the Proxmox host:

```bash
# Enable IP forwarding
echo 'net.ipv4.ip_forward = 1' >> /etc/sysctl.conf
sysctl -p

# Add NAT rule (replace vmbr0 with your WAN bridge)
iptables -t nat -A POSTROUTING -s 192.168.100.0/24 -o vmbr0 -j MASQUERADE

# Make persistent
apt install -y iptables-persistent
netfilter-persistent save
```

### Network Diagram

```
LAN (192.168.1.0/24) ──── vmbr0 ──── Proxmox Host
                                          │
                                        vmbr1 (192.168.100.1/24)
                                          │
                            ┌─────────────┼─────────────┐
                            │             │             │
                        OpenBao       Traefik        APEX
                       .100.110      .100.120      .100.130
```

## Upload Cloud Image Template

The Orchestrator uses Oracle Linux 9 cloud images. Download and create a template:

```bash
# Download OL9 cloud image
curl -fSL -o /var/lib/vz/template/qcow2/OL9-cloud.qcow2 \
  https://yum.oracle.com/templates/OracleLinux/OL9/u4/x86_64/OL9U4_x86_64-kvm-cloud-b253.qcow2

# Create a VM template (ID 9000)
qm create 9000 --name ol9-cloud --memory 2048 --cores 2 --net0 virtio,bridge=vmbr1
qm importdisk 9000 /var/lib/vz/template/qcow2/OL9-cloud.qcow2 local-lvm
qm set 9000 --scsihw virtio-scsi-pci --scsi0 local-lvm:vm-9000-disk-0
qm set 9000 --ide2 local-lvm:cloudinit
qm set 9000 --boot order=scsi0
qm set 9000 --serial0 socket --vga serial0
qm template 9000
```

::: danger Disk Size
OL9 cloud images require at minimum **40 GB** of disk space. Deploying with only 20 GB will cause package installations to fail silently.
:::

## SSH Key Setup

Generate a dedicated SSH key for Terraform provisioning:

```bash
ssh-keygen -t ed25519 -f ~/.ssh/terraform-deploy -N "" -C "terraform-deploy"
```

The public key will be injected into VMs via cloud-init. The private key path is configured in your `.env` as `PVE_SSH_KEY_PATH`.

## Verify Setup

Test the API connection from your workstation:

```bash
# Test API token
curl -sk "https://your-proxmox-ip:8006/api2/json/version" \
  -H "Authorization: PVEAPIToken=terraform@pve!terraform-token=YOUR-TOKEN-SECRET"
```

You should receive a JSON response with version information.

## Next Steps

- [Configuration](/guide/configuration) — Set Proxmox variables in .env
- [Cloudflare Integration](/guide/cloudflare) — Set up external access
- [First Deploy](/guide/first-deploy) — Deploy your first service
