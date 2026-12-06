const test = require('node:test');
const assert = require('node:assert/strict');
const { extract } = require('../services/scraper');
test('extracts title, heading, link and image count from HTML', () => {
  const result = extract('<title>Test page</title><meta name="description" content="Demo"><h1>Heading</h1><a href="/about">About</a><a href="javascript:alert(1)">Bad</a><img src="x"><script>hidden</script>', 'https://example.com/');
  assert.equal(result.title, 'Test page');
  assert.equal(result.description, 'Demo');
  assert.deepEqual(result.headings, ['Heading']);
  assert.deepEqual(result.links, [{ text: 'About', url: 'https://example.com/about' }]);
  assert.equal(result.imageCount, 1);
  assert.ok(!result.text.includes('hidden'));
});
