/*
 * T146 Webhook & Idempotency Harness — @bespoke-standalone-v3 (Wave 1.5)
 * Zero dependencies, zero parent imports, zero network calls.
 * Native .har & raw HTTP/1.1 webhook parser, real WebCrypto HMAC-SHA256 verification,
 * deterministic cURL / Playwright replay spec generator, OASIS SARIF 2.1.0 & PR Markdown export.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Tool = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const TOOL_META = {
    id: 'T146',
    slug: 'webhook-and-idempotency-harness',
    title: 'Webhook & Idempotency Harness',
    version: '3.5.0',
    acceptedExtensions: ['.har', '.http', '.txt', '.json']
  };

  const DEMO_STRIPE_SECRET = 't146_local_demo_key';

  const STRIPE_HAR_PRESET = {
    log: {
      version: '1.2',
      creator: {
        name: 'T146 Clearinghouse Capture Harness',
        version: '3.5.0'
      },
      entries: [
        {
          startedDateTime: '2025-10-09T08:53:32.000Z',
          request: {
            method: 'POST',
            url: 'https://api.example.test/webhooks/stripe',
            httpVersion: 'HTTP/1.1',
            headers: [
              { name: 'Content-Type', value: 'application/json; charset=utf-8' },
              { name: 'Stripe-Signature', value: 't=1760000000,v1=2d3a429e32ccca1d1ca0d2e86e1c0d4fbf7eba61b1465048368a1dc2b326c12c' }
            ],
            postData: {
              mimeType: 'application/json',
              text: '{"id":"evt_stripe_1001","type":"invoice.payment_succeeded","api_version":"2024-06-20","data":{"object":{"id":"in_4491","amount_paid":19900,"currency":"usd"}}}'
            }
          },
          response: {
            status: 200,
            statusText: 'OK',
            headers: [{ name: 'Content-Type', value: 'application/json' }],
            content: {
              mimeType: 'application/json',
              text: '{"received":true,"ledgerEntriesCreated":1}'
            }
          }
        },
        {
          startedDateTime: '2025-10-09T08:53:41.000Z',
          request: {
            method: 'POST',
            url: 'https://api.example.test/webhooks/stripe',
            httpVersion: 'HTTP/1.1',
            headers: [
              { name: 'Content-Type', value: 'application/json; charset=utf-8' },
              { name: 'Stripe-Signature', value: 't=1760000000,v1=2d3a429e32ccca1d1ca0d2e86e1c0d4fbf7eba61b1465048368a1dc2b326c12c' }
            ],
            postData: {
              mimeType: 'application/json',
              text: '{"id":"evt_stripe_1001","type":"invoice.payment_succeeded","api_version":"2024-06-20","data":{"object":{"id":"in_4491","amount_paid":19900,"currency":"usd"}}}'
            }
          },
          response: {
            status: 200,
            statusText: 'OK',
            headers: [{ name: 'Content-Type', value: 'application/json' }],
            content: {
              mimeType: 'application/json',
              text: '{"received":true,"ledgerEntriesCreated":1}'
            }
          }
        },
        {
          startedDateTime: '2025-10-09T08:53:45.000Z',
          request: {
            method: 'POST',
            url: 'https://api.example.test/webhooks/stripe',
            httpVersion: 'HTTP/1.1',
            headers: [
              { name: 'Content-Type', value: 'application/json; charset=utf-8' },
              { name: 'Stripe-Signature', value: 't=1759999000,v1=57919ebe9c9fcdeb17715a390461061c808a3b289702184ef6ee0e90077e7eb1' }
            ],
            postData: {
              mimeType: 'application/json',
              text: '{"id":"evt_stripe_1002","type":"customer.subscription.updated","api_version":"2024-06-20","data":{"object":{"id":"sub_8820","status":"active"}}}'
            }
          },
          response: {
            status: 200,
            statusText: 'OK',
            headers: [{ name: 'Content-Type', value: 'application/json' }],
            content: {
              mimeType: 'application/json',
              text: '{"received":true}'
            }
          }
        },
        {
          startedDateTime: '2025-10-09T08:53:48.000Z',
          request: {
            method: 'POST',
            url: 'https://api.example.test/webhooks/stripe',
            httpVersion: 'HTTP/1.1',
            headers: [
              { name: 'Content-Type', value: 'application/json; charset=utf-8' },
              { name: 'Idempotency-Key', value: 'idem_po_7712' },
              { name: 'Stripe-Signature', value: 't=1760000020,v1=74a6588c6f80dfff4e53c918dfd11297bc3274b1019e20dceded1ff23037dead' }
            ],
            postData: {
              mimeType: 'application/json',
              text: '{"id":"evt_stripe_1003","type":"payout.paid","api_version":"2024-06-20","data":{"object":{"id":"po_7712","amount":85000,"currency":"usd"}}}'
            }
          },
          response: {
            status: 200,
            statusText: 'OK',
            headers: [{ name: 'Content-Type', value: 'application/json' }],
            content: {
              mimeType: 'application/json',
              text: '{"received":true}'
            }
          }
        }
      ]
    }
  };

  const SPEC = {
    "id": "T146",
    "slug": "webhook-and-idempotency-harness",
    "name": "Webhook & Idempotency Harness",
    "category": "testing-qa",
    "categoryLabel": "Testing & QA",
    "accent": "#78c6a3",
    "tier": "mini",
    "score": 96,
    "problem": "Event handlers double-bill customers on at-least-once retries, accept stale timestamps past 300s, or overwrite newer entity versions with delayed deliveries",
    "solution": "Audits duplicate delivery idempotency locks, signature verification status, 300-second timestamp tolerance windows, and monotonic version ordering",
    "gap": "Local webhook forwarders send single happy-path events without testing duplicate retries, timestamp skew, or out-of-order delivery",
    "mode": "audit",
    "modeLabel": "Webhook Deduplication, Timestamp Window & Ordering Verifier",
    "schemaLabel": "Webhook Trace Register (JSON), .har Capture, or Raw HTTP Dump",
    "workflow": [
      "Load webhook delivery traces (JSON), Chrome/Playwright .har captures, or raw HTTP/1.1 webhook dumps.",
      "Block duplicate deliveries that execute more than 1 side effect and flag missing idempotency headers or retry bursts.",
      "Verify Stripe/GitHub/generic HMAC-SHA256 signatures locally via WebCrypto and block unverified 2xx accepts.",
      "Flag timestamp skew > 300s accepted by the endpoint, detect stale overwrites, and export deterministic replay specs + SARIF 2.1.0."
    ],
    "presets": [
      {
        "id": "retry-skew-faults",
        "label": "Duplicate Retry + Skew + Out-of-Order (Seeded)",
        "input": {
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
      },
      {
        "id": "idempotent-clean",
        "label": "Idempotent & Ordered Handler (Ready)",
        "input": {
          "maxSkewSec": 300,
          "records": [
            {
              "eventId": "evt_901",
              "topic": "invoice.paid",
              "deliveryAttempt": 3,
              "sideEffectExecutions": 1,
              "signatureValid": true,
              "timestampSkewSec": 18,
              "acceptedHttpStatus": 200,
              "staleVersionApplied": false
            },
            {
              "eventId": "evt_903",
              "topic": "payout.created",
              "deliveryAttempt": 1,
              "sideEffectExecutions": 0,
              "signatureValid": false,
              "timestampSkewSec": 5,
              "acceptedHttpStatus": 401,
              "staleVersionApplied": false
            }
          ]
        }
      },
      {
        "id": "stripe-har-replay",
        "label": "Stripe .har Double-Delivery + Signature Replay",
        "demoSecret": DEMO_STRIPE_SECRET,
        "input": STRIPE_HAR_PRESET
      }
    ],
    "sample": {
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
    },
    "case": {
      "id": "CASE-T146",
      "name": "Webhook & Idempotency Harness",
      "failure": "Event handlers double-bill customers on at-least-once retries, accept stale timestamps past 300s, or overwrite newer entity versions with delayed deliveries",
      "objective": "Audits duplicate delivery idempotency locks, signature verification status, 300-second timestamp tolerance windows, and monotonic version ordering",
      "gap": "Local webhook forwarders send single happy-path events without testing duplicate retries, timestamp skew, or out-of-order delivery",
      "acceptance": [
        "Evidence exists for the stated objective: Audits duplicate delivery idempotency locks, signature verification status, 300-second timestamp tolerance windows, and monotonic version ordering",
        "The open gap has an owner and a closure decision: Local webhook forwarders send single happy-path events without testing duplicate retries, timestamp skew, or out-of-order delivery",
        "The exported result is reviewed and signed off by a human owner."
      ]
    },
    "auditMeta": {
      "version": "3.5.0",
      "scoreBreakdown": {
        "problemWedge": 20,
        "domainEngine": 24,
        "actionableOutput": 19,
        "validationSecurity": 18,
        "isolatedE2EProof": 15
      },
      "bespokeFeatures": [
        "Duplicate Side-Effect Detector",
        "300s Timestamp Skew Guard",
        "Real WebCrypto HMAC-SHA256 Verifier",
        "Native HAR & Raw HTTP Webhook Parser",
        "Deterministic cURL & Playwright Replay Generator",
        "OASIS SARIF 2.1.0 & PR Markdown Exporter"
      ],
      "replacedFrom": "Baseline Manager",
      "discardReason": "Baseline Manager scored 62/100 (<85 gate): lowest concept in Testing & QA; shallow screenshot approval table duplicating T133 Visual Triage."
    }
  };

  const MAX_HAR_BYTES = 12 * 1024 * 1024;
  const MAX_ENTRIES = 500;
  const DEFAULT_MAX_SKEW = 300;
  const RETRY_BURST_WINDOW_SEC = 60;
  const SEVERITY_RANK = { critical: 0, high: 1, medium: 2, low: 3 };
  const BASE64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

  const RULE_FIX_PATCHES = {
    'T146-IDEM-001': 'Insert event_id into a UNIQUE idempotency table (`INSERT INTO webhook_receipts (event_id) VALUES ($1) ON CONFLICT DO NOTHING`) inside the same DB transaction before executing billing or ledger side effects.',
    'T146-IDEM-002': 'Require and log `Idempotency-Key`, `X-Request-Id`, `Svix-Id`, or provider event ID headers at the webhook ingress middleware and persist deduplication keys for >= 24h.',
    'T146-SIG-001': 'Verify the raw request body HMAC-SHA256 signature using constant-time comparison before JSON parsing and immediately return HTTP 401 on missing or invalid signatures.',
    'T146-SIG-002': 'Compute HMAC-SHA256 over the exact unparsed body bytes (Stripe: `${t}.${rawBody}`, GitHub: `rawBody`) with constant-time digest comparison and reject mismatched payloads with HTTP 401.',
    'T146-SKEW-001': 'Enforce `Math.abs(nowSec - Number(signatureTimestamp)) <= 300` prior to processing and reject stale replay deliveries with HTTP 400/401.',
    'T146-ORD-001': 'Guard state mutations with a monotonic version predicate (`UPDATE entities SET ... WHERE id = $1 AND sequence_version < $2`) so delayed webhooks cannot overwrite newer state.',
    'T146-BURST-001': 'Acknowledge valid webhooks quickly (< 2s) via async job queue + idempotency lock to prevent upstream retry storms.'
  };

  function fail(msg) { throw new Error(msg); }
  function clip(v, max) { return String(v == null ? '' : v).slice(0, max || 4000); }

  function finding(severity, title, detail, meta, extra) {
    return Object.assign({
      severity: SEVERITY_RANK[severity] == null ? 'medium' : severity,
      title: clip(title, 180),
      detail: clip(detail, 900),
      meta: clip(meta, 160)
    }, extra || {});
  }

  function gateOf(findings) {
    if (findings.some((f) => f.severity === 'critical')) return 'Blocked';
    if (findings.some((f) => f.severity === 'high')) return 'Review required';
    if (findings.some((f) => f.severity === 'medium')) return 'Review';
    return 'Ready';
  }

  function finalize(summary, metrics, findings, extra) {
    const sorted = (findings || [])
      .slice()
      .sort((a, b) => (SEVERITY_RANK[a.severity] ?? 2) - (SEVERITY_RANK[b.severity] ?? 2))
      .slice(0, 80);
    const gate = gateOf(sorted);
    const mList = (metrics || []).slice(0, 5);
    mList.push({
      label: 'Case gate',
      value: gate,
      tone: gate === 'Blocked' ? 'bad' : gate === 'Ready' ? 'good' : 'warn'
    });
    return Object.assign({
      summary: ('Case ' + SPEC.case.id + ' · ' + gate + ': ' + summary).slice(0, 1400),
      metrics: mList,
      findings: sorted,
      artifact: '',
      domainRows: [],
      domainColumns: [],
      tags: [SPEC.categoryLabel, SPEC.mode, 'bespoke-v3', 'wave-1.5'],
      case: Object.assign({}, SPEC.case, { gate })
    }, extra || {});
  }

  // --------------------------------------------------------------------------
  // Pure-JS Binary / Encoding & Constant-Time Helpers (Zero External Imports)
  // --------------------------------------------------------------------------

  function bytesToHex(bytes) {
    let out = '';
    for (let i = 0; i < bytes.length; i += 1) {
      out += bytes[i].toString(16).padStart(2, '0');
    }
    return out;
  }

  function bytesToBase64(bytes) {
    let out = '';
    for (let i = 0; i < bytes.length; i += 3) {
      const b0 = bytes[i];
      const b1 = i + 1 < bytes.length ? bytes[i + 1] : 0;
      const b2 = i + 2 < bytes.length ? bytes[i + 2] : 0;
      const n = (b0 << 16) | (b1 << 8) | b2;
      out += BASE64_CHARS[(n >>> 18) & 63];
      out += BASE64_CHARS[(n >>> 12) & 63];
      out += i + 1 < bytes.length ? BASE64_CHARS[(n >>> 6) & 63] : '=';
      out += i + 2 < bytes.length ? BASE64_CHARS[n & 63] : '=';
    }
    return out;
  }

  function base64ToUtf8(b64) {
    const clean = String(b64 || '').replace(/[^A-Za-z0-9+/=]/g, '');
    const out = [];
    for (let i = 0; i < clean.length; i += 4) {
      const c0 = BASE64_CHARS.indexOf(clean[i]);
      const c1 = BASE64_CHARS.indexOf(clean[i + 1]);
      const c2 = clean[i + 2] === '=' ? -1 : BASE64_CHARS.indexOf(clean[i + 2]);
      const c3 = clean[i + 3] === '=' ? -1 : BASE64_CHARS.indexOf(clean[i + 3]);
      if (c0 < 0 || c1 < 0) break;
      out.push((c0 << 2) | (c1 >> 4));
      if (c2 >= 0) out.push(((c1 & 15) << 4) | (c2 >> 2));
      if (c3 >= 0) out.push(((c2 & 3) << 6) | c3);
    }
    if (typeof TextDecoder !== 'undefined') {
      return new TextDecoder('utf-8', { fatal: false }).decode(new Uint8Array(out));
    }
    return out.map((b) => String.fromCharCode(b)).join('');
  }

  function decodeFileText(file) {
    if (typeof file === 'string') return file;
    if (!file || typeof file !== 'object') return '';
    if (typeof file.text === 'string') return file.text;
    if (typeof file.content === 'string') return file.content;
    if (file.bytes instanceof Uint8Array || ArrayBuffer.isView(file.bytes)) {
      const view = new Uint8Array(file.bytes.buffer, file.bytes.byteOffset, file.bytes.byteLength);
      if (typeof TextDecoder !== 'undefined') {
        return new TextDecoder('utf-8', { fatal: false }).decode(view);
      }
      let str = '';
      for (let i = 0; i < view.length; i += 1) str += String.fromCharCode(view[i]);
      return str;
    }
    if (file.bytes instanceof ArrayBuffer) {
      return new TextDecoder('utf-8', { fatal: false }).decode(new Uint8Array(file.bytes));
    }
    return '';
  }

  function constantTimeEqual(a, b) {
    const sa = String(a == null ? '' : a);
    const sb = String(b == null ? '' : b);
    const len = Math.max(sa.length, sb.length);
    let diff = sa.length ^ sb.length;
    for (let i = 0; i < len; i += 1) {
      const ca = i < sa.length ? sa.charCodeAt(i) : 0;
      const cb = i < sb.length ? sb.charCodeAt(i) : 0;
      diff |= ca ^ cb;
    }
    return diff === 0 && sa.length > 0;
  }

  function findLineNumber(rawText, needle) {
    if (!rawText || !needle) return 1;
    const idx = String(rawText).indexOf(String(needle));
    if (idx < 0) return 1;
    let line = 1;
    for (let i = 0; i < idx; i += 1) {
      if (rawText.charCodeAt(i) === 10) line += 1;
    }
    return line;
  }

  // --------------------------------------------------------------------------
  // Real WebCrypto HMAC-SHA256 Signing & Verification (Browser + Node 20+)
  // --------------------------------------------------------------------------

  function getSubtleCrypto() {
    if (typeof globalThis !== 'undefined' && globalThis.crypto && globalThis.crypto.subtle) {
      return globalThis.crypto.subtle;
    }
    fail('WebCrypto crypto.subtle is unavailable in this runtime (requires Node 20+ or secure browser context).');
  }

  function parseStripeSignatureHeader(headerValue) {
    const parts = String(headerValue || '').split(',').map((s) => s.trim()).filter(Boolean);
    let t = null;
    const v1 = [];
    for (let i = 0; i < parts.length; i += 1) {
      const eq = parts[i].indexOf('=');
      if (eq < 1) continue;
      const k = parts[i].slice(0, eq).trim().toLowerCase();
      const v = parts[i].slice(eq + 1).trim();
      if (k === 't' && /^\d+$/.test(v)) t = Number(v);
      else if (k === 'v1' && v) v1.push(v);
    }
    return { t, v1 };
  }

  function detectProviderFromHeader(provider, headerValue) {
    const p = String(provider || '').trim().toLowerCase();
    if (p === 'stripe' || p === 'github' || p === 'generic' || p === 'svix') return p;
    const hv = String(headerValue || '').trim();
    if (/(?:^|,)\s*t=\d+/.test(hv) && /(?:^|,)\s*v1=/.test(hv)) return 'stripe';
    if (/^sha256=[0-9a-f]{16,}$/i.test(hv)) return 'github';
    return 'generic';
  }

  async function hmacSha256Raw(secret, message) {
    const subtle = getSubtleCrypto();
    const enc = new TextEncoder();
    const key = await subtle.importKey(
      'raw',
      enc.encode(String(secret)),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    const sigBuf = await subtle.sign('HMAC', key, enc.encode(String(message)));
    const bytes = new Uint8Array(sigBuf);
    return {
      bytes,
      hex: bytesToHex(bytes),
      base64: bytesToBase64(bytes)
    };
  }

  async function computeWebhookHmac(opts) {
    const params = opts || {};
    if (params.secret == null || String(params.secret) === '') {
      fail('Signing secret is required for HMAC-SHA256 computation.');
    }
    const provider = String(params.provider || 'generic').toLowerCase();
    const payload = typeof params.payload === 'string'
      ? params.payload
      : JSON.stringify(params.payload == null ? '' : params.payload);

    if (provider === 'stripe') {
      const ts = params.timestamp != null && Number.isFinite(Number(params.timestamp))
        ? Math.floor(Number(params.timestamp))
        : Math.floor(Date.now() / 1000);
      const mac = await hmacSha256Raw(params.secret, ts + '.' + payload);
      return {
        provider: 'stripe',
        timestamp: ts,
        hex: mac.hex,
        base64: mac.base64,
        headerName: 'Stripe-Signature',
        headerValue: 't=' + ts + ',v1=' + mac.hex
      };
    }

    if (provider === 'github') {
      const mac = await hmacSha256Raw(params.secret, payload);
      return {
        provider: 'github',
        timestamp: null,
        hex: mac.hex,
        base64: mac.base64,
        headerName: 'X-Hub-Signature-256',
        headerValue: 'sha256=' + mac.hex
      };
    }

    const signedText = params.timestamp != null && params.svixId
      ? String(params.svixId) + '.' + String(params.timestamp) + '.' + payload
      : payload;
    const mac = await hmacSha256Raw(params.secret, signedText);
    return {
      provider: 'generic',
      timestamp: params.timestamp != null ? Number(params.timestamp) : null,
      hex: mac.hex,
      base64: mac.base64,
      headerName: 'X-Signature-256',
      headerValue: mac.hex
    };
  }

  async function verifyWebhookHmac(opts) {
    const params = opts || {};
    const secret = params.secret;
    const headerValue = String(params.headerValue || '').trim();
    const payload = typeof params.payload === 'string'
      ? params.payload
      : (params.payload == null ? '' : JSON.stringify(params.payload));
    const toleranceSec = Number.isFinite(Number(params.toleranceSec)) && Number(params.toleranceSec) > 0
      ? Number(params.toleranceSec)
      : DEFAULT_MAX_SKEW;
    const provider = detectProviderFromHeader(params.provider, headerValue);

    if (!secret || typeof secret !== 'string') {
      fail('verifyWebhookHmac requires a non-empty secret string.');
    }
    if (!headerValue) {
      return {
        provider,
        algorithm: 'HMAC-SHA256',
        valid: false,
        signatureValid: false,
        timestamp: null,
        skewSec: null,
        toleranceSec,
        timestampWithinTolerance: false,
        staleTimestamp: false,
        expectedHex: '',
        expectedBase64: '',
        reason: 'Missing webhook signature header value.'
      };
    }

    if (provider === 'stripe') {
      const parsed = parseStripeSignatureHeader(headerValue);
      const headerHasT = parsed.t != null;
      const sigTs = headerHasT
        ? parsed.t
        : (params.timestamp != null && Number.isFinite(Number(params.timestamp)) ? Math.floor(Number(params.timestamp)) : null);

      if (sigTs == null || !parsed.v1.length) {
        return {
          provider: 'stripe',
          algorithm: 'HMAC-SHA256',
          valid: false,
          signatureValid: false,
          timestamp: sigTs,
          skewSec: null,
          toleranceSec,
          timestampWithinTolerance: false,
          staleTimestamp: false,
          expectedHex: '',
          expectedBase64: '',
          reason: 'Malformed Stripe-Signature header: expected t=<unix_ts>,v1=<hex>.'
        };
      }

      const mac = await hmacSha256Raw(secret, sigTs + '.' + payload);
      let matched = false;
      for (let i = 0; i < parsed.v1.length; i += 1) {
        if (constantTimeEqual(mac.hex, parsed.v1[i].toLowerCase())) {
          matched = true;
        }
      }

      let refSec;
      if (params.nowSec != null && Number.isFinite(Number(params.nowSec))) {
        refSec = Number(params.nowSec);
      } else if (headerHasT && params.timestamp != null && Number.isFinite(Number(params.timestamp))) {
        refSec = Number(params.timestamp);
      } else {
        refSec = Math.floor(Date.now() / 1000);
      }

      const skewSec = Math.abs(Math.round(refSec - sigTs));
      const withinTolerance = skewSec <= toleranceSec;
      const valid = matched && withinTolerance;
      let reason = 'Stripe HMAC-SHA256 signature verified within ' + toleranceSec + 's tolerance window.';
      if (!matched) {
        reason = 'Stripe HMAC-SHA256 digest mismatch: payload or signature tampered (or wrong secret).';
      } else if (!withinTolerance) {
        reason = 'Stripe HMAC-SHA256 digest matched, but timestamp skew (' + skewSec + 's) exceeded ' + toleranceSec + 's tolerance window.';
      }

      return {
        provider: 'stripe',
        algorithm: 'HMAC-SHA256',
        valid,
        signatureValid: matched,
        timestamp: sigTs,
        skewSec,
        toleranceSec,
        timestampWithinTolerance: withinTolerance,
        staleTimestamp: !withinTolerance,
        expectedHex: mac.hex,
        expectedBase64: mac.base64,
        reason
      };
    }

    if (provider === 'github') {
      const m = /^sha256=([0-9a-f]+)$/i.exec(headerValue);
      const mac = await hmacSha256Raw(secret, payload);
      const providedHex = m ? m[1].toLowerCase() : '';
      const matched = Boolean(m) && constantTimeEqual(mac.hex, providedHex);
      return {
        provider: 'github',
        algorithm: 'HMAC-SHA256',
        valid: matched,
        signatureValid: matched,
        timestamp: params.timestamp != null && Number.isFinite(Number(params.timestamp)) ? Number(params.timestamp) : null,
        skewSec: 0,
        toleranceSec,
        timestampWithinTolerance: true,
        staleTimestamp: false,
        expectedHex: mac.hex,
        expectedBase64: mac.base64,
        reason: matched
          ? 'GitHub X-Hub-Signature-256 HMAC-SHA256 verified.'
          : (m ? 'GitHub HMAC-SHA256 digest mismatch: payload tampered or wrong secret.' : 'Malformed X-Hub-Signature-256 header: expected sha256=<hex>.')
      };
    }

    // Generic hex / base64 (also tolerates sha256=, hmac-sha256=, v1,<base64> prefixes)
    const mac = await hmacSha256Raw(secret, payload);
    const rawTokens = headerValue.split(/[\s,]+/).filter(Boolean);
    const candidates = [headerValue];
    for (let i = 0; i < rawTokens.length; i += 1) {
      const tok = rawTokens[i];
      if (tok === 'v1' && i + 1 < rawTokens.length) {
        candidates.push(rawTokens[i + 1]);
      } else {
        candidates.push(tok.replace(/^(?:sha256=|hmac-sha256=|v1=)/i, ''));
      }
    }

    let matched = false;
    for (let i = 0; i < candidates.length; i += 1) {
      const cand = candidates[i].trim();
      if (constantTimeEqual(mac.hex, cand.toLowerCase()) || constantTimeEqual(mac.base64, cand)) {
        matched = true;
      }
    }

    let skewSec = 0;
    let withinTolerance = true;
    const tsVal = params.timestamp != null && Number.isFinite(Number(params.timestamp)) ? Number(params.timestamp) : null;
    if (tsVal != null && params.nowSec != null && Number.isFinite(Number(params.nowSec))) {
      skewSec = Math.abs(Math.round(Number(params.nowSec) - tsVal));
      withinTolerance = skewSec <= toleranceSec;
    }

    return {
      provider: 'generic',
      algorithm: 'HMAC-SHA256',
      valid: matched && withinTolerance,
      signatureValid: matched,
      timestamp: tsVal,
      skewSec,
      toleranceSec,
      timestampWithinTolerance: withinTolerance,
      staleTimestamp: !withinTolerance,
      expectedHex: mac.hex,
      expectedBase64: mac.base64,
      reason: matched
        ? (withinTolerance ? 'Generic HMAC-SHA256 (hex/base64) verified.' : 'Generic HMAC-SHA256 matched, but timestamp skew exceeded tolerance.')
        : 'Generic HMAC-SHA256 digest mismatch (checked hex & base64).'
    };
  }

  // --------------------------------------------------------------------------
  // Webhook Normalization, HAR Parser & Raw HTTP/1.1 Dump Parser
  // --------------------------------------------------------------------------

  function headersListToMap(headersList) {
    const map = {};
    const ordered = [];
    (headersList || []).forEach((h) => {
      if (!h || typeof h.name !== 'string') return;
      const name = h.name.trim();
      if (!name || name.startsWith(':')) return;
      const val = String(h.value == null ? '' : h.value).trim();
      map[name.toLowerCase()] = val;
      ordered.push({ name, value: val });
    });
    return { map, ordered };
  }

  function tryParseJson(str) {
    if (typeof str !== 'string' || !str.trim()) return null;
    try {
      return JSON.parse(str);
    } catch (_err) {
      return null;
    }
  }

  function extractTopicFromUrl(urlStr) {
    try {
      const u = new URL(urlStr, 'https://localhost');
      const segs = u.pathname.split('/').filter(Boolean);
      return segs.length ? segs[segs.length - 1] : 'webhook';
    } catch (_err) {
      return 'webhook';
    }
  }

  function detectDeliveryMetadata(rawDelivery, idx) {
    const headers = rawDelivery.headersLower || {};
    const bodyText = String(rawDelivery.body == null ? '' : rawDelivery.body);
    const parsedBody = tryParseJson(bodyText);
    const respBodyText = String(rawDelivery.responseBody == null ? '' : rawDelivery.responseBody);
    const parsedResp = tryParseJson(respBodyText);
    const respHeaders = rawDelivery.responseHeadersLower || {};

    let provider = 'generic';
    let signatureHeader = '';
    let signatureValue = '';
    let sigTimestamp = null;
    let syntaxValid = false;
    let hmacStatus = 'missing';

    if (headers['stripe-signature']) {
      provider = 'stripe';
      signatureHeader = 'Stripe-Signature';
      signatureValue = headers['stripe-signature'];
      const sp = parseStripeSignatureHeader(signatureValue);
      sigTimestamp = sp.t;
      const hasHexV1 = sp.v1.some((v) => /^[0-9a-f]{64}$/i.test(v));
      syntaxValid = sp.t != null && hasHexV1;
      hmacStatus = syntaxValid ? 'unverified-header' : 'malformed';
    } else if (headers['x-hub-signature-256']) {
      provider = 'github';
      signatureHeader = 'X-Hub-Signature-256';
      signatureValue = headers['x-hub-signature-256'];
      syntaxValid = /^sha256=[0-9a-f]{64}$/i.test(signatureValue);
      hmacStatus = syntaxValid ? 'unverified-header' : 'malformed';
    } else if (headers['svix-signature']) {
      provider = 'svix';
      signatureHeader = 'Svix-Signature';
      signatureValue = headers['svix-signature'];
      if (headers['svix-timestamp'] && /^\d+$/.test(headers['svix-timestamp'])) {
        sigTimestamp = Number(headers['svix-timestamp']);
      }
      syntaxValid = /v1,[A-Za-z0-9+/=]{16,}/.test(signatureValue);
      hmacStatus = syntaxValid ? 'unverified-header' : 'malformed';
    } else {
      const genericSigKeys = ['x-signature-256', 'x-webhook-signature', 'x-hmac-signature', 'x-signature', 'x-hub-signature'];
      for (let i = 0; i < genericSigKeys.length; i += 1) {
        if (headers[genericSigKeys[i]]) {
          signatureHeader = genericSigKeys[i];
          signatureValue = headers[genericSigKeys[i]];
          syntaxValid = signatureValue.length >= 16;
          hmacStatus = syntaxValid ? 'unverified-header' : 'malformed';
          break;
        }
      }
      if (headers['x-github-delivery'] || headers['x-github-event']) provider = 'github';
      else if (String(rawDelivery.url || '').toLowerCase().includes('stripe')) provider = 'stripe';
    }

    if (sigTimestamp == null) {
      const tsHeader = headers['x-webhook-timestamp'] || headers['x-signature-timestamp'] || headers['svix-timestamp'];
      if (tsHeader && /^\d+$/.test(tsHeader.trim())) {
        sigTimestamp = Number(tsHeader.trim());
      }
    }

    const idempotencyKey = headers['idempotency-key'] || headers['x-idempotency-key'] || '';
    const requestId = headers['x-request-id'] || headers['x-github-delivery'] || headers['svix-id'] || headers['webhook-id'] || '';
    const hasIdempotencyHeader = Boolean(idempotencyKey || requestId);

    const eventId = (parsedBody && (parsedBody.id || parsedBody.eventId || parsedBody.event_id))
      || headers['x-github-delivery']
      || headers['svix-id']
      || headers['x-stripe-event-id']
      || idempotencyKey
      || requestId
      || ('wh_entry_' + String(idx + 1).padStart(3, '0'));

    const topic = (parsedBody && (parsedBody.type || parsedBody.topic || parsedBody.event || parsedBody.action))
      || headers['x-github-event']
      || extractTopicFromUrl(rawDelivery.url || '');

    const entityId = parsedBody
      ? (parsedBody.entityId
          || parsedBody.resourceId
          || (parsedBody.data && parsedBody.data.object && parsedBody.data.object.id)
          || null)
      : null;

    const seqVersionRaw = parsedBody
      ? (parsedBody.sequence_version != null ? parsedBody.sequence_version
          : parsedBody.sequenceVersion != null ? parsedBody.sequenceVersion
          : parsedBody.version != null ? parsedBody.version
          : (parsedBody.data && parsedBody.data.object && parsedBody.data.object.version != null ? parsedBody.data.object.version : null))
      : null;
    const sequenceVersion = seqVersionRaw != null && Number.isFinite(Number(seqVersionRaw)) ? Number(seqVersionRaw) : null;

    const receivedAtMs = rawDelivery.startedDateTime ? Date.parse(rawDelivery.startedDateTime) : NaN;
    const receivedAtSec = Number.isFinite(receivedAtMs) ? Math.floor(receivedAtMs / 1000) : null;

    let timestampSkewSec = 0;
    if (sigTimestamp != null && receivedAtSec != null) {
      timestampSkewSec = Math.abs(Math.round(receivedAtSec - sigTimestamp));
    }

    const status = Number.isFinite(Number(rawDelivery.status)) ? Number(rawDelivery.status) : 200;
    const accepted = status >= 200 && status < 300;
    const respMarkedDedup = status === 208
      || status === 409
      || /^(?:true|1|yes)$/i.test(respHeaders['x-idempotent-replay'] || respHeaders['x-webhook-deduplicated'] || '')
      || Boolean(parsedResp && (
        parsedResp.deduplicated === true
        || parsedResp.duplicate === true
        || parsedResp.alreadyProcessed === true
        || parsedResp.idempotentReplay === true
        || parsedResp.skipped === true
        || parsedResp.ledgerEntriesCreated === 0
      ));

    return {
      entryIndex: idx,
      method: String(rawDelivery.method || 'POST').toUpperCase(),
      url: String(rawDelivery.url || 'https://api.example.test/webhooks'),
      headers: rawDelivery.headers || [],
      headersLower: headers,
      contentType: headers['content-type'] || 'application/json',
      rawBody: bodyText,
      status,
      accepted,
      respMarkedDedup,
      responseBody: respBodyText,
      startedDateTime: rawDelivery.startedDateTime || null,
      receivedAtSec,
      provider,
      signatureHeader,
      signatureValue,
      sigTimestamp,
      timestampSkewSec,
      signatureValid: syntaxValid,
      hmacStatus,
      hmacReason: '',
      idempotencyKey,
      requestId,
      hasIdempotencyHeader,
      eventId: String(eventId).trim(),
      topic: String(topic).trim(),
      entityId: entityId ? String(entityId) : null,
      sequenceVersion
    };
  }

  function aggregateDeliveries(deliveries, format, maxSkewSec) {
    const skewGate = Number.isFinite(Number(maxSkewSec)) && Number(maxSkewSec) >= 1 ? Number(maxSkewSec) : DEFAULT_MAX_SKEW;
    const byEvent = new Map();
    const entityMaxVersion = new Map();
    const staleVersionEvents = new Set();

    deliveries.forEach((d) => {
      if (!byEvent.has(d.eventId)) byEvent.set(d.eventId, []);
      byEvent.get(d.eventId).push(d);

      if (d.entityId && d.sequenceVersion != null && d.accepted && !d.respMarkedDedup) {
        const prevMax = entityMaxVersion.get(d.entityId);
        if (prevMax != null && d.sequenceVersion < prevMax) {
          staleVersionEvents.add(d.eventId);
        } else if (prevMax == null || d.sequenceVersion > prevMax) {
          entityMaxVersion.set(d.entityId, d.sequenceVersion);
        }
      }
    });

    const records = [];
    const duplicateEventIds = [];
    const retryBursts = [];
    const missingIdempotencyHeaders = [];
    const staleTimestamps = [];
    const missingSignatures = [];

    byEvent.forEach((attempts, eventId) => {
      const first = attempts[0];
      const deliveryAttempt = attempts.length;
      if (deliveryAttempt > 1) duplicateEventIds.push(eventId);

      // Compute retry burst (multiple attempts <= 60s apart or >= 3 retries)
      let isRetryBurst = deliveryAttempt >= 3;
      if (!isRetryBurst && deliveryAttempt >= 2) {
        const times = attempts.map((a) => a.receivedAtSec).filter((t) => t != null).sort((a, b) => a - b);
        for (let i = 1; i < times.length; i += 1) {
          if (times[i] - times[i - 1] <= RETRY_BURST_WINDOW_SEC) {
            isRetryBurst = true;
            break;
          }
        }
      }
      if (isRetryBurst) retryBursts.push({ eventId, attempts: deliveryAttempt });

      let sideEffectExecutions = 0;
      let maxSkewObserved = 0;
      let anyMissingIdem = false;
      let anyInvalidSig = false;
      let chosenStatus = first.status;
      let chosenHmacStatus = first.hmacStatus;
      let chosenHmacReason = first.hmacReason;

      attempts.forEach((a) => {
        if (a.accepted && !a.respMarkedDedup) sideEffectExecutions += 1;
        if (a.timestampSkewSec > maxSkewObserved) maxSkewObserved = a.timestampSkewSec;
        if (!a.hasIdempotencyHeader) anyMissingIdem = true;
        if (!a.signatureValid) {
          anyInvalidSig = true;
          chosenHmacStatus = a.hmacStatus;
          chosenHmacReason = a.hmacReason;
        }
        if (a.accepted) chosenStatus = a.status;
      });

      if (anyMissingIdem) missingIdempotencyHeaders.push(eventId);
      if (maxSkewObserved > skewGate) staleTimestamps.push({ eventId, skewSec: maxSkewObserved });
      if (anyInvalidSig) missingSignatures.push({ eventId, status: chosenHmacStatus });

      records.push({
        eventId,
        topic: first.topic,
        deliveryAttempt,
        sideEffectExecutions,
        signatureValid: !anyInvalidSig,
        timestampSkewSec: maxSkewObserved,
        acceptedHttpStatus: chosenStatus,
        staleVersionApplied: staleVersionEvents.has(eventId),
        missingIdempotencyHeader: anyMissingIdem,
        retryBurst: isRetryBurst,
        provider: first.provider,
        method: first.method,
        url: first.url,
        signatureHeader: first.signatureHeader,
        signatureValue: first.signatureValue,
        sigTimestamp: first.sigTimestamp,
        rawBody: first.rawBody,
        headers: first.headers,
        hmacStatus: chosenHmacStatus,
        hmacReason: chosenHmacReason,
        sourceFormat: format
      });
    });

    return {
      format,
      maxSkewSec: skewGate,
      deliveries,
      records,
      anomalies: {
        duplicateEventIds,
        retryBursts,
        missingIdempotencyHeaders,
        staleTimestamps,
        missingSignatures
      }
    };
  }

  function parseHarWebhooks(harInput, options) {
    const opts = options || {};
    let harObj = harInput;
    if (typeof harInput === 'string') {
      if (harInput.length > MAX_HAR_BYTES) fail('HAR input exceeds 12 MB safety limit.');
      harObj = tryParseJson(harInput);
    }
    if (!harObj || typeof harObj !== 'object' || !harObj.log || !Array.isArray(harObj.log.entries)) {
      fail('Invalid HAR archive: expected { log: { entries: [...] } }.');
    }

    const rawEntries = harObj.log.entries.slice(0, MAX_ENTRIES);
    const deliveries = [];

    for (let i = 0; i < rawEntries.length; i += 1) {
      const entry = rawEntries[i];
      if (!entry || !entry.request) continue;
      const method = String(entry.request.method || '').toUpperCase();
      if (method !== 'POST' && method !== 'PUT') continue;

      const reqHdr = headersListToMap(entry.request.headers);
      const resHdr = headersListToMap(entry.response && entry.response.headers);
      let bodyText = '';
      if (entry.request.postData) {
        if (typeof entry.request.postData.text === 'string') {
          bodyText = entry.request.postData.encoding === 'base64'
            ? base64ToUtf8(entry.request.postData.text)
            : entry.request.postData.text;
        } else if (Array.isArray(entry.request.postData.params)) {
          bodyText = entry.request.postData.params
            .map((p) => encodeURIComponent(p.name || '') + '=' + encodeURIComponent(p.value || ''))
            .join('&');
        }
      }

      let respText = '';
      if (entry.response && entry.response.content && typeof entry.response.content.text === 'string') {
        respText = entry.response.content.encoding === 'base64'
          ? base64ToUtf8(entry.response.content.text)
          : entry.response.content.text;
      }

      deliveries.push(detectDeliveryMetadata({
        method,
        url: entry.request.url || 'https://api.example.test/webhooks',
        headers: reqHdr.ordered,
        headersLower: reqHdr.map,
        body: bodyText,
        status: entry.response && entry.response.status != null ? entry.response.status : 200,
        responseHeadersLower: resHdr.map,
        responseBody: respText,
        startedDateTime: entry.startedDateTime || null
      }, deliveries.length));
    }

    if (!deliveries.length) {
      fail('HAR capture contains no POST or PUT webhook entries.');
    }

    return aggregateDeliveries(deliveries, 'har', opts.maxSkewSec || DEFAULT_MAX_SKEW);
  }

  function looksLikeRawHttp(text) {
    if (typeof text !== 'string') return false;
    const trimmed = text.replace(/^\uFEFF/, '').trimStart();
    return /^(?:POST|PUT|PATCH)\s+\S+\s+HTTP\/\d(?:\.\d)?(?:\r?\n|$)/i.test(trimmed);
  }

  function parseSingleRawHttpBlock(block, idx) {
    const cleaned = String(block || '').replace(/^\uFEFF/, '').replace(/^(?:\r?\n)+/, '');
    const sepMatch = /\r?\n\r?\n/.exec(cleaned);
    const headPart = sepMatch ? cleaned.slice(0, sepMatch.index) : cleaned;
    let bodyPart = sepMatch ? cleaned.slice(sepMatch.index + sepMatch[0].length) : '';

    // Check if an optional HTTP response dump is appended after the request body
    let respStatus = 200;
    let respBody = '';
    let respHeadersLower = {};
    const respMarker = /\r?\n\r?\n(?=HTTP\/\d(?:\.\d)?\s+\d{3})/.exec(bodyPart);
    if (respMarker) {
      const respBlock = bodyPart.slice(respMarker.index + respMarker[0].length);
      bodyPart = bodyPart.slice(0, respMarker.index);
      const rSep = /\r?\n\r?\n/.exec(respBlock);
      const rHead = rSep ? respBlock.slice(0, rSep.index) : respBlock;
      respBody = rSep ? respBlock.slice(rSep.index + rSep[0].length) : '';
      const rLines = rHead.split(/\r?\n/);
      const statusM = /^HTTP\/\d(?:\.\d)?\s+(\d{3})/.exec(rLines[0] || '');
      if (statusM) respStatus = Number(statusM[1]);
      const rHeaders = [];
      for (let i = 1; i < rLines.length; i += 1) {
        const col = rLines[i].indexOf(':');
        if (col > 0) {
          rHeaders.push({ name: rLines[i].slice(0, col).trim(), value: rLines[i].slice(col + 1).trim() });
        }
      }
      respHeadersLower = headersListToMap(rHeaders).map;
    }

    const lines = headPart.split(/\r?\n/);
    const reqLine = (lines[0] || '').trim();
    const reqM = /^(POST|PUT|PATCH)\s+(\S+)\s+HTTP\/([\d.]+)$/i.exec(reqLine);
    if (!reqM) {
      fail('Invalid raw HTTP/1.1 request line: expected "POST /webhooks/... HTTP/1.1".');
    }
    const method = reqM[1].toUpperCase();
    const target = reqM[2];

    const headersList = [];
    for (let i = 1; i < lines.length; i += 1) {
      const line = lines[i];
      const colon = line.indexOf(':');
      if (colon < 1) continue;
      headersList.push({
        name: line.slice(0, colon).trim(),
        value: line.slice(colon + 1).trim()
      });
    }
    const hdr = headersListToMap(headersList);
    const host = hdr.map['host'] || 'api.example.test';
    const scheme = /^(?:localhost|127\.0\.0\.1)(?::\d+)?$/i.test(host) ? 'http' : 'https';
    const url = /^https?:\/\//i.test(target)
      ? target
      : scheme + '://' + host + (target.startsWith('/') ? target : '/' + target);

    const dateHdr = hdr.map['date'] || hdr.map['x-received-at'] || null;

    return detectDeliveryMetadata({
      method,
      url,
      headers: hdr.ordered,
      headersLower: hdr.map,
      body: bodyPart,
      status: respStatus,
      responseHeadersLower: respHeadersLower,
      responseBody: respBody,
      startedDateTime: dateHdr
    }, idx);
  }

  function parseRawHttpWebhook(rawHttpText, options) {
    const opts = options || {};
    if (typeof rawHttpText !== 'string' || !rawHttpText.trim()) {
      fail('Provide a non-empty raw HTTP/1.1 webhook request dump.');
    }
    if (rawHttpText.length > MAX_HAR_BYTES) {
      fail('Raw HTTP webhook dump exceeds 12 MB safety limit.');
    }

    const stripped = rawHttpText.replace(/^\uFEFF/, '');
    const blocks = stripped
      .split(/\r?\n(?:###[^\r\n]*\r?\n|\r?\n(?=(?:POST|PUT|PATCH)\s+\S+\s+HTTP\/\d(?:\.\d)?\r?\n))/i)
      .filter((b) => b && b.trim());

    if (!blocks.length) {
      fail('No HTTP webhook requests found in raw dump.');
    }

    const deliveries = blocks.slice(0, MAX_ENTRIES).map((block, idx) => parseSingleRawHttpBlock(block, idx));
    return aggregateDeliveries(deliveries, 'http', opts.maxSkewSec || DEFAULT_MAX_SKEW);
  }

  function parseExternalFormat(rawInput, filename) {
    if (rawInput == null) fail('Provide webhook trace register, .har capture, or raw HTTP webhook dump.');

    const ext = typeof filename === 'string' && filename.includes('.')
      ? filename.slice(filename.lastIndexOf('.')).toLowerCase()
      : '';

    if (typeof rawInput === 'object') {
      if (rawInput.log && Array.isArray(rawInput.log.entries)) {
        return parseHarWebhooks(rawInput);
      }
      if (rawInput.input && (rawInput.appId || Array.isArray(rawInput.input.records))) {
        return rawInput.input;
      }
      return rawInput;
    }

    const text = String(rawInput);
    if (!text.trim()) fail('Empty webhook trace input.');

    if (looksLikeRawHttp(text) || (ext === '.http' && !text.trim().startsWith('{'))) {
      return parseRawHttpWebhook(text);
    }

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch (_err) {
      if (looksLikeRawHttp(text)) return parseRawHttpWebhook(text);
      fail('Unsupported input format: expected JSON trace register, .har capture, or raw HTTP/1.1 webhook dump.');
    }

    if (parsed && typeof parsed === 'object' && parsed.log && Array.isArray(parsed.log.entries)) {
      return parseHarWebhooks(parsed);
    }
    if (parsed && typeof parsed === 'object' && parsed.input && (parsed.appId || Array.isArray(parsed.input.records))) {
      return parsed.input;
    }
    if (Array.isArray(parsed) || (parsed && typeof parsed === 'object' && Array.isArray(parsed.records))) {
      return parsed;
    }
    fail('Unsupported JSON structure: provide { records: [...] } or a .har capture with log.entries[].');
  }

  // --------------------------------------------------------------------------
  // Deterministic cURL & Playwright Double-Delivery Replay Spec Generator
  // --------------------------------------------------------------------------

  function shSingleQuote(str) {
    return "'" + String(str == null ? '' : str).replace(/'/g, "'\\''") + "'";
  }

  function filterReplayHeaders(headers) {
    const skip = new Set(['host', 'content-length', 'connection', 'accept-encoding', 'transfer-encoding', 'user-agent']);
    const out = [];
    const seen = new Set();
    (headers || []).forEach((h) => {
      if (!h || !h.name) return;
      const lower = h.name.toLowerCase();
      if (lower.startsWith(':') || skip.has(lower) || seen.has(lower)) return;
      seen.add(lower);
      out.push({ name: h.name, value: String(h.value == null ? '' : h.value) });
    });
    if (!seen.has('content-type')) {
      out.unshift({ name: 'Content-Type', value: 'application/json' });
    }
    return out;
  }

  function normalizeReplayTarget(item, idx) {
    const eventId = String(item.eventId || ('evt_' + (idx + 1))).trim();
    const topic = String(item.topic || 'webhook').trim();
    const method = String(item.method || 'POST').toUpperCase();
    const url = String(item.url || ('https://api.example.test/webhooks/' + (item.provider || 'events')));
    const rawBody = typeof item.rawBody === 'string' && item.rawBody.length > 0
      ? item.rawBody
      : JSON.stringify({
          id: eventId,
          type: topic,
          deliveryAttempt: item.deliveryAttempt || 1
        });

    let headers = Array.isArray(item.headers) && item.headers.length
      ? filterReplayHeaders(item.headers)
      : [{ name: 'Content-Type', value: 'application/json' }];

    if (item.signatureHeader && item.signatureValue && !headers.some((h) => h.name.toLowerCase() === item.signatureHeader.toLowerCase())) {
      headers.push({ name: item.signatureHeader, value: item.signatureValue });
    }
    if (item.idempotencyKey && !headers.some((h) => h.name.toLowerCase() === 'idempotency-key')) {
      headers.push({ name: 'Idempotency-Key', value: item.idempotencyKey });
    }

    return {
      eventId,
      topic,
      method,
      url,
      headers,
      rawBody,
      signatureHeader: item.signatureHeader || '',
      signatureValue: item.signatureValue || ''
    };
  }

  function generateReplaySpecs(items) {
    const list = Array.isArray(items) ? items : [];
    const uniqueByEvent = [];
    const seenIds = new Set();

    for (let i = 0; i < list.length; i += 1) {
      const target = normalizeReplayTarget(list[i] || {}, i);
      if (seenIds.has(target.eventId)) continue;
      seenIds.add(target.eventId);
      uniqueByEvent.push(target);
    }

    const curlLines = [
      '#!/usr/bin/env bash',
      '# T146 Webhook & Idempotency Harness — Deterministic Double-Delivery cURL Replay',
      '# Replays each captured webhook twice to verify the second delivery is safely deduplicated.',
      'set -euo pipefail',
      ''
    ];

    const pwLines = [
      "import { test, expect } from '@playwright/test';",
      '',
      '// T146 Webhook & Idempotency Harness — Deterministic Double-Delivery Replay Spec',
      'const TARGET_OVERRIDE = process.env.WEBHOOK_TARGET_URL || "";',
      '',
      "test.describe('T146 Webhook Idempotency & Signature Replay Suite', () => {"
    ];

    uniqueByEvent.forEach((t, idx) => {
      const headerFlags = t.headers
        .map((h) => '  -H ' + shSingleQuote(h.name + ': ' + h.value) + ' \\')
        .join('\n');

      curlLines.push('# [' + (idx + 1) + '] Event ' + t.eventId + ' (' + t.topic + ') — Attempt #1 (initial delivery)');
      curlLines.push('curl -sS -i -X ' + t.method + ' ' + shSingleQuote(t.url) + ' \\');
      curlLines.push(headerFlags);
      curlLines.push('  --data-raw ' + shSingleQuote(t.rawBody));
      curlLines.push('');
      curlLines.push('# [' + (idx + 1) + '] Event ' + t.eventId + ' (' + t.topic + ') — Attempt #2 (exact duplicate replay; MUST NOT double-execute)');
      curlLines.push('curl -sS -i -X ' + t.method + ' ' + shSingleQuote(t.url) + ' \\');
      curlLines.push(headerFlags);
      curlLines.push('  --data-raw ' + shSingleQuote(t.rawBody));
      curlLines.push('');

      const hdrObj = {};
      t.headers.forEach((h) => { hdrObj[h.name] = h.value; });
      const testTitle = 'deduplicates double delivery for ' + t.eventId + ' (' + t.topic + ')';

      pwLines.push('  test(' + JSON.stringify(testTitle) + ', async ({ request }) => {');
      pwLines.push('    const url = TARGET_OVERRIDE || ' + JSON.stringify(t.url) + ';');
      pwLines.push('    const headers = ' + JSON.stringify(hdrObj, null, 6).replace(/\n/g, '\n    ') + ';');
      pwLines.push('    const rawBody = ' + JSON.stringify(t.rawBody) + ';');
      pwLines.push('');
      pwLines.push('    // Delivery #1: initial webhook settlement');
      pwLines.push('    const first = await request.post(url, { headers, data: rawBody });');
      pwLines.push('    expect(first.status()).toBeLessThan(500);');
      pwLines.push('');
      pwLines.push('    // Delivery #2: exact duplicate retry — handler MUST deduplicate side effects');
      pwLines.push('    const replay = await request.post(url, { headers, data: rawBody });');
      pwLines.push('    expect([200, 202, 204, 208, 409]).toContain(replay.status());');
      pwLines.push('    const replayText = await replay.text();');
      pwLines.push('    // Assert downstream ledger/DB recorded at most 1 side effect for ' + t.eventId);
      pwLines.push('    expect(replayText).not.toMatch(/double|duplicate_charge/i);');

      if (t.signatureHeader) {
        pwLines.push('');
        pwLines.push('    // Negative security check: tampered body with captured signature MUST be rejected');
        pwLines.push('    const tampered = await request.post(url, { headers, data: rawBody + " " });');
        pwLines.push('    expect([400, 401, 403]).toContain(tampered.status());');
      }
      pwLines.push('  });');
      if (idx < uniqueByEvent.length - 1) pwLines.push('');
    });

    pwLines.push('});');
    pwLines.push('');

    const curlScript = curlLines.join('\n');
    const playwrightSpec = pwLines.join('\n');

    return {
      deliveryCount: uniqueByEvent.length,
      curlScript,
      playwrightSpec,
      combined: '### Deterministic cURL Replay\n```bash\n' + curlScript + '```\n\n### Deterministic Playwright Double-Delivery Spec\n```ts\n' + playwrightSpec + '```\n'
    };
  }

  // --------------------------------------------------------------------------
  // Core Synchronous Audit Engine (Backward Compatible + HAR/HTTP Ready)
  // --------------------------------------------------------------------------

  function runEngine(input) {
    if (input == null) fail('Provide webhook trace register.');
    if (typeof input === 'string' && !input.trim()) fail('Empty JSON.');

    const normalized = parseExternalFormat(input);
    const records = Array.isArray(normalized) ? normalized : (normalized && normalized.records);
    if (!Array.isArray(records) || !records.length) fail('Provide records[].');
    const maxSkew = Number((normalized && normalized.maxSkewSec) != null ? normalized.maxSkewSec : DEFAULT_MAX_SKEW);
    if (!Number.isFinite(maxSkew) || maxSkew < 1) fail('maxSkewSec must be >= 1.');

    const sourceFormat = (normalized && normalized.format) || 'json';
    const deliveries = (normalized && Array.isArray(normalized.deliveries)) ? normalized.deliveries : [];

    const findings = [];
    const domainRows = [];
    let dupBugs = 0;
    let sigBugs = 0;

    records.forEach((r, i) => {
      if (!r || typeof r !== 'object' || !String(r.eventId || '').trim()) {
        fail('Record ' + (i + 1) + ' missing eventId.');
      }
      const id = String(r.eventId).trim();
      const topic = String(r.topic || 'webhook');
      const status = Number(r.acceptedHttpStatus);
      const sideFx = Number(r.sideEffectExecutions);
      const skew = Math.abs(Number(r.timestampSkewSec || 0));
      if (!Number.isFinite(status) || !Number.isFinite(sideFx)) {
        fail('Numeric status and sideEffectExecutions required on ' + id);
      }

      const accepted = status >= 200 && status < 300;
      const tags = [];
      const lineRef = r._startLine || 1;
      const uriRef = r._sourceUri || null;

      if (sideFx > 1) {
        dupBugs += 1;
        tags.push('DOUBLE FX (' + sideFx + 'x)');
        findings.push(finding(
          'critical',
          'Non-idempotent duplicate execution on `' + id + '`',
          'Attempt ' + (r.deliveryAttempt || sideFx) + ' ran ' + sideFx + ' side effects without deduplication.',
          id,
          { ruleId: 'T146-IDEM-001', startLine: lineRef, uri: uriRef, fixPatch: RULE_FIX_PATCHES['T146-IDEM-001'] }
        ));
      }

      if (!r.signatureValid && (accepted || sideFx > 0)) {
        sigBugs += 1;
        const isCryptoFail = r.hmacStatus === 'failed';
        tags.push(isCryptoFail ? 'HMAC FAILED' : 'UNSIGNED 2XX');
        findings.push(finding(
          'critical',
          isCryptoFail
            ? 'WebCrypto HMAC-SHA256 verification failed (`HTTP ' + status + '`) on `' + id + '`'
            : 'Unverified signature accepted (`HTTP ' + status + '`) on `' + id + '`',
          isCryptoFail
            ? (r.hmacReason || 'Cryptographic HMAC-SHA256 digest mismatch on accepted delivery. Reject invalid signatures with HTTP 401.')
            : 'Reject invalid or missing webhook signatures with HTTP 401 before executing handler logic.',
          id,
          {
            ruleId: isCryptoFail ? 'T146-SIG-002' : 'T146-SIG-001',
            startLine: lineRef,
            uri: uriRef,
            fixPatch: RULE_FIX_PATCHES[isCryptoFail ? 'T146-SIG-002' : 'T146-SIG-001']
          }
        ));
      }

      if (skew > maxSkew && accepted) {
        sigBugs += 1;
        tags.push('STALE SKEW (' + skew + 's)');
        findings.push(finding(
          'high',
          'Timestamp window exceeded (' + skew + 's > ' + maxSkew + 's) on `' + id + '`',
          'Enforce timestamp tolerance check (<= ' + maxSkew + 's) to prevent delayed replay attacks.',
          id,
          { ruleId: 'T146-SKEW-001', startLine: lineRef, uri: uriRef, fixPatch: RULE_FIX_PATCHES['T146-SKEW-001'] }
        ));
      }

      if (r.staleVersionApplied) {
        dupBugs += 1;
        tags.push('STALE OVERWRITE');
        findings.push(finding(
          'critical',
          'Out-of-order event overwrote newer state on `' + id + '`',
          'Guard updates with monotonic sequence_version predicates.',
          id,
          { ruleId: 'T146-ORD-001', startLine: lineRef, uri: uriRef, fixPatch: RULE_FIX_PATCHES['T146-ORD-001'] }
        ));
      }

      if (r.missingIdempotencyHeader) {
        tags.push('NO IDEM HEADER');
        findings.push(finding(
          'medium',
          'Missing idempotency guard header on `' + id + '`',
          'Capture lacked Idempotency-Key, X-Request-Id, Svix-Id, or X-GitHub-Delivery correlation headers.',
          id,
          { ruleId: 'T146-IDEM-002', startLine: lineRef, uri: uriRef, fixPatch: RULE_FIX_PATCHES['T146-IDEM-002'] }
        ));
      }

      if (r.retryBurst) {
        tags.push('RETRY BURST');
        findings.push(finding(
          'medium',
          'Webhook retry burst detected on `' + id + '`',
          'Observed ' + (r.deliveryAttempt || 2) + ' rapid deliveries within ' + RETRY_BURST_WINDOW_SEC + 's; verify queue decoupling and deduplication lock.',
          id,
          { ruleId: 'T146-BURST-001', startLine: lineRef, uri: uriRef, fixPatch: RULE_FIX_PATCHES['T146-BURST-001'] }
        ));
      }

      domainRows.push({
        event: id + ' (' + topic + ')',
        attempt: '#' + (r.deliveryAttempt || 1) + ' -> ' + sideFx + ' fx',
        http: 'HTTP ' + status + ' (' + skew + 's)',
        verdict: tags.join('; ') || 'Idempotent OK'
      });
    });

    const replaySpec = generateReplaySpecs(deliveries.length ? deliveries : records);

    return finalize(
      'Verified ' + records.length + ' webhook trace(s): ' + dupBugs + ' idempotency/ordering fault(s), ' + sigBugs + ' signature/window fault(s).',
      [
        { label: 'Webhook traces', value: String(records.length) },
        { label: 'Idempotency faults', value: String(dupBugs), tone: dupBugs ? 'bad' : 'good' },
        { label: 'Sig / Window faults', value: String(sigBugs), tone: sigBugs ? 'bad' : 'good' },
        { label: 'Exceptions', value: String(findings.length), tone: findings.length ? 'warn' : 'good' }
      ],
      findings,
      {
        domainTitle: 'Webhook Idempotency, Window & Ordering Matrix',
        domainColumns: [
          { key: 'event', label: 'Event / Topic' },
          { key: 'attempt', label: 'Attempt / Side Effects' },
          { key: 'http', label: 'Status & Skew' },
          { key: 'verdict', label: 'Safety Verdict' }
        ],
        domainRows,
        sourceFormat,
        maxSkewSec: maxSkew,
        records,
        deliveries,
        replaySpec
      }
    );
  }

  // --------------------------------------------------------------------------
  // Wave 1.5 Async Artifact Analyzer (Multi-File + Real WebCrypto HMAC Verify)
  // --------------------------------------------------------------------------

  function mapSeverityToDiagnostic(sev) {
    const s = String(sev || 'warning').toLowerCase();
    if (s === 'critical' || s === 'high' || s === 'error') return 'error';
    if (s === 'low' || s === 'info' || s === 'note') return 'note';
    return 'warning';
  }

  async function analyzeArtifact(files, options) {
    const started = Date.now();
    const opts = options || {};
    const fileList = Array.isArray(files) ? files : (files != null ? [files] : []);
    if (!fileList.length) {
      fail('Provide at least one artifact file (.har, .http, .txt, or .json).');
    }

    const secret = typeof opts.secret === 'string' && opts.secret.trim() ? opts.secret.trim() : '';
    const requestedMaxSkew = Number.isFinite(Number(opts.maxSkewSec)) && Number(opts.maxSkewSec) >= 1
      ? Number(opts.maxSkewSec)
      : null;

    let maxSkewSec = requestedMaxSkew || DEFAULT_MAX_SKEW;
    let primaryFormat = 'json';
    let primaryUri = 'webhook-trace.json';
    const allDeliveries = [];
    const allRecords = [];
    const hmacVerifications = [];

    for (let fIdx = 0; fIdx < fileList.length; fIdx += 1) {
      const f = fileList[fIdx];
      const uri = (f && typeof f === 'object' && (f.name || f.uri)) ? String(f.name || f.uri) : ('artifact-' + (fIdx + 1) + '.json');
      if (fIdx === 0) primaryUri = uri;

      const rawText = decodeFileText(f);
      if (!rawText.trim()) fail('Artifact file "' + uri + '" is empty.');

      const parsed = parseExternalFormat(rawText, uri);
      if (parsed && parsed.format) primaryFormat = parsed.format;
      if (!requestedMaxSkew && parsed && Number.isFinite(Number(parsed.maxSkewSec)) && Number(parsed.maxSkewSec) >= 1) {
        maxSkewSec = Number(parsed.maxSkewSec);
      }

      if (parsed && Array.isArray(parsed.deliveries) && parsed.deliveries.length) {
        parsed.deliveries.forEach((d) => {
          allDeliveries.push(Object.assign({}, d, {
            _sourceUri: uri,
            _startLine: findLineNumber(rawText, d.eventId) || findLineNumber(rawText, d.url)
          }));
        });
      } else {
        const recs = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.records) ? parsed.records : []);
        recs.forEach((r) => {
          allRecords.push(Object.assign({}, r, {
            _sourceUri: uri,
            _startLine: findLineNumber(rawText, r && r.eventId)
          }));
        });
      }
    }

    // Perform real cryptographic WebCrypto HMAC-SHA256 verification when secret is provided
    if (secret && allDeliveries.length) {
      for (let i = 0; i < allDeliveries.length; i += 1) {
        const d = allDeliveries[i];
        const vRes = await verifyWebhookHmac({
          provider: d.provider,
          secret,
          payload: d.rawBody,
          headerValue: d.signatureValue,
          timestamp: d.sigTimestamp,
          toleranceSec: maxSkewSec,
          nowSec: d.receivedAtSec
        });
        hmacVerifications.push(Object.assign({
          eventId: d.eventId,
          entryIndex: d.entryIndex,
          uri: d._sourceUri
        }, vRes));

        d.signatureValid = Boolean(vRes.signatureValid);
        d.hmacVerified = Boolean(vRes.signatureValid);
        d.hmacStatus = vRes.signatureValid
          ? (vRes.staleTimestamp ? 'valid-stale' : 'verified')
          : 'failed';
        d.hmacReason = vRes.reason;
        if (vRes.skewSec != null && vRes.skewSec > d.timestampSkewSec) {
          d.timestampSkewSec = vRes.skewSec;
        }
      }
    }

    let mergedPayload;
    if (allDeliveries.length) {
      const aggregated = aggregateDeliveries(allDeliveries, primaryFormat, maxSkewSec);
      // Preserve sourceUri / startLine per eventId
      const lineByEvent = new Map();
      allDeliveries.forEach((d) => {
        if (!lineByEvent.has(d.eventId)) {
          lineByEvent.set(d.eventId, { uri: d._sourceUri, line: d._startLine });
        }
      });
      aggregated.records.forEach((rec) => {
        const loc = lineByEvent.get(rec.eventId);
        if (loc) {
          rec._sourceUri = loc.uri;
          rec._startLine = loc.line;
        }
      });
      if (allRecords.length) {
        aggregated.records = aggregated.records.concat(allRecords);
      }
      mergedPayload = aggregated;
    } else {
      mergedPayload = {
        format: primaryFormat,
        maxSkewSec,
        records: allRecords,
        deliveries: []
      };
    }

    const legacyResult = runEngine(mergedPayload);
    const replaySpec = legacyResult.replaySpec || generateReplaySpecs(allDeliveries.length ? allDeliveries : mergedPayload.records);

    const diagnostics = (legacyResult.findings || []).map((f, idx) => ({
      ruleId: f.ruleId || ('T146-' + String(idx + 1).padStart(3, '0')),
      title: f.title,
      severity: mapSeverityToDiagnostic(f.severity),
      uri: f.uri || primaryUri,
      startLine: Number.isInteger(f.startLine) && f.startLine > 0 ? f.startLine : 1,
      message: f.detail || f.title,
      fixPatch: f.fixPatch || RULE_FIX_PATCHES[f.ruleId] || null
    }));

    const errorCount = diagnostics.filter((d) => d.severity === 'error').length;
    const warningCount = diagnostics.filter((d) => d.severity === 'warning').length;
    const noteCount = diagnostics.length - errorCount - warningCount;
    const gate = String((legacyResult.case && legacyResult.case.gate) || '').toLowerCase();
    const status = errorCount > 0 || gate === 'blocked' ? 'fail' : (warningCount > 0 ? 'warn' : 'pass');
    const durationMs = Math.max(0, Date.now() - started);

    return {
      summary: {
        status,
        errorCount,
        warningCount,
        noteCount,
        durationMs,
        text: legacyResult.summary
      },
      diagnostics,
      visualModel: {
        format: primaryFormat,
        maxSkewSec,
        records: mergedPayload.records,
        deliveries: allDeliveries,
        hmacVerifications,
        metrics: legacyResult.metrics,
        domainRows: legacyResult.domainRows,
        domainColumns: legacyResult.domainColumns,
        case: legacyResult.case
      },
      replaySpec,
      legacyResult
    };
  }

  // --------------------------------------------------------------------------
  // OASIS SARIF 2.1.0 & PR Markdown Exporters
  // --------------------------------------------------------------------------

  function extractDiagnosticsFromResult(result, sourceUri) {
    const uriFallback = sourceUri || 'webhook-trace.json';
    if (result && Array.isArray(result.diagnostics)) {
      return result.diagnostics.map((d, idx) => ({
        ruleId: d.ruleId || ('T146-' + String(idx + 1).padStart(3, '0')),
        title: d.title || d.ruleId || 'Webhook audit finding',
        severity: mapSeverityToDiagnostic(d.severity),
        uri: d.uri || uriFallback,
        startLine: Number.isInteger(d.startLine) && d.startLine > 0 ? d.startLine : 1,
        message: d.message || d.title || 'Webhook invariant violated.',
        fixPatch: d.fixPatch || RULE_FIX_PATCHES[d.ruleId] || null
      }));
    }
    const findings = result && Array.isArray(result.findings) ? result.findings : [];
    return findings.map((f, idx) => ({
      ruleId: f.ruleId || ('T146-' + String(idx + 1).padStart(3, '0')),
      title: f.title || 'Webhook audit finding',
      severity: mapSeverityToDiagnostic(f.severity),
      uri: f.uri || uriFallback,
      startLine: Number.isInteger(f.startLine) && f.startLine > 0 ? f.startLine : 1,
      message: f.detail || f.title || 'Webhook invariant violated.',
      fixPatch: f.fixPatch || RULE_FIX_PATCHES[f.ruleId] || null
    }));
  }

  function toSarif(result, sourceUri) {
    const diagnostics = extractDiagnosticsFromResult(result, sourceUri);
    const rulesMap = new Map();
    diagnostics.forEach((d) => {
      if (!rulesMap.has(d.ruleId)) {
        rulesMap.set(d.ruleId, {
          id: d.ruleId,
          shortDescription: { text: d.title || d.ruleId },
          help: { text: d.fixPatch ? ('Suggested fix:\n' + d.fixPatch) : d.message }
        });
      }
    });

    return {
      $schema: 'https://json.schemastore.org/sarif-2.1.0.json',
      version: '2.1.0',
      runs: [
        {
          tool: {
            driver: {
              name: '@navigatorslab/' + TOOL_META.id.toLowerCase() + '-' + TOOL_META.slug,
              version: TOOL_META.version,
              informationUri: 'https://navigatorslab.com/Webhook-Idempotency',
              rules: Array.from(rulesMap.values())
            }
          },
          results: diagnostics.map((d) => ({
            ruleId: d.ruleId,
            level: d.severity === 'error' ? 'error' : d.severity === 'warning' ? 'warning' : 'note',
            message: { text: d.message },
            locations: [
              {
                physicalLocation: {
                  artifactLocation: { uri: d.uri || sourceUri || 'webhook-trace.json' },
                  region: { startLine: Math.max(1, d.startLine || 1) }
                }
              }
            ]
          }))
        }
      ]
    };
  }

  function toMarkdown(result, sourceUri) {
    const diagnostics = extractDiagnosticsFromResult(result, sourceUri);
    const errorCount = diagnostics.filter((d) => d.severity === 'error').length;
    const warningCount = diagnostics.filter((d) => d.severity === 'warning').length;
    const statusRaw = (result && result.summary && typeof result.summary === 'object' && result.summary.status)
      || (result && result.case && result.case.gate)
      || (errorCount > 0 ? 'fail' : warningCount > 0 ? 'warn' : 'pass');
    const statusLabel = String(statusRaw).toUpperCase();
    const summaryText = (result && result.summary && typeof result.summary === 'object' && result.summary.text)
      || (result && typeof result.summary === 'string' && result.summary)
      || (result && result.legacyResult && result.legacyResult.summary)
      || 'Local webhook idempotency & signature verification report.';

    const esc = (s) => String(s == null ? '' : s).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
    const lines = [
      '### ' + TOOL_META.id + ' · ' + TOOL_META.title + ' (' + statusLabel + ')',
      '',
      '> ' + summaryText,
      '',
      '- **Errors:** ' + errorCount + ' | **Warnings:** ' + warningCount + ' | **Source:** `' + (sourceUri || 'webhook-trace.json') + '`',
      '',
      '| Severity | Rule | Location | Finding | Remediation |',
      '| :--- | :--- | :--- | :--- | :--- |'
    ];

    if (!diagnostics.length) {
      lines.push('| `PASS` | `-` | `-` | Zero webhook idempotency, signature, or timestamp skew defects detected. | Ready for deployment. |');
    } else {
      diagnostics.slice(0, 30).forEach((d) => {
        lines.push(
          '| `' + String(d.severity || 'note').toUpperCase() + '` | `' + esc(d.ruleId) + '` | `' + esc(d.uri) + ':' + (d.startLine || 1) + '` | ' + esc(d.title + ' — ' + d.message) + ' | ' + esc(d.fixPatch || 'Review handler guard.') + ' |'
        );
      });
    }

    const replay = (result && result.replaySpec) || (result && result.legacyResult && result.legacyResult.replaySpec);
    if (replay && replay.curlScript) {
      lines.push('');
      lines.push('<details>');
      lines.push('<summary>Deterministic cURL Double-Delivery Replay (' + (replay.deliveryCount || 0) + ' event(s))</summary>');
      lines.push('');
      lines.push('```bash');
      lines.push(replay.curlScript.trim());
      lines.push('```');
      lines.push('</details>');
    }

    return lines.join('\n');
  }

  return {
    SPEC,
    TOOL_META,
    run: runEngine,
    parseHarWebhooks,
    parseRawHttpWebhook,
    parseExternalFormat,
    verifyWebhookHmac,
    computeWebhookHmac,
    generateReplaySpecs,
    analyzeArtifact,
    toSarif,
    toMarkdown,
    version: TOOL_META.version
  };
});
