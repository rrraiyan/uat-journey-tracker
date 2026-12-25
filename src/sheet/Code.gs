/**
 * {{product}} journey and feature tracker: the server side, bound to the tracker's Google Sheet.
 * It serves the page (Index.html, with its code in Page.gs), reads the content tabs and saves the results.
 *
 * Every saved result carries the permanent reference of its requirement ("BO 7.04", "APR-02"). The published IDs
 * (J-BO43, F-51) are renumbered with each release, so nothing is ever looked up by them when saving or importing.
 *
 * Who may mark results: accounts on the owner's own organisation domain (logged by email), and anyone with an
 * access code from the Access tab (logged by the name on that row). Everyone else can only view.
 * importContent, updateContent and setupAccess run only from the Apps Script editor, by the owner.
 *
 * @OnlyCurrentDoc
 */

const CONTENT_TABS = ['README', 'Journeys', 'Storylines', 'Steps', 'Features', 'Dependencies', 'Decisions', 'Audit'];
const PAGE_TABS = ['Journeys', 'Storylines', 'Steps', 'Features', 'Dependencies', 'Decisions', 'README'];
const STATUS_TABS = {
  StepStatus: ['Step', 'Ref', 'Journey', 'Stage', 'I want to', 'Result', 'Note', 'By', 'At'],
  FeatureStatus: ['ID', 'Ref', 'Feature', 'Build', 'Check', 'Note', 'By', 'At'],
  Log: ['At', 'By', 'Kind', 'Key', 'Ref', 'Item', 'Field', 'From', 'To'],
};
/** The Sheet stores plain words so it is easy to read and filter; the page sends the short codes. */
const LABELS = {
  Result: { '': 'Not tested', pass: 'Pass', partly: 'Partly', fail: 'Fail', notbuilt: 'Not built' },
  Build: { '': 'Not started', progress: 'In progress', ready: 'Ready to check', done: 'Done', blocked: 'Blocked' },
  Check: { '': 'Not checked', accepted: 'Accepted', changes: 'Needs changes' },
};
const KINDS = {
  step: { sheet: 'StepStatus', label: 'Step', id: 'Step', item: 'I want to', fields: ['Result', 'Note'] },
  feature: { sheet: 'FeatureStatus', label: 'Feature', id: 'ID', item: 'Feature', fields: ['Build', 'Check', 'Note'] },
};
const RETIRED = 'retired';            // shown instead of an ID when the current release no longer has the requirement
const UPDATING = 'updating';
const ACCESS_COLUMNS = ['Name', 'Organisation', 'Access code', 'Can mark', 'Notes'];
const NOTE_MAX = 2000;
const LOG_RETURN = 200;
const MAX_BAD_CODES = 30;             // wrong access codes allowed per 10 minutes, across everyone

/* ------------------------------------------------------------------ the page */

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('{{product}} journeys & features')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/**
 * The page's code. It is kept compressed in a script file because Apps Script cuts off HTML files over 128 KB and
 * strips comments from them. Unpacking checks the gzip checksum and the length, so the page gets exactly what was
 * built, or a message that names the file to paste again.
 */
function getAppCode() {
  const fix = ' Paste all of Page.gs into the script file Page again, save, and deploy a new version.';
  if (typeof PAGE_CODE === 'undefined') throw new Error('PAGE_FILE_MISSING: The script file Page is missing.' + fix);
  let code;
  try {
    code = unpack_(PAGE_CODE.chunks);
  } catch (e) {
    throw new Error('PAGE_FILE_BROKEN: The code in the script file Page is damaged (' + e.message + ').' + fix);
  }
  if (code.length !== PAGE_CODE.length) throw new Error('PAGE_FILE_BROKEN: The code in the script file Page is incomplete.' + fix);
  return code;
}

function unpack_(chunks) {
  const bytes = Utilities.base64Decode(chunks.join(''));
  return Utilities.ungzip(Utilities.newBlob(bytes, 'application/x-gzip')).getDataAsString('UTF-8');
}

/** First call: the content version, and whether this visitor may mark results. */
function getBootstrap(code) {
  const version = contentVersion_(), who = identify_(code);
  return { version: version, me: who ? who.name : '', canMark: !!who, via: who ? who.via : '' };
}

function checkCode(code) {
  const who = identify_(code);
  return { ok: !!who, name: who ? who.name : '', via: who ? who.via : '' };
}

/** The tabs the page shows, as rows of display text (first row = headers). */
function getContent() {
  const ss = SpreadsheetApp.getActive(), version = contentVersion_(), tabs = {};
  PAGE_TABS.forEach(function (name) {
    const sh = ss.getSheetByName(name);
    const rows = sh && sh.getLastRow() > 0 ? sh.getDataRange().getDisplayValues() : [];
    tabs[name] = rows.filter(function (r) { return r.some(function (v) { return v !== ''; }); });
  });
  return { version: version, tabs: tabs };
}

/** Every saved result, and the latest changes (newest first). */
function getStatus() {
  const ss = SpreadsheetApp.getActive(), version = contentVersion_();
  return {
    steps: objects_(ss.getSheetByName('StepStatus')),
    features: objects_(ss.getSheetByName('FeatureStatus')),
    log: objects_(ss.getSheetByName('Log'), LOG_RETURN).reverse(),
    version: version, at: stamp_(ss), tz: Utilities.formatDate(new Date(), ss.getSpreadsheetTimeZone(), 'Z'),
  };
}

/**
 * Save one change. kind: 'step' or 'feature'; ref: the requirement's reference, "BO 7.04" or "APR-02";
 * patch: {Result|Build|Check: code, Note: text}; code: the visitor's access code, if they use one.
 * A page that was open while a release was imported still saves to the right step, because it sends the reference.
 */
function setStatus(kind, ref, patch, code) {
  const person = identify_(code);
  if (!person) throw new Error('ACCESS_CODE_REQUIRED: Enter a valid access code to mark results.');
  const spec = Object.prototype.hasOwnProperty.call(KINDS, kind) ? KINDS[kind] : null;
  if (!spec) throw new Error('Unknown kind: ' + kind);
  const clean = {};
  Object.keys(patch || {}).forEach(function (field) {
    if (spec.fields.indexOf(field) < 0) throw new Error('Field not allowed: ' + field);
    clean[field] = field === 'Note' ? noteText_(patch[field]) : toLabel_(field, patch[field]);
  });
  if (!Object.keys(clean).length) throw new Error('Nothing to change');

  const ss = SpreadsheetApp.getActive(), lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    contentVersion_();                                 // refuses while a release is being imported
    const now = requirements_(ss)[kind][String(ref || '').trim()];
    if (!now) throw new Error('Unknown reference: ' + ref);
    const sh = ss.getSheetByName(spec.sheet), cols = STATUS_TABS[spec.sheet];
    const rows = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, cols.length).getDisplayValues() : [];
    const at = rows.map(function (r) { return r[1]; }).indexOf(now.Ref);
    const row = {};
    cols.forEach(function (c, i) { row[c] = at >= 0 ? rows[at][i] : ''; });
    Object.assign(row, now);
    const changes = [];
    Object.keys(clean).forEach(function (field) {
      const before = row[field] || (LABELS[field] ? LABELS[field][''] : '');
      if (before !== clean[field]) { changes.push([field, before, clean[field]]); row[field] = clean[field]; }
    });
    const time = stamp_(ss);
    if (!changes.length) return { row: row, at: time, changed: false };
    row.By = person.name;
    row.At = time;
    write_(sh, at >= 0 ? at + 2 : sh.getLastRow() + 1, [cols.map(function (c) { return row[c] || ''; })]);
    const log = ss.getSheetByName('Log');
    write_(log, log.getLastRow() + 1, changes.map(function (c) {
      return [time, person.name, spec.label, now[spec.id], now.Ref, now[spec.item], c[0], c[1], c[2]];
    }));
    return { row: row, at: time, changed: true };
  } finally {
    lock.releaseLock();
  }
}

/* ------------------------------------------------------------------ helpers */

/** Rows as {header: value} objects. With lastN, only the last N rows are read, because the Log keeps growing. */
function objects_(sh, lastN) {
  if (!sh || sh.getLastRow() < 2) return [];
  const last = sh.getLastRow(), width = sh.getLastColumn(), first = lastN ? Math.max(2, last - lastN + 1) : 2;
  const head = sh.getRange(1, 1, 1, width).getDisplayValues()[0];
  return sh.getRange(first, 1, last - first + 1, width).getDisplayValues()
    .filter(function (r) { return r.some(function (v) { return v !== ''; }); })
    .map(function (r) {
      const o = {};
      head.forEach(function (h, i) { if (h) o[h] = r[i]; });
      return o;
    });
}

/** Write rows as plain text, adding room below when the tab is full. */
function write_(sh, first, rows) {
  if (!rows.length) return;
  const missing = first + rows.length - 1 - sh.getMaxRows();
  if (missing > 0) sh.insertRowsAfter(sh.getMaxRows(), missing + 200);
  if (rows[0].length > sh.getMaxColumns()) sh.insertColumnsAfter(sh.getMaxColumns(), rows[0].length - sh.getMaxColumns());
  sh.getRange(first, 1, rows.length, rows[0].length).setNumberFormat('@').setValues(rows);
}

/** What each reference is called in the current release: its ID and the texts kept beside a result.
    A requirement that was merged into another answers to both references. */
function requirements_(ss) {
  const out = { step: {}, feature: {} }, byId = {}, names = {};
  objects_(ss.getSheetByName('Journeys')).forEach(function (j) { names[j.Journey] = j.Name; });
  objects_(ss.getSheetByName('Steps')).forEach(function (s) {
    byId[s.Step] = out.step[s['Workbook ref']] =
      { Step: s.Step, Ref: s['Workbook ref'], Journey: names[s.Journey] || s.Journey, Stage: s.Stage, 'I want to': s['I want to'] };
  });
  objects_(ss.getSheetByName('Audit')).forEach(function (a) {
    if (a.Kind === 'Merged' && byId[a['Live step']]) out.step[a['Workbook ref']] = byId[a['Live step']];
  });
  objects_(ss.getSheetByName('Features')).forEach(function (f) {
    const ref = f.Source.replace(/^Additional /, '');
    out.feature[ref] = { ID: f.ID, Ref: ref, Feature: f.Feature };
  });
  return out;
}

function toLabel_(field, value) {
  const map = LABELS[field], v = value == null ? '' : String(value);
  if (!Object.prototype.hasOwnProperty.call(map, v)) throw new Error('Value not allowed for ' + field + ': ' + v);
  return map[v];
}

/** A note is stored as text even if it looks like a formula: the Sheet would run "=…", so a space goes in front. */
function noteText_(value) {
  const v = (value == null ? '' : String(value)).trim().slice(0, NOTE_MAX);
  return /^[=+@-]/.test(v) ? ' ' + v : v;
}

function stamp_(ss) {
  return Utilities.formatDate(new Date(), ss.getSpreadsheetTimeZone(), 'yyyy-MM-dd HH:mm:ss');
}

/* ------------------------------------------------------------------ who may mark */

function visitorEmail_() {
  try { return String(Session.getActiveUser().getEmail() || '').toLowerCase(); } catch (e) { return ''; }
}

function ownerEmail_() {
  try { return String(Session.getEffectiveUser().getEmail() || '').toLowerCase(); } catch (e) { return ''; }
}

/** The person behind a request, or null if they may only view. */
function identify_(code) {
  const me = visitorEmail_();
  if (me && sameOrganisation_(me, ownerEmail_())) return { name: me, via: 'account' };
  const typed = normCode_(code);
  if (!typed) return null;
  const cache = CacheService.getScriptCache(), bad = Number(cache.get('badCodes') || 0);
  if (bad >= MAX_BAD_CODES) throw new Error('TOO_MANY_ATTEMPTS: Too many wrong access codes. Try again in 10 minutes.');
  const row = objects_(SpreadsheetApp.getActive().getSheetByName('Access')).filter(function (r) {
    return r.Name && normCode_(r['Access code']) === typed && !/^\s*no\s*$/i.test(r['Can mark'] || '');
  })[0];
  if (row) return { name: row.Name + (row.Organisation ? ' (' + row.Organisation + ')' : ''), via: 'code' };
  cache.put('badCodes', String(bad + 1), 600);
  Utilities.sleep(800);
  return null;
}

/** Same Workspace domain as the owner. An owner with a personal Gmail account matches only themself. */
function sameOrganisation_(email, owner) {
  const domain = owner.split('@')[1];
  if (!domain) return false;
  return domain === 'gmail.com' || domain === 'googlemail.com' ? email === owner : email.split('@')[1] === domain;
}

function normCode_(code) { return String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }

/** Give every named row in the Access tab a code such as 7F3A-C91D-04BE and a "Can mark" value. */
function fillAccessCodes_(sh) {
  if (sh.getLastRow() < 2) return;
  const range = sh.getRange(2, 1, sh.getLastRow() - 1, 4), rows = range.getDisplayValues();
  const before = JSON.stringify(rows);
  rows.forEach(function (r) {
    if (!r[0]) return;
    r[2] = r[2] || Utilities.getUuid().replace(/-/g, '').toUpperCase().slice(0, 12).replace(/(.{4})(.{4})/, '$1-$2-');
    r[3] = r[3] || 'Yes';
  });
  if (JSON.stringify(rows) !== before) range.setNumberFormat('@').setValues(rows);
}

function ownerOnly_() {
  const me = visitorEmail_();
  if (!me || me !== ownerEmail_()) throw new Error('Run this from the Apps Script editor.');
}

/* ------------------------------------------------------------------ content version */

function meta_() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName('Meta');
  if (!sh) { sh = ss.insertSheet('Meta'); sh.hideSheet(); }
  return sh;
}

function setVersion_(version) { write_(meta_(), 1, [['contentVersion', version]]); }

/** Open pages compare this with theirs and reload when it changes. While a release is being imported there is no
    consistent content to show, so every call says so instead. */
function contentVersion_() {
  const version = String(meta_().getRange('B1').getDisplayValue() || '');
  if (version === UPDATING) {
    throw new Error('the content is being updated; if this lasts more than a few minutes, the owner should run updateContent again');
  }
  return version;
}

/** Editing a content tab by hand makes open pages reload. A name typed into Access gets a code straight away. */
function onEdit(e) {
  const sh = e && e.range && e.range.getSheet();
  if (!sh) return;
  if (sh.getName() === 'Access') fillAccessCodes_(sh);
  if (PAGE_TABS.indexOf(sh.getName()) >= 0 && meta_().getRange('B1').getDisplayValue() !== UPDATING) setVersion_('edited-' + Date.now());
}

/* ------------------------------------------------------------------ importing a release */

/** First setup: fill the Sheet from Seed.gs. Refuses if there is content already. */
function importContent() {
  ownerOnly_();
  const steps = SpreadsheetApp.getActive().getSheetByName('Steps');
  if (steps && steps.getLastRow() > 1) throw new Error('There is content already. Run updateContent to replace it; saved results are kept.');
  return import_();
}

/** Replace the content with the release in Seed.gs. Saved results move to the new step numbers.
    It is safe to run twice, and safe to run again if it was interrupted. */
function updateContent() { ownerOnly_(); return import_(); }

/** Create the Access tab if it is missing and give every named row a code. */
function setupAccess() {
  ownerOnly_();
  fillAccessCodes_(accessTab_(SpreadsheetApp.getActive()));
  return 'Type a name in a new row of the Access tab and a code appears beside it.';
}

function accessTab_(ss) {
  let sh = ss.getSheetByName('Access');
  if (!sh) {
    sh = ss.insertSheet('Access');
    write_(sh, 1, [ACCESS_COLUMNS]);
    dress_(sh, ACCESS_COLUMNS);
  }
  return sh;
}

function import_() {
  if (typeof SEED_CHUNKS === 'undefined') throw new Error('The script file Seed is missing. Paste Seed.gs into it first.');
  const seed = JSON.parse(unpack_(SEED_CHUNKS)), ss = SpreadsheetApp.getActive();
  CONTENT_TABS.forEach(function (name) {               // check everything before touching anything
    if (!seed.tabs[name] || !seed.tabs[name].length) throw new Error('Seed.gs has no ' + name + ' tab. Paste it again.');
  });
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);                                // nobody saves a result half way through
  try {
    if (meta_().getRange('B1').getDisplayValue() !== UPDATING) fillRefs_(ss);
    setVersion_(UPDATING);
    CONTENT_TABS.forEach(function (name) {
      const sh = ss.getSheetByName(name) || ss.insertSheet(name);
      replace_(sh, seed.tabs[name]);
      dress_(sh, seed.tabs[name][0]);
    });
    const current = requirements_(ss), retired = {};
    Object.keys(STATUS_TABS).forEach(function (name) {
      const cols = STATUS_TABS[name], sh = ss.getSheetByName(name) || ss.insertSheet(name);
      const rows = renumbered_(name, objects_(sh), current);
      rows.forEach(function (r) { if (name !== 'Log' && r[cols[0]] === RETIRED) retired[r.Ref] = true; });
      replace_(sh, [cols].concat(rows.map(function (r) { return cols.map(function (c) { return r[c] || ''; }); })));
      dress_(sh, cols);
    });
    accessTab_(ss);
    const blank = ss.getSheetByName('Sheet1');
    if (blank && blank.getLastRow() === 0) ss.deleteSheet(blank);
    setVersion_(seed.version);
    const gone = Object.keys(retired);
    const message = 'Imported ' + seed.version + ': ' + (seed.tabs.Steps.length - 1) + ' steps, ' + (seed.tabs.Features.length - 1) + ' features.' +
      (gone.length ? ' Kept, but no longer in the content: ' + gone.join(', ') + '.' : '');
    Logger.log(message);
    return message;
  } finally {
    lock.releaseLock();
  }
}

/** A result typed straight into the Sheet may have an ID but no reference. Look it up while the old numbers are still there. */
function fillRefs_(ss) {
  const now = requirements_(ss);
  Object.keys(KINDS).forEach(function (kind) {
    const spec = KINDS[kind], sh = ss.getSheetByName(spec.sheet), refs = {};
    Object.keys(now[kind]).forEach(function (ref) { refs[now[kind][ref][spec.id]] = now[kind][ref].Ref; });
    if (!sh || sh.getLastRow() < 2) return;
    const range = sh.getRange(2, 1, sh.getLastRow() - 1, 2), rows = range.getDisplayValues();
    range.setValues(rows.map(function (r) { return [r[0], r[1] || refs[r[0]] || '']; }));
  });
}

/** Saved rows with the IDs and texts of the current release, found through their references. When two requirements
    were merged, the result changed last stands; the Log keeps both. */
function renumbered_(name, rows, current) {
  if (name === 'Log') {
    return rows.map(function (r) {
      const now = (current[String(r.Kind).toLowerCase()] || {})[r.Ref];
      return Object.assign({}, r, { Key: now ? now.Step || now.ID : RETIRED });
    });
  }
  const kind = name === 'StepStatus' ? 'step' : 'feature', out = {};
  rows.forEach(function (r, i) {
    const row = Object.assign({}, r, current[kind][r.Ref] || (kind === 'step' ? { Step: RETIRED } : { ID: RETIRED }));
    const key = row.Ref || 'row ' + i;
    if (!out[key] || String(row.At) > String(out[key].At)) out[key] = row;
  });
  return Object.keys(out).map(function (k) { return out[k]; });
}

/** Write the new rows over the old ones first and clear what is left below, so a tab is never empty in between. */
function replace_(sh, rows) {
  const before = sh.getLastRow(), width = Math.max(sh.getLastColumn(), rows[0].length);
  const wide = rows.map(function (r) { return r.concat(Array(width - r.length).fill('')); });
  write_(sh, 1, wide);
  if (before > rows.length) sh.getRange(rows.length + 1, 1, before - rows.length, width).clearContent();
}

const WIDTHS = { 'I want to': 380, 'What should happen': 460, Description: 460, Text: 900, 'What they must do first': 520, Summary: 360,
  Decision: 460, Details: 360, Answer: 360, Why: 460, Note: 320, 'Source note': 260, Item: 380, Stage: 220, Feature: 260, Example: 360,
  Who: 320, 'Ends when': 320, 'How to test': 360 };

/** Header row, filters, alternating rows and column widths. */
function dress_(sh, headers) {
  if (sh.getFilter()) sh.getFilter().remove();
  sh.getBandings().forEach(function (b) { b.remove(); });
  sh.setFrozenRows(1);
  const all = sh.getRange(1, 1, sh.getMaxRows(), headers.length);
  all.applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY, true, false).setHeaderRowColor('#1E2A44').setSecondRowColor('#F4F6FA');
  all.setVerticalAlignment('top').setWrap(true).createFilter();
  sh.getRange(1, 1, 1, headers.length).setFontWeight('bold').setFontColor('#FFFFFF');
  headers.forEach(function (h, i) { sh.setColumnWidth(i + 1, WIDTHS[h] || 140); });
}
