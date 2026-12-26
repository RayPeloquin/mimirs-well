'use strict';
// Editorial readings of the linked public records. Last two fields are research questions.
const profiles = [
 ['asteris-relay-device-connection-and-handoff','Timestamped device observations and consent','Canonical task and event history','Enrolled devices to desktop coordinator','Device identity and human authorization','Offline reconciliation and handoff remain unmeasured.','Can delayed events be replayed without replacing newer state?'],
 ['spotrecon-spotrecon-r2','Camera observations of mapped spaces','Empty, occupied or unknown at observation time','Observation to parking map','Space registration and observation time','No field accuracy or flight evidence.','When should a delayed observation revert to unknown?'],
 ['confluence-01-synthetic-sense','Heat flow, magnetic field and vibration by zone','Time-aware zone map and proposed cues','Registered sensor zones to display','Aligned clocks and explicit unavailable states','No prototype or sensory benefit demonstrated.','Can we preserve unavailable intervals in reliability reports?'],
 ['synapse-of-enki','Layer states, age and disagreement','Explicit fallback and recovery decisions','State exchange between layers','Per-layer timing rules','Timing targets have no measured integration result.','How does a receiver treat conflicting clocks?'],
 ['truth-layer-confidence-and-uncertainty-overlay','Telemetry with provenance','Visible staleness and conflicting interpretations','Telemetry to operator overlay','Source identity and freshness policy','Operator benefit remains unmeasured.','Can the display explain why a reading expired?'],
 ['olympus-witness-rig','Synthetic measurements and eligibility rules','Reviewable recommendation and audit trace','Evidence packet to eligibility check','Scope, freshness and authority checks','Saved examples do not establish transfer to other systems.','Can other projects replay the same stale-packet cases?'],
 ['mindtrace-photontrace','Raw observations, timestamps and provenance','Inferred labels kept separate from observations','Observation record to interpretation','Traceable links back to raw data','Synthetic evidence only.','Can a revised label preserve its original observation time?'],
 ['third-look','Three camera views and landmark identities','Cross-view verification labels','Corresponding landmarks across views','Registration and reliable identity matching','Public summary lacks a runnable implementation.','How should disagreement be distinguished from missing views?'],
 ['crucible','Simulated missions, controller and delayed sensor inputs','Run outcomes and replay evidence','Simulator to mission contract checks','Repeatable scenarios and fixed contract versions','Uncalibrated simulations cannot establish field reliability.','Can a report retain both failed runs and valid observation time?'],
 ['ghostglass','Synthetic on/off counts and background assumptions','Statistical alerts with corrections','Count comparison to review protocol','Specified background and testing family','No demonstrated detector.','What independent measurement could challenge an alert?'],
 ['chihuahua-sphere-cs-1','Electrical supply and load readings','Whole-apparatus energy balance','Lamp, collection panel and load boundaries','Independent metering over the same interval','Energy balance alone cannot verify a count anomaly.','Can a separately calibrated ledger check the same interval?'],
 ['skeptic-1','Baseline and perturbed mechanical response','Candidate explanations and baseline return check','Reversible probe to repeat measurement','Verified perturbation and restoration','Ideal model only in the public account.','Can a failed return invalidate the comparison?'],
 ['temporal-acoustics','Simulated wave measurements','Candidate void reconstruction','Wave solver to inverse imaging','Stable time step and known test geometry','A controlled numerical pilot cannot establish site history.','Can a known reference detect reconstruction errors despite numerical stability?']
];
const questions = [
 ['Observation age','Asteris Relay needs event order. SpotRecon and CONFLUENCE need to show when an observation stops being usable. Truth Layer could display the reason. Synapse already proposes timing rules, and Olympus describes eligibility checks.',[0,1,2,3,4,5],'Replay an old sample delivered last, a missing timestamp and a clock ahead of the receiver. Preserve original time and reason. Fail if arrival alone makes any sample current. Each project must supply its own expiry rule.'],
 ['Evidence behind a label','MindTrace separates measurements from interpretation. Third-Look and Truth Layer could use that distinction when views disagree. Olympus offers an audit-trace example.',[6,7,4,5],'Give two views opposing labels, then remove one. Require distinct disagreement and unavailable states. Every derived label must still lead to its source.'],
 ['Reliability denominators','CRUCIBLE counts failed runs. CONFLUENCE proposes events per valid hour. A common report could retain both without converting one into the other.',[8,2],'Use two runs with one failed run, three false events, two valid hours and one unavailable hour. Expect 1/2 failed runs, 1.5 events per valid hour and one unavailable hour reported separately.'],
 ['Independent cross-checks','Ghostglass alerts and the Chihuahua Sphere energy ledger measure different quantities. An independent reference is the shared need. Grok proposed this pairing in Court Case 002.',[9,10],'On synthetic records, reject a ledger derived from the very counts under review. Require separate provenance and a shared interval before comparison. Never equate counts with joules.'],
 ['Model checks','SKEPTIC-1 checks restoration. Temporal Acoustics checks numerical stability. Both need an explicit reason to withhold an interpretation.',[11,12],'Flag a probe that fails to return to baseline. Separately flag a stable solver that misses a known void. Passing either check cannot certify the other model.']
];
const esc = v => String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
module.exports = function atlas(entries, graph) {
 const records = new Map(entries.map(r=>[r.id,r]));
 const mapped = new Map(profiles.map(([id,...fields])=>[id,fields]));
 const eligible = r=>r?.publication_hold==='none' && r.record_status==='expanded';
 for(const id of mapped.keys()) if(!eligible(records.get(id))) throw Error('Review Atlas profile before release: '+id);
 const state = r=>r.publication_hold!=='none'?'Excluded':!eligible(r)?'Pending':mapped.has(r.id)?'Mapped':'Unmapped';
 const states = ['Mapped','Unmapped','Pending','Excluded'];
 const counts = states.map(s=>entries.filter(r=>state(r)===s).length);
 const link = id=>'<a href="records/'+esc(id)+'.html">'+esc(records.get(id).title)+'</a>';
 const fields = ['Input','Output','Interface','Depends on','Limit','Open question'];
 const cards = profiles.map(([id,...values])=>'<article id="p-'+id+'"><h3>'+link(id)+'</h3><dl>'+values.map((v,i)=>'<dt>'+fields[i]+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl></article>').join('');
 const checks = questions.map(([title,why,ids,test],i)=>'<details'+(i?'':' open')+'><summary>'+esc(title)+'</summary><p>'+esc(why)+'</p><p>'+ids.map(j=>'<a href="#p-'+profiles[j][0]+'">'+esc(records.get(profiles[j][0]).title)+'</a>').join(' · ')+'</p><p><b>Proposed test</b> '+esc(test)+'</p></details>').join('');
 const directory = entries.map(r=>'<li data-state="'+state(r)+'">'+(state(r)==='Mapped'?'<a href="#p-'+r.id+'">'+esc(r.title)+'</a>':link(r.id))+' <small>'+state(r)+'</small></li>').join('');
 return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dependency Atlas | Mimir’s Well</title>
<link rel="stylesheet" href="dependency-atlas.css"><script defer src="dependency-atlas.js"></script></head><body>
<main><header><small>MIMIR’S WELL &nbsp; / &nbsp; RESEARCH TOOLS</small><h1>Dependency Atlas</h1>
<p>What does each design need, and where might the Well already supply it?</p>
<nav><a href="#questions">Shared questions</a> · <a href="#profiles">Design profiles</a> · <a href="#directory">All records</a> · <a href="architecture.html">Periodic Table of Architecture</a> · <a href="orrery.html">The Orrery</a></nav></header>
<section class="stats" aria-label="Catalog coverage">${states.map((s,i)=>'<div><strong>'+counts[i]+'</strong>'+s+'</div>').join('')}</section>
<p>Of ${entries.length} records, ${counts[0]} have a first mapping. Unmapped records await analysis. Pending records await source review. Holds and watches are excluded from matching.</p>
<h2 id="questions">Shared questions</h2>
<p>The first place to look is observation age. Six projects touch it. Try replaying the same delayed observation across them before proposing another clock or messaging system.</p>
<p><b>Missing-design count remains open.</b> The estimate of 130 is untested. Count a gap once only after specifying the required input and output, checking existing providers and documenting a failed fit. Group repeated needs by the same acceptance test. An unanswered question alone adds nothing to the count.</p>
<p>The <a href="orrery.json">Orrery data</a> lists ${graph.edges.length} relationships. Comparisons and proposed transfers here do not establish working connections. The tests below are proposals.</p>${checks}
<h2 id="profiles">Design profiles</h2><p>These are editorial interpretations. Follow each title to the public evidence and limitations. Dependencies describe requirements, which may still need to be built or verified.</p>
<div class="cards">${cards}</div>
<h2 id="directory">All records</h2><form hidden role="search"><label>Find a record <input type="search" autocomplete="off"></label> <label>Coverage <select><option>All</option>${states.map(s=>'<option>'+s+'</option>').join('')}</select></label> <output aria-live="polite"></output></form>
<ul>${directory}</ul><a href="#directory">Back to filters</a> · <a href="catalog.html">Full catalog</a></main></body></html>\n`;
};
