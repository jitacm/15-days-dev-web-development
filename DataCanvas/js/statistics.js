'use strict';

function numeric(value) {
  return /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(value) &&
    Number.isFinite(Number(value));
}

// Return reusable column-quality and numeric-range metadata without changing
// the established statistics() result shape used by the dashboard.
function profileColumns({ headers, rows }) {
  return headers.map((name, index) => {
    let missing = 0;
    let numericCount = 0;
    let mean = 0;
    let min = Infinity;
    let max = -Infinity;
    const unique = new Set();

    for (const row of rows) {
      const cell = row[index];
      if (!cell) {
        missing++;
        continue;
      }
      unique.add(cell);
      if (!numeric(cell)) continue;

      const value = Number(cell);
      numericCount++;
      mean = mean * ((numericCount - 1) / numericCount) + value / numericCount;
      min = Math.min(min, value);
      max = Math.max(max, value);
    }

    const populated = rows.length - missing;
    const isNumeric = populated > 0 && numericCount === populated;
    return {
      index,
      name,
      type: isNumeric ? 'numeric' : 'categorical',
      missing,
      unique: unique.size,
      numericCount,
      min: numericCount ? min : null,
      max: numericCount ? max : null,
      mean: numericCount ? mean : null
    };
  });
}

// Score completeness by the share of non-empty cells. Empty datasets score 0.
function dataQuality({ headers, rows }) {
  const totalCells = headers.length * rows.length;
  const profiles = profileColumns({ headers, rows });
  const missing = profiles.reduce((count, column) => count + column.missing, 0);
  const populated = totalCells - missing;
  const columns = profiles.map(column => ({
    index: column.index,
    name: column.name,
    missing: column.missing,
    total: rows.length,
    score: rows.length
      ? Math.round(((rows.length - column.missing) / rows.length) * 100)
      : 0,
    status: !rows.length ? 'No records'
      : column.missing === 0 ? 'Complete'
        : column.missing === rows.length ? 'All values missing'
          : 'Missing values'
  }));

  return {
    score: totalCells ? Math.round((populated / totalCells) * 100) : 0,
    totalCells,
    populated,
    missing,
    columns
  };
}

function statistics(data) {
  const profile = profileColumns(data);
  const numbers = [];
  let missing = 0;
  profile.forEach(column => {
    missing += column.missing;
    if (column.type === 'numeric') numbers.push(column.index);
  });
  return {
    records: data.rows.length,
    columns: data.headers.length,
    numbers,
    missing
  };
}

// Search rows without mutating the source dataset. When columnIndices is
// supplied, only those columns are searched; an empty query returns all rows.
function filterRows({ rows, query = '', columnIndices } = {}) {
  if (!Array.isArray(rows)) throw new TypeError('Rows must be an array.');
  const term = String(query).trim().toLocaleLowerCase();
  if (!term) return rows.slice();

  const indices = Array.isArray(columnIndices)
    ? columnIndices.filter(index => Number.isInteger(index) && index >= 0)
    : null;

  return rows.filter(row => {
    if (!Array.isArray(row)) return false;
    const searchable = indices ? indices : row.map((_, index) => index);
    return searchable.some(index => {
      const value = row[index];
      return value !== null && value !== undefined &&
        String(value).toLocaleLowerCase().includes(term);
    });
  });
}
