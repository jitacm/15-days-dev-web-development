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
  const last = Math.ceil(data.rows.length / limit);
  const wrapToggle = get('wrap-toggle');
  const scroll = get('table').parentElement;

  if (wrapToggle) {
    wrapToggle.setAttribute('aria-pressed', 'false');

    wrapToggle.onclick = () => {
      const noWrap = scroll.classList.toggle('no-wrap');

      wrapToggle.setAttribute('aria-pressed', String(noWrap));
      wrapToggle.textContent = noWrap ? 'Wrap text' : 'No wrap';
    };
  }

  function draw() {
    renderTable(data, (page - 1) * limit, limit);
    get('page').textContent = 'Page ' + page + ' of ' + last;
    get('prev').disabled = page === 1;
    get('next').disabled = page === last;
  }
  get('prev').onclick = () => { if (page > 1) page--; draw(); };
  get('next').onclick = () => { if (page < last) page++; draw(); };
  draw();
}
