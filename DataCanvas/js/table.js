'use strict';

function renderTable(data, offset, limit, copyable = false) {
  const table = get('table');
  const head = element('thead');
  const top = element('tr');
  for (const title of ['#', ...data.headers, ...(copyable ? ['Actions'] : [])]) {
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
    if (copyable) {
      const actionCell = element('td');
      const copyButton = element('button', 'Copy', 'row-copy');
      copyButton.type = 'button';
      copyButton.setAttribute('aria-label', 'Copy row ' + format(offset + index + 1));
      copyButton.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(values.map(value => value ?? '').join('\t'));
          copyButton.textContent = 'Copied';
          message('');
          setTimeout(() => { copyButton.textContent = 'Copy'; }, 1500);
        } catch (error) {
          message('Unable to copy this row. Check clipboard permissions.');
        }
      });
      actionCell.append(copyButton);
      row.append(actionCell);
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
  function draw() {
    renderTable(data, (page - 1) * limit, limit, true);
    get('page').textContent = 'Page ' + page + ' of ' + last;
    get('prev').disabled = page === 1;
    get('next').disabled = page === last;
  }
  get('prev').onclick = () => { if (page > 1) page--; draw(); };
  get('next').onclick = () => { if (page < last) page++; draw(); };
  draw();
}
