const dns = require('node:dns').promises;
const net = require('node:net');
const http = require('node:http');
const https = require('node:https');
const blocked = new net.BlockList();
// Reject private, loopback, link-local, multicast and special-use IPv4.
for (const [ip, bits] of [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10],
  ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12],
  ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.88.99.0', 24],
  ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24],
  ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4]
]) blocked.addSubnet(ip, bits, 'ipv4');

function publicIPv4(ip) {
  return net.isIPv4(ip) && !blocked.check(ip, 'ipv4');
}
function validateURL(input) {
  if (typeof input !== 'string' || input.length > 2048) {
    throw new Error('Enter a valid website URL.');
  }
  const url = new URL(input);
  if (!['http:', 'https:'].includes(url.protocol) || url.username ||
      url.password || url.port || url.hostname.includes(':') ||
      !url.hostname.includes('.') || url.hostname.endsWith('.local') ||
      url.hostname.endsWith('.localhost') || url.hostname.endsWith('.internal')) {
    throw new Error('Only public HTTP/HTTPS websites on standard ports are allowed.');
  }
  if (net.isIPv4(url.hostname) && !publicIPv4(url.hostname)) {
    throw new Error('Private or reserved addresses are not allowed.');
  }
  url.hash = '';
  return url;
}
async function resolvePublic(url) {
  const records = await dns.lookup(url.hostname, { family: 4, all: true });
  if (!records.length || records.some(r => !publicIPv4(r.address))) {
    throw new Error('Website must resolve to public IPv4 addresses.');
  }
  return records[0].address;
}
async function downloadHTML(input) {
  let url = validateURL(input);
  const deadline = Date.now() + 15000;
  for (let i = 0; i <= 3; i++) {
    let dnsTimer;
    const ip = await Promise.race([resolvePublic(url), new Promise((_, reject) => {
      dnsTimer = setTimeout(() => reject(new Error('DNS timeout.')), Math.max(1, deadline - Date.now()));
    })]).finally(() => clearTimeout(dnsTimer));
    const result = await new Promise((resolve, reject) => {
      const client = url.protocol === 'https:' ? https : http;
      // Pin the verified address; do not resolve again when connecting.
      const request = client.get(url, {
        family: 4, autoSelectFamily: false, agent: false,
        lookup: (_host, _options, cb) => cb(null, ip, 4),
        headers: { 'User-Agent': 'StudentWebScraper/1.0',
          Accept: 'text/html,application/xhtml+xml', 'Accept-Encoding': 'identity' }
      }, response => {
        if ([301, 302, 303, 307, 308].includes(response.statusCode)) {
          response.destroy();
          return resolve({ redirect: response.headers.location });
        }
        if (response.statusCode !== 200 ||
            !/^(text\/html|application\/xhtml\+xml)/i.test(response.headers['content-type'] || '')) {
          response.destroy(); return reject(new Error('Website did not return an accessible HTML page.'));
        }
        let size = 0; const chunks = [];
        response.on('data', chunk => {
          size += chunk.length;
          if (size > 2 * 1024 * 1024) request.destroy(new Error('Page exceeds 2 MB.'));
          else chunks.push(chunk);
        });
        response.on('end', () => resolve({ html: Buffer.concat(chunks) }));
        response.on('error', reject);
      });
      const timer = setTimeout(() => request.destroy(new Error('Website request timed out.')),
        Math.max(1, deadline - Date.now()));
      request.on('close', () => clearTimeout(timer));
      request.on('error', reject);
    });
    if (result.html) return { html: result.html, url: url.href };
    if (!result.redirect) throw new Error('Invalid redirect.');
    url = validateURL(new URL(result.redirect, url).href);
  }
  throw new Error('Too many redirects.');
}
module.exports = { publicIPv4, validateURL, downloadHTML };
