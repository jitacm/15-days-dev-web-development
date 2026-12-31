'use strict';

function numeric(value) {
  return /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(value) &&
    Number.isFinite(Number(value));
}

function statistics({ headers, rows }) {
  let missing = 0;
  const numbers = [];
  headers.forEach((_, index) => {
    let seen = false;
    let valid = true;
    for (const row of rows) {
      const cell = row[index];
      if (!cell) missing++;
      else {
        seen = true;
        if (!numeric(cell)) valid = false;
      }
    }
    if (seen && valid) numbers.push(index);
  });
  return { records: rows.length, columns: headers.length, numbers, missing };
}
