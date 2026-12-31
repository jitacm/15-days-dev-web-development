'use strict';

function renderTable(data, offset, limit) {
  const table = get('table');
  const head = element('thead');
  const top = element('tr');
  for (const title of ['#', ...data.headers]) {
    const cell = element('th', title);
    cell.scope = 'col';
    top.append(cell);
  }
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
  let rows = data.rows;
  const search = get('dataset-search');
  const count = get('dataset-search-count');
  function draw() {
    const last = Math.max(1, Math.ceil(rows.length / limit));
    if (page > last) page = last;
    renderTable({ headers: data.headers, rows }, (page - 1) * limit, limit);
    get('page').textContent = rows.length ? 'Page ' + page + ' of ' + last : 'No matching rows found';
    get('prev').disabled = page === 1;
    get('next').disabled = page === last;
    if (count) count.textContent = 'Showing ' + format(rows.length) + ' of ' + format(data.rows.length) + ' rows';
  }
  if (search) search.addEventListener('input', () => {
    const query = search.value.trim().toLowerCase();
    rows = query ? data.rows.filter(values => values.some(value => String(value).toLowerCase().includes(query))) : data.rows;
    page = 1;
    draw();
  });
  get('prev').onclick = () => { if (page > 1) page--; draw(); };
  get('next').onclick = () => { page++; draw(); };
  draw();
}
