const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { readText } = require('./scripts/test-text.cjs');
const { withNavigation } = require('./scripts/site-navigation.cjs');

test('Every public page has one static site menu with working relative routes', () => {
  const routes = ['index.html', 'catalog.html', 'combine.html', 'ledger.html', 'evidence-archive.html', 'sitemap.html'];
  for (const dir of ['', 'records']) {
    for (const file of fs.readdirSync(path.join(__dirname, dir))) {
      if (!file.endsWith('.html') || /^google[a-f0-9]+\.html$/.test(file)) continue;
      const name = path.posix.join(dir, file);
      const html = readText(path.join(__dirname, name));
      assert.equal(withNavigation(name, html), html, name);
      const bars = [...html.matchAll(/<div id="well-nav"[^>]*>(.*?)<\/div>/gs)];
      assert.equal(bars.length, 1, name);
      const links = [...bars[0][1].matchAll(/<a href="([^"]+)"( aria-current="page")?>/g)];
      assert.deepEqual(links.map(m => path.posix.join(dir, m[1])), routes, name);
      for (const [, href, current] of links) {
        const target = path.posix.join(dir, href);
        assert.ok(fs.existsSync(path.join(__dirname, target)), target);
        assert.equal(Boolean(current), name === target, name);
      }
    }
  }
});
