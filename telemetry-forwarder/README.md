# PitBoss telemetry forwarder — Azure VM setup

The forwarder in `src/lib/pitboss/telemetry-capture/forwarder.ts` needs a persistent UDP
socket, so it cannot run on Vercel. This folder is the VM side of the pipeline: an Azure
free-tier VM that receives F1 UDP packets and batch-POSTs them to
`/api/pitboss/telemetry/ingest` on the deployed app.

```
game console/PC --UDP--> Azure VM :20777 / :20778 / :30000-39999
                              |
                              +--HTTPS POST (Bearer TELEMETRY_INGEST_SECRET)--> rise-os-gules.vercel.app
```

## Before you start

Two things must already be true, or the VM will run but ingest nothing:

1. `TELEMETRY_INGEST_SECRET` is set on the Vercel project (it is, on the current
   production deployment). Copy that same value onto the VM.
2. At least one driver holds a port. A steward of that driver's league clicks **Assign**
   on `/pitboss/telemetry`, which writes a `pitboss.telemetry_tokens` row with a
   `udp_port`. The forwarder polls `GET /api/pitboss/telemetry/ingest` every 60s and opens
   a socket for each port it finds, so a driver assigned while the VM is running is picked
   up within a minute; with no assignments it only listens on the raw/relay ports.

## 1. Create the VM

Free-account allowance: 750 hours/month each of `B1s`, `B2pts v2` and `B2ats v2` for 12
months (750h covers a 31-day month, 744h). `B1s` = 1 vCPU, 1 GB RAM, which runs the
forwarder (roughly 200 MB) comfortably.

Portals steps: **Virtual machines → Create**, then:

| Field | Value |
| --- | --- |
| Image | Ubuntu 22.04 LTS (or 24.04) |
| Size | `Standard_B1s` |
| Authentication | SSH public key |
| Inbound ports | SSH (22) |
| Public IP | yes — drivers send UDP to it |

Or with the Azure CLI (see `azure-provision.sh`):

```
az group create -n rise-telemetry -l eastus
az vm create -n pitboss-telemetry -g rise-telemetry \
  --image Ubuntu2204 --size Standard_B1s \
  --admin-username pitboss --generate-ssh-keys
```

## 2. Open the UDP ports

Both the NSG and the guest firewall have to allow them. NSG first:

```
RG=rise-telemetry; VM=pitboss-telemetry
az vm open-port -g $RG -n $VM --port 20777 --priority 1010 --protocol UDP
az vm open-port -g $RG -n $VM --port 20778 --priority 1020 --protocol UDP
az vm open-port -g $RG -n $VM --port 30000-39999 --priority 1030 --protocol UDP
```

Then inside the VM (`ufw` is inactive on stock Ubuntu images, so this is belt-and-braces):

```
sudo ufw allow 20777/udp
sudo ufw allow 20778/udp
sudo ufw allow 30000:39999/udp
sudo ufw --force enable
```

## 3. Install Node, tsx and the code

```
sudo apt-get update
sudo apt-get install -y nodejs npm git
sudo npm install -g tsx@4
```

Node 18 from the distro repo is enough for the forwarder (it only uses `node:dgram`,
`fetch` and `AbortSignal.timeout`, all present from 18). If `sudo apt-get install -y nodejs` gives
you Node 12, install Node 20 from NodeSource instead:

```
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

Get the code onto the VM — either clone (private repo, so use a deploy key or PAT):

```
sudo git clone https://github.com/TruthExperience/rise-os.git /opt/rise-os
```

or copy just the pieces the forwarder needs from your workstation:

```
rsync -av --relative \
  src/lib/pitboss/telemetry-capture \
  package.json tsconfig.json \
  pitboss-telemetry@<vm-ip>:/tmp/rise-os/
```

The capture folder imports only its siblings and Node builtins, so this subset is
self-contained.

## 4. Configure

```
sudo cp telemetry-forwarder/pitboss-telemetry.env.example /etc/pitboss-telemetry.env
sudo chmod 600 /etc/pitboss-telemetry.env
sudo nano /etc/pitboss-telemetry.env
```

Set at minimum:

```
INGEST_URL=https://rise-os-gules.vercel.app/api/pitboss/telemetry/ingest
INGEST_SECRET=<the TELEMETRY_INGEST_SECRET value from Vercel>
```

Optional: `PITBOSS_UDP_PORT` (raw port, default 20777), `PITBOSS_RELAY_PORT` (PC relay,
default 20778), `IP_TOKEN_MAP` (`{"<driver-ip>":"<driver-token>"}` for raw-port mode only).

## 5. Run it under systemd

```
sudo useradd --system --home /var/lib/pitboss-telemetry --shell /usr/sbin/nologin pitboss
sudo mkdir -p /var/lib/pitboss-telemetry && sudo chown pitboss: /var/lib/pitboss-telemetry
sudo chown -R pitboss: /opt/rise-os
sudo cp telemetry-forwarder/pitboss-telemetry.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now pitboss-telemetry
```

## 6. Verify

```
sudo journalctl -u pitboss-telemetry -f
```

A healthy start logs `[fwd] listening UDP 20777` and `[fwd] listening UDP 20778`, then a
stats line every 30s:

```
[fwd] rx=0 bad=0 sent=0 dropped=0 queued=0 sources=0 ports=0
```

- `rx` climbing — packets are arriving.
- `rx` climbing but `sent` stuck at 0 — nothing is being enqueued; check the source port
  is an assigned `udp_port` in `pitboss.telemetry_tokens`.
- `bad` climbing — packet size mismatch (wrong F1 game year, or a firewall/proxy mangling
  UDP); check the game's telemetry format setting.
- `ports` > 0 — token rows exist and sockets are open per driver.
- `ingest failed, will retry` — `INGEST_SECRET` doesn't match Vercel, or outbound HTTPS is
  blocked on the VM.

Then send one car out on track, or POST a synthetic batch and watch
`pitboss.telemetry_sessions` grow.

## 7. In-game settings (F1 23–26)

Settings → Telemetry: **UDP Telemetry On**, **UDP Broadcast Off**, **UDP IP Address** =
the VM's public IP, **UDP Port** = the driver's assigned port (30000–39999), or `20777`
when the driver is mapped in `IP_TOKEN_MAP`. PS5/Xbox send UDP straight over the internet;
no port forwarding is needed on the driver's side.

## Cost notes

- The 12-month free allowance is per VM *size*, not per resource group: one running `B1s`
  is free, a second one is not.
- Public IP addresses and managed disks are billed separately from the compute hours. The
  `$200` credit covers the first 30 days; after that stay inside the free-service
  allowances or upgrade to pay-as-you-go (roughly $8/month for a B1s).
- `az vm deallocate` stops compute billing; `az vm stop` does not. Deallocating also
  releases the public IP unless it was created with `Static` allocation, so drivers'
  configured IP would change — leave the VM running while a season is active.
