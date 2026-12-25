'use strict';
const { createHash } = require('node:crypto');
const { readText } = require('./test-text.cjs');
const usageRevision = createHash('sha256').update(readText(require('node:path').join(__dirname,'../well-usage.js'))).digest('hex').slice(0,12);
const routes = [
  ['index.html', '✳ Mimir’s Well'],
  ['catalog.html', 'Catalog'],
  ['combine.html', 'Alchemist’s Bench'],
  ['ledger.html', 'Ledger'],
  ['evidence-archive.html', 'Evidence'],
  ['sitemap.html', 'Site map']
];

function withNavigation(name, html) {
  const prefix = name.startsWith('records/') ? '../' : '';
  const links = routes.map(([file, label]) =>
    '<a href="' + prefix + file + '"' + (file === name ? ' aria-current="page"' : '') + '>' + label + '</a>'
  ).join('');
  const bar = '<div id="well-nav" role="navigation" aria-label="Site">' + links + '</div>';
  const css = '<link rel="stylesheet" href="' + prefix + 'well-nav.css">';
  const excluded = ['legal.html','scriptorium.html','scriptorium-notebook.html','test-worksheet.html','childrens-hospitals.html'];
  const usage = prefix || excluded.includes(name) ? '' :
    '<script defer src="well-usage.js?v=' + usageRevision + '" data-page="' + name + '"></script>';
  html = html.replace(/<script defer src="well-usage\.js(?:\?v=[a-f0-9]+)?" data-page="[^"]+"><\/script>/g,'');
  // Replace only the shared strip. Preserve skip links and page-specific navigation.
  html = html.replace(/<div id="well-nav"[^>]*>[\s\S]*?<\/div>/, '')
    .replace(/<link rel="stylesheet" href="(?:\.\.\/)?well-nav.css">/, '');
  const start = /(<body[^>]*>\s*(?:<a class="skip(?:-link)?"[^>]*>[^<]*<\/a>\s*)?)/i;
  if (!start.test(html) || !html.includes('</head>')) throw Error('Missing page structure in ' + name);
  return html.replace('</head>', css + usage + '</head>').replace(start, '$1' + bar);
}
module.exports = { withNavigation };
