import test from 'node:test';
import assert from 'node:assert/strict';
import {
  escapeHtml,
  isValidSafeUrl,
  sanitizeText,
  validateContactPayload,
  validateContentPayload,
  validateMessageStatus,
  validateProjectPayload,
} from '../api/_lib/validation.js';
import { checkRateLimit, hashIp, resetRateLimits } from '../api/_lib/rateLimit.js';
import healthHandler from '../api/health.js';
import contactHandler from '../api/contact.js';
import messagesHandler from '../api/messages.js';

function createMockRes() {
  return {
    statusCode: 200,
    headers: {},
    body: '',
    setHeader(k, v) {
      this.headers[k.toLowerCase()] = v;
    },
    end(payload = '') {
      this.body = payload;
    },
  };
}

test('sanitizeText trims and strips control characters', () => {
  assert.equal(sanitizeText('  Hello\x00 World\x07  '), 'Hello World');
  assert.equal(sanitizeText('abcdef', 3), 'abc');
});

test('escapeHtml neutralizes HTML injection characters', () => {
  assert.equal(
    escapeHtml('<script>alert("xss" & \'1\')</script>'),
    '&lt;script&gt;alert(&quot;xss&quot; &amp; &#39;1&#39;)&lt;/script&gt;',
  );
});

test('isValidSafeUrl blocks javascript: and protocol-relative URLs', () => {
  assert.equal(isValidSafeUrl('https://github.com/zackyrabani29-pixel'), true);
  assert.equal(isValidSafeUrl('/assets/finora/dashboard.jpg'), true);
  assert.equal(isValidSafeUrl(''), true);
  assert.equal(isValidSafeUrl('javascript:alert(1)'), false);
  assert.equal(isValidSafeUrl('//evil.example/script.js'), false);
});

test('validateContactPayload validates fields and catches honeypot spam', () => {
  const ok = validateContactPayload({
    name: 'Budi Santoso',
    email: 'BUDI@example.com',
    subject: 'Collaboration',
    message: 'Hello Zacky, I would love to collaborate on a data analytics project.',
    language: 'en',
  });
  assert.equal(ok.valid, true);
  assert.equal(ok.spam, false);
  assert.equal(ok.data.email, 'budi@example.com');

  const spam = validateContactPayload({
    name: 'Bot',
    email: 'bot@example.com',
    subject: 'Spam',
    message: 'Buy stuff right now please.',
    website: 'https://spam.example',
  });
  assert.equal(spam.valid, true);
  assert.equal(spam.spam, true);

  const badEmail = validateContactPayload({
    name: 'Alice',
    email: 'not-an-email',
    subject: 'Hi',
    message: 'Valid length message text here.',
  });
  assert.equal(badEmail.valid, false);
});

test('validateProjectPayload enforces slug format and safe URLs', () => {
  const good = validateProjectPayload({
    slug: 'finora-app',
    title: 'FINORA',
    description_en: 'Personal finance tracker.',
    description_id: 'Pelacak keuangan pribadi.',
    github_url: 'https://github.com/zackyrabani29-pixel/keuangan-pribadi',
    tech_stack: ['React', 'Vite'],
  });
  assert.equal(good.valid, true);

  const badSlug = validateProjectPayload({
    slug: 'Invalid Slug!',
    title: 'Test',
    description_en: 'x',
    description_id: 'x',
  });
  assert.equal(badSlug.valid, false);

  const badUrl = validateProjectPayload({
    slug: 'test',
    title: 'Test',
    description_en: 'x',
    description_id: 'x',
    live_demo_url: 'javascript:alert(1)',
  });
  assert.equal(badUrl.valid, false);
});

test('validateContentPayload and validateMessageStatus work properly', () => {
  assert.equal(
    validateContentPayload({
      key: 'hero.intro',
      section: 'hero',
      value_en: 'Hello',
      value_id: 'Halo',
    }).valid,
    true,
  );
  assert.equal(
    validateContentPayload({ key: 'BAD KEY', section: 'hero' }).valid,
    false,
  );
  assert.equal(validateMessageStatus('unread'), true);
  assert.equal(validateMessageStatus('replied'), true);
  assert.equal(validateMessageStatus('deleted'), false);
});

test('rate limiter enforces window limits and hashes IP', () => {
  resetRateLimits();
  const key = 'test-ip';
  assert.equal(checkRateLimit(key, { max: 2, windowMs: 1000, now: 100 }).allowed, true);
  assert.equal(checkRateLimit(key, { max: 2, windowMs: 1000, now: 200 }).allowed, true);
  const blocked = checkRateLimit(key, { max: 2, windowMs: 1000, now: 300 });
  assert.equal(blocked.allowed, false);
  assert.equal(checkRateLimit(key, { max: 2, windowMs: 1000, now: 1500 }).allowed, true);
  assert.equal(hashIp('127.0.0.1').length, 32);
  assert.notEqual(hashIp('127.0.0.1'), '127.0.0.1');
});

test('GET /api/health returns honest config flags without secrets', async () => {
  const req = { method: 'GET', headers: {} };
  const res = createMockRes();
  await healthHandler(req, res);
  assert.equal(res.statusCode, 200);
  const parsed = JSON.parse(res.body);
  assert.equal(parsed.ok, true);
  assert.equal(typeof parsed.supabaseConfigured, 'boolean');
  assert.equal(typeof parsed.resendConfigured, 'boolean');
});

test('POST /api/contact rejects invalid input and returns 503 when Supabase is unset', async () => {
  resetRateLimits();
  const badRes = createMockRes();
  await contactHandler(
    { method: 'POST', headers: {}, body: { name: 'A', email: 'bad', subject: 'Hi', message: 'short' } },
    badRes,
  );
  assert.equal(badRes.statusCode, 400);

  const validUnconfiguredRes = createMockRes();
  await contactHandler(
    {
      method: 'POST',
      headers: { 'x-forwarded-for': '203.0.113.10' },
      body: {
        name: 'Zacky Tester',
        email: 'tester@example.com',
        subject: 'QA Check',
        message: 'Testing graceful 503 response when backend env vars are unset.',
        language: 'en',
      },
    },
    validUnconfiguredRes,
  );
  assert.equal(validUnconfiguredRes.statusCode, 503);
  const payload = JSON.parse(validUnconfiguredRes.body);
  assert.equal(payload.code, 'SUPABASE_NOT_CONFIGURED');
});

test('GET /api/messages refuses unauthenticated requests', async () => {
  const res = createMockRes();
  await messagesHandler({ method: 'GET', headers: {} }, res);
  assert.ok(res.statusCode === 401 || res.statusCode === 503);
});
