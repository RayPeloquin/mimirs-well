/* Content-only regression checks after the 23 November 2026 editorial review. */
'use strict';
const { readText } = require('./scripts/test-text.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const html = readText('index.html');
const gallery = readText('well-gallery.js');
const issue = readText('.github/ISSUE_TEMPLATE/project-critique.md');
const sections = [...html.matchAll(/<section\b[^>]*id="([^"]+)"/g)].map(m => m[1]);
const featured = [...html.matchAll(/<article class="card" data-featured[\s\S]*?<\/article>/g)].map(m => m[0]);

test('the collection and its pending subsection precede the Bench and Ledger', () => {
  assert.deepEqual(sections.slice(0,4), ['projects','pending-projects','alchemists-bench','divergence-ledger']);
  assert.match(html, /<a id="jump-pending" href="#pending-projects" hidden>/);
  assert.match(html, /pendingJump\.hidden=pendingSection\.hidden/);
  assert.match(html,/Mimir’s Well is a public collection of engineering concepts/);
  assert.equal(featured.length,10);
  const visible = featured.filter(card => !card.startsWith('<article class="card" data-featured hidden'));
  assert.equal(visible.length, 10);
  for (const card of visible) {
    assert.match(card, /<\/h3><div class="featured-evidence">[^<]+<\/div><p>/);
  }
  for (const card of visible.filter(card => /<h3>(SKEPTIC-1|CRUCIBLE|Ghostglass|Temporal Acoustics|RAVEN-P1|BRIDLE-3)<\/h3>/.test(card))) assert.match(card, />Inspect the /);
});

test('private Hall and unverified prototype URLs are not advertised publicly', () => {
  assert.doesNotMatch(html,/chatgpt\.com\/space\/page_/);
  assert.doesNotMatch(html,/viridduck16\.chatgpt\.site/);
  assert.doesNotMatch(html, /Hall of Areopagus/);
  assert.match(readText('workbench.html'), /private review workspace/);
});

test('Ankh concept art is not presented without provenance', () => {
  assert.doesNotMatch(html,/id="qubit-art"/);
  assert.doesNotMatch(html,/qubit-ankh-quantum-concept\.jpg/);
  assert.doesNotMatch(gallery,/qubit-ankh-quantum-concept\.jpg/);
});

test('the safety principle is framed as guidance, not certified safety', () => {
  assert.match(html,/Guiding principle:/);
  assert.match(html,/Untested concepts are not certified safe/);
  assert.equal((html.match(/We do no harm\./g)||[]).length,1);
});

test('public archive excerpts and evidence connections remain discoverable', () => {
  for(const name of ['echo-rx-divergence-ledger.html','echo-m-divergence-ledger.html','temporal-reflection-chamber-divergence-ledger.html'])
    assert.ok(html.includes('href="'+name+'"'), name+' linked');
  assert.ok(html.includes('href="https://github.com/RayPeloquin/mimirs-well/tree/main/design-notes">Brain archive'));
  assert.equal((html.match(/<ul class="archive-list">/g)||[]).length,1);
  assert.match(html,/catalog\.html#hippo-bus-scheduled-hybrid-power-distribution/);
  assert.match(html,/href="workbench\.html"/);
});

test('public feedback does not publish owner email', () => {
  assert.doesNotMatch(html,/mailto:raypeloquin54@gmail\.com/);
  assert.match(html,/issues\/new\?template=project-critique\.md/);
  assert.match(issue,/GitHub issues are public/);
});

test('offerings are voluntary and do not assert charity status', () => {
  assert.match(html,/independently operated project by Mr\. Peloquin/);
  assert.match(html,/No charitable tax deduction is offered/);
});

test('switching a catalog category clears stale research-family selection', () => {
  assert.match(html, /buttons\.forEach\(button=>button\.addEventListener\('click'/);
  assert.match(html, /if\(family&&family\.value!=='all'\)\{family\.value='all';syncFamilyUrl\(\)\}/);
  assert.match(html, /card\.dataset\.families\?\.split\(' '\)/);
});

test('trio spotlight preserves CRUCIBLE and the catalog count', () => {
  assert.match(html, /Meet Rio, Hannah and Aster/);
  assert.ok(html.indexOf('id="trio-feature"') > html.indexOf('<h3>Adventurer'));
  assert.match(html, /<aside id="trio-feature" class="genesis-feature"/);
  assert.doesNotMatch(html, /id="genesis-cradle-feature"/);
  assert.match(html, /href="genesis-cradle.html">Related speculative research: Genesis Cradle/);
  assert.match(featured[1], /<h3>CRUCIBLE<\/h3>/);
  assert.match(featured[2], /<h3>Ghostglass<\/h3>/);
  assert.match(html, /Math\.min\(9,cards\.filter/);
  assert.ok(fs.existsSync('assets/research-plates/genesis-cradle-four-arms.webp'));
  assert.ok(fs.existsSync('assets/rio-hannah-aster-homepage.png'));
  assert.ok(fs.existsSync('assets/crucible-aviation-test-harness-poster.png'));
  assert.match(gallery, /crucible-aviation-test-harness-poster\.png/);
  assert.match(readText('rio-progress.html'), /id="three-local-profiles"/);
});
