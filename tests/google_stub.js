/* A stand-in for the parts of Google Apps Script that Code.gs uses, so the server can be tested without Google.
   It is strict where Google is: ranges must match the size of the values, writing outside the sheet fails, and a
   value that starts with "=" becomes a formula. */
(function (root) {
'use strict';

class Range {
  constructor(sheet, row, col, rows, cols) {
    if (![row, col, rows, cols].every(n => Number.isInteger(n) && n > 0)) throw new Error(`Bad range ${[row, col, rows, cols]}`);
    if (row + rows - 1 > sheet.maxRows || col + cols - 1 > sheet.maxCols) throw new Error('Those rows or columns are out of bounds.');
    Object.assign(this, { sheet, row, col, rows, cols });
  }
  getSheet() { return this.sheet; }
  getDisplayValues() {
    return Array.from({ length: this.rows }, (_, r) => Array.from({ length: this.cols }, (_, c) => this.sheet.cell(this.row + r, this.col + c)));
  }
  getDisplayValue() { return this.getDisplayValues()[0][0]; }
  setValues(values) {
    if (values.length !== this.rows || values.some(v => v.length !== this.cols)) throw new Error('The data does not match the size of the range.');
    this.sheet.writes++;
    if (this.sheet.book.failAfter != null && this.sheet.book.failAfter-- <= 0) throw new Error('Exceeded maximum execution time');
    values.forEach((v, r) => v.forEach((x, c) => {
      if (x === undefined || x === null) throw new Error(`Empty value written to ${this.sheet.name}`);
      const text = String(x);
      if (text.length > 50000) throw new Error('A cell holds at most 50,000 characters.');
      this.sheet.put(this.row + r, this.col + c, text.startsWith('=') ? '#FORMULA!' : text);
    }));
    return this;
  }
  clearContent() {
    for (let r = 0; r < this.rows; r++) for (let c = 0; c < this.cols; c++) this.sheet.put(this.row + r, this.col + c, '');
    return this;
  }
  createFilter() {
    if (this.sheet.filter) throw new Error('This sheet already has a filter.');
    this.sheet.filter = { remove: () => { this.sheet.filter = null; } };
    return this.sheet.filter;
  }
  applyRowBanding() {
    if (this.sheet.bandings.length) throw new Error('This range already has banding.');
    const band = { remove: () => { this.sheet.bandings = []; }, setHeaderRowColor: () => band, setSecondRowColor: () => band };
    this.sheet.bandings = [band];
    return band;
  }
}
for (const name of ['setNumberFormat', 'setVerticalAlignment', 'setWrap', 'setFontWeight', 'setFontColor']) Range.prototype[name] = function () { return this; };

class Sheet {
  constructor(book, name) { Object.assign(this, { book, name, grid: [], maxRows: 1000, maxCols: 26, filter: null, bandings: [], writes: 0 }); }
  cell(r, c) { return (this.grid[r - 1] || [])[c - 1] || ''; }
  put(r, c, v) { (this.grid[r - 1] || (this.grid[r - 1] = []))[c - 1] = v; }
  getName() { return this.name; }
  getLastRow() { let n = 0; this.grid.forEach((r, i) => { if (r && r.some(Boolean)) n = i + 1; }); return n; }
  getLastColumn() { let n = 0; this.grid.forEach(r => (r || []).forEach((v, i) => { if (v) n = Math.max(n, i + 1); })); return n; }
  getMaxRows() { return this.maxRows; }
  getMaxColumns() { return this.maxCols; }
  insertRowsAfter(_, n) { this.maxRows += n; }
  insertColumnsAfter(_, n) { this.maxCols += n; }
  getRange(a, col, rows = 1, cols = 1) { return a === 'B1' ? new Range(this, 1, 2, 1, 1) : new Range(this, a, col, rows, cols); }
  getDataRange() { return new Range(this, 1, 1, Math.max(this.getLastRow(), 1), Math.max(this.getLastColumn(), 1)); }
  getFilter() { return this.filter; }
  getBandings() { return this.bandings.slice(); }
  setFrozenRows() {}
  setColumnWidth() {}
  hideSheet() {}
}

class Book {
  constructor() { this.sheets = [new Sheet(this, 'Sheet1')]; this.failAfter = null; }
  getSheetByName(name) { return this.sheets.find(s => s.name === name) || null; }
  insertSheet(name) {
    if (this.getSheetByName(name)) throw new Error(`A sheet named ${name} exists already.`);
    const s = new Sheet(this, name); this.sheets.push(s); return s;
  }
  deleteSheet(s) { this.sheets = this.sheets.filter(x => x !== s); }
  getSpreadsheetTimeZone() { return 'Etc/UTC'; }
}

/** The global objects Apps Script provides. gunzip: (bytes) => string. visitor and owner are email addresses. */
function googleStub(gunzip, state) {
  const cache = {}, pad = n => String(n).padStart(2, '0');
  let locked = false, uuid = 0;
  return {
    SpreadsheetApp: { getActive: () => state.book, BandingTheme: { LIGHT_GREY: 'grey' } },
    Session: { getActiveUser: () => ({ getEmail: () => state.visitor || '' }), getEffectiveUser: () => ({ getEmail: () => state.owner }) },
    LockService: { getScriptLock: () => ({
      waitLock() { if (locked) throw new Error('Lock timeout'); locked = true; }, releaseLock() { locked = false; } }) },
    CacheService: { getScriptCache: () => ({ get: k => (k in cache ? cache[k] : null), put: (k, v) => { cache[k] = v; } }) },
    Logger: { log() {} },
    HtmlService: {},
    Utilities: {
      sleep() {}, base64Decode: s => s, newBlob: b => b, ungzip: b => ({ getDataAsString: () => gunzip(b) }),
      getUuid: () => `${String(++uuid).padStart(8, 'a')}-4bcd-4ef0-8123-456789abcdef`,
      formatDate: (d, tz, f) => {
        if (f === 'Z') return '+0000';
        const t = new Date(state.clock ? state.clock() : d);
        return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())} ${pad(t.getUTCHours())}:${pad(t.getUTCMinutes())}:${pad(t.getUTCSeconds())}`;
      },
    },
  };
}

root.Book = Book;
root.googleStub = googleStub;
})(typeof module === 'undefined' ? window : module.exports);
