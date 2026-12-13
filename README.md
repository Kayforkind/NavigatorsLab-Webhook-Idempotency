# 🔐 Webhook & Idempotency Harness

> Block double-billing retries, 300s timestamp skew breaches & stale event overwrites

![License](https://img.shields.io/badge/license-MIT-blue) ![Privacy](https://img.shields.io/badge/privacy-no%20uploads-black) ![Offline](https://img.shields.io/badge/offline-first-8b5cf6) ![Audited](https://img.shields.io/badge/audited-96%2F100-10b981) ![PRs](https://img.shields.io/badge/PRs-welcome-green) ![CI](https://img.shields.io/github/actions/workflow/status/Kayforkind/NavigatorsLab-Webhook-Idempotency/ci.yml?label=CI)

<h4 align="center">
  &#9654; <a href="https://navigatorslab.com/Webhook-Idempotency"><strong>Open on navigatorslab.com/Webhook-Idempotency</strong></a> &mdash; free, MIT open source, zero sign-up, nothing uploaded<br>
  <a href="https://navigatorslab.com/#catalogwebhookharness.html">Direct Tool URL</a> &middot; <a href="https://kayforkind.github.io/NavigatorsLab-Webhook-Idempotency/demo.html">Run on GitHub Pages</a> &middot; <a href="./demo.mp4">🎬 Watch Walkthrough Video (demo.mp4)</a>
</h4>

![Webhook & Idempotency Harness Hero Preview](poster.jpg)

**Problem solved:** Event handlers double-bill customers on at-least-once retries, accept stale timestamps past 300s, or overwrite newer entity versions with delayed deliveries.

**Why existing tools miss it:** Local webhook forwarders send single happy-path events without testing duplicate retries, timestamp skew, or out-of-order delivery.

---

## 🎬 Live Walkthrough Video

- **1280×720 Walkthrough Video:** [`demo.mp4`](./demo.mp4) (also hosted at [`https://navigatorslab.com/#catalogvideos/webhookharness.mp4`](https://navigatorslab.com/#catalogvideos/webhookharness.mp4))
- **Visual Identity:** Fintech Clearinghouse & Ledger Console (Vault Forest-Charcoal & Burnished Brass)

![Webhook & Idempotency Harness Live Diagnostic Interface](shot.png)

---

## 📖 Complete Step-by-Step User Guide

### Step 1: Load Webhook Delivery Traces (JSON)
- **UI Control:** Trace Register Console (#fields) or Local JSON Import
- **How to do it:** Paste or import webhook trace records (`eventId`, `topic`, `deliveryAttempt`, `sideEffectExecutions`, `signatureValid`, `timestampSkewSec`, `acceptedHttpStatus`, `staleVersionApplied`), or pick a scenario in `#preset-bar`.
- **Expected result:** Trace count and tolerance threshold parse locally with zero network egress.

### Step 2: Verify Settlement Ledger & Inspect Swimlanes
- **UI Control:** Verify Settlement Ledger (#run / Ctrl+Enter)
- **How to do it:** Run the audit and review each event swimlane: delivery attempt chain (`#1 -> #2 -> #3`), `2× DOUBLE FX` alerts, proportional **300s Clock-Skew Tolerance** bars, and `HMAC VALID` / `VERSION GUARD` seals.
- **Expected result:** Double-billing races, replay window breaches, and unsigned 2xx accepts are flagged instantly.

### Step 3: Isolate Faults per Event or Severity
- **UI Control:** Clickable Swimlanes & Severity Filter Bar
- **How to do it:** Click any event swimlane card or ledger row to filter findings to that specific `eventId`, or filter across `CRITICAL` / `HIGH` / `MEDIUM`.
- **Expected result:** Actionable incident breakdown for payment and webhook handlers.

### Step 4: Export Clearinghouse Audit Receipt
- **UI Control:** Export JSON (#result [data-export-json])
- **How to do it:** Click **Export JSON** to download `t146-receipt.json` containing the verified settlement matrix and signed local receipt.
- **Expected result:** Offline compliance & engineering review receipt saved locally.


---

## 🎛️ UI Controls, Shortcuts & Standard Parameters

| Control / Shortcut | Selector / Hook | What It Does |
| --- | --- | --- |
| **Scenario Presets** | `#preset-bar [data-preset]` | One-click seeded fault scenario vs clean `Ready` baseline scenario. |
| **Local File Import** | `.file-drop input[type="file"]` | Loads local JSON/XML/text evidence directly in browser memory via `FileReader`. |
| **Input Editor** | `#fields` | Paste or edit trace/schema/register payloads with live validation. |
| **Load Sample** | `#load-sample` | Restores the canonical seeded verification sample (`sample.json`). |
| **Run Analysis** | `#run` or `Ctrl+Enter` | Executes the deterministic `Tool.run(input)` engine locally. |
| **Interactive Domain Panel** | `#result [data-domain-panel="T146"]` | Bespoke visual breakdown (waterfall / tree diff / swimlanes / blast-radius / wire bridge / radar). |
| **Severity Filters** | `#result .sev-filter-bar` | Filter findings by `ALL`, `CRITICAL`, `HIGH`, `MEDIUM`, or `LOW`. |
| **Export Signed JSON Receipt** | `#result [data-export-json]` | Downloads `t146-receipt.json` with schema `500-standalone-v3-receipt`. |
| **Clear** | `#clear` | Clears all input fields and resets validation state. |

---

## 🧪 Concrete Example: Input → Engine → Verified Output

| Stage | Summary | Details |
| --- | --- | --- |
| **1. Raw Input** | **webhook-delivery-register.json (3 events, 300s gate)** | `evt_901` (`invoice.paid`) executes 2 side effects across 3 retries; `evt_902` arrives 940s late and overwrites newer state; `evt_903` accepts an invalid signature with HTTP 202. |
| **2. On-Device Engine** | **Deterministic Zero-Dependency Core (`logic.js`)** | Deterministic clearinghouse verifier checks idempotency lock integrity, HMAC signature gating, 300s replay tolerance window, and monotonic version guards. |
| **3. Verified Output** | **Event Delivery Swimlanes + 300s Skew Gauges + Settlement Receipt** | Case Gate: Blocked · 2 Idempotency/Ordering Faults · 2 Signature/Window Faults · 4 Critical/High Exceptions. |

```text
GATE: BLOCKED | evt_901: 2x DOUBLE FX | evt_902: 940s SKEW BREACH (+640s) + STALE OVERWRITE | evt_903: UNSIGNED 202
```

<details>
<summary>View canonical sample payload (<code>sample.json</code>)</summary>

```json
{
  "maxSkewSec": 300,
  "records": [
    {
      "eventId": "evt_901",
      "topic": "invoice.paid",
      "deliveryAttempt": 3,
      "sideEffectExecutions": 2,
      "signatureValid": true,
      "timestampSkewSec": 18,
      "acceptedHttpStatus": 200,
      "staleVersionApplied": false
    },
    {
      "eventId": "evt_902",
      "topic": "subscription.updated",
      "deliveryAttempt": 1,
      "sideEffectExecutions": 1,
      "signatureValid": true,
      "timestampSkewSec": 940,
      "acceptedHttpStatus": 200,
      "staleVersionApplied": true
    },
    {
      "eventId": "evt_903",
      "topic": "payout.created",
      "deliveryAttempt": 1,
      "sideEffectExecutions": 1,
      "signatureValid": false,
      "timestampSkewSec": 5,
      "acceptedHttpStatus": 202,
      "staleVersionApplied": false
    }
  ]
}
```

</details>

---

## 💡 Pro Tips & CI Workflows

- 💡 Click any event swimlane to isolate its exact findings and click again to return to the full clearinghouse view.
- 💡 Adjust `maxSkewSec` in the JSON register (default `300`) to test stricter 60s or 120s payment replay policies.
- 💡 Run `node --test test.cjs` or embed `logic.js` in integration test suites before shipping billing webhook handlers.

---

## 🚀 Local Self-Hosting & Zero-Dependency Node API

No build step, no `npm install`, and zero runtime dependencies required:

```bash
git clone https://github.com/Kayforkind/NavigatorsLab-Webhook-Idempotency.git
cd NavigatorsLab-Webhook-Idempotency

# Run the deterministic unit test suite
npm test

# Launch local standalone server (http://127.0.0.1:5000)
npm start
```

Use the exact same deterministic engine programmatically in Node CI scripts:

```js
const { SPEC, run } = require('./logic.js');
const sample = require('./sample.json');

const report = run(sample.input);
console.log(report.case.gate, report.metrics);
// Exit non-zero in CI if Blocked:
if (report.case.gate === 'Blocked') process.exit(1);
```

---

## 🔒 Private by Design & Security Guarantees

- **100% On-Device:** All processing happens in your browser tab or local Node process. Nothing is uploaded, logged, or sent over the network.
- **Strict Content Security Policy (CSP):** Zero inline scripts, zero external CDNs, zero trackers, zero cookies.
- **Cleanroom E2E Verified:** Tested in headless Chromium for zero console errors, zero external network requests, desktop & mobile responsive layouts, and safe HTTP headers.
- **MIT Open Source:** Inspect every line in [`logic.js`](./logic.js) and [`assets/app.js`](./assets/app.js). See [`LICENSE`](./LICENSE), [`NOTICE`](./NOTICE), [`CONTRIBUTING.md`](./CONTRIBUTING.md), and [`SECURITY.md`](./SECURITY.md).

---

## 🗂️ NavigatorsLab Open-Source Dev & QA Wave 1 Suite

| Tool | What It Solves | Live App | GitHub |
| --- | --- | --- | --- |
| 🛰️ **Playwright Trace Forensics** | Pinpoint pre-hydration dead clicks, brittle selectors & 5xx trace waterfalls locally | [Open](https://navigatorslab.com/Playwright-Trace-Forensics) | [Repo](https://github.com/Kayforkind/NavigatorsLab-Playwright-Trace-Forensics) |
| ♿ **A11y Tree Diff** | Catch stripped accessible names, role demotions & keyboard lockouts before deploy | [Open](https://navigatorslab.com/A11y-Tree-Diff) | [Repo](https://github.com/Kayforkind/NavigatorsLab-A11y-Tree-Diff) |
| 🔐 **Webhook Idempotency** | Block double-billing retries, 300s timestamp skew breaches & stale event overwrites | [Open](https://navigatorslab.com/Webhook-Idempotency) | [Repo](https://github.com/Kayforkind/NavigatorsLab-Webhook-Idempotency) |
| 🏗️ **Migration Rig** | Catch ACCESS EXCLUSIVE write locks, checksum drift & broken DB rollbacks offline | [Open](https://navigatorslab.com/Migration-Rig) | [Repo](https://github.com/Kayforkind/NavigatorsLab-Migration-Rig) |
| 📐 **Contract Harness** | Brokerless consumer-vs-provider JSON contract verifier for breaking renames & enums | [Open](https://navigatorslab.com/Contract-Harness) | [Repo](https://github.com/Kayforkind/NavigatorsLab-Contract-Harness) |
| 📡 **Flake Radar** | Expose retry-masked CI flakes, compute transition entropy & enforce quarantine SLAs | [Open](https://navigatorslab.com/Flake-Radar) | [Repo](https://github.com/Kayforkind/NavigatorsLab-Flake-Radar) |
| 📖 **Webhook Idempotency Guide** | Full 4-step workflow guide, specs & conceptual architecture | [Guide](https://navigatorslab.com/apps/webhook-idempotency/) | [Repo](https://github.com/Kayforkind/NavigatorsLab-Webhook-Idempotency) |
| 🧭 **All 29 NavigatorsLab Tools** | Explore all Dev & QA sandboxes, privacy utilities & studios | [Catalog](https://navigatorslab.com/#catalog) | [Repo](https://github.com/Kayforkind/NavigatorsLab-Tools) |

## What's New in v3.5.0

- Native `.har` capture & raw HTTP/1.1 webhook dump parser, local WebCrypto HMAC-SHA256 verification (Stripe/GitHub/generic), deterministic double-delivery cURL & Playwright replay specs, and OASIS SARIF `2.1.0`.
- Compatible with local zero-dependency CLI (`--sarif`, `--md`) and MCP stdio server.
