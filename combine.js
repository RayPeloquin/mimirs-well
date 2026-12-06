"use strict";

const params = new URLSearchParams(location.search);
const physical = params.get("physical") === "skeptic-1";
const roles = physical ? ["from"] : ["from", "to"];
const form = document.querySelector("#brief");
const fieldLabels = {
  mechanism: physical ? "Claim to test" : "Borrowed mechanism",
  change: physical ? "Physical setup and measurement" : "Proposed change",
  baseline: "Baseline and controls",
  criterion: "Decision threshold and inconclusive range",
  support: "Pre-test prediction: observation supporting the hypothesis",
  against: "Pre-test prediction: observation counting against the hypothesis",
  measurement: "Measurement, uncertainty and decision method",
  materials: "Reproduction materials and open requirements",
};
const draftFields = ["title", ...Object.keys(fieldLabels)];
const contributions = window.WellDesignContributions;
const releaseHolds = window.WellPublicationControls?.holds || {};
function isReleaseHeld(id) { return Boolean(id && Object.hasOwn(releaseHolds, id)); }
const draftKey = physical ? "mimirs-well-physical-skeptic-1-v1" : "mimirs-well-combine-draft-v1";
const pair = { from: null, to: null, third: null };
const locks = new Set();
const catalog = new Map();
const catalogStatus = document.querySelector("#catalog-status");
const exportStatus = document.querySelector("#export-status");
const copy = document.querySelector("#copy");
const download = document.querySelector("#download");
const fallback = document.querySelector("#fallback");
const fallbackLabel = document.querySelector("#fallback-label");
const pretestDeclaration = form.elements.pretestDeclaration;
pretestDeclaration.checked = false;
const requiredPretestFields = ["baseline", "criterion", "support", "against", "measurement"];
const acousticExample = {
  title: "Asymmetric acoustic probing",
  mechanism: "Borrow SKEPTIC-1’s reversible symmetry-breaking probe.",
  change: "Move the central acoustic source off-center, then repeat on the opposite side. Keep the two sweeps separate to measure their difference.",
  baseline: "Compare with a centered layout and a symmetric coverage control on the same synthetic rock worlds, at equal shot count and input energy.",
  criterion: "Choose the minimum useful reduction in false cavity detections before running. Compare layouts at the same cavity detection rate.",
  support: "At the same cavity detection rate, reversed off-center sweeps reduce false cavity calls on solid worlds by more than the chosen margin against both controls.",
  against: "If either control matches the off-center layout within the useful margin, with enough precision to rule out the predicted gain, the asymmetry claim fails.",
  measurement: "Score each held-out world under all three layouts. Report paired differences in false-positive rate (percentage points) at matched cavity sensitivity. Resample whole worlds for uncertainty; an interval crossing the decision margin is inconclusive.",
  materials: "Use the linked Temporal Acoustics simulator. Prepare held-out rock worlds with solid inclusions that resemble cavities under the centered layout.",
};

 
const grokCaseExample = {
  title: "Reversible state probe for Recipe Pucks",
  mechanism: "Borrow the SKEPTIC-1 reasoning pattern of a reversible symmetry-breaking intervention, not a proven transferable mechanism. A user-triggered, one-sided tactile cue must encode the machine's verified current state and then return to neutral.",
  change: "Define the Recipe Pucks selector's actual states and build a safe state-dependent haptic or detent response. The response must distinguish the states under test; a state-independent vibration would reveal no information.",
  baseline: "Compare three counterbalanced conditions: A, ordinary Recipe Pucks selector without extra confirmation; B, the same selector with a reversible, one-sided state-dependent probe; C, the same selector with a conventional, accessible 'Show current state' button that presents the same verified state information without asymmetry. Compare both ambiguous and unambiguous visual trials with equivalent practice.",
  criterion: "Pre-register minimum useful reduction in true-state identification errors, maximum acceptable extra task time, and sample-size rationale. Record errors, time to correct identification, task time, accidental selections and confusion. B must improve on A and offer a practical advantage over C without exceeding cost thresholds to support a distinct asymmetric-probe benefit. If B beats A but not C, attribute improvement to explicit state information rather than demonstrated asymmetry benefit; report mixed or uncertain results as such.",
  support: "B reduces state-identification errors relative to A and offers a practical advantage over C within the agreed time and accidental-selection limits.",
  against: "If B beats A but C performs just as well within the agreed margins, the result supports explicit state feedback. It does not show a benefit specific to the asymmetric cue.",
  measurement: "Compare each participant’s error rate and time to identify the verified state (seconds) across A, B and C. Analyze ambiguous and clear trials separately. Report paired differences with participant-level uncertainty against the predeclared margins.",
  materials: "A specified Recipe Pucks interaction model; three functionally comparable interface variants (or controlled mockups); a reliable state sensor/controller; a safe reversible cue for B; an accessible state readout for C; counterbalanced tasks and participant consent. This is a proposed human-interface test, not a working design or demonstrated efficacy.",
};

const grokOpticalExample = {
  title: "Calibration integrity: Ghostglass × Chihuahua Sphere",
  mechanism: "Borrow Ghostglass's pre-registered on/off statistical testing and Chihuahua Sphere's discipline of keeping independently measured source optical energy, losses and receiver energy separate. Treat an uncertain mismatch as a review flag, not proof of an artifact.",
  change: "Use an optical bench with separately calibrated source-output monitoring, characterized path losses and detector response. Run known-null, artifact-injected and true-signal trials, and compare decisions from the same raw observations under each rule.",
  baseline: "Three rules on matched blinded trials: A, Ghostglass-style statistical test alone; B, the same test with independent uncertainty-aware source/receiver ledger; C, the same test with conventional detector QC for gain, dark counts, leakage and drift. C does not use the explicit energy-closure rule. Do not derive both ledger sides from the same detector signal.",
  criterion: "Pre-register detection thresholds, a valid residual-uncertainty band, a minimum useful decrease in known-null false positives, and a minimum retained true-positive sensitivity. Compare B against both A and C at matched signal sensitivity. A failed energy balance flags review, not automatic falsehood; report uncertain, mixed and inconclusive cases.",
  support: "On blinded known-null trials, B reduces false positives beyond the chosen margin against both A and C while retaining the required true-signal sensitivity.",
  against: "If B improves on A but matches C, conventional quality checks account for the gain. A false-alarm reduction accompanied by excessive sensitivity loss also counts against the claim.",
  measurement: "Apply A, B and C to the same blinded trials. Use independent calibrations to estimate the uncertainty in energy balance. After unblinding, compare false-positive rates at matched sensitivity and report paired intervals. Wide intervals or circular calibration leave the comparison inconclusive.",
  materials: "Wavelength-characterized safe low-power optical source, calibrated independent optical reference, attenuation/occlusion control, detector and dark/gain reference, measured geometry and path-loss bounds, trial ground truth, code for pre-registered on/off statistics and QC, and calibration uncertainty. No joint physical test has been documented.",
};

const grokResidualExample = {
  title: "Residual-aware rule enforcement: CRUCIBLE × ECHO-Rx",
  mechanism: "Transfer ECHO-Rx's mathematical lesson that an accumulated effect continues after production stops into CRUCIBLE-style guarded control: legal actions must be assessed for their delayed future consequences. This is a conceptual crossover, not a demonstrated new control principle.",
  change: "Extend versioned CRUCIBLE-like rover and quadrotor simulations with persistent, observable or estimated residual state (e.g. momentum, actuator lag or thermal storage). Before approving each action, forecast residual trajectories and uncertainty envelopes over a pre-specified horizon, and derate or stop early when a future safety constraint would otherwise be crossed. Include a justified bound beyond the horizon.",
  baseline: "Three controllers on matched held-out traces: A, immediate-state CRUCIBLE-style rule guard; B, same guard plus an explicit residual budget, predictive safety envelope and auditable trigger; C, conventional predictive safety controller using the same available residual dynamics and uncertainty data, without B's separate budget ledger. Include delayed stops, disturbances and model mismatch.",
  criterion: "Pre-register acceptable reduction in post-stop constraint violations and overshoot, maximum unnecessary early-stop and task-failure rates, and sample size. Compare B with A for useful lookahead, and B with C for incremental value beyond prior predictive control. Track violation frequency, severity and duration, task completion, compute costs and calibration. Zero observed violations alone do not prove zero risk.",
  support: "On matched held-out simulations, B reduces post-stop violations or overshoot relative to A and improves on C by the predeclared margin while staying within the early-stop and task-failure limits.",
  against: "If C matches B within the practical margin, the separate residual budget adds no demonstrated advantage. A reduction achieved by exceeding the early-stop or failure limits also counts against the claim.",
  measurement: "Replay each held-out seed under A, B and C. Record post-stop violations per run, peak overshoot in the constraint’s units, violation duration and task completion. Compare paired differences with uncertainty separately for rover and quadrotor, including model-mismatch cases.",
  materials: "Versioned CRUCIBLE simulator, exact rover and quadrotor campaign records, reproducible residual-state dynamics with units, separate tuning/held-out scenarios and disturbance seeds, matched scenario replay, controller logs, uncertainty and mismatch sweeps, and documented stopping/constraint contracts. ECHO-Rx supplies an analogy only; no wet-lab experiment is proposed.",
};

const skepticPhysicalExample = {
  title: "SKEPTIC-1: Can a physical brace distinguish mirrored faults?",
  mechanism: "The numerical model predicts that a reversible off-center brace makes identical stiffness losses at opposite ends distinguishable. Test whether the effect survives measurement uncertainty and repeat setup on a physical rig.",
  change: "Compare two known stiffness-loss conditions, one at each end, on the same three-mass spring rig. Measure the first natural frequency in hertz for each probe position. Repeat after reseating the brace and check that the original response returns after removal.",
  baseline: "Compare no brace, a centered brace, and an off-center brace. Use the same masses, spring set, excitation, sensors, and frequency estimator. Repeat both fault conditions and record the scatter from each setup.",
  criterion: "Before collecting data, specify the repeat count, minimum useful separation, and how frequency uncertainty will be estimated. Support the claim if the off-center probe clears the threshold after uncertainty is included, while both controls stay within the predefined equivalence band. Count the result against the claim if the off-center difference falls short of the threshold, or either control separates the faults, with enough precision to decide. Otherwise report it as inconclusive.",
  support: "After reseating the off-center brace, the frequency separation between mirrored faults clears the chosen margin. Both controls remain within the equivalence band.",
  against: "A precise off-center difference below the useful margin, or a control that separates the faults beyond its equivalence band, counts against the prediction.",
  measurement: "Measure the first natural frequency (Hz) for both faults in each brace configuration. Pair readings by setup, repeat after reseating, and compare separation intervals with the predeclared margins. Report inconclusive if uncertainty spans a boundary.",
  materials: "Specify masses, springs, a removable stiffness brace, a stable fixture, a vibration sensor and data recorder. Measure the actual spring stiffnesses and check the sensor timebase. Use the linked design record and source model for the numerical comparison.",
};

function enterPhysicalMode() {
  document.querySelector("#bench-intro").textContent =
    "Distill to physics. Turn one model prediction into a measurement someone can make.";
  document.querySelector("#physical-example").hidden = true;
  document.querySelector("#back-to-combine").hidden = false;
  document.querySelector("#pair-title").textContent = "Source design";
  document.querySelector(".pair").classList.add("physical");
  document.querySelector(".connector").hidden = true;
  document.querySelector("#to-slot").hidden = true;
  document.querySelector("#from-title").textContent = "Design under test";
  document.querySelector("#brief-title").textContent = "Draft the physical test";
  document.querySelector("#draft-note").textContent = "Proposed test · Your draft is saved in this browser.";
  document.querySelector("#mechanism-label").textContent = "What claim will you test?";
  document.querySelector("#change-label").textContent = "What will you measure, and how?";
  form.elements.title.placeholder = "Name the proposed physical test";
  form.elements.mechanism.placeholder = "State the model prediction to check.";
  form.elements.change.placeholder = "Describe the rig, test conditions, and measured quantity.";
  exportStatus.textContent = "Loading the source design…";
}

function element(tag, value) {
  const node = document.createElement(tag);
  if (value) node.textContent = value;
  return node;
}

function normalize(value) {
  return value.normalize("NFKD").replace(/\p{Mark}/gu, "").toLowerCase()
    .replace(/['’]/gu, "").replace(/[^\p{Letter}\p{Number}]+/gu, " ").trim();
}

function readDraft() {
  try {
    return JSON.parse(localStorage.getItem(draftKey) || "null");
  } catch {
    return null;
  }
}

function saveDraft() {
  const fields = Object.fromEntries(
    draftFields.map(name => [name, form.elements[name].value]),
  );
  try {
    localStorage.setItem(draftKey, JSON.stringify({ pair, fields }));
  } catch {
    document.querySelector("#draft-note").textContent =
      "Browser storage is unavailable. Copy or download your draft to keep it.";
  }
}

function syncPair() {
  const url = new URL(location.href);
  url.searchParams.delete("example");
  url.searchParams.delete("case");
  for (const role of physical ? roles : [...roles, "third"]) {
    if (pair[role]) url.searchParams.set(role, pair[role]);
    else url.searchParams.delete(role);
  }
  history.replaceState(null, "", url);
}

function activeRoles() { return !physical && pair.third ? [...roles, "third"] : roles; }
const demonstrated = window.WellCombinationEvidence;
const includeUnfinished = document.querySelector("#include-unfinished");
function allowed(entry) {
  return entry && entry.publication_hold === "none" && !isReleaseHeld(entry.id);
}
function scope(entry) {
  return demonstrated[entry.id] || "Exploratory ingredient: working capability has not been reviewed for this picker.";
}
function eligible() {
  return [...catalog.values()].filter(e => allowed(e) && (includeUnfinished.checked || Object.hasOwn(demonstrated, e.id)));
}
function showPool() {
  catalogStatus.textContent = includeUnfinished.checked ? "Exploratory selection includes unfinished and unreviewed designs." :
    eligible().length + " designs with documented results. Use each only within its stated test setting.";
}
function wordsFor(value) {
  const stop = new Set("with from this that have been into under over source design evidence model proposed archived record review pending test tests validation verified physical documented specific not and the for are can its does".split(" "));
  return new Set(normalize(value || "").split(" ").filter(w => w.length > 3 && !stop.has(w)));
}
function overlap(a, b) { return [...a].filter(w => b.has(w)); }
function terms(e) { return wordsFor([e.title, contributions[e.id]?.contribution, contributions[e.id]?.need].filter(Boolean).join(" ")); }
function randomItem(items) { return items[Math.floor(Math.random() * items.length)]; }
function clearBriefForChange() {
  if (draftFields.some(name => form.elements[name].value.trim()) &&
      !window.confirm("Changing ingredients clears the current browser brief. Downloaded briefs are safe. Continue?")) return false;
  for (const name of draftFields) form.elements[name].value = "";
  pretestDeclaration.checked = false;
  fallback.value = "";
  return true;
}
function discover(mode) {
  const status = document.querySelector("#discovery-status");
  const entries = eligible();
  const fixed = roles.filter(role => locks.has(role) && pair[role]);
  if (fixed.length === 2) { status.textContent = "Unlock one design to discover a new partner."; return; }
  const anchorRole = fixed[0] || (mode === "complement" || mode === "hidden" ? roles.find(role => pair[role]) : null);
  const targetRole = anchorRole === "to" ? "from" : "to";
  const anchor = anchorRole ? catalog.get(pair[anchorRole]) : randomItem(entries.filter(e => e.id !== pair.third));
  if (!anchor) { status.textContent = "No eligible anchor available."; return; }
  const actualAnchorRole = anchorRole || "from";
  const candidates = entries.filter(e => e.id !== anchor.id && e.id !== pair.third && e.id !== pair[targetRole]);
  const ranked = candidates.map(e => {
    const donor = actualAnchorRole === "from" ? anchor : e;
    const receiver = actualAnchorRole === "from" ? e : anchor;
    const matches = mode === "complement" ? overlap(wordsFor(contributions[donor.id]?.contribution), wordsFor(contributions[receiver.id]?.need)) : overlap(terms(anchor), terms(e));
    return { e, matches, score: matches.length };
  });
  let choice;
  if (mode === "blind") choice = randomItem(ranked);
  else if (mode === "wild") choice = randomItem(ranked.filter(x => x.score === 0));
  else {
    ranked.sort((a,b) => b.score-a.score);
    choice = randomItem(ranked.filter(x => x.score > 0).slice(0,12));
  }
  if (!choice) { status.textContent = "No match for this heuristic. Try Blind Alchemy or a different anchor."; return; }
  if (!clearBriefForChange()) return;
  pair[actualAnchorRole] = anchor.id;
  pair[targetRole] = choice.e.id;
  for (const role of roles) document.querySelector(`#${role}-search`).value = "";
  syncPair(); saveDraft(); render();
  status.textContent = mode === "blind" ? "Random eligible pair. No compatibility claim." :
    mode === "wild" ? "Low recorded vocabulary overlap; not proof of different disciplines or compatibility." :
    "Candidate from recorded word overlap: " + choice.matches.join(", ") + ". Review mechanism, units and evidence before using.";
}
function renderThird() {
  const select = document.querySelector("#third-ingredient");
  if (!select) return;
  select.replaceChildren();
  const empty = element("option", "No third ingredient"); empty.value = ""; select.append(empty);
  for (const entry of eligible().filter(e => e.id !== pair.from && e.id !== pair.to).sort((a,b) => a.title.localeCompare(b.title))) {
    const option = element("option", entry.title); option.value = entry.id; select.append(option);
  }
  select.value = pair.third || "";
  const detail = document.querySelector("#third-detail");
  detail.replaceChildren();
  if (pair.third) {
    const e = catalog.get(pair.third);
    detail.append(element("p", scope(e) + " · " + (e.evidence || "Source review pending.")));
    const link = element("a", "Open third design record"); link.href = e.url; detail.append(link);
  }
}
function installDiscovery() {
  const panel = element("section"); panel.className = "slot"; panel.setAttribute("aria-label", "Discovery tools");
  panel.append(element("h3", "Discovery tools"), element("p", "Explore eligible designs. Suggestions are vocabulary heuristics or random draws, not validated scientific connections."));
  const actions = element("div"); actions.className = "bench-actions";
  for (const [mode,label] of [["blind","Blind Alchemy"],["complement","Find a Complement"],["hidden","Hidden Connections"],["wild","Wild Alchemy"]]) {
    const b = element("button", label); b.type = "button"; b.className = "button secondary"; b.addEventListener("click", () => discover(mode)); actions.append(b);
  }
  const status = element("p"); status.id = "discovery-status"; status.setAttribute("role","status");
  const label = element("label", "Third ingredient (optional)"); label.htmlFor = "third-ingredient";
  const select = element("select"); select.id = "third-ingredient"; select.style.cssText = "display:block;width:100%;max-width:100%;padding:10px;background:#09161d;color:inherit;border:1px solid #36525a;border-radius:7px;font:inherit";
  select.addEventListener("change", () => {
    const id = select.value || null;
    if (id && (!catalog.has(id) || isReleaseHeld(id) || roles.some(role => pair[role] === id))) { renderThird(); return; }
    if (!clearBriefForChange()) { renderThird(); return; }
    pair.third = id; syncPair(); saveDraft(); render();
  });
  const detail = element("div"); detail.id = "third-detail";
  panel.append(actions,status,label,select,detail);
  document.querySelector(".pair").before(panel);
}
function resetPair() {
  if (physical) return;
  if (draftFields.some(name => form.elements[name].value.trim()) &&
      !window.confirm("Clear this pair and its current browser draft? Downloaded briefs are not affected.")) return;
  for (const role of roles) {
    pair[role] = null;
    document.querySelector(`#${role}-search`).value = "";
  }
  pair.third = null;
  locks.clear();
  for (const name of draftFields) form.elements[name].value = "";
  pretestDeclaration.checked = false;
  fallback.value = "";
  syncPair();
  saveDraft();
  render();
  document.querySelector("#from-search").focus();
}

function setDesign(role, id) {
  if (isReleaseHeld(id)) {
    exportStatus.textContent = "This design is on a technical-source release hold. Its public catalog summary remains readable, but combination export is unavailable pending review.";
    return;
  }
  if (!physical && (locks.has(role) || (id && Object.values(pair).includes(id)))) return;
  if (!physical && !clearBriefForChange()) return;
  pair[role] = id;
  pretestDeclaration.checked = false;
  document.querySelector(`#${role}-search`).value = "";
  render();
  syncPair();
  saveDraft();
  const next = id ? `#${role}-selection h4` : `#${role}-search`;
  document.querySelector(next).focus();
}

function renderMatches(role) {
  const input = document.querySelector(`#${role}-search`);
  const list = document.querySelector(`#${role}-matches`);
  const count = document.querySelector(`#${role}-count`);
  list.replaceChildren();
  if (pair[role]) {
    count.textContent = "";
    return;
  }

  const words = normalize(input.value).split(" ").filter(Boolean);
  const otherRole = role === "from" ? "to" : "from";
  const candidates = eligible().filter(entry => entry.id !== pair[otherRole] && entry.id !== pair.third && !isReleaseHeld(entry.id));
  const matches = words.length ?
    candidates.filter(entry => words.every(word => entry.searchText.includes(word))) :
    candidates;
  const limit = 6;
  if (words.length) {
    const shown = Math.min(matches.length, limit);
    count.textContent = !shown ? "No matching designs." :
      matches.length > limit ? `Showing ${shown} of ${matches.length}. Refine the search to see more.` :
      `${shown} matching ${shown === 1 ? "design" : "designs"}.`;
  } else {
    count.textContent = "Choose an ingredient or search the current selection.";
  }
  for (const entry of matches.slice(0, limit)) {
    const item = element("li");
    const button = element("button", entry.title);
    button.type = "button";
    button.addEventListener("click", () => setDesign(role, entry.id));
    item.append(button);
    list.append(item);
  }
}

function renderSelection(role) {
  const input = document.querySelector(`#${role}-search`);
  const selection = document.querySelector(`#${role}-selection`);
  selection.replaceChildren();
  selection.hidden = !pair[role];
  input.hidden = Boolean(pair[role]);
  if (!pair[role]) return;

  const entry = catalog.get(pair[role]);
  const note = contributions[entry.id];
  const heading = element("h4", entry.title);
  heading.tabIndex = -1;
  const meta = element("p", scope(entry));
  meta.className = "meta";
  selection.append(heading, meta);
  if (note) {
    const list = element("dl");
    list.append(
      element("dt", "What it can contribute"), element("dd", note.contribution),
      element("dt", "What it still needs"), element("dd", note.need),
    );
    selection.append(list);
  }

  const details = element("details");
  details.append(element("summary", "Evidence and limits"),
    element("p", entry.evidence || "Source review pending."));
  const record = element("a", "Open design record");
  record.href = entry.url;
  selection.append(details, record);
  if (note?.source) {
    const source = element("a", note.sourceLabel);
    source.href = note.source;
    selection.append(source);
  }

  if (physical) return;
  const clear = element("button", "× Change design");
  clear.type = "button";
  clear.className = "clear";
  clear.setAttribute("aria-label", `Change ${entry.title}`);
  clear.addEventListener("click", () => setDesign(role, null));
  clear.disabled = locks.has(role);
  const lock = element("button", locks.has(role) ? "Unlock design" : "Lock design");
  lock.type = "button"; lock.className = "clear"; lock.setAttribute("aria-pressed", String(locks.has(role)));
  lock.addEventListener("click", () => { if (locks.has(role)) locks.delete(role); else locks.add(role); render(); document.querySelector(`#${role}-selection button[aria-pressed]`).focus(); });
  selection.append(clear, lock);
}

function render() {
  for (const role of roles) {
    renderSelection(role);
    if (!physical) renderMatches(role);
  }
  renderThird();
  updateExportAvailability();
  fallbackLabel.hidden = true;
}

function updateExportAvailability() {
  const selected = activeRoles().every(role => pair[role] && catalog.has(pair[role]) && !isReleaseHeld(pair[role])) && new Set(activeRoles().map(role => pair[role])).size === activeRoles().length;
  const missing = requiredPretestFields.filter(name => !form.elements[name].value.trim());
  const ready = selected && missing.length === 0 && pretestDeclaration.checked;
  copy.disabled = download.disabled = !ready;
  const reset = document.querySelector("#reset-pair");
  if (reset) reset.disabled = !activeRoles().some(role => pair[role]) && !draftFields.some(name => form.elements[name].value.trim());
  if (selected && missing.length) {
    const labels = missing.map(name => form.elements[name].labels[0].firstChild.textContent.trim());
    const message = "Still needed: " + labels.join(" · ");
    if (exportStatus.textContent !== message) {
      const first = document.createElement("a");
      first.href = "#" + form.elements[missing[0]].id;
      first.textContent = labels[0];
      const rest = labels.slice(1).map(label => " · " + label).join("");
      exportStatus.replaceChildren("Still needed: ", first, rest);
    }
    return;
  }
  const message = !selected
    ? (physical ? "Choose an eligible source design." : "Choose two eligible designs.")
    : !pretestDeclaration.checked
      ? "Confirm predictions were recorded before examining results. Editing clears this declaration."
      : "Pre-test decision ready. Export and version the file before collecting results.";
  if (exportStatus.textContent !== message) exportStatus.textContent = message;
}

function exportedUrl(path) {
  return new URL(path, document.baseURI).href.replaceAll("(", "%28").replaceAll(")", "%29");
}

function markdownLink(label, path) {
  const safeLabel = label.replace(/[\\\[\]]/gu, "\\$&");
  return `[${safeLabel}](${exportedUrl(path)})`;
}

function briefMarkdown() {
  const title = form.elements.title.value.trim() || (physical ? "Physical test" : "Design combination");
  const lines = ["# " + title, "",
    "**Status: Pre-test prediction (proposed and unvalidated; no experiment result claimed)**",
    "", "**Exported at:** " + new Date().toISOString() + " (browser clock; not independently certified)",
    "", "**Author declaration:** Predictions and thresholds were written before examining this test's outcomes.",
    "", "For an auditable chronology, commit or externally timestamp this export before testing.",
    "", physical ? "## Source design" : "## Parent designs"];
  for (const role of activeRoles()) {
    const entry = catalog.get(pair[role]);
    const note = contributions[entry.id];
    if (!physical) lines.push("", `### ${role === "from" ? "Borrow from" : role === "third" ? "Third ingredient" : "Build on"}`);
    lines.push("", markdownLink(entry.title, entry.url), "", entry.status, "", scope(entry), "",
      entry.evidence || "Source review pending.");
    if (note) {
      lines.push("", `- What it can contribute: ${note.contribution}`,
        `- What it still needs: ${note.need}`,
        `- ${markdownLink(note.sourceLabel, note.source)}`);
    }
  }
  for (const [name, label] of Object.entries(fieldLabels)) {
    lines.push("", `## ${label}`, "", form.elements[name].value.trim() || "To be specified.");
  }
  return lines.join("\n") + "\n";
}

copy.addEventListener("click", async () => {
  if (roles.some(role => isReleaseHeld(pair[role])) || isReleaseHeld(pair.third)) return;
  if (copy.disabled) return;
  const text = briefMarkdown();
  try {
    await navigator.clipboard.writeText(text);
    exportStatus.textContent = "Brief copied.";
  } catch {
    fallback.value = text;
    fallbackLabel.hidden = false;
    fallback.focus();
    fallback.select();
    exportStatus.textContent = "The brief is selected. Use your browser’s copy command.";
  }
});

download.addEventListener("click", () => {
  if (roles.some(role => isReleaseHeld(pair[role])) || isReleaseHeld(pair.third)) return;
  if (download.disabled) return;
  const blob = new Blob([briefMarkdown()], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = element("a");
  link.href = url;
  link.download = physical ? `${pair.from}-physical-test-brief.md` : `${pair.from}-to-${pair.to}${pair.third ? "-with-" + pair.third : ""}-test-brief.md`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  exportStatus.textContent = "Markdown brief downloaded.";
});

form.addEventListener("input", event => {
  // Changing a prediction voids its earlier declaration.
  if (event.target !== pretestDeclaration) pretestDeclaration.checked = false;
  if (!physical && (new URLSearchParams(location.search).has("example") ||
      new URLSearchParams(location.search).has("case"))) syncPair();
  fallbackLabel.hidden = true;
  saveDraft();
  updateExportAvailability();
});

form.addEventListener("submit", event => event.preventDefault());

async function start() {
  if (physical) enterPhysicalMode();
  try {
    const response = await fetch("catalog.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    for (const entry of await response.json()) {
      const note = contributions[entry.id];
      catalog.set(entry.id, {
        ...entry,
        searchText: normalize([entry.title, note?.contribution, note?.need].join(" ")),
      });
    }
  } catch {
    catalogStatus.textContent = "The catalog could not load. Reload this page to try again.";
    exportStatus.textContent = "";
    return;
  }

  const example = params.get("example") === "1" &&
    params.get("from") === "skeptic-1" && params.get("to") === "temporal-acoustics";
  const grokCase = params.get("case") === "grok-001" &&
    params.get("from") === "skeptic-1" && params.get("to") === "recipe-pucks";
  const grokOptical = params.get("case") === "grok-002" &&
    params.get("from") === "ghostglass" && params.get("to") === "chihuahua-sphere-cs-1";
  const grokResidual = params.get("case") === "grok-003" &&
    params.get("from") === "crucible" && params.get("to") === "echo-rx";
  const draft = readDraft();
  const requested = physical ? { from: "skeptic-1" } : roles.some(role => params.has(role)) ?
    Object.fromEntries(roles.map(role => [role, params.get(role)])) : draft?.pair;
  for (const role of roles) {
    const id = requested?.[role];
    if (allowed(catalog.get(id)) && !Object.values(pair).includes(id)) pair[role] = id;
    const input = document.querySelector(`#${role}-search`);
    input.disabled = false;
    input.addEventListener("input", () => renderMatches(role));
  }

  if (!physical) {
    const third = params.has("third") || roles.some(role => params.has(role)) ? params.get("third") : draft?.pair?.third;
    if (third && allowed(catalog.get(third)) && !Object.values(pair).includes(third)) pair.third = third;
  }
  const matchesDraft = roles.every(role => draft?.pair?.[role] === pair[role]) && (physical || (draft?.pair?.third || null) === pair.third);
  const fields = physical ? (draft?.fields || skepticPhysicalExample) :
    example ? acousticExample : grokCase ? grokCaseExample :
    grokOptical ? grokOpticalExample : grokResidual ? grokResidualExample :
    matchesDraft ? draft.fields : null;
  for (const name of draftFields) {
    if (typeof fields?.[name] === "string" && !form.elements[name].value) {
      form.elements[name].value = fields[name];
    }
  }
  // A named record link or saved pair is an explicit selection. Keep it visible
  // without widening the automatic suggestion pool for the next visitor.
  if (physical) {
    includeUnfinished.parentElement.hidden = true;
    catalogStatus.textContent = "SKEPTIC-1 · Numerical model";
  } else {
    showPool();
    includeUnfinished.addEventListener("change", () => {
      const outside = Object.keys(pair).filter(role => pair[role] && !Object.hasOwn(demonstrated, pair[role]));
      if (!includeUnfinished.checked && outside.length) {
        if (!clearBriefForChange()) { includeUnfinished.checked = true; return; }
        for (const role of outside) { pair[role] = null; locks.delete(role); }
        syncPair(); saveDraft();
      }
      showPool(); render();
    });
  }
  if (!physical) {
    installDiscovery();
    const reset = element("button", "Reset Pair");
    reset.type = "button";
    reset.id = "reset-pair";
    reset.className = "button secondary";
    reset.addEventListener("click", resetPair);
    document.querySelector(".pair").after(reset);
  }
  render();
}

start();
