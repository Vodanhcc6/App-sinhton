import assert from 'node:assert/strict';
import { test } from 'node:test';
import { normalizeTier2ServerUrl } from '../vision/tier2-url';

test('normalizeTier2ServerUrl: empty input → null', () => {
  assert.equal(normalizeTier2ServerUrl(''), null);
  assert.equal(normalizeTier2ServerUrl('   '), null);
  assert.equal(normalizeTier2ServerUrl(undefined), null);
});

test('normalizeTier2ServerUrl: canonical LAN URL is kept', () => {
  const n = normalizeTier2ServerUrl('http://192.168.1.5:8765');
  assert.deepEqual(n, {
    baseUrl: 'http://192.168.1.5:8765',
    kind: 'lan',
    classifyUrl: 'http://192.168.1.5:8765/classify',
    healthUrl: 'http://192.168.1.5:8765/health',
  });
});

test('normalizeTier2ServerUrl: strips /health, /classify, trailing slashes, query', () => {
  for (const input of [
    'http://192.168.1.5:8765/health',
    'http://192.168.1.5:8765/health/',
    'http://192.168.1.5:8765/classify',
    'http://192.168.1.5:8765/',
    'http://192.168.1.5:8765//health?x=1',
    ' http://192.168.1.5:8765/health/classify ',
  ]) {
    assert.equal(normalizeTier2ServerUrl(input)?.baseUrl, 'http://192.168.1.5:8765', input);
  }
});

test('normalizeTier2ServerUrl: adds http:// and default port 8765', () => {
  assert.equal(normalizeTier2ServerUrl('192.168.1.5')?.baseUrl, 'http://192.168.1.5:8765');
  assert.equal(normalizeTier2ServerUrl('192.168.1.5:9000')?.baseUrl, 'http://192.168.1.5:9000');
  assert.equal(normalizeTier2ServerUrl('192.168.1.5/health')?.baseUrl, 'http://192.168.1.5:8765');
});

test('normalizeTier2ServerUrl: Edge Function URLs are passed through', () => {
  const url = 'https://abc.supabase.co/functions/v1/scan-identify';
  const n = normalizeTier2ServerUrl(`${url}/`);
  assert.equal(n?.kind, 'edge');
  assert.equal(n?.classifyUrl, url);
  assert.equal(n?.healthUrl, undefined);
});
