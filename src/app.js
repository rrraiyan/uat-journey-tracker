(function () {
"use strict";
window.__tracker.started = true;

/* ================================================================ vocabulary */
const RESULTS = [["pass", "Pass"], ["partly", "Partly"], ["fail", "Fail"], ["notbuilt", "Not built"]];
const RLABEL = { "": "Not tested", pass: "Pass", partly: "Partly", fail: "Fail", notbuilt: "Not built" };
const RCOL = { "": "var(--untested)", pass: "var(--pass)", partly: "var(--partly)", fail: "var(--fail)", notbuilt: "var(--notbuilt)" };
const RKEYS = ["pass", "partly", "fail", "notbuilt", ""];
const BUILDS = [["", "Not started"], ["progress", "In progress"], ["ready", "Ready to check"], ["done", "Done"], ["blocked", "Blocked"]];
const BLABEL = Object.fromEntries(BUILDS);
const BCOL = { "": "var(--untested)", progress: "var(--partly)", ready: "var(--ready)", done: "var(--pass)", blocked: "var(--fail)" };
const BKEYS = ["done", "ready", "progress", "blocked", ""];
const CHECKS = [["accepted", "Accepted"], ["changes", "Needs changes"]];
const CLABEL = { "": "Not checked", accepted: "Accepted", changes: "Needs changes" };
const PHASES = ["Phase 1", "Phase 2", "Phase 3", "X (Add-on)"];
const PSHORT = { "Phase 1": "P1", "Phase 2": "P2", "Phase 3": "P3", "X (Add-on)": "X" };
const PTAG = { "Phase 1": "Phase 1", "Phase 2": "Phase 2", "Phase 3": "Phase 3", "X (Add-on)": "Add-on" };
const PNAME = { "Phase 1": "Phase 1 · first release", "Phase 2": "Phase 2 · next", "Phase 3": "Phase 3 · later", "X (Add-on)": "Add-on · optional extra" };
const PRIS = ["Must", "Should", "Could"];
const PRINAME = { Must: "Must · needed when its phase launches", Should: "Should · expected", Could: "Could · nice to have" };
const STEP_RE = /^J-[A-Z]{2}\d+$/, FEAT_RE = /^F-\d+$/;
const LANES = 10;
const POLL_MS = 30000;
/* The Sheet stores statuses in plain words ("Pass", "In progress"); the page works with codes. Both are accepted. */
const WORDS = { Result: RLABEL, Build: BLABEL, Check: CLABEL };
const CODE_OF = Object.fromEntries(Object.entries(WORDS).map(([field, map]) => [field,
  Object.fromEntries(Object.entries(map).flatMap(([code, word]) => [[word.toLowerCase(), code], [code, code]]))]));
const codeOf = (field, v) => { const c = CODE_OF[field][String(v == null ? "" : v).trim().toLowerCase()]; return c == null ? "" : c; };
const wordOf = (field, v) => (WORDS[field] ? WORDS[field][codeOf(field, v)] : v);
/* "2026-10-19 16:05:12" in the Sheet's time zone (tz "+0600") → an ISO time the browser understands. */
function parseAt(v, tz) {
  if (!v) return "";
  if (/T/.test(v)) return v;
  const off = /^[+-]\d{4}$/.test(tz || "") ? tz.slice(0, 3) + ":" + tz.slice(3) : "";
  return v.replace(" ", "T") + off;
}

/* ================================================================ helpers */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === "class") el.className = v;
    else if (k === "text") el.textContent = v;
    else if (k === "style") el.setAttribute("style", v);
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const c of kids.flat(Infinity)) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(String(c)));
  return el;
}
const pct = (a, b) => (b ? Math.round((100 * a) / b) : 0);
const list = s => (s ? String(s).split(",").map(x => x.trim()).filter(Boolean) : []);
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage may be blocked */ } },
  remove(k) { try { localStorage.removeItem(k); } catch (e) { /* storage may be blocked */ } },
};
function when(iso) {
  if (!iso) return "";
  const d = new Date(iso); if (isNaN(d)) return iso;
  const same = d.toDateString() === new Date().toDateString();
  return same ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) :
    d.toLocaleDateString([], { day: "numeric", month: "short", year: d.getFullYear() === new Date().getFullYear() ? undefined : "numeric" }) +
    " " + d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}
const who = e => (e ? String(e).replace(/@.*$/, "") : "someone");
let toastTimer;
function toast(msg) {
  let t = $(".toast"); if (!t) { t = h("div", { class: "toast", role: "status" }); document.body.append(t); }
  t.textContent = msg; t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 4200);
}

/* ================================================================ backend */
const IS_GAS = typeof google !== "undefined" && google.script && google.script.run;
const API = IS_GAS ? gasApi() : mockApi();

function gasApi() {
  // A call that never answers would leave the page waiting for ever, so each one gives up after 60 seconds.
  const call = (fn, ...args) => new Promise((res, rej) => {
    const timer = setTimeout(() => rej(new Error(`the server didn't answer (${fn}) within 60 seconds`)), 60000);
    google.script.run
      .withSuccessHandler(v => { clearTimeout(timer); res(v); })
      .withFailureHandler(e => { clearTimeout(timer); rej(e); })[fn](...args);
  });
  return {
    bootstrap: code => call("getBootstrap", code || ""), content: () => call("getContent"), status: () => call("getStatus"),
    checkCode: code => call("checkCode", code),
    set: (kind, item, patch, code) => call("setStatus", kind, item.ref, patch, code || ""),
  };
}

/* Preview without Google: content.json next to the page, status kept in this browser, in the same shapes
   Code.gs returns. ?mock=readonly refuses writes, ?mock=fail fails writes, ?mock=down fails everything,
   ?mock=vendor behaves like an outside visitor: view only until the code DEMO-CODE-0001 is entered. */
function mockApi() {
  const mode = new URLSearchParams(location.search).get("mock") || "";
  const KEY = "tracker-marks-{{product}}";
  const DEMO = "DEMOCODE0001", norm = c => String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const person = code => (mode !== "vendor" ? { name: "You", via: "account" }
    : norm(code) === DEMO ? { name: "Demo vendor", via: "code" } : null);
  let sampleP = null;                    // results from fictional testers, shown until the visitor marks something
  const sample = () => sampleP || (sampleP = fetch("sample.json", { cache: "no-store" }).then(r => { if (!r.ok) throw new Error("sample.json " + r.status); return r.json(); }));
  const load = async () => store.get(KEY, null) || JSON.parse(JSON.stringify(await sample()));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const pad = n => String(n).padStart(2, "0");
  const stamp = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  const tz = () => { const m = -new Date().getTimezoneOffset(); return (m >= 0 ? "+" : "-") + pad(Math.floor(Math.abs(m) / 60)) + pad(Math.abs(m) % 60); };
  let contentP = null;
  const content = () => contentP || (contentP = fetch("content.json", { cache: "no-store" }).then(r => { if (!r.ok) throw new Error("content.json " + r.status); return r.json(); }));
  const down = () => { if (mode === "down") throw new Error("Network error: the tracker could not be reached"); };
  return {
    restore() { store.remove(KEY); },
    async bootstrap(code) {
      await wait(60); down(); const c = await content(), p = person(code);
      return { version: c.version, me: p ? p.name : "", canMark: !!p, via: p ? p.via : "" };
    },
    async checkCode(code) { await wait(300); down(); const p = person(code); return { ok: !!p, name: p ? p.name : "", via: p ? p.via : "" }; },
    async content() { await wait(120); down(); return content(); },
    async status() {
      await wait(90); down(); const s = await load(), c = await content();
      return { steps: Object.values(s.steps), features: Object.values(s.features), log: s.log.slice(0, 200),
        version: c.version, at: stamp(), tz: tz() };
    },
    async set(kind, { id, label }, patch, code) {
      await wait(180); down();
      const p = person(code);
      if (!p) throw new Error("ACCESS_CODE_REQUIRED: Enter a valid access code to mark status.");
      if (mode === "readonly") throw new Error("You do not have permission to edit this spreadsheet.");
      if (mode === "fail") throw new Error("Network error: the change was not saved");
      const me = p.name, s = await load(), now = stamp();
      const bag = kind === "step" ? s.steps : s.features;
      const row = bag[id] || (bag[id] = kind === "step"
        ? { Step: id, Journey: id.replace(/\d+$/, ""), Stage: "", "I want to": label, Result: "", Note: "", By: "", At: "" }
        : { ID: id, Feature: label, Build: "", Check: "", Note: "", By: "", At: "" });
      let changed = false;
      for (const [f, v] of Object.entries(patch)) {
        const word = WORDS[f] ? wordOf(f, v) : v, before = row[f] || (WORDS[f] ? WORDS[f][""] : "");
        if (before !== word) {
          s.log.unshift({ At: now, By: me, Kind: kind === "step" ? "Step" : "Feature", Key: id, Item: label, Field: f, From: before, To: word });
          row[f] = word; changed = true;
        }
      }
      if (changed) { row.By = me; row.At = now; }
      store.set(KEY, s);
      return { row, at: now, changed };
    },
  };
}

/* ================================================================ state */
let C = null;                         // parsed content
const ST = { steps: {}, features: {}, log: [], me: "", at: "", tz: "" };
const pending = {};                   // key -> merged patch not yet confirmed
const writing = {};                   // key -> promise chain
let mode = "loading", canWrite = false, contentVersion = "";
let via = "";                         // how this visitor may mark: "account", "code" or "" (view only)
let sheetDenied = false;              // the Sheet itself refused a write (old per-visitor deployments)
const CODE_KEY = "tracker-access-code";
let accessCode = store.get(CODE_KEY, "");
const baseMode = () => (canWrite ? (IS_GAS ? "live" : "local") : sheetDenied ? "readonly" : "view");
const UI_KEY = "tracker-ui";
const ui = store.get(UI_KEY, {});
ui.f = ui.f || {};                    // per-journey filters
ui.feat = ui.feat || {};
ui.dash = ui.dash || {};
const saveUi = () => store.set(UI_KEY, { f: ui.f, feat: ui.feat, dash: ui.dash, theme: ui.theme, guideClosed: ui.guideClosed });
let view = "dashboard";
const built = {};                     // view -> container element

/* ================================================================ content parsing */
function parseContent(raw) {
  const T = raw.tabs || {};
  const rows = name => {
    const r = T[name] || []; if (!r.length) return [];
    const hd = r[0].map(x => String(x).trim());
    return r.slice(1).filter(x => x.some(v => String(v == null ? "" : v).trim()))
      .map(x => Object.fromEntries(hd.map((k, i) => [k, String(x[i] == null ? "" : x[i]).trim()])));
  };
  const c = { version: raw.version };
  // IDs: journeys J-AP …, steps J-AP1 … (the step ID is also its status key), storylines J-AP-1 …, features F-1 …, decisions D-1 …
  c.journeys = rows("Journeys").sort((a, b) => (+a.Order || 99) - (+b.Order || 99)).map(j => ({
    tab: j.Journey, name: j.Name, role: j.Role, workbook: j["Workbook tab"], title: j.Title || "", summary: j.Summary, description: j.Description }));
  c.storylines = rows("Storylines").sort((a, b) => (+a.Order || 0) - (+b.Order || 0)).map(s => ({
    id: s.ID, tab: s.Journey, lens: /additional|focus/i.test(s.Kind || ""), name: s.Name, who: s.Who, example: s.Example,
    starts: s["How it starts"], ends: s["Ends when"] || "", follows: list(s.Follows), leavesOut: list(s["Leaves out"]), howTo: s["How to test"] || "",
    start: list(s["Starts with"]),
    // "the handover accepted: J-AP6; a limit set: J-AP4"
    setup: String(s["Set up first"] || "").split(/\s*;\s*/).filter(Boolean).map(x => {
      const i = x.lastIndexOf(":"); return { label: x.slice(0, i).trim(), steps: list(x.slice(i + 1)) };
    }),
    note: s.Note, origin: s.Origin || "Original", needs: list(s["Key features"]) }));
  c.features = rows("Features").map(f => ({
    id: f.ID, name: f.Feature, module: f.Module, source: f.Source, desc: f.Description, roles: list(f.Roles),
    phase: f.Phase, pri: f.Priority, notes: f["Notes / decision"], msrc: f["Workbook sources"], asrc: f["Additional sources"],
    origin: f.Origin || "Original", roles2: list(f["Additional roles"]), related: list(f.Related) }));
  c.steps = rows("Steps").map((s, i) => ({
    i, tab: s.Journey, stage: s.Stage, sub: s["Sub-stage"], step: s.Step, key: s.Step, ref: s["Workbook ref"],
    story: list(s.Storylines), want: s["I want to"], should: s["What should happen"], feats: list(s["Feature IDs"]),
    pri: s.Priority, phase: s.Phase, origin: s.Origin || "Original", note: s["Source note"] }));
  c.deps = rows("Dependencies").map(d => ({ tab: d.Journey, who: d.Who, what: d["What they must do first"], steps: d["Steps that need it"], note: d.Note || "" }));
  c.decisions = rows("Decisions").map(d => ({ id: d.ID, text: d.Decision, details: d.Details, feats: list(d.Features),
    status: d.Status || "Open", answer: d.Answer, origin: d.Origin || "Original" }));

  c.F = Object.fromEntries(c.features.map(f => [f.id, f]));
  c.S = Object.fromEntries(c.storylines.map(s => [s.id, s]));
  c.J = Object.fromEntries(c.journeys.map(j => [j.tab, j]));
  c.K = Object.fromEntries(c.steps.map(s => [s.key, s]));
  c.byTab = {};
  for (const j of c.journeys) c.byTab[j.tab] = [];
  for (const s of c.steps) (c.byTab[s.tab] || (c.byTab[s.tab] = [])).push(s);
  c.modules = [...new Set(c.features.map(f => f.module))];   // in feature order, which follows the workbook's modules
  for (const f of c.features) f.decisions = c.decisions.filter(d => d.feats.includes(f.id));

  // stages per tab, ordered by number
  c.stages = {};
  for (const [tab, steps] of Object.entries(c.byTab)) {
    const m = new Map();
    for (const s of steps) {
      if (!m.has(s.stage)) {
        const mm = /^Stage\s+(\d+)\s*·?\s*(.*)$/.exec(s.stage);
        m.set(s.stage, { key: s.stage, n: mm ? +mm[1] : 999, name: mm ? mm[2] : s.stage, steps: [] });
      }
      m.get(s.stage).steps.push(s);
    }
    c.stages[tab] = [...m.values()].sort((a, b) => a.n - b.n);
  }
  // storylines and additional storylines of each journey (and lane colours); `lens` marks an additional storyline
  c.tabStories = {}; c.mainStories = {};
  for (const j of c.journeys) {
    const ss = c.storylines.filter(s => s.tab === j.tab);
    c.tabStories[j.tab] = [...ss.filter(s => !s.lens), ...ss.filter(s => s.lens)];
    c.mainStories[j.tab] = ss.filter(s => !s.lens).map(s => s.id);
  }
  for (const ss of Object.values(c.tabStories)) ss.forEach((s, i) => { s.lane = i % LANES; });
  for (const s of c.storylines) { s.needSet = new Set(s.needs); if (s.lane == null) s.lane = 0; }
  // an additional storyline does the set-up (and starts the way) of the storylines it follows
  const setupOf = (s, seen = new Set()) => {
    if (seen.has(s.id)) return []; seen.add(s.id);
    const all = [...s.setup];
    for (const p of s.follows) if (c.S[p]) for (const g of setupOf(c.S[p], seen)) if (!all.some(x => x.label === g.label)) all.push(g);
    return all;
  };
  for (const s of c.storylines) {
    s.setupAll = setupOf(s);
    s.setupStep = new Map(s.setupAll.flatMap(g => g.steps.map(id => [id, g.label])));
    s.startAll = s.start.length ? s.start : (s.follows.length === 1 && c.S[s.follows[0]] ? c.S[s.follows[0]].start : []);
  }
  // feature usage
  for (const f of c.features) { f.usedIn = {}; f.storySet = new Set(); }
  for (const s of c.steps) for (const id of s.feats) {
    const f = c.F[id]; if (!f) continue;
    (f.usedIn[s.tab] || (f.usedIn[s.tab] = [])).push(s);
    for (const sl of s.story) f.storySet.add(sl);
  }
  // identical steps across tabs (some steps are shared by two roles)
  const same = new Map();
  for (const s of c.steps) { const k = s.want + "|" + s.should; (same.get(k) || same.set(k, []).get(k)).push(s); }
  for (const s of c.steps) s.twins = same.get(s.want + "|" + s.should).filter(x => x !== s);
  return c;
}

/* storyline filter: every storyline, main or additional, is a complete route; its steps are tagged with it */
function stepInStory(s, sid) {
  return !sid || sid === "all" || s.story.includes(sid);
}
/* a key step of an additional storyline: one that uses a feature this kind of person relies on most */
function isKeyStep(s, sid) {
  const sl = C.S[sid];
  return !!(sl && sl.lens && s.story.includes(sid) && s.feats.some(f => sl.needSet.has(f)));
}
function phaseOk(phase, want) {
  if (!want || want === "any") return true;
  if (want === "immediate") return phase === "Phase 1";
  if (want === "future") return phase !== "Phase 1";
  return phase === want;
}
const resultOf = key => (ST.steps[key] && ST.steps[key].Result) || "";
const buildOf = id => (ST.features[id] && ST.features[id].Build) || "";
const checkOf = id => (ST.features[id] && ST.features[id].Check) || "";

/* ================================================================ status sync */
/* Status rows arrive as {header: value} objects with plain-word values; keep codes in memory. */
const stepRec = (o, tz) => ({ Result: codeOf("Result", o.Result), Note: (o.Note || "").trim(), By: o.By || "", At: parseAt(o.At, tz) });
const featRec = (o, tz) => ({ Build: codeOf("Build", o.Build), Check: codeOf("Check", o.Check), Note: (o.Note || "").trim(), By: o.By || "", At: parseAt(o.At, tz) });
const logRec = (o, tz) => ({ at: parseAt(o.At, tz), by: o.By || "", kind: String(o.Kind || "").toLowerCase(), key: o.Key || "",
  item: o.Item || "", field: o.Field || "", from: wordOf(o.Field, o.From), to: wordOf(o.Field, o.To) });
function applyStatus(s) {
  ST.tz = s.tz || ST.tz;
  ST.steps = {}; ST.features = {};
  for (const o of s.steps || []) { const id = o.Step || o.Key; if (id) ST.steps[id] = stepRec(o, ST.tz); }
  for (const o of s.features || []) if (o.ID) ST.features[o.ID] = featRec(o, ST.tz);
  for (const [key, p] of Object.entries(pending)) {   // keep optimistic edits until confirmed
    const [kind, id] = key.split("|");
    const bag = kind === "step" ? ST.steps : ST.features;
    bag[id] = Object.assign({}, bag[id], p);
  }
  ST.log = (s.log || []).map(o => logRec(o, ST.tz));
  ST.at = parseAt(s.at, ST.tz) || new Date().toISOString();
}
async function pollStatus(manual) {
  try {
    const s = await API.status();
    applyStatus(s);
    setMode(mode === "error" || mode === "loading" ? baseMode() : mode);
    if (s.version && s.version !== contentVersion) { await loadContent(true); return; }
    refreshStatusViews();
    if (manual) toast("Up to date.");
  } catch (e) {
    setMode("error", e);
  }
}
let pollTimer;
function schedulePoll() {
  clearInterval(pollTimer);
  pollTimer = setInterval(() => { if (document.visibilityState === "visible") pollStatus(false); }, POLL_MS);
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && C) pollStatus(false); });

function setMode(m, err) {
  mode = m;
  const el = $("#sync"); el.className = "sync " + m;
  const who = ST.me ? (via === "code" ? ` · marking as ${ST.me}` : ` · signed in as ${ST.me}`) : "";
  const synced = ST.at ? ` · last synced ${when(ST.at)}` : "";
  $("#syncText").textContent = {
    loading: "Loading…",
    live: `Shared · changes save to the tracker for everyone${synced}${who}`,
    local: `Demo · what you mark stays in this browser${synced}${via === "code" ? who : ""}`,
    view: `View only${synced} · to mark results and add notes, enter the access code you were given.`,
    readonly: `Read-only · you can see everyone's progress, but this account can't mark status`,
    error: `Can't reach the tracker right now${err && err.message ? " (" + err.message + ")" : ""} · it retries every 30 seconds`,
  }[m] || m;
  $("#codeBtn").hidden = m !== "view";
  $("#forgetBtn").hidden = !(canWrite && via === "code");
  document.body.classList.toggle("ro", !canWrite);
  const n = Object.keys(pending).length;
  $("#pending").textContent = n ? `· saving ${n}…` : "";
}

function isPermissionError(e) {
  return /permission|not authori[sz]ed|access denied|do not have access|read-?only/i.test(String((e && e.message) || e));
}

/* ---------------------------------------------------------------- access codes (vendors and other outside people) */
function cantMark() {
  if (mode === "view") openCodeForm();
  else toast("This account can view progress but can't mark it.");
}
function openCodeForm() {
  const f = $("#codeForm"); f.hidden = false; $("#codeErr").textContent = "";
  window.scrollTo({ top: 0, behavior: "smooth" }); setTimeout(() => $("#codeInput").focus(), 50);
}
function forgetCode() { accessCode = ""; store.set(CODE_KEY, ""); }
$("#codeBtn").addEventListener("click", openCodeForm);
$("#codeCancel").addEventListener("click", () => { $("#codeForm").hidden = true; });
$("#forgetBtn").addEventListener("click", () => {
  forgetCode(); canWrite = false; via = ""; ST.me = ""; setMode(baseMode());
  toast("This device no longer marks status. Enter the code again to resume.");
});
$("#codeForm").addEventListener("submit", async e => {
  e.preventDefault();
  const code = $("#codeInput").value.trim(), err = $("#codeErr");
  if (!code) { err.textContent = "Type the code you were given."; return; }
  err.textContent = "Checking…";
  try {
    const res = await API.checkCode(code);
    if (!res.ok) { err.textContent = "That code isn't valid. Check it and try again, or ask {{company}} for a new one."; return; }
    accessCode = code; store.set(CODE_KEY, code);
    canWrite = true; via = res.via; ST.me = res.name; sheetDenied = false;
    $("#codeForm").hidden = true; $("#codeInput").value = "";
    setMode(baseMode()); toast(`You can now mark status. Your changes are logged as ${res.name}.`);
  } catch (ex) {
    err.textContent = /TOO_MANY/.test(String(ex && ex.message)) ? "Too many wrong codes were tried. Wait 10 minutes, then try again."
      : "Couldn't check the code. Check your connection and try again.";
  }
});

function save(kind, id, label, patch) {
  if (!canWrite) { cantMark(); return; }
  const key = kind + "|" + id, bag = kind === "step" ? ST.steps : ST.features;
  const prev = Object.assign({}, bag[id]);
  pending[key] = Object.assign({}, pending[key], patch);
  bag[id] = Object.assign({}, bag[id], patch, { By: ST.me || bag[id] && bag[id].By, At: new Date().toISOString() });
  refreshStatusFor(kind, id); setMode(mode);
  // The reference stays the same when a release renumbers the steps, so a page left open still saves to the right one.
  const ref = kind === "step" ? C.K[id].ref : C.F[id].source.replace(/^Additional /, "");
  const run = async () => {
    try {
      const res = await API.set(kind, { id, ref, label }, patch, accessCode);
      bag[id] = kind === "step" ? stepRec(res.row, ST.tz) : featRec(res.row, ST.tz);
      if (res.changed) ST.log.unshift(...Object.entries(patch).map(([f, v]) => ({ at: parseAt(res.at, ST.tz), by: res.row.By, kind, key: id,
        item: label, field: f, from: wordOf(f, prev[f] || ""), to: wordOf(f, v) })));
    } catch (e) {
      bag[id] = prev;
      const msg = String((e && e.message) || e);
      if (/TOO_MANY/.test(msg)) toast("Too many wrong access codes were tried recently, so the change wasn't saved. Try again in 10 minutes.");
      else if (/ACCESS_CODE/.test(msg)) {
        canWrite = false; via = ""; forgetCode(); setMode(baseMode());
        toast("Your access code isn't valid any more, so the change wasn't saved. Enter a current code to continue.");
      } else if (isPermissionError(e)) { canWrite = false; sheetDenied = true; setMode(baseMode()); toast("This account can view but not edit the tracker, so the change wasn't saved."); }
      else toast("Couldn't save that change. Check your connection and try again.");
    } finally {
      delete pending[key];
      refreshStatusFor(kind, id); setMode(mode);
      if (view === "dashboard") renderDashboard();
      updateBadges();
    }
  };
  writing[key] = (writing[key] || Promise.resolve()).then(run);
}

/* ================================================================ navigation */
const VIEWS = () => ["dashboard", ...C.journeys.map(j => j.tab), "features"];
function buildTabs() {
  const nav = $("#tabs"); nav.textContent = "";
  const first = C.journeys.length ? C.journeys[0].tab : "";
  // two lines per tab (code and progress above the name) so all nine fit on a laptop screen
  for (const v of VIEWS()) {
    const j = C.J[v];
    const name = v === "dashboard" ? "Dashboard" : v === "features" ? "Features" : j.name;
    nav.append(h("button", { class: "tab" + (v === first || v === "features" ? " sep" : ""), role: "tab", type: "button", id: "tab-" + v, "data-v": v,
      "aria-selected": "false", title: j ? `${v} · ${j.name} journey` : null, onclick: () => go(v, null, true) },
      h("span", { class: "tl1" }, j ? h("span", { class: "tcode" }, v) : null, h("span", { class: "badge", id: "badge-" + v })),
      h("span", { class: "tl2" }, name)));
  }
  nav.addEventListener("keydown", e => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const vs = VIEWS(), i = vs.indexOf(view), n = vs[(i + (e.key === "ArrowRight" ? 1 : vs.length - 1)) % vs.length];
    go(n, null, true); $("#tab-" + n).focus();
  });
}
function go(v, sub, push) {
  if (!C) return;
  if (!VIEWS().includes(v)) v = "dashboard";
  view = v;
  for (const b of $$(".tab")) b.setAttribute("aria-selected", String(b.dataset.v === v));
  const tabBtn = $("#tab-" + v); if (tabBtn && tabBtn.scrollIntoView) tabBtn.scrollIntoView({ block: "nearest", inline: "nearest" });
  for (const [k, el] of Object.entries(built)) el.hidden = k !== v;
  if (!built[v]) { built[v] = h("section", { "data-view": v }); $("#views").append(built[v]); }
  built[v].hidden = false;
  if (v === "dashboard") renderDashboard();
  else if (v === "features") { if (!built[v].dataset.ready) renderFeatures(); else applyFeatureFilters(); }
  else if (!built[v].dataset.ready) renderJourney(v);
  if (push) setHash(sub || v);         // links read #J-AP23, #F-12 or #J-AP
  if (sub && v === "features") openFeature(sub);
  else if (sub) focusStep(v, sub);
  else if (push) window.scrollTo(0, 0);
}
/* Open whatever an ID names: a step (J-AP23), a feature (F-12), a storyline (J-AP-1, shown filtered) or a journey (J-AP). */
function openId(id) {
  const up = String(id || "").trim().toUpperCase();
  if (C.K[up]) { go(C.K[up].tab, up, true); return true; }
  if (C.F[up]) { go("features", up, true); return true; }
  if (C.S[up]) { const s = C.S[up]; filtersFor(s.tab).story = up; saveUi(); go(s.tab, null, true); applyJourneyFilters(s.tab); return true; }
  if (C.J[up]) { go(up, null, true); return true; }
  return false;
}
function setHash(hash) {
  try {
    if (IS_GAS && google.script.history) google.script.history.push(null, null, hash);
    else history.replaceState(null, "", "#" + hash);
  } catch (e) { /* history may be unavailable */ }
}
function route(hash) {
  let raw = String(hash || "").replace(/^#/, "");
  try { raw = decodeURIComponent(raw); } catch (e) { /* keep as typed */ }
  const [v, sub] = raw.trim().split("/");
  const up = (sub || v || "").toUpperCase();
  if (C.K[up]) return go(C.K[up].tab, up, false);
  if (C.F[up]) return go("features", up, false);
  if (C.S[up]) { const s = C.S[up]; filtersFor(s.tab).story = up; go(s.tab, null, false); return applyJourneyFilters(s.tab); }
  const norm = VIEWS().find(x => x.toLowerCase() === (v || "").toLowerCase()) || "dashboard";
  go(norm, null, false);
}
function initialHash() {
  return new Promise(res => {
    if (IS_GAS && google.script.url) {
      setTimeout(() => res(""), 3000);   // never wait long for the link's #part; the Dashboard is a fine default
      google.script.url.getLocation(loc => res((loc && loc.hash) || ""));
    } else res(location.hash);
  });
}

/* ================================================================ journey views */
function laneVar(s) { return `var(--l${s.lane % LANES})`; }
function storyBadge(sid) {
  const s = C.S[sid];
  if (!s) return h("span", { class: "sl other", title: "Unknown storyline " + sid }, sid);
  return h("span", { class: "sl" + (s.lens ? " lens" : ""), style: `--lc:${laneVar(s)}`, title: `${sid} · ${s.name}${s.lens ? " (additional storyline)" : ""}` }, sid);
}
/* A step's storyline tags: one "All storylines" tag when every main storyline of its journey includes it. An
   additional storyline is tagged only on steps it adds to the storylines it follows (the rest it has anyway). */
function storyTags(s) {
  const mains = C.mainStories[s.tab] || [], own = s.story.filter(x => C.S[x] && !C.S[x].lens);
  const extra = s.story.filter(x => C.S[x] && C.S[x].lens && !C.S[x].follows.some(p => s.story.includes(p)));
  const all = mains.length > 1 && mains.every(m => own.includes(m));
  return [all ? h("span", { class: "sl other", title: "Every storyline of this journey includes this step: " + mains.join(", ") }, "All storylines")
    : own.map(storyBadge), extra.map(storyBadge),
    h("span", { class: "tg keytag", title: "This step uses a feature this kind of person relies on most" }, "Key step"),
    h("span", { class: "tg setuptag", title: "Set-up the picked storyline needs before its own steps" }, "Set-up")];
}
function tagPri(p) { return p ? h("span", { class: "pri " + p, title: "Priority (severity): " + (PRINAME[p] || p) }, p) : null; }
function tagPhase(p) { return p ? h("span", { class: "ph " + (PSHORT[p] || ""), title: PNAME[p] || p }, PTAG[p] || p) : null; }
function tagOrigin(o) {
  return h("span", { class: "org " + o, title: o === "Additional" ? "Not in the requirements workbook: from the pilot branch" : "From the requirements workbook" }, o);
}
/* "J-AP1–J-AP8, J-AP22" → links to those steps. */
function stepRefs(text) {
  return String(text || "").split(/\s*,\s*/).filter(Boolean).map((tok, i) => {
    const link = id => (C.K[id] ? h("button", { class: "linkbtn", type: "button", "data-goto": id, title: clip(C.K[id].want, 120) }, id) : id);
    const [a, b] = tok.split(/\s*[–-]\s*(?=J-)/);
    return [i ? ", " : "", link(a), b ? ["–", link(b)] : null];
  });
}

/* One phase list for every filter: Phase 1 appears once (as First release); Future groups 2, 3 and X,
   and each future phase can still be picked on its own. */
const PHASE_OPTS = [["any", "Any phase"], ["immediate", "First release · Phase 1"], ["future", "Future · Phase 2, 3 and X"],
  { group: "One future phase", opts: [["Phase 2", "Phase 2 · next"], ["Phase 3", "Phase 3 · later"], ["X (Add-on)", "X · Add-on"]] }];
function optionEls(opts, cur) {
  const opt = ([v, t]) => h("option", { value: v, selected: cur === v ? true : null }, t);
  return opts.map(o => (o.group ? h("optgroup", { label: o.group }, o.opts.map(opt)) : opt(o)));
}

/* A storyline to quote as an example: the journey's longest main route (e.g. J-AP-6), which shows most of it. */
function exampleStory(tab) {
  const size = id => (C.byTab[tab] || []).filter(s => s.story.includes(id)).length;
  return (C.mainStories[tab] || []).reduce((best, id) => (!best || size(id) > size(best) ? id : best), "");
}
function filtersFor(tab) {
  return withDefaults(ui.f[tab] || (ui.f[tab] = {}), { story: "all", phase: "any", pri: "any", origin: "any", result: "any", q: "" });
}

function renderJourney(tab) {
  const root = built[tab]; root.textContent = ""; root.dataset.ready = "1";
  const j = C.J[tab], F = filtersFor(tab), stories = C.tabStories[tab] || [], stages = C.stages[tab] || [];
  const mains = stories.filter(s => !s.lens), extras = stories.filter(s => s.lens);
  const example = exampleStory(tab), nSteps = (C.byTab[tab] || []).length;
  const stat = (n, label) => h("div", {}, h("b", {}, n), h("span", {}, label));
  // two columns on wide screens: what the journey is (left), how far testing has got and how to test it (right)
  root.append(h("div", { class: "jhead" },
    h("div", { class: "jmain" },
      h("div", { class: "eyebrow" }, `Journey ${tab} · from the requirements workbook, tab “${j.workbook}” · steps ${tab}1 to ${tab}${nSteps}`),
      h("h2", {}, j.name),
      j.title ? h("p", { class: "jtitle", title: "The journey's title in the requirements workbook" }, j.title) : null,
      j.summary ? h("p", { class: "sum" }, j.summary) : null,
      j.description ? h("p", { class: "desc" }, j.description) : null),
    h("aside", { class: "jside", "aria-label": "Testing this journey" },
      h("div", { class: "jstats" }, stat(nSteps, "steps"), stat(mains.length, "storylines"),
        stat(extras.length, "additional"), stat(stages.length, "stages")),
      h("div", { class: "jprog", id: "jprog-" + tab }),
      h("p", { class: "howto" }, h("b", {}, "How to test: "),
        `pick a storyline${example ? ` (e.g. ${example})` : ""} and do its steps from the top until its “Ends when” is true: first its `
        + "“Set up first” steps, if it has any. For each step, do what “I want to” says, compare with “What should happen”, and mark "
        + "Pass, Partly, Fail or Not built, with a note. What other roles must set up is under “Before testing” at the bottom."))));

  // map
  const mapwrap = h("section", { class: "mapwrap" },
    h("div", { class: "maphead" }, h("h3", {}, "The journey at a glance"),
      h("p", {}, "Each line is a storyline, each column a stage; a dot shows how many of that storyline's steps are in the stage. Dashed lines are additional storylines. Click a line to show only its steps, or a stage number to jump to it.")),
    h("div", { class: "map-scroll" }, buildMap(tab, stages, stories)),
    h("div", { class: "stagekey" }, stages.map(st => h("button", { type: "button", title: st.key, onclick: () => jumpStage(tab, st.n) },
      h("b", {}, st.n), h("span", {}, st.name)))));
  root.append(mapwrap);

  // storylines, then additional storylines
  const nameOf = id => (C.S[id] ? `${id} ${C.S[id].name}` : id);
  const card = s => h("button", { class: "who" + (s.lens ? " lens" : ""), type: "button", style: `--lc:${laneVar(s)}`, "data-sid": s.id, "aria-pressed": String(F.story === s.id),
    onclick: () => setStory(tab, F.story === s.id ? "all" : s.id) },
    h("div", { class: "hd" }, h("span", { class: "sl" + (s.lens ? " lens" : ""), style: `--lc:${laneVar(s)}` }, s.id), h("b", {}, s.name), s.origin === "Additional" && !s.lens ? tagOrigin(s.origin) : null),
    s.who ? h("span", { class: "tx" }, s.who) : null,
    s.example ? h("span", { class: "ex" }, s.example) : null,
    s.follows.length ? h("span", { class: "tx" }, h("b", {}, "Follows: "), s.follows.map(nameOf).join(" + "), ", plus its own steps") : null,
    s.leavesOut.length ? h("span", { class: "tx" }, h("b", {}, "Leaves out: "), s.leavesOut.join(", "), " (they don't apply to this kind of person)") : null,
    s.starts && !s.follows.length ? h("span", { class: "tx" }, h("b", {}, "Starts when: "), s.starts) : null,
    s.start.length ? h("span", { class: "tx" }, h("b", {}, "Starts with: "), s.start.join(" → "), " (shown first under “Start here”)") : null,
    s.setup.length ? h("span", { class: "tx" }, h("b", {}, "Set up first: "), s.setup.map(g => `${g.label} (${g.steps.join(", ")})`).join(" · ")) : null,
    s.ends ? h("span", { class: "tx" }, h("b", {}, "Ends when: "), s.ends) : null,
    s.howTo ? h("span", { class: "tx" }, h("b", {}, "How to test: "), s.howTo) : null,
    s.lens && s.needs.length ? h("span", { class: "tx" }, h("b", {}, "Key steps "), `use ${s.needs.slice(0, 8).join(", ")}${s.needs.length > 8 ? ` and ${s.needs.length - 8} more` : ""}`) : null,
    s.note && !s.lens ? h("span", { class: "note" }, s.note) : null);
  const sec = h("details", { class: "storysec", open: mains.length <= 12 ? true : null },
    h("summary", {}, h("h2", {}, `Storylines (${mains.length})`), h("span", { class: "muted", style: "font-size:13px" }, "Each is one complete route through this journey, from first step to last. Click one to show only its steps.")),
    h("div", { class: "who-grid" }, mains.map(card)));
  if (extras.length) sec.append(
    h("div", { class: "subhead" }, h("h3", {}, `Additional storylines (${extras.length})`), h("span", {}, "A particular kind of person following a complete route above, tested in their own conditions; their key steps are marked when you pick one.")),
    h("div", { class: "who-grid" }, extras.map(card)));
  sec.append(
    h("div", { class: "key" },
      h("span", {}, h("span", { class: "pri Must" }, "Must"), h("span", { class: "pri Should" }, "Should"), h("span", { class: "pri Could" }, "Could"), "priority (severity)"),
      h("span", {}, h("span", { class: "ph P1" }, "Phase 1"), "first release", h("span", { class: "ph P2" }, "Phase 2"), "next", h("span", { class: "ph P3" }, "Phase 3"), "later", h("span", { class: "ph X" }, "Add-on")),
      h("span", {}, h("span", { class: "org Additional" }, "Additional"), "from the pilot branch, not in the requirements workbook")));
  root.append(sec);

  // filter bar
  const chip = s => h("button", { class: "chip", type: "button", "data-sid": s.id, "aria-pressed": String(F.story === s.id), title: `${s.id} · ${s.name}`, onclick: () => setStory(tab, F.story === s.id ? "all" : s.id) },
    h("span", { class: "sl" + (s.lens ? " lens" : ""), style: `--lc:${laneVar(s)}` }, s.id), s.name.length > 30 ? s.name.slice(0, 28) + "…" : s.name, h("span", { class: "c", "data-count": s.id }));
  const chips = h("div", { class: "chips", role: "group", "aria-label": "Show steps for" },
    h("button", { class: "chip all", type: "button", "data-sid": "all", "aria-pressed": String(F.story === "all"), onclick: () => setStory(tab, "all") }, "All steps", h("span", { class: "c", "data-count": "all" })),
    mains.map(chip), extras.length ? h("span", { class: "chipsep" }, "Additional") : null, extras.map(chip));
  const sel = (name, label, opts) => h("label", {}, label, h("select", { "data-f": name, onchange: e => { F[name] = e.target.value; saveUi(); applyJourneyFilters(tab); } },
    optionEls(opts, F[name])));
  const search = h("input", { type: "search", placeholder: "Search text or IDs (J-AP23, F-12)", "aria-label": "Search steps", value: F.q || "" });
  let qt; search.addEventListener("input", e => { clearTimeout(qt); qt = setTimeout(() => { F.q = e.target.value.trim(); applyJourneyFilters(tab); }, 140); });
  root.append(h("nav", { class: "bar", "aria-label": "Filters" }, chips,
    h("div", { class: "tools" },
      sel("phase", "Phase", PHASE_OPTS),
      sel("pri", "Priority (severity)", [["any", "Any"], ...PRIS.map(p => [p, p])]),
      sel("origin", "Source", [["any", "Any"], ["Original", "Original"], ["Additional", "Additional"]]),
      sel("result", "Result", [["any", "Any"], ["", "Not tested"], ...RESULTS]),
      search,
      h("button", { class: "btn", type: "button", onclick: () => exportSteps(tab) }, "Export CSV"),
      h("span", { class: "count", id: "count-" + tab }))));

  // a storyline whose first steps sit further down the page shows them first ("Start here"); filled by applyJourneyFilters
  root.append(h("section", { class: "startblock", id: "start-" + tab, hidden: true }));

  // stages
  const main = h("div", { class: "stages" });
  for (const st of stages) {
    const isAdd = st.steps.every(s => s.origin === "Additional");
    const sec2 = h("section", { class: "stage" + (isAdd ? " addstage" : ""), id: `stage-${tab}-${st.n}`, "data-stage": st.n },
      h("div", { class: "rail" }, h("div", { class: "num" }, st.n)));
    const body = h("div", {},
      h("div", { class: "shead" }, h("div", { class: "row" }, h("h2", {}, st.name), isAdd ? tagOrigin("Additional") : null, h("span", { class: "sprog", "data-sprog": st.n }))));
    // Each sub-stage keeps its own steps and its own "If something goes wrong" block, in workbook order.
    const groups = new Map();
    for (const s of st.steps) { const g = s.sub || ""; (groups.get(g) || groups.set(g, []).get(g)).push(s); }
    for (const [g, ss] of groups) {
      const normal = ss.filter(s => !isProblem(s)), problems = ss.filter(isProblem);
      body.append(h("div", { class: "subgroup" },
        g ? h("div", { class: "group" }, h("h3", {}, g)) : null,
        normal.length ? h("div", { class: "steps" }, normal.map(s => stepCard(s))) : null,
        problems.length ? h("details", { class: "problems", open: true },
          h("summary", {}, `If something goes wrong (${problems.length})`, g && groups.size > 1 ? h("span", { class: "ctx" }, " · " + g) : null, h("span", { class: "chev" })),
          h("div", { class: "steps" }, problems.map(s => stepCard(s)))) : null));
    }
    body.append(h("p", { class: "empty", hidden: true, "data-empty": st.n }, "No steps in this stage match the filters."));
    sec2.append(body); main.append(sec2);
  }
  root.append(main);

  // dependencies
  const deps = C.deps.filter(d => d.tab === tab);
  if (deps.length) root.append(h("section", { class: "after" },
    h("h2", {}, "Before testing: what others must set up first"),
    h("p", { class: "intro" }, "Some steps only work once someone else has done their part. Set these up first."),
    h("div", { class: "tbl-scroll" }, h("table", {}, h("thead", {}, h("tr", {}, h("th", {}, "Who"), h("th", {}, "What they must do first"), h("th", {}, "Steps that need it"))),
      h("tbody", {}, deps.map(d => h("tr", {}, h("td", {}, d.who), h("td", {}, d.what, d.note ? h("span", { class: "depnote" }, d.note) : null), h("td", { class: "c" }, stepRefs(d.steps)))))))));

  root.addEventListener("click", onJourneyClick);
  root.addEventListener("focusout", onNoteBlur);
  applyJourneyFilters(tab);
  for (const s of C.byTab[tab]) paintStep(s.key);
  updateJourneyProgress(tab);
}

function buildMap(tab, stages, stories) {
  const NS = "http://www.w3.org/2000/svg";
  const s = (tag, attrs, text) => { const el = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs || {})) el.setAttribute(k, v); if (text != null) el.textContent = text; return el; };
  const n = stages.length, COLW = n > 14 ? 50 : n > 9 ? 62 : 84, LEFT = 340, TOP = 44, LANE = 28;
  const W = LEFT + n * COLW + 10, H = TOP + Math.max(stories.length, 1) * LANE + 8;
  const svg = s("svg", { class: "map", viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": `Map of ${stories.length} storylines across ${n} stages`, style: `min-width:${Math.min(W, 980)}px` });
  const x = i => LEFT + i * COLW + COLW / 2;
  stages.forEach((st, i) => {
    svg.append(s("line", { class: "grid", x1: x(i), x2: x(i), y1: TOP - 10, y2: H - 6 }));
    const g = s("g", { class: "stagecol", tabindex: "0", role: "link", "aria-label": `Stage ${st.n}: ${st.name}` });
    g.append(s("title", {}, `Stage ${st.n} · ${st.name}`));
    g.append(s("circle", { cx: x(i), cy: 16, r: 12, fill: st.steps.every(z => z.origin === "Additional") ? "var(--add)" : "var(--brand)" }));
    g.append(s("text", { class: "st-num", x: x(i), y: 20, "text-anchor": "middle" }, st.n));
    g.addEventListener("click", () => jumpStage(tab, st.n));
    g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); jumpStage(tab, st.n); } });
    svg.append(g);
  });
  stories.forEach((sl, li) => {
    const y = TOP + li * LANE + LANE / 2, col = laneVar(sl);
    const g = s("g", { class: "lane", "data-sid": sl.id, tabindex: "0", role: "button", "aria-label": `Show steps for ${sl.name}` });
    g.append(s("title", {}, `${sl.id} · ${sl.name}${sl.lens ? ` (additional storyline: follows ${sl.follows.join(" + ")}, plus its own steps)` : ""}`));
    g.append(s("rect", { x: 0, y: y - LANE / 2, width: W, height: LANE, fill: "transparent" }));
    g.append(s("text", { class: "lane-id", x: 4, y: y + 4, fill: col }, sl.id));
    const nm = sl.name.length > 34 ? sl.name.slice(0, 33) + "…" : sl.name;
    g.append(s("text", { class: "lane-name", x: 94, y: y + 4 }, nm));
    const visited = stages.map((st, i) => [i, st.steps.filter(z => stepInStory(z, sl.id)).length]).filter(v => v[1] > 0);
    if (visited.length > 1) g.append(s("polyline", { points: visited.map(([i]) => `${x(i)},${y}`).join(" "), fill: "none", stroke: col, "stroke-width": 4,
      "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-dasharray": sl.lens ? "6 5" : null }));
    visited.forEach(([i, cnt]) => {
      g.append(s("circle", { cx: x(i), cy: y, r: 10, fill: col, stroke: "var(--surface)", "stroke-width": 2 }));
      g.append(s("text", { class: "dot-n", x: x(i), y: y + 3.3, "text-anchor": "middle" }, cnt));
    });
    const toggle = () => setStory(tab, filtersFor(tab).story === sl.id ? "all" : sl.id);
    g.addEventListener("click", toggle);
    g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });
    svg.append(g);
  });
  return svg;
}

function isProblem(s) { return /^Problem\b/i.test(s.want); }
/* clone: a second card for the same step (the "Start here" list), without the anchor ID */
function stepCard(s, clone) {
  const tab = s.tab;
  const want = isProblem(s) ? [h("span", { class: "lead" }, "Problem: "), s.want.replace(/^Problem:?\s*/i, "")] : [s.want];
  const featChips = s.feats.map(id => {
    const f = C.F[id];
    return h("button", { class: "fchip" + (f ? "" : " missing"), type: "button", "data-f": id, title: f ? `${id} · ${f.name} — build: ${BLABEL[buildOf(id)]}` : `${id} is not in the Features tab` },
      h("i", { "data-fdot": id, style: `background:${BCOL[buildOf(id)]}` }), h("b", {}, id), f ? h("span", {}, f.name) : h("span", {}, "unknown feature"));
  });
  const twins = s.twins.filter(t => t.tab !== tab);
  // later changes are noted as "Revised ({{company}}, <date>): why" or "Added (…): why"
  const change = /^(.*?)(?:\s*·\s*)?(Revised|Added) \({{company}}[^,)]*,\s*([^)]+)\):\s*(.*)$/.exec(s.note || "");
  const noteText = change ? [change[1], change[4]].filter(Boolean).join(" · ") : s.note;
  const card = h("article", { class: "step" + (s.origin === "Additional" ? " add" : ""), id: clone ? null : `step-${s.step}`, "data-key": s.key },
    h("div", { class: "id" }, s.step, s.ref ? h("small", { title: s.origin === "Additional" ? "Number in the pilot feedback" : "Number in the requirements workbook" }, "ref " + s.ref.replace(/^\w+ /, "")) : null),
    h("div", { class: "body" },
      h("p", { class: "want" }, want),
      h("div", { class: "expect" }, h("span", { class: "lbl" }, "What should happen"), s.should),
      h("div", { class: "fchips" }, featChips),
      h("div", { class: "meta" },
        storyTags(s),
        tagPri(s.pri), tagPhase(s.phase), s.origin === "Additional" ? tagOrigin("Additional") : null,
        change ? h("span", { class: "tg rev", title: `${change[2]} by {{company}} on ${change[3]}` }, change[2] === "Added" ? "Added by {{company}}" : "Revised") : null,
        noteText ? h("span", { class: "src" }, noteText) : null,
        twins.length ? h("span", {}, "Same step in ", twins.map((t, i) => [i ? ", " : "", h("button", { class: "linkbtn", type: "button", "data-goto": t.key, title: C.J[t.tab] ? C.J[t.tab].name + " journey" : "" }, t.step)])) : null)),
    h("div", { class: "test" },
      h("div", { class: "seg", role: "group", "aria-label": `Test result for step ${s.step}` },
        RESULTS.map(([v, t]) => h("button", { type: "button", "data-v": v, "aria-pressed": "false" }, t))),
      h("span", { class: "byline", "data-by": "" }),
      h("div", { class: "actions" },
        h("button", { class: "clearbtn", type: "button", hidden: true, title: "Set this step back to Not tested" }, "Clear result"),
        h("button", { class: "notebtn", type: "button" }, "Add note"))),
    h("div", { class: "notebox", hidden: true }, h("textarea", { "aria-label": `Note for step ${s.step}`, placeholder: "What did you see? Which account, device or browser?" })),
    h("p", { class: "notetext", hidden: true }));
  return card;
}

function paintStep(key) {
  const st = ST.steps[key] || {}, r = st.Result || "";
  for (const el of $$(`[data-key="${CSS.escape(key)}"]`)) {
    el.classList.remove("r-pass", "r-partly", "r-fail", "r-notbuilt"); if (r) el.classList.add("r-" + r);
    for (const b of $$(".seg button", el)) b.setAttribute("aria-pressed", String(b.dataset.v === r));
    const clr = $(".clearbtn", el); if (clr) clr.hidden = !r;
    const by = $("[data-by]", el);
    if (by) by.textContent = st.At ? `${RLABEL[r]} · ${who(st.By)} · ${when(st.At)}` : "Not tested yet";
    const nt = $(".notetext", el), box = $(".notebox", el);
    if (nt && box) {
      nt.textContent = st.Note || ""; nt.hidden = !st.Note || !box.hidden;
      $(".notebtn", el).textContent = st.Note ? "Edit note" : "Add note";
    }
  }
}
function paintFeatureDots(id) {
  const b = buildOf(id);
  for (const d of $$(`[data-fdot="${CSS.escape(id)}"]`)) {
    d.style.background = BCOL[b];
    const chip = d.closest(".fchip"); const f = C.F[id];
    if (chip && f) chip.title = `${id} · ${f.name} — build: ${BLABEL[b]}${checkOf(id) ? " · " + CLABEL[checkOf(id)] : ""}`;
  }
}

function onJourneyClick(e) {
  const goto = e.target.closest("[data-goto]");
  if (goto) { openId(goto.dataset.goto); return; }
  const fc = e.target.closest(".fchip");
  if (fc) { go("features", fc.dataset.f, true); return; }
  const card = e.target.closest(".step"); if (!card) return;
  const key = card.dataset.key, b = e.target.closest(".seg button");
  if (b) {
    if (!canWrite) { cantMark(); return; }
    const cur = resultOf(key);   // clicking the selected result again also clears it
    save("step", key, stepLabel(key), { Result: cur === b.dataset.v ? "" : b.dataset.v });
    return;
  }
  if (e.target.closest(".clearbtn")) {
    if (!canWrite) { cantMark(); return; }
    save("step", key, stepLabel(key), { Result: "" });
    return;
  }
  if (e.target.closest(".notebtn")) {
    if (!canWrite) { cantMark(); return; }
    const box = $(".notebox", card), ta = $("textarea", box);
    box.hidden = !box.hidden;
    if (!box.hidden) { ta.value = (ST.steps[key] && ST.steps[key].Note) || ""; ta.focus(); }
    paintStep(key);
  }
}
function onNoteBlur(e) {
  if (!e.target.matches(".notebox textarea")) return;
  const card = e.target.closest(".step"), key = card.dataset.key, v = e.target.value.trim();
  $(".notebox", card).hidden = true;
  if (v !== ((ST.steps[key] && ST.steps[key].Note) || "")) save("step", key, stepLabel(key), { Note: v }); else paintStep(key);
}
const stepLabel = key => (C.K[key] ? C.K[key].want.slice(0, 300) : key);

function stepVisible(s, F, q) {
  if (!stepInStory(s, F.story)) return false;
  if (!phaseOk(s.phase, F.phase)) return false;
  if (F.pri !== "any" && s.pri !== F.pri) return false;
  if (F.origin !== "any" && s.origin !== F.origin) return false;
  if (F.result !== "any" && resultOf(s.key) !== F.result) return false;
  if (q) {
    const hay = (s.step + " " + s.ref + " " + s.want + " " + s.should + " " + s.feats.join(" ") + " " + s.feats.map(id => C.F[id] ? C.F[id].name : "").join(" ") + " " + s.sub).toLowerCase();
    if (!q.split(/\s+/).every(w => hay.includes(w))) return false;
  }
  return true;
}
function applyJourneyFilters(tab) {
  const root = built[tab]; if (!root || !root.dataset.ready) return;
  const F = filtersFor(tab), q = (F.q || "").toLowerCase();
  let shown = 0;
  const steps = C.byTab[tab], sl = C.S[F.story];
  const start = sl ? sl.startAll.filter(id => C.K[id]) : [], startSet = new Set(start);
  const sb = $("#start-" + tab, root);
  if (sb.dataset.sid !== F.story) {           // "Start here": the picked storyline's opening steps, in its order
    sb.textContent = ""; sb.dataset.sid = F.story;
    if (start.length) {
      sb.append(h("div", { class: "shead" }, h("div", { class: "row" }, h("h2", {}, "Start here"),
        h("span", { class: "sprog" }, `${sl.id} begins with these ${start.length} steps, in this order; then carry on with the stages below`))),
        h("div", { class: "steps" }, start.map(id => stepCard(C.K[id], true))));
      for (const id of start) paintStep(id);
    }
  }
  for (const el of $$(".step", sb)) { const s = C.K[el.dataset.key], vis = stepVisible(s, F, q); el.hidden = !vis; if (vis) shown++; }
  sb.hidden = !$$(".step", sb).some(x => !x.hidden);
  for (const s of steps) {
    const el = $(`#step-${CSS.escape(s.step)}`, root); if (!el) continue;
    const vis = stepVisible(s, F, q) && !startSet.has(s.step); el.hidden = !vis; if (vis) shown++;
    el.classList.toggle("iskey", vis && isKeyStep(s, F.story));
  }
  for (const el of $$(".step", root)) {      // set-up steps of the picked storyline carry a "Set-up" tag
    const label = sl && sl.setupStep.get(el.dataset.key);
    el.classList.toggle("issetup", !!label);
    const tag = $(".setuptag", el); if (tag && label) tag.title = `Set-up for ${sl.id}: ${label}`;
  }
  for (const st of C.stages[tab]) {
    const sec = $(`#stage-${tab}-${st.n}`, root);
    const vis = st.steps.filter(s => stepVisible(s, F, q) && !startSet.has(s.step)).length;
    sec.hidden = vis === 0 && (F.story !== "all" || F.q || F.phase !== "any" || F.pri !== "any" || F.origin !== "any" || F.result !== "any");
    for (const sg of $$(".subgroup", sec)) {
      for (const pr of $$("details.problems", sg)) pr.hidden = !$$(".step", pr).some(x => !x.hidden);
      sg.hidden = !$$(".step", sg).some(x => !x.hidden);
    }
    const empty = $(`[data-empty="${st.n}"]`, sec); if (empty) empty.hidden = vis > 0;
  }
  for (const b of $$(".chip, .who", root)) b.setAttribute("aria-pressed", String(b.dataset.sid === F.story));
  for (const g of $$("svg.map .lane", root)) g.classList.toggle("dim", F.story !== "all" && g.dataset.sid !== F.story);
  const base = Object.assign({}, F, { story: "all" });
  for (const c of $$(".chip .c", root)) {
    const sid = c.dataset.count;
    c.textContent = steps.filter(s => stepVisible(s, Object.assign({}, base, { story: sid }), q)).length;
  }
  $("#count-" + tab).textContent = `${shown} of ${steps.length} steps`;
  updateStageProgress(tab);
}
function setStory(tab, sid) { const F = filtersFor(tab); F.story = sid; saveUi(); applyJourneyFilters(tab); }
function jumpStage(tab, n) {
  const el = $(`#stage-${tab}-${n}`); if (!el) return;
  if (el.hidden) { const F = filtersFor(tab); Object.assign(F, { story: "all", phase: "any", pri: "any", origin: "any", result: "any", q: "" }); for (const s of $$("select", built[tab])) s.value = F[s.dataset.f]; $("input[type=search]", built[tab]).value = ""; applyJourneyFilters(tab); }
  el.scrollIntoView({ behavior: "smooth", block: "start" });
}
function focusStep(tab, step) {
  const el = $(`#step-${CSS.escape(step)}`);
  if (!el) { toast(`Step ${step} isn't in this journey.`); return; }
  if (el.hidden || el.closest("[hidden]")) { const F = filtersFor(tab); Object.assign(F, { story: "all", phase: "any", pri: "any", origin: "any", result: "any", q: "" }); for (const s of $$("select", built[tab])) s.value = F[s.dataset.f]; $("input[type=search]", built[tab]).value = ""; applyJourneyFilters(tab); }
  const pr = el.closest("details"); if (pr) pr.open = true;
  setTimeout(() => { const far = Math.abs(el.getBoundingClientRect().top) > 2 * window.innerHeight;   // a long smooth scroll is slow and can be cut off
    el.scrollIntoView({ behavior: far ? "auto" : "smooth", block: "center" }); el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); }, 30);
}
function tally(steps) {
  const t = { "": 0, pass: 0, partly: 0, fail: 0, notbuilt: 0 };
  for (const s of steps) t[resultOf(s.key)]++;
  t.total = steps.length; t.tested = t.total - t[""]; return t;
}
function stackOf(t, keys, cols, big) {
  return h("div", { class: "stack" + (big ? " big" : ""), role: "img", "aria-label": keys.map(k => `${k ? RLABEL[k] || BLABEL[k] : "none"} ${t[k]}`).join(", ") },
    keys.filter(k => k).map(k => t[k] ? h("i", { style: `width:${(100 * t[k]) / Math.max(t.total, 1)}%; background:${cols[k]}`, title: `${RLABEL[k] || BLABEL[k]}: ${t[k]}` }) : null));
}
function updateJourneyProgress(tab) {
  const el = $("#jprog-" + tab); if (!el) return;
  const t = tally(C.byTab[tab]);
  el.textContent = "";
  el.append(stackOf(t, RKEYS, RCOL), h("span", {}, `${t.tested} of ${t.total} steps tested · ${t.pass} pass · ${t.partly} partly · ${t.fail} fail · ${t.notbuilt} not built`));
}
function updateStageProgress(tab) {
  const root = built[tab]; if (!root) return;
  for (const st of C.stages[tab]) {
    const t = tally(st.steps), el = $(`[data-sprog="${st.n}"]`, root);
    if (el) el.textContent = `${t.total} steps · ${t.tested} tested${t.fail ? " · " + t.fail + " fail" : ""}`;
  }
}

/* ================================================================ features view */
/* Filter objects are updated in place: handlers keep a reference to them. */
function withDefaults(obj, d) {
  for (const k of Object.keys(d)) if (!(k in obj)) obj[k] = d[k];
  if (obj.phase === "Phase 1") obj.phase = "immediate";   // older saved filters used the plain phase name
  return obj;
}
const FEAT_DEFAULTS = { q: "", module: "any", phase: "any", pri: "any", origin: "any", tab: "any", story: "any", role: "any", build: "any", check: "any" };
const MORE_FILTERS = ["story", "role", "origin", "check"];
function featFilters() { return withDefaults(ui.feat, FEAT_DEFAULTS); }
function renderFeatures() {
  const root = built.features; root.textContent = ""; root.dataset.ready = "1";
  const F = featFilters();
  const mainRoles = [...new Set(C.features.flatMap(f => f.roles))].sort();
  const specific = [...new Set(C.features.flatMap(f => f.roles2))].filter(r => !mainRoles.includes(r)).sort();
  const nOrig = C.features.filter(f => f.origin === "Original").length;
  const p1must = C.features.filter(f => f.phase === "Phase 1" && f.pri === "Must").length;
  const stat = (n, label) => h("div", {}, h("b", {}, n), h("span", {}, label));
  root.append(h("div", { class: "jhead" },
    h("div", { class: "jmain" },
      h("div", { class: "eyebrow" }, `Feature catalogue · F-1 to F-${C.features.length}`),
      h("h2", {}, "Features"),
      h("p", { class: "sum" }, `${C.features.length} features in ${C.modules.length} modules: ${nOrig} from the requirements workbook and ${C.features.length - nOrig} from the pilot branch. Each shows its module and its code in the source (e.g. Source: ${C.features[0].source}).`),
      h("p", { class: "desc" }, "Mark each feature's build status here; {{company}} marks its check. Journey steps show the build status on their feature chips. Open a feature to see who uses it, its sources and every step that uses it.")),
    h("aside", { class: "jside", "aria-label": "Build progress" },
      h("div", { class: "jstats" }, stat(C.features.length, "features"), stat(C.modules.length, "modules"), stat(p1must, "Phase 1 Must"),
        stat(C.features.filter(f => f.phase === "X (Add-on)").length, "Add-on")),
      h("div", { class: "jprog", id: "fprog" }))));
  const sel = (name, label, opts) => h("label", {}, label, h("select", { "data-f": name, onchange: e => { F[name] = e.target.value; saveUi(); applyFeatureFilters(); } },
    optionEls(opts, F[name])));
  const storyOpts = C.journeys.map(j => ({ group: `${j.tab} · ${j.name}`, opts: (C.tabStories[j.tab] || []).map(s => [s.id, `${s.id} · ${s.name}${s.lens ? " (additional)" : ""}`]) }));
  const search = h("input", { type: "search", placeholder: "Search ID, name, description or source code", "aria-label": "Search features", value: F.q || "" });
  let qt; search.addEventListener("input", e => { clearTimeout(qt); qt = setTimeout(() => { F.q = e.target.value.trim(); saveUi(); applyFeatureFilters(); }, 140); });
  const moreOn = MORE_FILTERS.filter(k => F[k] !== "any").length;
  root.append(h("nav", { class: "fbar", "aria-label": "Feature filters" },
    h("div", { class: "fgridf" },
      h("label", { class: "wide" }, "Search", search),
      sel("module", "Module", [["any", "Any module"], ...C.modules.map(m => [m, m])]),
      sel("tab", "Used in journey", [["any", "Any"], ...C.journeys.map(j => [j.tab, `${j.tab} · ${j.name}`]), ["none", "Not used in any journey"]]),
      sel("phase", "Phase", PHASE_OPTS),
      sel("pri", "Priority (severity)", [["any", "Any"], ...PRIS.map(p => [p, p])]),
      sel("build", "Build status", [["any", "Any"], ...BUILDS])),
    h("details", { class: "more", open: moreOn ? true : null },
      h("summary", {}, moreOn ? `More filters (${moreOn} on)` : "More filters"),
      h("div", { class: "fgridf" },
        sel("story", "Storyline", [["any", "Any"], ...storyOpts]),
        sel("role", "Role", [["any", "Any"], { group: "Roles", opts: mainRoles.map(r => ["m:" + r, r]) }, specific.length ? { group: "More specific roles", opts: specific.map(r => ["a:" + r, r]) } : null].filter(Boolean)),
        sel("origin", "Source", [["any", "Any"], ["Original", "Original (workbook)"], ["Additional", "Additional"]]),
        sel("check", "{{company}} check", [["any", "Any"], ["", "Not checked"], ...CHECKS]))),
    h("div", { class: "fbar-foot" },
      h("span", { class: "count", id: "fcount" }),
      h("button", { class: "btn", type: "button", onclick: () => { Object.assign(F, FEAT_DEFAULTS); saveUi(); renderFeatures(); } }, "Clear filters"),
      h("button", { class: "btn", type: "button", onclick: exportFeatures }, "Export CSV"))));
  const listEl = h("div", { class: "flist" });
  for (const f of C.features) listEl.append(featureRow(f));
  root.append(listEl);
  root.addEventListener("click", onFeatureClick);
  root.addEventListener("focusout", onFeatureNoteBlur);
  for (const f of C.features) paintFeature(f.id);
  applyFeatureFilters();
}
function featureRow(f) {
  const tabs = C.journeys.map(j => j.tab).filter(t => f.usedIn[t]);
  const row = h("details", { class: "frow" + (f.origin === "Additional" ? " add" : ""), id: "feat-" + f.id, "data-id": f.id },
    h("summary", {},
      h("span", { class: "fid" }, f.id),
      h("div", {},
        h("div", { class: "fname" }, f.name),
        h("div", { class: "fsub" }, h("span", {}, f.module), h("span", {}, "Source: ", h("span", { class: "mono" }, f.source))),
        h("div", { class: "ftags" }, tagPri(f.pri), tagPhase(f.phase), f.origin === "Additional" ? tagOrigin("Additional") : null,
          h("span", { class: "gap" }),
          tabs.length ? tabs.map(t => h("span", { class: "tg", title: `Used in the ${C.J[t].name} journey (${f.usedIn[t].length} step${f.usedIn[t].length > 1 ? "s" : ""})` }, t))
            : h("span", { class: "muted", style: "font-size:12px" }, "Not used in a journey"))),
      h("div", { class: "fstat", "data-fstat": f.id })));
  row.addEventListener("toggle", () => { if (row.open && !row.dataset.body) { row.append(featureBody(f)); row.dataset.body = "1"; paintFeature(f.id); } });
  return row;
}
/* The open feature: description, status controls, then one section per kind of detail. Empty sections are left out. */
function featureBody(f) {
  const sec = (title, content, wide) => (content ? h("section", { class: "fsec" + (wide ? " wide" : "") }, h("h4", {}, title), content) : null);
  const roles = [...f.roles, ...f.roles2.filter(r => !f.roles.includes(r))];
  const msrc = list(f.msrc);
  const asrc = String(f.asrc || "").split(/\s*;\s*/).filter(Boolean).map(x => { const m = /^(\S+)\s+(.*)$/.exec(x); return m ? [m[1], m[2]] : ["", x]; });
  const notes = [f.notes ? h("p", {}, f.notes) : null,
    f.decisions.length ? h("ul", { class: "declist" }, f.decisions.map(d => h("li", {},
      h("span", { class: "pill " + (/decided/i.test(d.status) ? "d-decided" : "d-open") }, d.status), h("b", { class: "mono" }, d.id),
      h("span", {}, d.text), d.answer ? h("span", { class: "muted" }, "Answer: " + d.answer) : null))) : null].filter(Boolean);
  const steps = h("div", { class: "fsteps" });
  const tabs = C.journeys.map(j => j.tab).filter(t => f.usedIn[t]);
  if (!tabs.length) steps.append(h("p", { class: "muted" }, "No step in the seven journeys uses this feature yet."));
  for (const t of tabs) {
    steps.append(h("div", { class: "t" }, h("span", { class: "tg" }, t), `${C.J[t].name} · ${f.usedIn[t].length} step${f.usedIn[t].length > 1 ? "s" : ""}`));
    for (const s of f.usedIn[t]) steps.append(h("button", { type: "button", "data-goto": s.key }, h("span", { class: "k" }, s.step), h("span", {}, clip(s.want, 150)),
      h("span", { class: "pill r-" + resultOf(s.key), "data-res": s.key }, RLABEL[resultOf(s.key)])));
  }
  return h("div", { class: "fbody" },
    f.desc ? h("p", { class: "desc" }, f.desc) : null,
    h("div", { class: "fctl" },
      h("div", {}, h("span", { class: "lab" }, "Build"), h("div", { class: "seg", "data-ctl": "Build", role: "group", "aria-label": "Build status" }, BUILDS.map(([v, t]) => h("button", { type: "button", "data-v": v || "none", "aria-pressed": "false" }, t)))),
      h("div", {}, h("span", { class: "lab" }, "{{company}} check"), h("div", { class: "seg", "data-ctl": "Check", role: "group", "aria-label": "{{company}} check" }, CHECKS.map(([v, t]) => h("button", { type: "button", "data-v": v, "aria-pressed": "false" }, t)))),
      h("button", { class: "clearbtn", type: "button", "data-clearcheck": f.id, hidden: true, title: "Set the check back to Not checked" }, "Clear check"),
      h("span", { class: "byline", "data-fby": f.id }),
      h("div", { class: "fnote" }, h("textarea", { "aria-label": `Note for ${f.id}`, placeholder: "Notes: what was delivered, what's missing, links to tickets…", "data-fnote": f.id }))),
    h("div", { class: "fsecs" },
      sec("Who uses it", roles.length ? h("div", { class: "tokens" }, roles.map(r => h("span", { class: "token" }, r))) : null),
      sec("Related features", f.related.length ? h("div", { class: "tokens" }, f.related.map(r => h("button", { class: "token", type: "button", "data-open": r, title: C.F[r] ? C.F[r].name : r },
        h("b", {}, r), C.F[r] ? clip(C.F[r].name, 48) : ""))) : null),
      sec("Notes and decisions", notes.length ? notes : null, true),
      sec("Workbook sources", msrc.length ? h("div", { class: "tokens" }, msrc.map(x => h("span", { class: "token" }, x))) : null),
      sec("Additional sources", asrc.length ? h("ul", { class: "srclist" }, asrc.map(([code, name]) => h("li", {}, code ? h("b", {}, code) : null, name))) : null),
      sec("Steps that use it", steps, true)));
}
function paintFeature(id) {
  const st = ST.features[id] || {}, b = st.Build || "", c = st.Check || "";
  const fs = $(`[data-fstat="${CSS.escape(id)}"]`);
  if (fs) { fs.textContent = ""; fs.append(...[h("span", { class: "pill b-" + b }, BLABEL[b]), c ? h("span", { class: "pill c-" + c }, CLABEL[c]) : null].filter(Boolean)); }
  const row = $("#feat-" + CSS.escape(id));
  if (row && row.dataset.body) {
    for (const btn of $$('[data-ctl="Build"] button', row)) btn.setAttribute("aria-pressed", String((btn.dataset.v === "none" ? "" : btn.dataset.v) === b));
    for (const btn of $$('[data-ctl="Check"] button', row)) btn.setAttribute("aria-pressed", String(btn.dataset.v === c));
    const clr = $("[data-clearcheck]", row); if (clr) clr.hidden = !c;
    const by = $(`[data-fby]`, row); if (by) by.textContent = st.At ? `Last changed by ${who(st.By)} · ${when(st.At)}` : "Not marked yet";
    const ta = $("textarea", row); if (ta && document.activeElement !== ta) ta.value = st.Note || "";
    for (const p of $$("[data-res]", row)) { const r = resultOf(p.dataset.res); p.className = "pill r-" + r; p.textContent = RLABEL[r]; }
  }
  paintFeatureDots(id);
}
function onFeatureClick(e) {
  const goto = e.target.closest("[data-goto]");
  if (goto) { e.preventDefault(); openId(goto.dataset.goto); return; }
  const op = e.target.closest("[data-open]");
  if (op) { e.preventDefault(); go("features", op.dataset.open, true); return; }
  const cc = e.target.closest("[data-clearcheck]");
  if (cc) {
    e.preventDefault();
    if (!canWrite) { cantMark(); return; }
    const id = cc.dataset.clearcheck; save("feature", id, C.F[id] ? C.F[id].name : id, { Check: "" }); return;
  }
  const b = e.target.closest(".fctl .seg button"); if (!b) return;
  e.preventDefault();
  if (!canWrite) { cantMark(); return; }
  const row = b.closest(".frow"), id = row.dataset.id, field = b.closest(".seg").dataset.ctl;
  const v = b.dataset.v === "none" ? "" : b.dataset.v;
  const cur = field === "Build" ? buildOf(id) : checkOf(id);
  save("feature", id, C.F[id] ? C.F[id].name : id, { [field]: field === "Check" && cur === v ? "" : v });
}
function onFeatureNoteBlur(e) {
  if (!e.target.matches("textarea[data-fnote]")) return;
  const id = e.target.dataset.fnote, v = e.target.value.trim();
  if (!canWrite) {
    const saved = (ST.features[id] && ST.features[id].Note) || "", typed = v !== saved;
    e.target.value = saved; if (typed) cantMark(); return;
  }
  if (v !== ((ST.features[id] && ST.features[id].Note) || "")) save("feature", id, C.F[id] ? C.F[id].name : id, { Note: v });
}
function featureVisible(f, F) {
  if (F.module !== "any" && f.module !== F.module) return false;
  if (!phaseOk(f.phase, F.phase)) return false;
  if (F.pri !== "any" && f.pri !== F.pri) return false;
  if (F.origin !== "any" && f.origin !== F.origin) return false;
  if (F.tab === "none" && Object.keys(f.usedIn).length) return false;
  if (F.tab !== "any" && F.tab !== "none" && !f.usedIn[F.tab]) return false;
  if (F.story !== "any" && !f.storySet.has(F.story)) return false;
  if (F.role !== "any") { const [k, r] = [F.role.slice(0, 1), F.role.slice(2)]; if (k === "m" ? !f.roles.includes(r) : !f.roles2.includes(r)) return false; }
  if (F.build !== "any" && buildOf(f.id) !== F.build) return false;
  if (F.check !== "any" && checkOf(f.id) !== F.check) return false;
  if (F.q) {
    const hay = `${f.id} ${f.name} ${f.module} ${f.source} ${f.desc} ${f.notes} ${f.msrc} ${f.asrc}`.toLowerCase();
    if (!F.q.toLowerCase().split(/\s+/).every(w => hay.includes(w))) return false;
  }
  return true;
}
function applyFeatureFilters() {
  const root = built.features; if (!root || !root.dataset.ready) return;
  const F = featFilters(); let n = 0;
  for (const f of C.features) { const el = $("#feat-" + CSS.escape(f.id), root); const v = featureVisible(f, F); el.hidden = !v; if (v) n++; }
  $("#fcount").textContent = `${n} of ${C.features.length} features`;
  const t = { total: C.features.length, done: 0, ready: 0, progress: 0, blocked: 0, "": 0 };
  for (const f of C.features) t[buildOf(f.id)]++;
  const fp = $("#fprog"); fp.textContent = "";
  fp.append(stackOf(t, BKEYS, BCOL), h("span", {}, `${t.done} done · ${t.ready} ready to check · ${t.progress} in progress · ${t.blocked} blocked · ${t[""]} not started · ${C.features.filter(f => checkOf(f.id) === "accepted").length} accepted`));
}
function openFeature(id) {
  const row = $("#feat-" + CSS.escape(id));
  if (!row) { toast(`Feature ${id} isn't in the catalogue.`); return; }
  if (row.hidden) { Object.assign(featFilters(), FEAT_DEFAULTS); saveUi(); renderFeatures(); return openFeature(id); }
  row.open = true;
  setTimeout(() => { row.scrollIntoView({ behavior: "smooth", block: "start" }); row.classList.remove("flash"); void row.offsetWidth; row.classList.add("flash"); }, 30);
}

/* ================================================================ dashboard */
/* Reading order: what to look at first (at a glance), then testing, build, what needs attention, and reference. */
function dashFilters() { return withDefaults(ui.dash, { phase: "any", pri: "any", origin: "any" }); }
const dashOpen = {};                  // which reference sections are open, kept across re-renders
function legendOf(keys, labels, cols, counts) {
  return h("div", { class: "legend" }, keys.map(k => h("span", {}, h("i", { class: "sw", style: `background:${cols[k]}` }), labels[k], " ", h("b", {}, counts[k]))));
}
function buildTally(fs) {
  const g = { total: fs.length, done: 0, ready: 0, progress: 0, blocked: 0, "": 0 };
  for (const f of fs) g[buildOf(f.id)]++;
  return g;
}
const clip = (s, n) => (s.length > n ? s.slice(0, n - 1) + "…" : s);
function refSection(id, title, sub, inner, openByDefault, onToggle) {
  const open = id in dashOpen ? dashOpen[id] : !!openByDefault;
  const d = h("details", { class: "ref", open: open ? true : null, id: "ref-" + id }, h("summary", {}, h("h3", {}, title), h("span", {}, sub)), h("div", { class: "inner" }, inner));
  d.addEventListener("toggle", () => { dashOpen[id] = d.open; if (onToggle) onToggle(d.open); });
  return d;
}
/* "How to use this tracker": open until someone closes it once on this device. */
function guideSection() {
  const J = C.journeys, st = (J[0] && exampleStory(J[0].tab)) || "J-AP-1";
  const t0 = J[0] ? J[0].tab : "J-AP", f0 = C.features[11] ? C.features[11].id : "F-12";
  const add0 = (C.tabStories[t0] || []).find(s => s.lens);
  const ids = h("dl", { class: "ids" },
    h("dt", {}, J.length ? `${J[0].tab} … ${J[J.length - 1].tab}` : ""), h("dd", {}, `The ${J.length} journeys: ` + J.map(j => `${j.tab} ${j.name}`).join(", ") + "."),
    h("dt", {}, `${t0}23`), h("dd", {}, `A step: the 23rd step of the ${J[0] ? J[0].name : "first"} journey. Steps are numbered straight through each journey, top to bottom.`),
    h("dt", {}, `${[st, J[1] && (C.mainStories[J[1].tab] || [])[0]].filter(Boolean).join(", ")}`), h("dd", {}, "A storyline: one complete route through a journey, from first step to last. Note the dash before the number, which is how you tell it from a step."),
    h("dt", {}, add0 ? add0.id : `${t0}-ADD1`), h("dd", {}, "An additional storyline: a particular kind of person (e.g. " + (add0 ? add0.name.toLowerCase() : "someone who works by phone")
      + ") following a complete route, shown as “Follows”, plus their own steps. Test it end to end in their conditions (see “How to test”); their key steps are marked."),
    h("dt", {}, f0), h("dd", {}, "A feature (F-1 to F-" + C.features.length + "). Its code in the source is shown with it, e.g. Source: " + C.features[0].source + "."),
    h("dt", {}, "D-1"), h("dd", {}, "A decision {{company}} has to make (or has made); see Decisions below."));
  const sw = h("div", { class: "swatches" },
    h("span", {}, h("span", { class: "pri Must" }, "Must"), h("span", { class: "pri Should" }, "Should"), h("span", { class: "pri Could" }, "Could"), "priority (severity): needed at launch of its phase, expected, nice to have"),
    h("span", {}, h("span", { class: "ph P1" }, "Phase 1"), h("span", { class: "ph P2" }, "Phase 2"), h("span", { class: "ph P3" }, "Phase 3"), h("span", { class: "ph X" }, "Add-on"), "when it is due: first release, next, later, optional extra"),
    h("span", {}, h("span", { class: "org Additional" }, "Additional"), "from the pilot branch, not in the requirements workbook"),
    h("span", {}, ...RESULTS.map(([v, l]) => h("span", { class: "pill r-" + v }, l)), "test results on steps"),
    h("span", {}, ...BUILDS.filter(b => b[0]).map(([v, l]) => h("span", { class: "pill b-" + v }, l)), "build status on features"));
  return refSection("guide", "How to use this tracker", "IDs, testing a journey, reporting build progress, colours, legend", h("div", { class: "guide" },
    h("div", {}, h("h4", {}, "What the IDs mean"), ids,
      h("p", { class: "muted", style: "margin-top:10px" }, `Every ID has its own link: add #${t0}23 or #${f0} to the end of this page's address.`)),
    h("div", { style: "display:grid; gap:20px; align-content:start" },
      h("div", {}, h("h4", {}, "Testing a journey"), h("ol", {},
        h("li", {}, "Open the journey's tab and read “Before testing” at the bottom: some steps need someone else to set things up first."),
        h("li", {}, `Pick a storyline (e.g. ${st}) to show only its steps, in order, from signing in to when it ends. Its “Set up first” steps (tagged Set-up) come first; a storyline whose first steps sit further down the page lists them under “Start here”.`),
        h("li", {}, "For each step, do what “I want to” says and compare with “What should happen”."),
        h("li", {}, "Mark Pass, Partly, Fail or Not built, and add a note: what you saw, which account, device and browser. Click a result again to clear it."))),
      h("div", {}, h("h4", {}, "Reporting build progress"), h("p", {}, "In Features, open a feature and set its build status (Not started → In progress → Ready to check → Done, or Blocked) with a note. {{company}} then marks the check: Accepted or Needs changes.")),
      h("div", {}, h("h4", {}, "Colours"), sw))),
  !ui.guideClosed, open => { if (!open && !ui.guideClosed) { ui.guideClosed = true; saveUi(); } });
}

function renderDashboard() {
  const root = built.dashboard; if (!root || !C) return;
  root.classList.add("dash");
  const D = dashFilters();
  const stepOk = s => phaseOk(s.phase, D.phase) && (D.pri === "any" || s.pri === D.pri) && (D.origin === "any" || s.origin === D.origin);
  const featOk = f => phaseOk(f.phase, D.phase) && (D.pri === "any" || f.pri === D.pri) && (D.origin === "any" || f.origin === D.origin);
  const steps = C.steps.filter(s => C.J[s.tab] && stepOk(s)), feats = C.features.filter(featOk);
  const t = tally(steps), bt = buildTally(feats);
  const accepted = feats.filter(f => checkOf(f.id) === "accepted").length;
  const failing = steps.filter(s => resultOf(s.key) === "fail");
  const blocked = feats.filter(f => buildOf(f.id) === "blocked"), needs = feats.filter(f => checkOf(f.id) === "changes");
  const p1 = C.features.filter(f => f.phase === "Phase 1" && f.pri === "Must" && (D.origin === "any" || f.origin === D.origin));
  const p1done = p1.filter(f => buildOf(f.id) === "done").length, p1acc = p1.filter(f => checkOf(f.id) === "accepted").length;
  const sel = (name, label, opts) => h("label", {}, label, h("select", { onchange: e => { D[name] = e.target.value; saveUi(); renderDashboard(); } }, optionEls(opts, D[name])));
  const toFeat = patch => () => {
    Object.assign(featFilters(), FEAT_DEFAULTS, patch);
    saveUi(); if (built.features) built.features.dataset.ready = ""; go("features", null, true);
  };
  const out = [];

  const head = (h("header", { class: "dhead" },
    h("div", {}, h("h2", {}, "Dashboard"),
      h("p", {}, `Where {{product}} stands: ${steps.length} journey steps across ${C.journeys.length} ${C.journeys.length === 1 ? "journey" : "journeys"}, and ${feats.length} features. Test results are marked on steps, build status on features.`)),
    h("div", { class: "dfilters", role: "group", "aria-label": "Show" },
      sel("phase", "Phase", PHASE_OPTS),
      sel("pri", "Priority (severity)", [["any", "All"], ...PRIS.map(p => [p, p])]),
      sel("origin", "Source", [["any", "Original + Additional"], ["Original", "Original only"], ["Additional", "Additional only"]]))));

  // at a glance
  const kpi = (cls, label, value, unit, visual, sub, onclick, title) => h(onclick ? "button" : "div",
    { class: "kpi" + cls, type: onclick ? "button" : null, onclick, title },
    h("span", { class: "k" }, label), h("span", { class: "v" }, value, unit ? h("small", {}, unit) : null), visual, sub ? h("span", { class: "s" }, sub) : null);
  out.push(h("div", { class: "dtop" }, head, h("section", { class: "kpis", "aria-label": "At a glance" },
    kpi(" hero", "Phase 1 readiness", `${pct(p1done, p1.length)}%`, null,
      h("div", { class: "meter" }, h("i", { style: `width:${pct(p1done, p1.length)}%` })),
      `${p1done} of ${p1.length} Phase 1 Must features done · ${p1acc} accepted`, toFeat({ phase: "immediate", pri: "Must" }), "Show Phase 1 Must features"),
    kpi("", "Testing", `${pct(t.tested, t.total)}%`, "tested", stackOf(t, RKEYS, RCOL),
      `${t.tested} of ${t.total} steps · ${t.pass} pass · ${t.fail} fail`),
    kpi("", "Build", `${pct(bt.done, bt.total)}%`, "done", stackOf(bt, BKEYS, BCOL),
      `${bt.done} of ${bt.total} features · ${bt.ready} ready to check · ${accepted} accepted`, toFeat({}), "Open the feature list"),
    kpi("", "Needs attention", String(failing.length + blocked.length + needs.length), null,
      h("div", { class: "alist" },
        h("span", {}, h("b", {}, failing.length), "failing steps"),
        h("span", {}, h("b", {}, blocked.length), "blocked features"),
        h("span", {}, h("b", {}, needs.length), "features need changes")),
      null, () => { const a = $("#attention"); if (a) a.scrollIntoView({ behavior: "smooth", block: "start" }); }, "Go to the list"))));
  out.push(guideSection());

  // testing by journey
  const stripColour = sst => !sst.total ? "transparent" : sst.fail ? "var(--fail)" : !sst.tested ? "var(--untested)"
    : sst.pass === sst.total ? "var(--pass)" : "var(--partly)";
  out.push(h("section", { class: "dsec" },
    h("div", { class: "dsec-head" }, h("h3", {}, "Testing by journey"), legendOf(RKEYS, RLABEL, RCOL, t),
      h("p", {}, "The thin strip under each bar has one segment per stage: green all passed, amber under way, red has a failure, grey not started. Click a journey to open it.")),
    h("div", { class: "rows" }, C.journeys.map(j => {
      const tt = tally(steps.filter(s => s.tab === j.tab)), stages = C.stages[j.tab] || [];
      return h("button", { class: "brow", type: "button", onclick: () => go(j.tab, null, true),
        "aria-label": `${j.name}: ${tt.tested} of ${tt.total} steps tested, ${tt.fail} failing` },
        h("span", { class: "nm" }, h("b", {}, j.name), h("small", {}, `${j.tab} · ${tt.total} steps · ${stages.length} stages`)),
        h("span", { class: "bars" }, stackOf(tt, RKEYS, RCOL),
          h("span", { class: "strip" }, stages.map(st => {
            const sst = tally(st.steps.filter(stepOk));
            return h("i", { style: `background:${stripColour(sst)}`, title: `Stage ${st.n} · ${st.name}: ${sst.tested} of ${sst.total} tested, ${sst.pass} pass, ${sst.fail} fail` });
          }))),
        h("span", { class: "st" }, h("b", {}, `${pct(tt.tested, tt.total)}%`), tt.fail ? `${tt.fail} failing` : "tested"));
    }))));

  // build progress
  const brow = (label, sub, fs, onclick) => {
    const g = buildTally(fs), acc = fs.filter(f => checkOf(f.id) === "accepted").length;
    return h("button", { class: "brow", type: "button", onclick },
      h("span", { class: "nm" }, h("b", {}, label), h("small", {}, sub)),
      h("span", { class: "bars" }, stackOf(g, BKEYS, BCOL)),
      h("span", { class: "st" }, h("b", {}, `${g.done}/${g.total}`), acc ? `${acc} accepted` : "done"));
  };
  out.push(h("section", { class: "dsec" },
    h("div", { class: "dsec-head" }, h("h3", {}, "Build progress"), legendOf(BKEYS, BLABEL, BCOL, bt),
      h("p", {}, "Done means the build is finished; accepted means {{company}} has checked it. Click any row to see those features.")),
    h("div", { class: "cols2" },
      h("div", {}, h("div", { class: "dsub" }, "By phase"), h("div", { class: "rows" }, PHASES.map(p => {
        const fs = feats.filter(f => f.phase === p);
        return fs.length ? brow(PNAME[p], `${fs.length} features`, fs, toFeat({ phase: p })) : null;
      }))),
      h("div", {}, h("div", { class: "dsub" }, "By source"), h("div", { class: "rows" }, ["Original", "Additional"].map(o => {
        const fs = feats.filter(f => f.origin === o);
        return fs.length ? brow(o, `${fs.length} features ${o === "Original" ? "from the requirements workbook" : "from the pilot branch"}`, fs, toFeat({ origin: o })) : null;
      })))),
    h("div", {}, h("div", { class: "dsub" }, "By module"), h("div", { class: "mgrid" }, C.modules.map(n => {
      const fs = feats.filter(f => f.module === n); if (!fs.length) return null;
      const g = buildTally(fs);
      return h("button", { class: "mrow", type: "button", onclick: toFeat({ module: n }), title: `${n}: ${g.done} of ${g.total} done` },
        h("span", {}, n), stackOf(g, BKEYS, BCOL), h("span", { class: "n" }, `${g.done}/${g.total}`));
    })))));

  // what needs attention, and what changed
  const ilist = (items, render, empty) => (items.length ? h("ul", { class: "ilist" }, items.map(render)) : h("p", { class: "quiet" }, empty));
  const stepItem = s => h("li", {}, h("span", { class: "sid" }, s.step), h("div", { class: "t" },
    h("button", { type: "button", onclick: () => go(s.tab, s.key, true) }, clip(s.want, 140)),
    h("span", { class: "m" }, `${C.J[s.tab].name} · ${who(ST.steps[s.key].By)} · ${when(ST.steps[s.key].At)}`),
    ST.steps[s.key].Note ? h("span", { class: "m" }, "Note: " + ST.steps[s.key].Note) : null));
  const featItem = f => h("li", {}, h("span", { class: "sid" }, f.id), h("div", { class: "t" },
    h("button", { type: "button", onclick: () => go("features", f.id, true) }, f.name),
    h("span", { class: "m" }, `${BLABEL[buildOf(f.id)]}${checkOf(f.id) ? " · " + CLABEL[checkOf(f.id)] : ""} · ${who(ST.features[f.id].By)} · ${when(ST.features[f.id].At)}`),
    ST.features[f.id].Note ? h("span", { class: "m" }, "Note: " + ST.features[f.id].Note) : null));
  const logItem = r => {
    const s = C.K[r.key], f = C.F[r.key];
    const label = r.kind === "step" ? (s ? `${s.step} · ${clip(s.want, 70)}` : r.key) : (f ? `${r.key} · ${f.name}` : r.key);
    const what = r.field === "Note" ? (r.to ? `added a note: “${clip(r.to, 60)}”` : "removed the note")
      : `set ${{ Result: "the result", Build: "build status", Check: "the check" }[r.field] || r.field} to ${r.to}`;
    return h("li", {}, h("span", { class: "sid" }, when(r.at)), h("div", { class: "t" },
      h("button", { type: "button", onclick: () => { if (!openId(r.key)) toast(`${r.key} isn't in the current content.`); } }, label),
      h("span", { class: "m" }, `${who(r.by)} ${what}`)));
  };
  out.push(h("div", { class: "cols2" },
    h("section", { class: "card", id: "attention" },
      h("div", { class: "dsec-head", style: "margin-bottom:6px" }, h("h3", {}, "Needs attention")),
      h("h4", {}, `Failing steps (${failing.length})`), ilist(failing.slice(0, 20), stepItem, "No failing steps."),
      h("h4", {}, `Blocked features (${blocked.length})`), ilist(blocked.slice(0, 20), featItem, "No blocked features."),
      h("h4", {}, `Features that need changes (${needs.length})`), ilist(needs.slice(0, 20), featItem, "Nothing waiting on changes.")),
    h("section", { class: "card" },
      h("div", { class: "dsec-head", style: "margin-bottom:6px" }, h("h3", {}, "Recent activity"), h("p", {}, "Newest first." + (IS_GAS ? " The full history is in the Sheet's Log tab." : ""))),
      ilist(ST.log.slice(0, 25), logItem, "Nothing marked yet."))));

  // reference
  const decided = C.decisions.filter(d => /decided/i.test(d.status)).length;
  out.push(refSection("decisions", "Decisions", `${C.decisions.length - decided} open · ${decided} decided · questions for {{company}} management`,
    h("div", { class: "tbl-scroll" }, h("table", { class: "dtable" }, h("thead", {}, h("tr", {}, h("th", {}, "ID"), h("th", {}, "Decision"), h("th", {}, "Features"), h("th", {}, "Status"))),
      h("tbody", {}, C.decisions.map(d => h("tr", {},
        h("td", { class: "c" }, d.id),
        h("td", {}, d.text, d.details ? h("div", { class: "muted", style: "font-size:12.5px; margin-top:2px" }, d.details) : null,
          d.answer ? h("div", { class: "answer" }, h("b", {}, "Answer: "), d.answer) : null),
        h("td", { class: "c" }, d.feats.length ? d.feats.map((r, i) => [i ? ", " : "", C.F[r] ? h("button", { class: "linkbtn", type: "button", title: C.F[r].name, onclick: () => go("features", r, true) }, r) : r]) : "—"),
        h("td", {}, h("span", { class: "pill " + (/decided/i.test(d.status) ? "d-decided" : "d-open") }, d.status))))))), false));
  out.push(contentCheck());
  root.replaceChildren(...out);
}

function contentCheck() {
  const issues = [];
  for (const s of C.steps) {
    if (!C.J[s.tab]) issues.push(["Step on an unknown journey tab", `${s.key}`]);
    for (const f of s.feats) if (!C.F[f]) issues.push(["Step cites a feature that isn't in Features", `${s.key} → ${f}`]);
    for (const x of s.story) if (!C.S[x]) issues.push(["Step cites a storyline that isn't in Storylines", `${s.key} → ${x}`]);
  }
  const seen = new Set(); for (const s of C.steps) { if (seen.has(s.key)) issues.push(["Duplicate step ID", s.key]); seen.add(s.key); }
  for (const s of C.steps) if (!s.story.length) issues.push(["Step on no storyline", s.key]);
  for (const sl of C.storylines) for (const p of sl.follows) {
    if (!C.S[p]) { issues.push(["Additional storyline follows an unknown storyline", `${sl.id} → ${p}`]); continue; }
    const missing = (C.byTab[sl.tab] || []).filter(s => s.story.includes(p) && !s.story.includes(sl.id) && !sl.leavesOut.includes(s.key));
    if (missing.length) issues.push(["Additional storyline lacks steps of the storyline it follows", `${sl.id} (${missing.length} of ${p})`]);
  }
  for (const s of C.steps) if (!STEP_RE.test(s.key) || !s.key.startsWith(s.tab)) issues.push(["Step ID doesn't look like its journey's (e.g. J-AP23)", s.key]);
  for (const f of C.features) if (!FEAT_RE.test(f.id)) issues.push(["Feature ID doesn't look like F-12", f.id]);
  for (const f of C.features) for (const r of f.related) if (!C.F[r]) issues.push(["Feature lists a related feature that isn't in Features", `${f.id} → ${r}`]);
  for (const d of C.decisions) for (const r of d.feats) if (!C.F[r]) issues.push(["Decision names a feature that isn't in Features", `${d.id} → ${r}`]);
  for (const k of Object.keys(ST.steps)) if (!C.K[k] && !pending["step|" + k]) issues.push(["Saved test result for a step that no longer exists", k]);
  for (const k of Object.keys(ST.features)) if (!C.F[k]) issues.push(["Saved build status for a feature that no longer exists", k]);
  const unused = C.features.filter(f => !Object.keys(f.usedIn).length);
  const grouped = new Map(); for (const [kind, what] of issues) (grouped.get(kind) || grouped.set(kind, []).get(kind)).push(what);
  const sub = grouped.size ? `${issues.length} problem${issues.length > 1 ? "s" : ""} to fix in the Sheet` : "All checks pass";
  return refSection("check", "Content check", sub, [
    h("p", { class: "muted", style: "font-size:13px" }, "Checks the Sheet's content after edits: IDs, links between steps, features and storylines, and saved statuses. (Every build also checks the content against the requirements workbook.) Fix problems in the Sheet's content tabs; the page reloads them automatically."),
    grouped.size ? [...grouped].map(([kind, xs]) => h("p", { class: "issue" }, h("span", { class: "pill r-fail" }, xs.length), kind + ":", h("b", {}, xs.slice(0, 30).join(", ") + (xs.length > 30 ? " …" : ""))))
      : h("p", { class: "issue" }, h("span", { class: "pill r-pass" }, "OK"), "Every step's features and storylines exist, step numbers are unique, and every saved status matches content."),
    !unused.length ? null : h("p", { class: "issue" }, h("span", { class: "pill" }, unused.length), "features aren't used by any step in the seven journeys (they still appear in Features):",
      h("span", {}, unused.map((f, i) => [i ? ", " : "", h("button", { class: "linkbtn", type: "button", onclick: () => go("features", f.id, true) }, f.id)]))),
  ], grouped.size > 0);
}

/* ================================================================ export */
function csv(rows) { return rows.map(r => r.map(v => { const s = String(v == null ? "" : v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(",")).join("\r\n"); }
function offer(name, text) {
  try {
    const url = URL.createObjectURL(new Blob(["﻿" + text], { type: "text/csv;charset=utf-8" }));
    const a = h("a", { href: url, download: name }); document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  } catch (e) { /* fall through to copy */ }
  const copy = () => {
    const ta = h("textarea", { style: "position:fixed; left:-9999px" }); ta.value = text; document.body.append(ta); ta.select();
    let ok = false; try { ok = document.execCommand("copy"); } catch (e) { ok = false; } ta.remove(); return ok;
  };
  toast(copy() ? `Downloading ${name}. It was also copied to the clipboard; paste it into a sheet if the download was blocked.` : `Downloading ${name}.`);
}
function exportFeatures() {
  const F = featFilters();
  const rows = [["ID", "Feature", "Module", "Source", "Phase", "Priority", "Origin", "Journeys", "Build", "Check", "Note", "By", "At"]];
  for (const f of C.features.filter(f => featureVisible(f, F))) {
    const st = ST.features[f.id] || {};
    rows.push([f.id, f.name, f.module, f.source, f.phase, f.pri, f.origin, C.journeys.map(j => j.tab).filter(t => f.usedIn[t]).join(" "),
      BLABEL[st.Build || ""], CLABEL[st.Check || ""], st.Note || "", st.By || "", st.At || ""]);
  }
  offer("{{product}}-features.csv", csv(rows));
}
function exportSteps(tab) {
  const F = filtersFor(tab), q = (F.q || "").toLowerCase();
  const rows = [["Step", "Journey", "Stage", "Workbook ref", "Storylines", "I want to", "What should happen", "Feature IDs", "Priority", "Phase", "Origin", "Result", "Note", "By", "At"]];
  for (const s of C.byTab[tab].filter(s => stepVisible(s, F, q))) {
    const st = ST.steps[s.key] || {};
    rows.push([s.step, C.J[tab].name, s.stage, s.ref, s.story.join(" "), s.want, s.should, s.feats.join(" "), s.pri, s.phase, s.origin, RLABEL[st.Result || ""], st.Note || "", st.By || "", st.At || ""]);
  }
  offer(`{{product}}-${tab}-steps.csv`, csv(rows));
}

/* ================================================================ refresh plumbing */
function refreshStatusFor(kind, id) {
  if (kind === "step") { paintStep(id); const s = C.K[id]; if (s) { updateJourneyProgress(s.tab); updateStageProgress(s.tab); } for (const p of $$(`[data-res="${CSS.escape(id)}"]`)) { const r = resultOf(id); p.className = "pill r-" + r; p.textContent = RLABEL[r]; } }
  else { paintFeature(id); if (built.features && built.features.dataset.ready && !built.features.hidden) applyFeatureFilters(); }
}
function refreshStatusViews() {
  for (const j of C.journeys) if (built[j.tab] && built[j.tab].dataset.ready) {
    for (const s of C.byTab[j.tab]) paintStep(s.key);
    updateJourneyProgress(j.tab); if (filtersFor(j.tab).result !== "any") applyJourneyFilters(j.tab); else updateStageProgress(j.tab);
  }
  for (const f of C.features) paintFeature(f.id);
  if (built.features && built.features.dataset.ready) applyFeatureFilters();
  if (view === "dashboard") renderDashboard();
  updateBadges();
}
function updateBadges() {
  if (!C) return;
  const all = C.steps.filter(s => C.J[s.tab]);
  const ta = tally(all);
  const b = $("#badge-dashboard"); if (b) b.textContent = `${pct(ta.tested, ta.total)}% tested`;
  for (const j of C.journeys) { const t = tally(C.byTab[j.tab]); const el = $("#badge-" + j.tab); if (el) el.textContent = `${pct(t.tested, t.total)}%`; }
  const fb = $("#badge-features"); if (fb) fb.textContent = `${C.features.filter(f => buildOf(f.id) === "done").length}/${C.features.length} done`;
}

/* ================================================================ theme */
function applyTheme() {
  const t = ui.theme || "auto";
  if (t === "auto") document.documentElement.removeAttribute("data-theme"); else document.documentElement.setAttribute("data-theme", t);
  $("#themeBtn").textContent = "Theme: " + t;
}
$("#themeBtn").addEventListener("click", () => { ui.theme = { auto: "light", light: "dark", dark: "auto" }[ui.theme || "auto"]; saveUi(); applyTheme(); });
$("#refreshBtn").addEventListener("click", () => pollStatus(true));
applyTheme();

/* ================================================================ start */
async function loadContent(reload) {
  const raw = await API.content();
  contentVersion = raw.version || "";
  const keepView = view, keepScroll = window.scrollY;
  C = parseContent(raw);
  for (const k of Object.keys(built)) { built[k].remove(); delete built[k]; }
  buildTabs();
  $("#footVersion").textContent = "Content " + contentVersion;
  if (reload) { go(keepView, null, false); window.scrollTo(0, keepScroll); refreshStatusViews(); toast("The content was updated in the Sheet, so the page reloaded it."); }
}
/* Each loading stage says what it's doing, so a stall shows where it stopped. */
function loadingStep(msg) { const l = $("#loading"); if (l) l.textContent = msg; }
async function start() {
  try {
    loadingStep("Loading the tracker… (1 of 3: checking who you are)");
    const boot = await API.bootstrap(accessCode);
    ST.me = boot.me || ""; canWrite = !!boot.canMark; via = boot.via || "";
    const lostCode = !canWrite && !!accessCode;
    if (lostCode) forgetCode();
    loadingStep("Loading the tracker… (2 of 3: journeys and features)");
    await loadContent(false);
    loadingStep("Loading the tracker… (3 of 3: progress)");
    const [, hash] = await Promise.all([pollStatus(false), initialHash()]);
    const l = $("#loading"); if (l) l.remove();
    if (mode === "loading") setMode(baseMode());
    if (lostCode) toast("Your saved access code no longer works. Ask {{company}} for a current one.");
    if (!IS_GAS) {
      $("#demoBar").hidden = false;
      $("#restoreBtn").onclick = async () => { API.restore(); await pollStatus(true); toast("Sample data restored."); };
    }
    route(hash);
    updateBadges();
    schedulePoll();
    if (IS_GAS && google.script.history) google.script.history.setChangeHandler(e => route(e.location.hash));
    else window.addEventListener("hashchange", () => route(location.hash));
  } catch (e) {
    console.error("{{product}} tracker failed to load", e);
    try { setMode("error", e); } catch (ignored) { /* keep going to show the message */ }
    loadingStep("The tracker couldn't load: " + ((e && e.message) || e) + ". It will try again in 30 seconds; reloading the page also retries.");
    setTimeout(start, POLL_MS);
  }
}
window.addEventListener("unhandledrejection", e => {
  console.error("{{product}} tracker error", e.reason);
  loadingStep("Something went wrong while loading: " + ((e.reason && e.reason.message) || e.reason) + ". Reload the page to try again.");
});
start();
})();
