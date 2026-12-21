'use strict';
const groups = [
  ['both','Numerical work and software tests','Both evidence types appear on the same record.'],
  ['numerical','Numerical work only','Calculations, predictions or simulations.'],
  ['software','Software tests only','Reported checks of software behavior.'],
  ['concept','Concept or design review','Proposals, illustrations and design assessments.'],
  ['unclassified','Evidence type unassigned','An expanded record still needs an evidence label.'],
  ['pending','Source review pending, no evidence label','The catalog currently lists a title without an evidence assessment.']
];
function bucket(entry) {
  const types = [...entry.evidence_types].sort().join(',');
  if (types === 'numerical,software') return 'both';
  if (!groups.some(([key]) => key === types && key !== 'both')) throw Error('Review evidence mapping for ' + entry.id);
  return types;
}
function dashboard(entries, families, familyIdsFor, ledger, chronicle, esc) {
  const total = entries.length;
  const expanded = entries.filter(e=>e.record_status==='expanded').length;
  const breakdown = groups.map(([key,label,note]) => ({
    key,label,note, rows:entries.filter(e=>bucket(e)===key)
  }));
  const count = key => breakdown.find(g=>g.key===key).rows.length;
  const overlap = count('both');
  const numerical = count('numerical') + overlap;
  const software = count('software') + overlap;
  const typed = numerical + software - overlap;
  const mixed = entries.filter(e=>e.record_status==='pending_review' && bucket(e)!=='pending');
  const link = e => '<a href="records/'+esc(e.id)+'.html">'+esc(e.title)+'</a>';
  function row(e) {
    const r = ledger.get(e.id);
    const policy = e.publication_hold==='none' ? '' : ' · <a href="publication-safety.html">'+
      (e.publication_hold==='review_watch'?'Review watch':'Publication hold')+'</a>';
    return '<li data-status="'+e.record_status+'" data-family="'+esc(familyIdsFor(e.title).join(' '))+'">'+link(e)+
      '<small>'+esc(e.status)+policy+(r?' · <a href="'+esc(r.url)+'">Ledger '+r.number+'</a>':'')+'</small></li>';
  }
  // Revisit the scope before displaying any future independent results.
  if (!chronicle.scope.endsWith('No independent replication or physical validation.')) throw Error('Review Chronicle replication coverage');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Research maturity dashboard | Mimir’s Well</title>
<meta name="description" content="Explore the evidence behind the Well’s projects by research family, including gaps in review and replication.">
<link rel="stylesheet" href="maturity.css"><script defer src="maturity.js"></script></head>
<body><a class="skip" href="#main">Skip to dashboard</a>
<main id="main" tabindex="-1">
<header><p class="eyebrow">Mimir’s Well &nbsp; / &nbsp; Collection overview</p>
<h1>Research maturity dashboard</h1>
<p>What evidence does each project have? These counts describe published records. A software check can pass while a physical design remains untested.</p></header>
<section class="stats" aria-label="Whole collection">
<div><strong>${total}</strong>Catalog projects<small>${expanded} expanded · ${total-expanded} pending review</small></div>
<div><strong>${typed}</strong>Numerical work or software tests<small>${numerical} numerical · ${software} software · ${overlap} in both</small></div>
<div><strong>0</strong>Independent replications in the <a href="chronicle.html">Chronicle</a><small>Catalog-wide replication status is unknown.</small></div>
</section>
<section aria-labelledby="evidence">
<h2 id="evidence">Evidence by project</h2>
<p>Each project appears once. “Only” refers to the assigned evidence types. Open a group to read its records.</p>
<form hidden id="filters"><label>Research family<select name="family"><option value="">All families</option>${families.map(f=>'<option value="'+esc(f.id)+'">'+esc(f.name)+'</option>').join('')}</select></label>
<label>Project name<input type="search" name="q" placeholder="Find a project"></label><button type="reset">Clear filters</button></form>
<p id="tally" role="status">${total} projects · ${expanded} expanded · ${total-expanded} pending review</p>
<div class="bar" aria-hidden="true">${breakdown.map(g=>'<span class="'+g.key+'" style="flex-grow:'+g.rows.length+'"></span>').join('')}</div>
${breakdown.map(g=>`<details class="${g.key}" id="${g.key}"${g.key==='both'?' open':''}>
<summary><span class="amount">${g.rows.length}</span> ${g.label}</summary>
<p>${g.note}</p><ul>${g.rows.map(row).join('\n')}</ul></details>`).join('\n')}
</section>
<section class="notes"><h2>How to read this dashboard</h2>
<p>Review status tracks documentation. Evidence labels come from the <a href="catalog.html">catalog</a>, including <a href="ledger.html">Ledger</a> assessments. ${mixed.length?'Pending records with a Ledger classification stay in their evidence group. This applies to '+mixed.map(link).join(', ')+'.':''}</p>
<p>Families can overlap. Filters change the groups below the collection totals. An unassigned label leaves the underlying work unknown. The catalog does not distinguish physical trials from other work consistently enough to count them.</p>
<p>The replication count covers only the Chronicle. Repeating the authors’ own checks does not establish independent replication. <a href="how-to-misread.html#ladder">Read the evidence ladder</a>.</p>
<p>Counts refresh with the catalog build. <a href="catalog.json">Catalog data</a> · <a href="catalog-manifest.html">Version and checksum</a> · <a href="chronicle.json">Chronicle scope</a> · <a href="evidence-archive.html">Evidence archive</a></p></section>
</main></body></html>\n`;
}
module.exports={dashboard,bucket};
