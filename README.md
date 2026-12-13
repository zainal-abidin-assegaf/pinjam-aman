# Pinjam Aman + Cek Izin Pindar

**Two open agentic websites that protect Indonesians from illegal online loans (pinjol ilegal).**
Built for the [Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/), following the
[Worldwide Agentic Web MVP spec](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md) (Profile 0.3).

| Site | What it does | Agent network URL |
|---|---|---|
| **Pinjam Aman** · https://pinjam-aman.vercel.app | Paste a loan offer from SMS or WhatsApp. Agents check the lender's licence, scam signs and the true cost, fill in a report on the page, and help people already harassed by illegal lenders. | `https://pinjam-aman.vercel.app/pinjam_aman` |
| **Cek Izin Pindar** · https://cek-izin-pindar.vercel.app | A reusable registry desk: OJK's 94 licensed lenders, lookalike-name detection, OJK's cost caps and contacts. Any agentic website can call it. | `https://cek-izin-pindar.vercel.app/cek_izin_pindar` |

## Why

From January to September 2026, OJK received **31,571 complaints about illegal online loans**, and Satgas PASTI shut down
**951 illegal lenders** ([Bisnis.com, 6 Oct 2026](https://finansial.bisnis.com/read/20261006/55/2010326/ojk-terima-35438-pengaduan-entitas-keuangan-ilegal-hingga-september)).
Only 94 lenders are licensed. Illegal ones reach people by SMS and WhatsApp, copy licensed names, ask for fees up front,
read the victim's contacts and charge far above OJK's caps. Most people cannot check any of this in the moment.

## The agent network

```
Visitor's browser (their own AI provider and key)
│
├── Pinjam Aman network (pinjam-aman.vercel.app)
│   ├── pinjam_aman ─ front agent
│   │     website_fill_check_form    write: fills the page's form and shows the report
│   │     website_scan_offer_message read: scam signs, found by fixed rules in code
│   │     website_calculate_loan_cost read: true cost vs OJK caps, computed in code
│   │     website_get_page_state     read
│   │     website_get_help           read
│   ├── victim_support ─ specialist for people already harassed or scammed
│   └── https://cek-izin-pindar.vercel.app/cek_izin_pindar ─ partner, after a consent card
│
└── Cek Izin Pindar network (cek-izin-pindar.vercel.app), loaded into the same browser
    └── registry_desk ─ front agent
          website_check_lender_name    read: licensed / similar_name (lookalike) / not_listed
          website_list_licensed_lenders read
          website_get_lending_rules    read: OJK caps, app permissions, contacts, sources
```

* **Data-only networks.** Each site publishes `agent-manifest.json`, a resolved `<network>.network.json` (Neuro SAN HOCON
  data model), `links.json` and the `.well-known/nsdeploy*.json` discovery files, with CORS open.
* **Browser execution.** The runtime in `runtime/` (the reference runtime from the agentify-website skill, unchanged)
  runs every agent in the visitor's tab. There is no server.
* **Pluggable inference / BYOK.** Visitors pick their provider and key in **⚙ AI model settings** (Otari, OpenRouter
  with one-click connect and a free model, Google AI Studio, Groq, OpenAI, Anthropic...). Peers inherit the caller's
  router; keys never reach a peer site.
* **Site-to-site.** Pinjam Aman's agent calls the registry's network by URL. The visitor sees a consent card naming the
  registry before any contact. The registry's bridge shares its three reads with every site (`callerOrigins: ["*"]`),
  because they only return public data. Pinjam Aman's bridge shares `scan_offer_message` and `calculate_loan_cost`
  with every site too, so any shop, chat app or wallet with an agent can vet an offer.
* **Grounded, not guessed.** The model never does the arithmetic or decides licence status: the site's code does, and
  returns receipts. Names that only look like a licensed lender's (`Kredit Pintar Plus`, `AdaKami Cepat Cair`) are
  flagged as lookalikes, a common trick.
* **Plain data too.** `cek-izin-pindar.vercel.app/data/lenders.json` and `data/rules.json` serve the same data to
  non-agent apps. Pinjam Aman's page reads them live, so one update on the registry reaches both.

## Data and sources

* Licensed lenders: OJK's list of LPBBTI as of 31 Aug 2026 (94 names, the same in reports of the 1 Dec 2026 list),
  via [Infobank News](https://infobanknews.com/hindari-pinjol-ilegal-ini-daftar-94-pindar-yang-resmi-berizin-ojk-september-2026)
  and [Metro TV News](https://www.metrotvnews.com/read/kpLCvJmj-daftar-94-pinjol-resmi-berizin-ojk-per-desember-2026).
  Official directory: [ojk.go.id](https://ojk.go.id/id/kanal/iknb/data-dan-statistik/direktori/fintech/Default.aspx).
* Cost caps: [OJK press release SP 76/OJK/GKPB/V/2025](https://ojk.go.id/id/berita-dan-kegiatan/siaran-pers/Pages/OJK-Pengaturan-Bunga-Pinjaman-Daring-untuk-Lindungi-Konsumen.aspx)
  (in force since 1 Jan 2025); late fees and the 100% total cap: [Suara.com, Nov 2026](https://www.suara.com/lifestyle/2026/11/24/071500/batas-maksimal-denda-keterlambatan-pinjol-resmi-ojk-2026).
* Update the list in `registry/js/lenders.js`, then run `node tools/export-data.mjs`.

## Run locally

Node.js 22 or newer. From the repository root, in two terminals:

```shell
node tools/serve.mjs registry --port 8081 --open-as localhost
node tools/serve.mjs app --port 8080 --open-as 127.0.0.1
```

Open http://127.0.0.1:8080/. On `127.0.0.1` and `localhost`, Pinjam Aman reads the registry at
`http://localhost:8081/`. The agent's partner tool names the live registry URL; to call a local registry, change it in
`app/pinjam_aman.hocon` and `app/agent-manifest.json` and rebuild. Local runs keep the key in a cookie other local
pages can read, so use a key with a spending limit, and delete the saved setup afterwards.

## Build and test

```shell
node tools/agentify/scripts/build_network.mjs registry/cek_izin_pindar.hocon --manifest registry/agent-manifest.json
node tools/agentify/scripts/build_network.mjs app/pinjam_aman.hocon --manifest app/agent-manifest.json
node --test "registry/tests/*.test.mjs" "app/tests/*.test.mjs"
node tools/agentify/scripts/check_partner.mjs https://cek-izin-pindar.vercel.app/cek_izin_pindar --origin https://pinjam-aman.vercel.app
```

The tests run the real runtime with a scripted model: no AI provider or network needed.

## Deploy

Two Vercel projects from this repository, one with **Root Directory** `registry` (project name `cek-izin-pindar`) and one
with `app` (project name `pinjam-aman`). No build step and no environment variables. Each folder's `vercel.json` sends
the CORS headers on the public agent files and the sandbox worker's CSP.

## Limits

* Scam signs come from fixed text rules. They cannot catch everything, and "no red flags" is not a guarantee.
* The licence list is a dated snapshot; OJK's directory is the source of truth.
* Everything in the network files, including instructions, is public by design.
* `write` actions (filling the form) run without a dialog, as in the reference runtime. There are no irreversible actions.
* Not affiliated with OJK. Not legal or financial advice.

## Files

```
app/        Pinjam Aman: index.html, js/ (page, checks, registry client), site.js, site-actions.js,
            pinjam_aman.hocon (source) → pinjam_aman.network.json, agent-manifest.json, links.json,
            bridge/, runtime/, tests/, vercel.json
registry/   Cek Izin Pindar: same layout, plus data/ (plain JSON) and js/lenders.js (the list)
tools/      agentify/ (the agentify-website skill, Apache-2.0), serve.mjs, export-data.mjs, sync.mjs
```

MIT licensed, except the runtime and `tools/agentify/` (Apache-2.0, from cognizant-ai-labs/agentic-web).
