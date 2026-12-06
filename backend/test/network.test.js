const test = require('node:test');
const assert = require('node:assert/strict');
const { validateURL, publicIPv4 } = require('../services/network');
test('public URL accepted and fragments removed', () => {
  assert.equal(validateURL('https://example.com/#top').href, 'https://example.com/');
});
test('unsafe URLs rejected', () => {
  for (const url of ['file:///etc/passwd', 'http://localhost', 'http://127.0.0.1',
    'http://2130706433', 'http://169.254.169.254', 'http://10.1.2.3',
    'http://[::1]', 'http://example.com:8080', 'https://user:pass@example.com']) {
    assert.throws(() => validateURL(url), undefined, url);
  }
});
test('public IPv4 classification', () => {
  assert.equal(publicIPv4('8.8.8.8'), true);
  for (const ip of ['192.168.1.1', '100.64.0.1', '172.16.0.1', '224.0.0.1', '0.0.0.0', '::1']) {
    assert.equal(publicIPv4(ip), false, ip);
  }
});
