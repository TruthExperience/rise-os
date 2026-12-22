# Phase 1 — Infrastructure: Oracle 4-node VPS mesh + Supabase schema

## Goal

From the PitBoss Overview phased build plan:

- **Build:** Oracle VPS mesh + Supabase schema
- **QA gate:** 4 nodes live, DB responding
- Every phase also passes six QA gates: Functional, Secure, Synced,
  Performant, Commissioner-verified, Mobile.

## What this repository now provides

| Part | Where |
| --- | --- |
| Node registry + QA sign-off tables | `supabase/migrations/20261222_01_infra_mesh_and_qa.sql` |
| Heartbeat endpoint (`POST`, Bearer secret) | `src/app/api/pitboss/infra/heartbeat/route.ts` |
| Public health endpoint (DB + mesh) | `src/app/api/pitboss/infra/health/route.ts` |
| Admin node status API | `src/app/api/pitboss/infra/status/route.ts` |
| QA tracker API | `src/app/api/pitboss/qa/route.ts` |
| Admin infrastructure page | `/pitboss/admin/infrastructure` |
| Admin QA sign-off page | `/pitboss/admin/qa` |
| Node heartbeat agent | `scripts/oracle-mesh-agent.mjs` |
| Node installer | `scripts/oracle-mesh-setup.sh` |
| Agent systemd unit | `scripts/oracle-mesh-agent.service` |

## Mesh layout

Use four Oracle Cloud Always Free VMs. Example ids:

| Node id | Role | Purpose |
| --- | --- | --- |
| `oracle-core-1` | `core` | Primary control node |
| `oracle-standby-1` | `standby` | Warm standby. Becomes `activeCore` if no core node is live |
| `oracle-edge-1` | `edge` | Telemetry edge node (run the UDP forwarder here) |
| `oracle-edge-2` | `edge` | Telemetry edge node (second forwarder / failover) |

A node is **online** when its last heartbeat is 90 seconds old or less,
**stale** up to 5 minutes, and **offline** after that. The mesh is healthy
when 4 nodes are online; quorum is 3 online nodes.

## 1. Create the Oracle account and 4 VPS instances

### Option A — OCI CLI script

Save your Oracle API credentials in project Secrets: `OCI_CLI_USER`,
`OCI_CLI_TENANCY`, `OCI_CLI_FINGERPRINT`, `OCI_CLI_REGION`,
`OCI_CLI_KEY_CONTENT` and `OCI_CLI_COMPARTMENT_ID`. Then run:

```bash
bash scripts/oracle-mesh-provision.sh
```

The script creates (or reuses) the VCN, Internet Gateway, public subnet,
security list (TCP 22, UDP 20777, UDP 20778, UDP 30000-39999) and the four
VMs: two `VM.Standard.E2.1.Micro` for core and standby, two
`VM.Standard.A1.Flex` (1 OCPU / 6 GB) for the edge nodes. It retries other
availability domains only on capacity errors, generates `~/.ssh/pitboss_mesh`
when no SSH key is set, prints the public IPs and the exact setup commands.
It is safe to re-run and never deletes anything. See `--help` for overrides.

SSH (TCP 22) is not open to the internet. The script allows SSH only from your
current public IP (`/32`) by default, or from `SSH_ALLOWED_CIDR` if you set it.
Opening SSH to `0.0.0.0/0` also requires `ALLOW_OPEN_SSH=1`. On a re-run the
script updates the security list to the current SSH CIDR. Telemetry UDP ports
stay open to all sources.

### Option B — Oracle console

1. Sign in at `cloud.oracle.com` and open **Compute → Instances → Create instance**.
2. Image: Ubuntu 22.04/24.04 LTS or Oracle Linux 8/9. Shape: an Always Free shape
   (`VM.Standard.E2.1.Micro` or `VM.Standard.A1.Flex` with 1 OCPU / 6 GB or less).
   Pick the aarch64 image for A1.Flex and the x86_64 image for E2.1.Micro.
3. Add your SSH public key. Create four instances, one in each role above.
4. For the two **edge** nodes, open these UDP ports in the VCN security list
   (Subnet → Security List → Add Ingress Rule):
   - UDP `20777` (raw telemetry)
   - UDP `20778` (PC relay)
   - UDP `30000-39999` (per-driver ports)
5. Note the public IP of each instance.

## 2. Set the server secrets and env vars

On the Vercel project (`rise-os` → Settings → Environment Variables):

| Name | Value |
| --- | --- |
| `INFRA_HEARTBEAT_SECRET` | Long random string. Required by the heartbeat endpoint. |
| `PITBOSS_ADMIN_DISCORD_IDS` | Optional comma-separated Discord ids that can open the platform pages (QA, infrastructure, authentication). If set, only these ids get access. If unset, only league owners (`is_owner = true`) get access. |

Generate a secret locally:

```bash
openssl rand -hex 32
```

## 3. Install the agent on each VM

Copy or clone this repository on the VM, then run as root:

```bash
sudo NODE_ID=oracle-core-1 NODE_ROLE=core NODE_NAME="Oracle Core 1" \
  NODE_REGION=uk-london-1 PITBOSS_HEARTBEAT_SECRET='<same secret as Vercel>' \
  bash scripts/oracle-mesh-setup.sh
```

Repeat for `oracle-standby-1` (`standby`), `oracle-edge-1` (`edge`) and
`oracle-edge-2` (`edge`).

The installer:

- installs Node 20, curl and git when missing (apt or dnf/yum), and opens the
  telemetry UDP ports in firewalld on edge nodes when firewalld is active;
- creates the `pitboss` user and clones the repo to `/opt/rise-os`;
- writes `/etc/pitboss-mesh.env` with mode `600`;
- installs and starts `pitboss-mesh-agent.service` (heartbeat every 30s).

For the edge nodes, also install the UDP forwarder from
`telemetry-forwarder/README.md` and set `TELEMETRY_FORWARDER_ACTIVE=1` in
`/etc/pitboss-mesh.env` so the node reports it in metadata.

## 4. Verify

```bash
curl -s https://rise-os-gules.vercel.app/api/pitboss/infra/health
```

The response has:

- `db.ok: true` and `db.latencyMs` — database is responding;
- `mesh.live: 4`, `mesh.expected: 4`, `mesh.healthy: true` — 4 nodes live.

Platform owner pages (hidden from other users):

- `/pitboss/admin/infrastructure` — node table, heartbeat ages, DB latency.
- `/pitboss/admin/qa` — QA gates and phase sign-off.

Only the platform owner can open these pages. If `PITBOSS_ADMIN_DISCORD_IDS` is
set, access is limited to those Discord ids. Otherwise only league owners
(`is_owner = true`) get access. Other signed-in users get a 404, and the
platform links are hidden on `/pitboss/admin`.

## 5. QA sign-off for Phase 1

Open `/pitboss/admin/qa`, select **Phase 1 — Infrastructure**, and mark the
six gates:

| Gate | What to check |
| --- | --- |
| Functional | All 4 nodes show online in `/pitboss/admin/infrastructure`; heartbeat agent restarts after reboot. |
| Secure | `POST /api/pitboss/infra/heartbeat` returns 401 without the secret; `/api/pitboss/infra/status` and `/api/pitboss/qa` return 401/403 for non-admins; `/api/pitboss/infra/health` exposes no IPs or secret data. |
| Synced | Last heartbeat ages are under 90 seconds on all 4 nodes; DB health check passes. |
| Performant | DB health latency is low (under 500 ms); heartbeat endpoint responds quickly. |
| Commissioner-verified | Commissioner confirms the QA gate "4 nodes live, DB responding". |
| Mobile | `/pitboss/admin/infrastructure` and `/pitboss/admin/qa` work on a phone-width screen. |

**Sign off** is blocked unless all six gates are `pass`, four nodes are live
and the database check passes. The sign-off stores who signed off and when in
`pitboss.qa_signoffs`.

## Automated tests

```bash
npm run test:infra
```

Tests cover mesh health/status rules, failover selection, QA gate normalization
and the sign-off readiness rules (including the 4-live-nodes block).
