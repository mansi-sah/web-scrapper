const cheerio = require('cheerio');
const { downloadHTML } = require('./network');
const clean = (value, limit) => String(value || '').replace(/\s+/g, ' ').trim().slice(0, limit);

function extract(html, url) {
  const $ = Buffer.isBuffer(html) ? cheerio.loadBuffer(html) : cheerio.load(html);
  const title = clean($('title').first().text(), 300) || 'Untitled page';
  const description = clean($('meta[name="description"]').attr('content'), 1000);
  const imageCount = $('img').length;
  $('script, style, noscript, template, iframe').remove();
  const headings = $('h1, h2, h3').map((_, el) => clean($(el).text(), 300))
    .get().filter(Boolean).slice(0, 30);
  const links = []; const seen = new Set();
  $('a[href]').each((_, el) => {
    if (links.length >= 50) return false;
    try {
      const link = new URL($(el).attr('href'), url);
      if (!['http:', 'https:'].includes(link.protocol) || link.username || link.password) return;
      link.hash = '';
      if (link.href.length > 2048 || seen.has(link.href)) return;
      seen.add(link.href);
      links.push({ text: clean($(el).text(), 300) || link.hostname, url: link.href });
    } catch { /* ignore malformed links */ }
  });
  const text = clean($('body').text(), 3000);
  return { url, title, description, headings, links, text, imageCount };
}
async function scrape(input) {
  const { html, url } = await downloadHTML(input);
  return extract(html, url);
}
module.exports = { scrape, extract };
