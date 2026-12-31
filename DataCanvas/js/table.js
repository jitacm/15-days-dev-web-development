'use strict';

function renderTable(data, offset, limit, visibleColumns) {
  const table = get('table');
  const head = element('thead');
  const top = element('tr');

  top.append(element('th', '#'));
  top.firstChild.scope = 'col';

  data.headers.forEach((title, index) => {
    if (visibleColumns && !visibleColumns.has(index)) return;

    const cell = element('th', title);
    cell.scope = 'col';
    top.append(cell);
  });

  head.append(top);

  const body = element('tbody');

  data.rows.slice(offset, offset + limit).forEach((values, index) => {
    const row = element('tr');
    const number = element('th', format(offset + index + 1));
    number.scope = 'row';
    row.append(number);

    values.forEach((value, columnIndex) => {
      if (visibleColumns && !visibleColumns.has(columnIndex)) return;

      const cell = element('td');

      if (value) {
        cell.textContent = value;
      } else {
        cell.append(element('span', 'Missing', 'missing'));
      }

      row.append(cell);
    });

    body.append(row);
  });

  table.replaceChildren(head, body);
  table.parentElement.scrollTop = 0;
}

function paginate(data) {
  let page = 1;
  const limit = 20;
  const last = Math.max(1, Math.ceil(data.rows.length / limit));

  const visibleColumns = new Set(
    data.headers.map((_, index) => index)
  );

  const options = get('column-options');
  options.replaceChildren();

  data.headers.forEach((title, index) => {
    const label = element('label');
    const checkbox = element('input');

    checkbox.type = 'checkbox';
    checkbox.checked = true;

    label.append(checkbox, document.createTextNode(title));
    options.append(label);

    checkbox.addEventListener('change', () => {
      if (!checkbox.checked && visibleColumns.size === 1) {
        checkbox.checked = true;
        message('At least one data column must remain visible.');
        return;
      }

      if (checkbox.checked) {
        visibleColumns.add(index);
      } else {
        visibleColumns.delete(index);
      }

      message('');
      draw();
    });
  });

  function draw() {
    renderTable(data, (page - 1) * limit, limit, visibleColumns);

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
