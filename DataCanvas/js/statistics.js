'use strict';

function numeric(value) {
  return /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(value) &&
    Number.isFinite(Number(value));
}

function statistics({ headers, rows }) {
  let missing = 0;
  const numbers = [];
  const columnSummary = [];

  headers.forEach((name, index) => {
    let seen = false;
    let valid = true;
    let columnMissing = 0;

    for (const row of rows) {
      const cell = row[index];

      if (cell === '') {
        missing++;
        columnMissing++;
      } else {
        seen = true;
        if (!numeric(cell)) valid = false;
      }
    }

    if (seen && valid) numbers.push(index);

    columnSummary.push({
      name,
      missing: columnMissing,
      completeness: rows.length
        ? ((rows.length - columnMissing) / rows.length) * 100
        : 0
    });
  });

  return {
    records: rows.length,
    columns: headers.length,
    numbers,
    missing,
    columnSummary
  };
}
