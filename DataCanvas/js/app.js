'use strict';

function renderColumnSummary(summary, records) {
  const body = get('column-summary-body');
  const meta = get('summary-meta');

  body.replaceChildren();

  meta.textContent = format(summary.length) + ' columns · ' +
    format(records) + ' records';

  for (const column of summary) {
    const row = element('tr');

    const name = element('th', column.name);
    name.scope = 'row';

    row.append(name);
    row.append(element('td', format(column.missing)));
    row.append(element('td', column.completeness.toFixed(1) + '%'));

    body.append(row);
  }
}

function dashboard(data, stats) {
  get('records').textContent = format(stats.records);
  get('columns').textContent = format(stats.columns);
  get('numerical').textContent = format(stats.numbers.length);
  get('missing').textContent = format(stats.missing);
  get('side-file').textContent = data.name;
  get('side-size').textContent = sizeText(data.size);
  renderTable(data, 0, 5);
  setupChart(data, stats);
  get('clear').onclick = async () => {
    if (!confirm('Remove the active dataset from this browser?')) return;
    try {
      await clearActive();
      location.replace('dashboard.html');
    } catch (error) {
      message(error.message);
    }
  };
}

async function initialize() {
  bindUploads();
  get('alert').onclick = () => message('');
  if (get('menu')) {
    get('menu').onclick = () => {
      const open = get('nav').classList.toggle('open');
      get('menu').setAttribute('aria-expanded', open);
    };
  }
  if (get('overview-link')) {
    const highlight = () => {
      const chart = ['#visualization', '#empty'].includes(location.hash);
      get('overview-link').classList.toggle('active', !chart);
      get('chart-link').classList.toggle('active', chart);
    };
    window.addEventListener('hashchange', highlight);
    highlight();
  }
  try {
    if (get('sample-meta')) {
      const sample = parseCSV((await sampleFile()).text);
      get('sample-meta').textContent = format(sample.rows.length) + ' records · ' +
        sample.headers.length + ' columns';
      return;
    }
    if (!get('table')) return;
    const file = await readActive();
    if (!file) {
      if (get('chart-link')) get('chart-link').href = '#empty';
      get('empty').hidden = false;
      return;
    }
    const data = { ...parseCSV(file.text), name: file.name, size: file.size };
    const stats = statistics(data);
    get('filename').textContent = file.name;
    get('loaded').hidden = false;
    if (get('chart')) {
      get('clear').disabled = false;
      dashboard(data, stats);
      if (location.hash === '#visualization') get('visualization').scrollIntoView();
    } else {
      get('meta').textContent = format(stats.records) + ' records · ' +
        stats.columns + ' columns · ' + sizeText(file.size);

      renderColumnSummary(stats.columnSummary, stats.records);
      paginate(data);
    }
  } catch (error) {
    if (get('chart-link')) get('chart-link').href = '#empty';
    if (get('empty')) get('empty').hidden = false;
    message(error.message + ' Use Live Server with site storage enabled.');
  }
}

window.addEventListener('pageshow', event => {
  if (event.persisted && get('table')) location.reload();
});
initialize();
