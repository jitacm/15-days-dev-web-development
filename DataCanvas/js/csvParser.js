'use strict';

// Parse comma-separated records without splitting newlines inside quoted cells.
function parseCSV(source) {
  const text = source.replace(/^\uFEFF/, '');
  const rows = [];
  let headers = null;
  let row = [];
  let field = '';
  let quoted = false;
  let closed = false;

  function finishField() {
    row.push(field.trim());
    field = '';
    closed = false;
    if (row.length > 200) throw Error('The maximum width is 200 columns.');
  }

  function finishRow() {
    if (!row.length && !field.trim() && !closed) {
      field = '';
      return;
    }
    finishField();
    if (!headers) {
      if (row.some(name => !name)) throw Error('Give every column a header.');
      if (new Set(row).size !== row.length) throw Error('Column names must be unique.');
      headers = row;
    } else {
      if (row.length !== headers.length) {
        throw Error('Record ' + (rows.length + 1) + ' has ' + row.length +
          ' fields. Expected ' + headers.length + '.');
      }
      if ((rows.length + 1) * headers.length > 100000) {
        throw Error('Use a smaller CSV with at most 100,000 data cells.');
      }
      rows.push(row);
    }
    row = [];
  }

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '\0' || c === '\uFFFD') throw Error('Check the file encoding. Use UTF-8 CSV.');
    if (quoted) {
      if (c !== '"') field += c;
      else if (text[i + 1] === '"') {
        field += '"';
        i++;
      } else {
        quoted = false;
        closed = true;
      }
    } else if (c === ',') finishField();
    else if (c === '\r' || c === '\n') {
      finishRow();
      if (c === '\r' && text[i + 1] === '\n') i++;
    } else if (closed) {
      if (!/\s/.test(c)) throw Error('Unexpected text after a closing quote in CSV row ' + (rows.length + 1 + Number(!!headers)) + '.');
    } else if (c === '"') {
      if (field.trim()) throw Error('Unexpected quote inside an unquoted field.');
      field = '';
      quoted = true;
    } else field += c;
  }
  if (quoted) throw Error('A quoted value is missing its closing quotation mark.');
  finishRow();
  if (!headers || !rows.length) throw Error('Include a header and at least one data record.');
  return { headers, rows };
}
