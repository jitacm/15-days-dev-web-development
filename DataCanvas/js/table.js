'use strict';

function renderTable(data, offset, limit, sortState, onSort) {
  const table = get('table');
  const head = element('thead');
  const top = element('tr');

  const numberHeader = element('th', '#');
  numberHeader.scope = 'col';
  top.append(numberHeader);

  data.headers.forEach((title, index) => {
    const cell = element('th');
    cell.scope = 'col';

    if (onSort) {
      const active = sortState.index === index;
      const direction = active ? sortState.direction : 'none';
      cell.setAttribute('aria-sort',
        direction === 'asc' ? 'ascending' :
        direction === 'desc' ? 'descending' : 'none');

      const marker = direction === 'asc' ? ' ↑' :
        direction === 'desc' ? ' ↓' : ' ↕';

      const button = element('button', title + marker, 'sort-button');
      button.type = 'button';
      button.setAttribute('aria-label',
        'Sort by ' + title + (direction === 'desc' ? ' descending' : ' ascending'));
      button.onclick = () => onSort(index);
      cell.append(button);
    } else {
      cell.textContent = title;
    }

    top.append(cell);
  });

  head.append(top);

  const body = element('tbody');
  data.rows.slice(offset, offset + limit).forEach((values, index) => {
    const row = element('tr');
    const number = element('th', format(offset + index + 1));
    number.scope = 'row';
    row.append(number);

    for (const value of values) {
      const cell = element('td');
      if (value) cell.textContent = value;
      else cell.append(element('span', 'Missing', 'missing'));
      row.append(cell);
    }

    body.append(row);
  });

  table.replaceChildren(head, body);
  table.parentElement.scrollTop = 0;
}

function paginate(data) {
  let page = 1;
  const limit = 20;
  const last = Math.ceil(data.rows.length / limit);
  const numericColumns = statistics(data).numbers;
  let sortState = { index: -1, direction: 'asc' };
  let sortedRows = data.rows.slice();

  function sortBy(index) {
    if (sortState.index === index) {
      sortState.direction = sortState.direction === 'asc' ? 'desc' : 'asc';
    } else {
      sortState = { index, direction: 'asc' };
    }

    const numericColumn = numericColumns.includes(index);
    const direction = sortState.direction === 'asc' ? 1 : -1;

    sortedRows = data.rows
      .map((row, originalIndex) => ({ row, originalIndex }))
      .sort((a, b) => {
        const first = a.row[index];
        const second = b.row[index];

        if (!first && !second) return a.originalIndex - b.originalIndex;
        if (!first) return 1;
        if (!second) return -1;

        const comparison = numericColumn
          ? Number(first) - Number(second)
          : first.localeCompare(second, undefined, {
              numeric: true,
              sensitivity: 'base'
            });

        return comparison === 0
          ? a.originalIndex - b.originalIndex
          : comparison * direction;
      })
      .map(item => item.row);

    page = 1;
    draw();
  }

  function draw() {
    renderTable(
      { ...data, rows: sortedRows },
      (page - 1) * limit,
      limit,
      sortState,
      sortBy
    );

    get('page').textContent = 'Page ' + page + ' of ' + last;
    get('prev').disabled = page === 1;
    get('next').disabled = page === last;
  }

  get('prev').onclick = () => {
    if (page > 1) page--;
    draw();
  };

  get('next').onclick = () => {
    if (page < last) page++;
    draw();
  };

  draw();
}
