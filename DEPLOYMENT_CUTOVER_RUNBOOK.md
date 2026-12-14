# Yggdrasil Technologies Ltd — Deployment & Hostinger AI Builder Cutover Runbook

> **Domain:** `yggdrasiltechnologies.com`
> **GitHub Repository:** `https://github.com/gentlemiles/yggdrasiltechnologies`
> **Target Stack:** Hostinger Business — Managed Node.js Web Hosting (GitHub Auto-Deploy) + Neon PostgreSQL + Better Auth + Paystack

---

## CRITICAL PRE-CUTOVER GUARDRAIL: Protect Domain Email DNS Records

> **NEVER reset DNS zones to defaults or delete the domain from Hostinger.**
> Before changing hosting types or detaching Hostinger AI Website Builder, snapshot your current DNS Zone in **Hostinger hPanel → Domains → `yggdrasiltechnologies.com` → DNS / Nameservers**.

Verify and keep **100% UNTOUCHED** the following email DNS records throughout the entire migration:

| Record Type | Host / Name | Purpose (DO NOT DELETE OR OVERWRITE) |
| :--- | :--- | :--- |
| **`MX`** | `@` | Routes inbound mail (`mx1.hostinger.com` priority 5, `mx2.hostinger.com` priority 10 — or your Google Workspace MX records) |
| **`TXT` (SPF)** | `@` | Authorizes outbound mail servers (`v=spf1 include:_spf.mail.hostinger.com ~all`) |
| **`CNAME` / `TXT` (DKIM)** | `hostingermail-a._domainkey`, `hostingermail-b._domainkey`, `hostingermail-c._domainkey` | Cryptographically signs Hostinger Webmail outbound messages |
| **`TXT` (DMARC)** | `_dmarc` | Protects `yggdrasiltechnologies.com` against email spoofing (`v=DMARC1; p=...`) |

*Only web-routing records (`A` / `AAAA` for `@` and `CNAME` for `www`) should point to the new Node.js deployment target—never touch `MX`, `SPF`, `DKIM`, or `DMARC`.*

---

## Step 1 — Push Greenfield Repository to GitHub

1. Create an empty repository named **`yggdrasiltechnologies`** under `https://github.com/gentlemiles` (do **not** initialize with README or `.gitignore` on GitHub so histories stay clean).
2. Run from the project folder in PowerShell:

```powershell
Set-Location "c:\Users\HP\Desktop\Yggdrasil Tecnologies LTD"

# Verify clean milestone commits & remote
git log --oneline -n 6
git remote -v

# Push main branch to GitHub
git push -u origin main
```

---

## Step 2 — Provision Neon PostgreSQL & Seed Production Database

1. Create a PostgreSQL database in [Neon](https://neon.tech/) (recommended region: `eu-central-1` / Frankfurt for lowest West African peering hops).
2. Copy both the **Pooled** connection string (`DATABASE_URL`) and **Direct** connection string (`DIRECT_DATABASE_URL`).
3. Create `.env.local` locally (never committed — excluded via `.gitignore`) with production values:
   - `DATABASE_URL` & `DIRECT_DATABASE_URL`
   - `BETTER_AUTH_SECRET` (generate 32+ random bytes: `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`)
   - `BETTER_AUTH_URL=https://yggdrasiltechnologies.com`
   - `NEXT_PUBLIC_SITE_URL=https://yggdrasiltechnologies.com`
   - `ADMIN_SEED_EMAIL` & `ADMIN_SEED_PASSWORD` (strong 14+ char password)
   - `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY`, `PAYSTACK_SECRET_KEY`, `PAYSTACK_WEBHOOK_SECRET`
   - `SMTP_HOST=smtp.hostinger.com`, `SMTP_PORT=465`, `SMTP_SECURE=true`, `SMTP_USER`, `SMTP_PASS`
4. Push Drizzle schema (including PostgreSQL `automobile_preorder_only_chk` constraint) and run the idempotent seeder:

```powershell
pnpm db:push
pnpm db:seed
```

Verify the seeder logs:
- `✓ Store settings ensured (Base FX: ₦1400 / $1)`
- `✓ Catalog synced: 100 CSV SKUs verified (all 50 cars locked to PRE_ORDER_ONLY)`
- `✓ Portfolio projects synced: 9 case studies verified`
- `✓ Provisioned SUPER_ADMIN account`

---

## Step 3 — Cleanly Replace Hostinger AI Website Builder with Node.js GitHub Auto-Deploy

1. **Snapshot DNS First:** In **Hostinger hPanel → Domains → `yggdrasiltechnologies.com` → DNS / Nameservers**, export/screenshot all `MX`, `SPF`, `DKIM`, and `DMARC` records.
2. **Detach Hostinger AI Builder (Keep Email Plan Intact):**
   - Go to **hPanel → Websites**.
   - Locate `yggdrasiltechnologies.com` (currently running Hostinger Website Builder).
   - Click **Manage → Website Settings** (or **Change Platform / Add Website → Node.js Web App**) and **switch/detach only the website hosting container**—do **NOT** cancel or delete the Domain or Hostinger Email mailboxes.
   - *(Tip: If your hPanel plan requires removing the AI Builder website entry before creating the Node.js Web App on the same domain, confirm the modal says "Email accounts and DNS records will be preserved" or detach via a temporary staging domain first, verify email works, then attach `yggdrasiltechnologies.com` to the Node.js app.)*
3. **Connect GitHub Auto-Deploy on Hostinger Business Node.js Hosting:**
   - Open **hPanel → Websites → Add Website → Node.js Web App** (or GitHub Deployment).
   - Authorize GitHub and select **`gentlemiles/yggdrasiltechnologies`**, branch **`main`**.
   - Configure runtime settings:
     - **Node.js Version:** `22.x`
     - **Package Manager:** `pnpm` (enable corepack or set install command `pnpm install --frozen-lockfile`)
     - **Build Command:** `pnpm build`
     - **Start Command:** `pnpm start`
     - **Output Directory:** `.next` (Next.js App Router SSR mode)
4. **Paste Production Environment Variables** inside Hostinger hPanel → Node.js App → **Environment Variables** (all keys from `.env.example`, setting `NODE_ENV=production`, `NEXT_PUBLIC_SITE_URL=https://yggdrasiltechnologies.com`, `BETTER_AUTH_URL=https://yggdrasiltechnologies.com`, `NEXT_PUBLIC_3D_ENGINE_MODE=R3F_LIGHTWEIGHT`, `NEXT_PUBLIC_PORTFOLIO_PALETTE_MODE=YGGDRASIL_ELECTRIC_YELLOW`).
5. **Trigger Deploy & Verify SSL:**
   - Trigger the initial deploy and confirm `GET https://yggdrasiltechnologies.com/api/health` returns `{"status":"ok","rc":"9111368"}`.
   - In **hPanel → Security → SSL**, ensure Auto-SSL (Let's Encrypt) is **Active** and **Force HTTPS** is enabled for `yggdrasiltechnologies.com` and `www.yggdrasiltechnologies.com`.

---

## Step 4 — Post-Cutover Verification Checklist

- [ ] **Email Integrity Test (Immediate):** Send a test email *to* and *from* your domain mailbox (`@yggdrasiltechnologies.com`) and verify `dig MX yggdrasiltechnologies.com` + `dig TXT yggdrasiltechnologies.com` still match your pre-cutover snapshot.
- [ ] **Public Navigation Order:** Confirm navbar renders strictly `Shop` → `IT Solutions` → `Drones` → `Portfolio` → `Datacenter` with **zero** `/admin` link visible.
- [ ] **SEO & Admin Stealth:** Confirm `https://yggdrasiltechnologies.com/robots.txt` disallows `/admin` and `/sitemap.xml` lists only the 5 public routes.
- [ ] **Admin Security & FX Test:** Log in at `https://yggdrasiltechnologies.com/admin/login`, adjust `USD_TO_NGN`, and verify `/` Naira pricing recalculates live.
- [ ] **Automobile Pre-Order Policy:** Verify every vehicle card under `/#automobiles` displays `PRE-ORDER ONLY` and opens the Concierge Drawer (never Cart).
- [ ] **Paystack Webhook Registration:** In Paystack Dashboard → Settings → API Keys & Webhooks, register:
  `https://yggdrasiltechnologies.com/api/webhooks/paystack`
- [ ] **Mobile 4G Smoke Check:** Open `/` and `/portfolio` on a phone over cellular data and confirm instant first paint, lazy-loaded 3D canvas, and smooth Cart/Concierge drawers.
