/* The Google Sheet version, run against a stand-in Sheet. Run: python build.py, then node --test tests/sheet.test.js */
const { test, before } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { mkdtempSync, readFileSync, rmSync } = require('node:fs');
const { gunzipSync } = require('node:zlib');
const { join } = require('node:path');
const os = require('node:os');
const vm = require('node:vm');
const { Book, googleStub } = require('./google_stub.js');

const root = join(__dirname, '..');
const read = name => readFileSync(join(root, 'sheet', name), 'utf8');
const gunzip = b64 => gunzipSync(Buffer.from(b64, 'base64')).toString('utf8');
const API = ['getAppCode', 'getBootstrap', 'checkCode', 'getContent', 'getStatus', 'setStatus', 'importContent', 'updateContent', 'setupAccess', 'onEdit'];
let one, two, changes;
/** The first Python that runs: Windows has "py" or "python", macOS and Linux have "python3". */
const PYTHON = [process.env.PYTHON, 'python3', 'python', 'py'].find(name => {
  try { return name && !execFileSync(name, ['-c', 'import sys; print(sys.version_info >= (3, 10))'], { stdio: 'pipe' }).toString().includes('False'); } catch { return false; }
});

before(() => {
  const dir = mkdtempSync(join(os.tmpdir(), 'tracker-'));
  try {
    execFileSync(PYTHON, [join(root, 'tests', 'releases.py'), dir], { stdio: 'pipe' });
    [one, two] = ['one.gs', 'two.gs'].map(f => readFileSync(join(dir, f), 'utf8'));
    changes = JSON.parse(readFileSync(join(dir, 'changes.json'), 'utf8'));
  } finally { rmSync(dir, { recursive: true }); }
});

/** The Apps Script project with one seed pasted in. Pass the state of another to keep its Sheet. */
function project(seed, state = { book: new Book(), owner: 'lead@tallowbridge.example', visitor: 'lead@tallowbridge.example' }) {
  if (!state.clock) { let t = Date.UTC(2027, 0, 4, 9); state.clock = () => (t += 1000); }
  const context = vm.createContext({ console, ...googleStub(gunzip, state) });
  vm.runInContext([read('Code.gs'), read('Page.gs'), seed || ''].join('\n'), context);
  const p = { state, sheet: name => state.book.getSheetByName(name) };
  for (const f of API) p[f] = (...args) => JSON.parse(JSON.stringify(context[f](...args) ?? null));   // values cross as copies, like google.script.run
  return p;
}
const rows = (p, tab) => {
  const [head, ...body] = p.sheet(tab).getDataRange().getDisplayValues();
  return body.map(r => Object.fromEntries(head.map((h, i) => [h, r[i]])));
};
const saved = (p, ref) => rows(p, 'StepStatus').find(r => r.Ref === ref);
const dump = p => p.state.book.sheets.filter(s => s.name !== 'Meta').map(s => [s.name, s.getDataRange().getDisplayValues()]);

/** Mark every step and feature with a note that names its own reference, so a result that moves can be recognised. */
function markEverything(p) {
  for (const s of rows(p, 'Steps')) p.setStatus('step', s['Workbook ref'], { Result: 'pass', Note: 'for ' + s['Workbook ref'] });
  for (const f of rows(p, 'Features')) { const ref = f.Source.replace('Additional ', ''); p.setStatus('feature', ref, { Build: 'done', Note: 'for ' + ref }); }
}

/** A Sheet with release one imported and everything marked. It is prepared once; each test gets its own copy. */
let prepared;
function marked() {
  if (!prepared) { prepared = project(one); prepared.importContent(); markEverything(prepared); }
  const book = new Book();
  book.sheets = [];
  for (const s of prepared.state.book.sheets) {
    const { grid, maxRows, maxCols } = s;
    Object.assign(book.insertSheet(s.name), { grid: grid.map(r => r.slice()), maxRows, maxCols });
  }
  return project(one, { ...prepared.state, book });
}

/** Every saved result must sit on the step that carries its reference, with that step's number and text. */
function checkPlaces(p) {
  const steps = Object.fromEntries(rows(p, 'Steps').map(s => [s['Workbook ref'], s]));
  const features = Object.fromEntries(rows(p, 'Features').map(f => [f.Source.replace('Additional ', ''), f]));
  const status = rows(p, 'StepStatus');
  for (const r of status) {
    if (r.Step === 'retired') { assert.equal(steps[r.Ref], undefined); continue; }
    assert.equal(r.Step, steps[r.Ref].Step);
    assert.equal(r['I want to'], steps[r.Ref]['I want to']);
    assert.ok(r.Note === 'for ' + r.Ref || changes.merged.includes(r.Note.slice(4)), `${r.Ref} has the note “${r.Note}”`);
  }
  for (const f of rows(p, 'FeatureStatus')) { assert.equal(f.ID, features[f.Ref].ID); assert.equal(f.Note, 'for ' + f.Ref); }
  assert.equal(new Set(status.map(r => r.Ref)).size, status.length, 'one row per step');
  return status;
}

test('the first import fills the Sheet and the page gets the same content', () => {
  const p = project(one);
  p.importContent();
  const c = p.getContent();
  assert.equal(c.version, 'release-one');
  assert.deepEqual(c.tabs, Object.fromEntries(Object.entries(JSON.parse(readFileSync(join(root, 'site', 'content.json'), 'utf8')).tabs)
    .filter(([name]) => name !== 'Audit').map(([name, r]) => [name, r.map(x => x.map(String))])));
  assert.deepEqual(p.getStatus().steps, []);
  assert.equal(p.sheet('Sheet1'), null);
  assert.throws(() => p.importContent(), /content already/);
});

test('the page code arrives exactly as it was built, or the message names the file', () => {
  const p = project(one);
  assert.equal(p.getAppCode(), readFileSync(join(root, 'site', 'app.js'), 'utf8'));
  const state = { book: new Book(), owner: 'a@b.example' };
  const context = vm.createContext(googleStub(gunzip, state));
  vm.runInContext(read('Code.gs') + read('Page.gs').replace(/length: \d+/, 'length: 5'), context);
  assert.throws(() => context.getAppCode(), /Page/);
});

test('marking a step saves the result, the person and the change', () => {
  const p = project(one);
  p.importContent();
  const res = p.setStatus('step', 'AP 4.03', { Result: 'fail', Note: 'The amount is wrong' });
  assert.equal(res.changed, true);
  const row = saved(p, 'AP 4.03');
  assert.deepEqual([row.Result, row.Note, row.By], ['Fail', 'The amount is wrong', 'lead@tallowbridge.example']);
  assert.equal(row.Journey, 'Approver');
  assert.deepEqual(p.getStatus().log.map(l => [l.Ref, l.Field, l.From, l.To]),
    [['AP 4.03', 'Note', '', 'The amount is wrong'], ['AP 4.03', 'Result', 'Not tested', 'Fail']]);
  assert.equal(p.setStatus('step', 'AP 4.03', { Result: 'fail' }).changed, false);
  p.setStatus('step', 'AP 4.03', { Result: '' });
  assert.equal(saved(p, 'AP 4.03').Result, 'Not tested');
  assert.equal(rows(p, 'StepStatus').length, 1);
});

test('results follow their steps into a release where the numbers changed', () => {
  const p = marked();
  const before = rows(p, 'StepStatus'), log = rows(p, 'Log').length;
  const q = project(two, p.state);
  const message = q.updateContent();
  const after = checkPlaces(q);

  const number = list => Object.fromEntries(list.map(r => [r.Ref, r.Step]));
  const [was, is] = [number(before), number(after)];
  assert.ok(Object.keys(was).filter(ref => is[ref] && is[ref] !== was[ref]).length > 70, 'the numbers really moved');
  assert.equal(is[changes.removed], 'retired');
  assert.match(message, new RegExp(changes.removed));
  assert.equal(is[changes.merged[0]], undefined);
  assert.equal(after.length, before.length - 1);
  assert.equal(saved(q, changes.added), undefined);
  assert.equal(rows(q, 'Log').length, log);
  assert.equal(rows(q, 'Log').find(l => l.Ref === changes.merged[0]).Key, is[changes.merged[1]]);
});

test('importing the same release twice changes nothing', () => {
  const p = marked();
  const q = project(two, p.state);
  q.updateContent();
  const once = dump(q);
  q.updateContent();
  assert.deepEqual(dump(q), once);
});

test('going back to the earlier release brings every result back to its step', () => {
  const p = marked();
  project(two, p.state).updateContent();
  const back = project(one, p.state);
  back.updateContent();
  checkPlaces(back);
  assert.equal(saved(back, changes.removed).Note, 'for ' + changes.removed);
  assert.notEqual(saved(back, changes.removed).Step, 'retired');
});

test('when two steps are merged, the result changed last stands', () => {
  for (const [first, last] of [changes.merged, [...changes.merged].reverse()]) {
    const p = project(one);
    p.importContent();
    p.setStatus('step', first, { Result: 'pass', Note: 'older' });
    p.setStatus('step', last, { Result: 'fail', Note: 'newer' });
    const q = project(two, p.state);
    q.updateContent();
    assert.deepEqual([saved(q, changes.merged[1]).Result, saved(q, changes.merged[1]).Note], ['Fail', 'newer']);
  }
});

test('an import interrupted at any point can be run again without losing or misplacing a result', () => {
  const clean = marked(), done = project(two, clean.state);
  done.updateContent();
  let stops = 0;
  for (let n = 0; ; n++) {
    const p = marked(), q = project(two, p.state);
    p.state.book.failAfter = n;
    let failed = false;
    try { q.updateContent(); } catch (e) { assert.match(e.message, /maximum execution time/); failed = true; }
    p.state.book.failAfter = null;
    if (!failed) break;
    stops++;
    if (n > 3) assert.throws(() => q.getStatus(), /being updated/, `stopped at write ${n}`);
    q.updateContent();
    checkPlaces(q);
    assert.deepEqual(rows(q, 'StepStatus').map(r => [r.Ref, r.Note]), rows(done, 'StepStatus').map(r => [r.Ref, r.Note]));
    assert.equal(rows(q, 'Log').length, rows(done, 'Log').length);
  }
  assert.ok(stops > 10);
});

test('a page left open from the last release still saves to the right step', () => {
  const p = project(one);
  p.importContent();
  const q = project(two, p.state);
  q.updateContent();
  const res = q.setStatus('step', 'BO 5.02', { Result: 'pass' });
  assert.equal(res.row.Step, rows(q, 'Steps').find(s => s['Workbook ref'] === 'BO 5.02').Step);
  assert.equal(q.setStatus('step', changes.merged[0], { Result: 'pass' }).row.Ref, changes.merged[1]);
  assert.throws(() => q.setStatus('step', changes.removed, { Result: 'pass' }), /Unknown reference/);
});

test('a result typed into the Sheet without a reference keeps its step', () => {
  const p = project(one);
  p.importContent();
  const step = rows(p, 'Steps').find(s => s['Workbook ref'] === 'BO 5.02').Step;
  p.sheet('StepStatus').getRange(2, 1, 1, 9).setValues([[step, '', '', '', '', 'Pass', 'by hand', 'x', '']]);
  const q = project(two, p.state);
  q.updateContent();
  assert.equal(saved(q, 'BO 5.02').Note, 'by hand');
  assert.notEqual(saved(q, 'BO 5.02').Step, step);
});

test('outside people need a code, and a code can be switched off', () => {
  const p = project(one);
  p.importContent();
  p.sheet('Access').getRange(2, 1, 1, 2).setValues([['Ines Vale', 'Fernway Trade']]);
  p.setupAccess();
  const code = rows(p, 'Access')[0]['Access code'];
  assert.match(code, /^[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/);
  p.state.visitor = '';
  assert.equal(p.getBootstrap('').canMark, false);
  assert.throws(() => p.setStatus('step', 'AP 4.03', { Result: 'pass' }), /ACCESS_CODE_REQUIRED/);
  assert.equal(p.checkCode('0000-0000-0000').ok, false);
  assert.equal(p.checkCode(code.toLowerCase().replace(/-/g, ' ')).ok, true);
  p.setStatus('step', 'AP 4.03', { Result: 'pass' }, code);
  assert.equal(saved(p, 'AP 4.03').By, 'Ines Vale (Fernway Trade)');
  p.sheet('Access').getRange(2, 4).setValues([['No']]);
  assert.equal(p.checkCode(code).ok, false);
  assert.throws(() => p.updateContent(), /Apps Script editor/);
  assert.throws(() => p.setupAccess(), /Apps Script editor/);
});

test('guessing codes is stopped after 30 tries', () => {
  const p = project(one);
  p.importContent();
  p.state.visitor = '';
  for (let i = 0; i < 30; i++) p.checkCode('wrong' + i);
  assert.throws(() => p.checkCode('wrong'), /TOO_MANY_ATTEMPTS/);
});

test('a personal Gmail owner does not let every Gmail user in', () => {
  const p = project(one, { book: new Book(), owner: 'owner@gmail.com', visitor: 'owner@gmail.com' });
  p.importContent();
  assert.equal(p.getBootstrap('').canMark, true);
  p.state.visitor = 'someone@gmail.com';
  assert.equal(p.getBootstrap('').canMark, false);
});

test('bad input is refused and a note never becomes a formula', () => {
  const p = project(one);
  p.importContent();
  assert.throws(() => p.setStatus('step', 'ZZ 1.01', { Result: 'pass' }), /Unknown reference/);
  assert.throws(() => p.setStatus('toString', 'AP 4.03', { Result: 'pass' }), /Unknown kind/);
  assert.throws(() => p.setStatus('step', 'AP 4.03', { By: 'someone else' }), /not allowed/);
  assert.throws(() => p.setStatus('step', 'AP 4.03', { Result: 'constructor' }), /not allowed/);
  assert.throws(() => p.setStatus('step', 'AP 4.03', {}), /Nothing to change/);
  p.setStatus('step', 'AP 4.03', { Note: '=IMPORTXML("http://example.com")' });
  assert.equal(saved(p, 'AP 4.03').Note, ' =IMPORTXML("http://example.com")');
  assert.equal(rows(p, 'Log')[0].To, ' =IMPORTXML("http://example.com")');
  p.setStatus('step', 'AP 4.03', { Note: 'x'.repeat(5000) });
  assert.equal(saved(p, 'AP 4.03').Note.length, 2000);
});

test('editing the content by hand makes open pages reload', () => {
  const p = project(one);
  p.importContent();
  p.onEdit({ range: p.sheet('Steps').getRange(2, 1) });
  assert.match(p.getBootstrap('').version, /^edited-/);
});
