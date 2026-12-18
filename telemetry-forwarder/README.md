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

## Free-tier options for the forwarder (checked December 2026)

The forwarder needs a small Linux VM with a public IPv4 address and inbound UDP on
20777, 20778 and 30000-39999. Serverless hosts such as Vercel or Cloudflare Workers
cannot listen for inbound UDP.

| Provider | Cost | Duration | IPv4 | UDP | Signup |
| --- | --- | --- | --- | --- | --- |
| Oracle Cloud (Always Free) | $0. Two AMD Micro VMs and an Arm allowance of 2 OCPU / 12 GB total; 200 GB disk; 10 TB/month outbound. | Always. New accounts also get $300 credit for 30 days. | Free public IPv4. AMD Micro includes one. | Yes. Open UDP in the VCN security list or NSG. | Email, mobile phone, and a credit or debit card that is not prepaid or virtual. Home region is fixed at signup. One account per person. |
| Azure (free account) | $0 for eligible VM hours and two 64 GB P6 disks. Standard IPv4 is extra: about $3.65/month. $200 credit for 30 days. | 12 months for new customers. Move to pay-as-you-go within 30 days to keep the 12-month offers. | Billed: about $0.005/hour (about $3.65/month). Not on the free list. | Yes. Open UDP in the NSG and the guest firewall (steps below). | Microsoft or GitHub account, phone, and a credit or debit card that is not prepaid. New customers only. |
| Google Cloud (Always Free) | $0 for 1 e2-micro (1 GB RAM), 30 GB standard disk, and 1 GB/month outbound. External IPv4 is extra: about $3.65/month. $300 credit for 90 days. | Always Free monthly limits. $300 trial for 90 days. | Billed: $0.005/hour (about $3.65/month), with 1 free hour/month. IPv6 is free. | Yes. Add a VPC firewall rule that allows UDP ingress. | Google account, Cloud Billing account, and a valid payment method. |
| AWS (Free plan) | Up to $200 credits ($100 at signup and up to $100 for activities). No always-free VM. Public IPv4 is extra: about $3.65/month. | 6 months or until credits run out. Then the account is suspended. | Billed: $0.005/hour (about $3.65/month). | Yes. Open UDP in the security group. | Email and contact details. Most new Free plan users need no card, but AWS may ask for one for verification. |
| Fly.io (Free plan) | $5 usage/month with a card; $1 once for 7 days without a card. UDP needs a dedicated IPv4, which is not on the Free plan. | Free plan has no end date. UDP needs Pay As You Go. | Dedicated IPv4 costs $2/month and is not available on the Free plan. Shared IPv4 and IPv6 do not support UDP. | Yes, only with a dedicated IPv4 and app changes (bind to `fly-global-services`). | Account and card for the monthly credit. Upgrade to Pay As You Go for a dedicated IPv4. |
| Kamatera | $0 for 30 days: one server up to $100 and 1 TB traffic. After that, Basic is $4/month (1 vCPU, 1 GB RAM, 20 GB NVMe, 5 TB traffic). | 30-day trial only. Then monthly or hourly billing. | One dedicated public IPv4 included. Extra IPs cost $1/month each. | Yes. Full VM. The firewall drops inbound traffic by default, so open the UDP ports. | Email and a valid credit card. The card is billed after day 30 unless you terminate the server. |

Notes:
- Oracle may reclaim an idle Always Free VM if CPU and network use stay under 20% for
  7 days (memory use must also stay under 20% for Arm shapes). A quiet forwarder can look
  idle, so check the console.
- Google gives only 1 GB/month of free outbound data from North America. The forwarder
  posts a snapshot of every decoded packet type every 2 seconds, so regular races can
  pass that limit. Check the bill before a full season.
- Prices are in USD and can change or vary by region. Check the provider page before
  you sign up.

Sources: [Oracle Always Free](https://docs.oracle.com/en-us/iaas/Content/FreeTier/resourceref.htm),
[Azure free account](https://azure.microsoft.com/en-us/pricing/purchase-options/azure-account),
[Azure IP prices](https://azure.microsoft.com/en-us/pricing/details/ip-addresses),
[Google Cloud free features](https://docs.cloud.google.com/free/docs/free-cloud-features),
[Google VPC pricing](https://cloud.google.com/vpc/pricing),
[AWS Free Tier FAQs](https://aws.amazon.com/free/free-tier-faqs/),
[AWS VPC pricing](https://aws.amazon.com/vpc/pricing/),
[Fly.io Free plan](https://docs.fly.io/about/free-plan),
[Fly.io UDP](https://docs.fly.io/networking/udp-and-tcp),
[Kamatera pricing](https://www.kamatera.com/pricing),
[Kamatera trial terms](https://www.kamatera.com/faq/answer/what-are-the-terms-of-the-free-trial).

## 1. Create the VM

Free-account allowance: 750 hours/month each of `B1s`, `B2pts v2` and `B2ats v2` for 12
months (750h covers a 31-day month, 744h). `B1s` = 1 vCPU, 1 GB RAM, which runs the
forwarder (roughly 200 MB) comfortably. If your region or portal does not list `B1s` as
free, use `Standard_B2ats_v2` (AMD) or `Standard_B2pts_v2` (Arm); both use 1 GiB of RAM.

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
- The free list includes two 64 GB P6 managed disks. Other disk types and sizes are billed
  separately from the compute hours.
- A Standard public IPv4 address is not on the free list. It costs about $0.005/hour
  (about $3.65/month). The `azure-provision.sh` script creates a Standard static public
  IP (`--public-ip-sku Standard`), so budget for this even during the 12-month VM
  allowance. Check the portal for any free IPv4 hours.
- The `$200` credit covers the first 30 days. Move to pay-as-you-go within 30 days to keep
  the 12-month free services; if you do nothing, the subscription is disabled. After the
  12 months, `B1s` costs roughly $8/month plus the public IPv4 address.
- `az vm deallocate` stops compute billing; `az vm stop` does not. Deallocating a VM with
  a dynamic public IP releases that IP, so drivers' configured IP would change. The
  Standard address created by the script is static, but check it after any deallocation.
  Leave the VM running while a season is active.
