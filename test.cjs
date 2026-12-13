const test = require('node:test');
const assert = require('node:assert/strict');
const {
  SPEC,
  TOOL_META,
  run,
  parseHarWebhooks,
  parseRawHttpWebhook,
  parseExternalFormat,
  verifyWebhookHmac,
  computeWebhookHmac,
  generateReplaySpecs,
  analyzeArtifact,
  toSarif,
  toMarkdown
} = require('./logic.js');
const sample = require('./sample.json');

test('T146 blocks duplicate side effects, unsigned 2xx, skew, and stale overwrite', () => {
  const r = run(sample.input);
  assert.equal(r.case.gate, 'Blocked');
  assert.ok(r.findings.length >= 4);
});

test('T146 hardened webhook handler reaches Ready', () => {
  assert.equal(run(SPEC.presets[1].input).case.gate, 'Ready');
});

test('T146 rejects malformed input', () => {
  assert.throws(() => run(null));
  assert.throws(() => run(''));
});

test('T146 exposes its catalog case gate', () => {
  const r = run(sample.input);
  assert.equal(r.case.id, SPEC.case.id);
  assert.equal(r.case.gate, r.metrics.find((m) => m.label === 'Case gate').value);
  assert.equal(r.case.acceptance.length, 3);
});

test('T146 Wave 1.5 TOOL_META exposes exact metadata and accepted extensions', () => {
  assert.equal(TOOL_META.id, 'T146');
  assert.equal(TOOL_META.slug, 'webhook-and-idempotency-harness');
  assert.equal(TOOL_META.title, 'Webhook & Idempotency Harness');
  assert.equal(TOOL_META.version, '3.5.0');
  assert.deepEqual(TOOL_META.acceptedExtensions, ['.har', '.http', '.txt', '.json']);
});

test('T146 parses realistic .har capture with duplicate Stripe evt_* POSTs & missing idempotency guard via analyzeArtifact()', async () => {
  const stripePreset = SPEC.presets.find((p) => p.id === 'stripe-har-replay');
  assert.ok(stripePreset, 'Stripe .har preset must exist');

  const harText = JSON.stringify(stripePreset.input);
  const parsed = parseHarWebhooks(stripePreset.input);
  assert.equal(parsed.format, 'har');
  assert.equal(parsed.deliveries.length, 4);
  assert.equal(parsed.records.length, 3);
  assert.ok(parsed.anomalies.duplicateEventIds.includes('evt_stripe_1001'));
  assert.ok(parsed.anomalies.missingIdempotencyHeaders.includes('evt_stripe_1001'));
  assert.ok(parsed.anomalies.retryBursts.some((b) => b.eventId === 'evt_stripe_1001'));
  assert.ok(parsed.anomalies.staleTimestamps.some((s) => s.eventId === 'evt_stripe_1002' && s.skewSec > 300));

  // Run without secret first
  const analysisNoSecret = await analyzeArtifact([
    { name: 'captures/stripe-billing.har', bytes: new TextEncoder().encode(harText) }
  ]);
  assert.equal(analysisNoSecret.summary.status, 'fail');
  assert.ok(analysisNoSecret.summary.errorCount >= 2);
  assert.ok(analysisNoSecret.summary.warningCount >= 2);
  assert.ok(typeof analysisNoSecret.summary.durationMs === 'number');
  assert.ok(analysisNoSecret.diagnostics.some((d) => d.ruleId === 'T146-IDEM-001' && d.uri === 'captures/stripe-billing.har'));
  assert.ok(analysisNoSecret.diagnostics.some((d) => d.ruleId === 'T146-IDEM-002'));
  assert.ok(analysisNoSecret.diagnostics.some((d) => d.ruleId === 'T146-SKEW-001'));
  assert.equal(analysisNoSecret.legacyResult.case.gate, 'Blocked');

  // Run with live local WebCrypto HMAC-SHA256 verification secret
  const analysisWithSecret = await analyzeArtifact(
    [{ name: 'captures/stripe-billing.har', text: harText }],
    { secret: stripePreset.demoSecret }
  );
  assert.equal(analysisWithSecret.visualModel.hmacVerifications.length, 4);
  const verif1001 = analysisWithSecret.visualModel.hmacVerifications.find((v) => v.eventId === 'evt_stripe_1001');
  const verif1002 = analysisWithSecret.visualModel.hmacVerifications.find((v) => v.eventId === 'evt_stripe_1002');
  const verif1003 = analysisWithSecret.visualModel.hmacVerifications.find((v) => v.eventId === 'evt_stripe_1003');
  assert.equal(verif1001.valid, true);
  assert.equal(verif1001.signatureValid, true);
  assert.equal(verif1002.signatureValid, true);
  assert.equal(verif1002.staleTimestamp, true);
  assert.equal(verif1002.valid, false);
  assert.equal(verif1003.signatureValid, false);
  assert.equal(verif1003.valid, false);
  assert.ok(analysisWithSecret.diagnostics.some((d) => d.ruleId === 'T146-SIG-002'));

  // run() seamlessly accepts raw .har object and .har JSON string
  const directHarRun = run(stripePreset.input);
  assert.equal(directHarRun.case.gate, 'Blocked');
  assert.equal(directHarRun.sourceFormat, 'har');
});

test('T146 parses raw HTTP/1.1 webhook dump via parseRawHttpWebhook, parseExternalFormat, and run()', async () => {
  const secret = 'raw_http_test_secret_t146';
  const ts = 1760000100;
  const body = '{"id":"evt_raw_501","type":"charge.succeeded","amount":4200}';
  const signed = await computeWebhookHmac({ provider: 'stripe', secret, payload: body, timestamp: ts });

  const rawHttp = [
    'POST /webhooks/stripe HTTP/1.1',
    'Host: billing.example.test',
    'Date: Thu, 09 Oct 2025 08:55:10 GMT',
    'Content-Type: application/json',
    'Stripe-Signature: ' + signed.headerValue,
    '',
    body
  ].join('\r\n');

  const parsed = parseRawHttpWebhook(rawHttp);
  assert.equal(parsed.format, 'http');
  assert.equal(parsed.deliveries.length, 1);
  assert.equal(parsed.deliveries[0].eventId, 'evt_raw_501');
  assert.equal(parsed.deliveries[0].topic, 'charge.succeeded');
  assert.equal(parsed.deliveries[0].url, 'https://billing.example.test/webhooks/stripe');
  assert.equal(parsed.deliveries[0].rawBody, body);
  assert.equal(parsed.deliveries[0].timestampSkewSec, 10);
  assert.ok(parsed.anomalies.missingIdempotencyHeaders.includes('evt_raw_501'));

  const extParsed = parseExternalFormat(rawHttp, 'capture.http');
  assert.equal(extParsed.format, 'http');
  assert.equal(extParsed.records[0].eventId, 'evt_raw_501');

  const syncRun = run(rawHttp);
  assert.equal(syncRun.sourceFormat, 'http');
  assert.ok(syncRun.findings.some((f) => f.ruleId === 'T146-IDEM-002'));

  const verified = await analyzeArtifact([{ name: 'capture.http', text: rawHttp }], { secret });
  assert.equal(verified.visualModel.hmacVerifications[0].valid, true);
  assert.equal(verified.visualModel.hmacVerifications[0].signatureValid, true);
});

test('T146 WebCrypto verifyWebhookHmac() validates Stripe, GitHub, and generic HMAC-SHA256 and rejects tampered payloads', async () => {
  const secret = 't146_unit_test_hmac_secret';
  const payload = '{"id":"evt_crypto_1","type":"invoice.paid","amount":9900}';
  const nowSec = 1760005000;

  // 1. Valid Stripe t=...,v1=... signature within 300s skew window
  const stripeSig = await computeWebhookHmac({ provider: 'stripe', secret, payload, timestamp: nowSec - 15 });
  const stripeOk = await verifyWebhookHmac({
    provider: 'stripe',
    secret,
    payload,
    headerValue: stripeSig.headerValue,
    timestamp: nowSec
  });
  assert.equal(stripeOk.valid, true);
  assert.equal(stripeOk.signatureValid, true);
  assert.equal(stripeOk.skewSec, 15);
  assert.equal(stripeOk.staleTimestamp, false);

  // 2. Tampered Stripe payload MUST fail
  const stripeTampered = await verifyWebhookHmac({
    provider: 'stripe',
    secret,
    payload: payload.replace('9900', '9999'),
    headerValue: stripeSig.headerValue,
    timestamp: nowSec
  });
  assert.equal(stripeTampered.valid, false);
  assert.equal(stripeTampered.signatureValid, false);

  // 3. Stale Stripe timestamp (>300s skew) flags staleTimestamp even with valid digest
  const stripeStale = await verifyWebhookHmac({
    provider: 'stripe',
    secret,
    payload,
    headerValue: stripeSig.headerValue,
    timestamp: nowSec + 500
  });
  assert.equal(stripeStale.signatureValid, true);
  assert.equal(stripeStale.staleTimestamp, true);
  assert.equal(stripeStale.valid, false);

  // 4. Valid GitHub sha256=... signature
  const ghSig = await computeWebhookHmac({ provider: 'github', secret, payload });
  assert.match(ghSig.headerValue, /^sha256=[0-9a-f]{64}$/);
  const ghOk = await verifyWebhookHmac({
    provider: 'github',
    secret,
    payload,
    headerValue: ghSig.headerValue
  });
  assert.equal(ghOk.valid, true);
  assert.equal(ghOk.signatureValid, true);

  // 5. Tampered GitHub payload MUST fail
  const ghTampered = await verifyWebhookHmac({
    provider: 'github',
    secret,
    payload: payload + ' ',
    headerValue: ghSig.headerValue
  });
  assert.equal(ghTampered.valid, false);
  assert.equal(ghTampered.signatureValid, false);

  // 6. Generic base64 HMAC-SHA256
  const genSig = await computeWebhookHmac({ provider: 'generic', secret, payload });
  const genB64Ok = await verifyWebhookHmac({
    provider: 'generic',
    secret,
    payload,
    headerValue: genSig.base64
  });
  assert.equal(genB64Ok.valid, true);
  assert.equal(genB64Ok.signatureValid, true);
});

test('T146 generates deterministic cURL + Playwright double-delivery replay specs, OASIS SARIF 2.1.0, and PR Markdown', async () => {
  const stripePreset = SPEC.presets.find((p) => p.id === 'stripe-har-replay');
  const parsed = parseHarWebhooks(stripePreset.input);
  const replayA = generateReplaySpecs(parsed.deliveries);
  const replayB = generateReplaySpecs(parsed.deliveries);

  // Deterministic output
  assert.equal(replayA.curlScript, replayB.curlScript);
  assert.equal(replayA.playwrightSpec, replayB.playwrightSpec);
  assert.equal(replayA.deliveryCount, 3);

  // Fires each webhook twice in cURL and Playwright request.post()
  assert.match(replayA.curlScript, /Attempt #1/);
  assert.match(replayA.curlScript, /Attempt #2/);
  assert.match(replayA.curlScript, /Stripe-Signature:/);
  assert.match(replayA.playwrightSpec, /import \{ test, expect \} from '@playwright\/test';/);
  assert.match(replayA.playwrightSpec, /await request\.post\(/);
  assert.match(replayA.playwrightSpec, /deduplicates double delivery for evt_stripe_1001/);

  // OASIS SARIF 2.1.0 export
  const analysis = await analyzeArtifact([{ name: 'stripe.har', text: JSON.stringify(stripePreset.input) }]);
  const sarif = toSarif(analysis, 'stripe.har');
  assert.equal(sarif.version, '2.1.0');
  assert.equal(sarif.$schema, 'https://json.schemastore.org/sarif-2.1.0.json');
  assert.equal(sarif.runs.length, 1);
  assert.equal(sarif.runs[0].tool.driver.name, '@navigatorslab/t146-webhook-and-idempotency-harness');
  assert.equal(sarif.runs[0].tool.driver.version, '3.5.0');
  assert.ok(sarif.runs[0].tool.driver.rules.length >= 2);
  assert.ok(sarif.runs[0].results.length >= 3);
  assert.equal(sarif.runs[0].results[0].locations[0].physicalLocation.artifactLocation.uri, 'stripe.har');

  // PR Markdown export
  const md = toMarkdown(analysis, 'stripe.har');
  assert.match(md, /### T146 · Webhook & Idempotency Harness \(FAIL\)/);
  assert.match(md, /\| Severity \| Rule \| Location \| Finding \| Remediation \|/);
  assert.match(md, /T146-IDEM-001/);
  assert.match(md, /Deterministic cURL Double-Delivery Replay/);
});
