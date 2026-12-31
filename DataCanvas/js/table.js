
'use strict';

// Render dataset records into the table.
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

      if (value !== '') {
        cell.textContent = value;
      } else {
        cell.append(element('span', 'Missing', 'missing'));
      }

      row.append(cell);
    }

    body.append(row);
  });

  table.replaceChildren(head, body);
  table.parentElement.scrollTop = 0;
}

// Manage dataset search, filtering and sorting.
function setupDatasetControls(data) {
  const search = get('dataset-search');
  const filterColumn = get('filter-column');
  const filterValue = get('filter-value');
  const sortColumn = get('sort-column');
  const sortDirection = get('sort-direction');
  const applyFilter = get('apply-filter');
  const reset = get('reset-view');
  const resultCount = get('result-count');

  if (
    !search || !filterColumn || !filterValue ||
    !sortColumn || !sortDirection ||
    !applyFilter || !reset || !resultCount
  ) {
    paginate(data);
    return;
  }

  const originalRows = data.rows.map((row, index) => ({
    values: row,
    originalIndex: index
  }));

  let page = 1;
  const limit = 20;
  let filteredRows = [...originalRows];

  // Populate column dropdowns.
  function populateColumns(select) {
    select.replaceChildren(element('option', 'Select column'));
    select.options[0].value = '';

    data.headers.forEach((header, index) => {
      const option = element('option', header);
      option.value = String(index);
      select.append(option);
    });
  }

  populateColumns(filterColumn);
  populateColumns(sortColumn);

  // Filter and sort records.
  function updateRows() {
    const query = search.value.trim().toLowerCase();
    const column = filterColumn.value;
    const filter = filterValue.value.trim().toLowerCase();
    const sortIndex = sortColumn.value;
    const direction = sortDirection.value;

    filteredRows = originalRows.filter(({ values }) => {
      const matchesSearch = !query ||
        values.some(value =>
          String(value).toLowerCase().includes(query)
        );

      const matchesFilter = column === '' || filter === '' ||
        String(values[Number(column)]).toLowerCase().includes(filter);

      return matchesSearch && matchesFilter;
    });

    if (sortIndex !== '') {
      const index = Number(sortIndex);

      filteredRows.sort((a, b) => {
        const first = String(a.values[index]).trim();
        const second = String(b.values[index]).trim();

        const firstNumber = Number(first);
        const secondNumber = Number(second);

        let comparison;

        if (
          first !== '' && second !== '' &&
          Number.isFinite(firstNumber) &&
          Number.isFinite(secondNumber)
        ) {
          comparison = firstNumber - secondNumber;
        } else {
          comparison = first.localeCompare(second, undefined, {
            numeric: true,
            sensitivity: 'base'
          });
        }

        return direction === 'desc' ? -comparison : comparison;
      });
    } else {
      filteredRows.sort((a, b) =>
        a.originalIndex - b.originalIndex
      );
    }

    page = 1;
    draw();
  }

  // Render the current page.
  function draw() {
    const total = filteredRows.length;
    const last = Math.ceil(total / limit);

    const start = (page - 1) * limit;

    const visibleData = {
      headers: data.headers,
      rows: filteredRows.map(item => item.values)
    };

    renderTable(visibleData, start, limit);

    get('page').textContent = total === 0
      ? 'No records found'
      : 'Page ' + page + ' of ' + last;

    get('prev').disabled = page <= 1;
    get('next').disabled = page >= last || total === 0;

    resultCount.textContent =
      'Showing ' + total + ' of ' + originalRows.length + ' records';
  }

  // Search updates automatically.
  search.addEventListener('input', updateRows);

  // Filter and sort controls.
  applyFilter.addEventListener('click', updateRows);

  filterValue.addEventListener('keydown', event => {
    if (event.key === 'Enter') updateRows();
  });

  sortColumn.addEventListener('change', updateRows);
  sortDirection.addEventListener('change', updateRows);

  // Reset all controls.
  reset.addEventListener('click', () => {
    search.value = '';
    filterColumn.value = '';
    filterValue.value = '';
    sortColumn.value = '';
    sortDirection.value = 'asc';

    updateRows();
  });

  // Pagination.
  get('prev').onclick = () => {
    if (page > 1) {
      page--;
      draw();
    }
  };

  get('next').onclick = () => {
    const last = Math.ceil(filteredRows.length / limit);

    if (page < last) {
      page++;
      draw();
    }
  };

  draw();
}

// Original pagination function retained for compatibility.
function paginate(data) {
  let page = 1;
  const limit = 20;
  const last = Math.ceil(data.rows.length / limit);

  function draw() {
    renderTable(data, (page - 1) * limit, limit);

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
