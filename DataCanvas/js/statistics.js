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

  const duplicate = duplicateRecords(rows);

  return {
    records: rows.length,
    columns: headers.length,
    numbers,
    missing,
    duplicateCount: duplicate.count,
    duplicateRows: duplicate.duplicates
  };
}

function duplicateRecords(rows) {
  const seen = new Set();
  const duplicates = new Set();
  let count = 0;

  rows.forEach((row, index) => {
    const key = JSON.stringify(row);

    if (seen.has(key)) {
      duplicates.add(index);
      count++;
    } else {
      seen.add(key);
    }
  });

  return { count, duplicates };
}
