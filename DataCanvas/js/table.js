'use strict';

function renderTable(data, offset, limit, numbers) {
  const table = get('table');
  const head = element('thead');
  const top = element('tr');

  const index = element('th', '#');
  index.scope = 'col';
  top.append(index);

  data.headers.forEach((title, columnIndex) => {
    const cell = element('th');
    cell.scope = 'col';

    if (numbers) {
      const empty = data.rows.every(row => !row[columnIndex]);
      const type = empty ? 'Empty' :
        numbers.includes(columnIndex) ? 'Number' : 'Text';

      const className = 'type-badge type-' + type.toLowerCase();
      cell.append(element('span', title));
      cell.append(element('span', type, className));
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

function paginate(data, stats) {
  let page = 1;
  const limit = 20;
  const last = Math.ceil(data.rows.length / limit);

  function draw() {
    renderTable(data, (page - 1) * limit, limit, stats.numbers);
    get('page').textContent = 'Page ' + page + ' of ' + last;
    get('prev').disabled = page === 1;
    get('next').disabled = page === last;
  }

  get('prev').onclick = () => { if (page > 1) page--; draw(); };
  get('next').onclick = () => { if (page < last) page++; draw(); };
  draw();
}
