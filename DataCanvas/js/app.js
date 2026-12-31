'use strict';


function renderDataQuality(data) {
  const quality = dataQuality(data);
  const section = element('section', undefined, 'card');
  section.id = 'data-quality';
  const heading = element('h2', 'Data quality');
  const summary = element('p',
    quality.score + '% complete · ' + format(quality.populated) +
    ' populated of ' + format(quality.totalCells) + ' cells');
  const progress = element('progress');
  progress.max = 100;
  progress.value = quality.score;
  progress.setAttribute('aria-label', 'Dataset completeness');
  progress.setAttribute('aria-valuetext', quality.score + '% complete');
  const detail = element('p',
    format(quality.missing) + ' missing values · Completeness is based on non-empty cells.');
  const warnings = quality.columns.filter(column => column.missing > 0);
  const warningList = element('ul');
  if (!warnings.length) {
    warningList.append(element('li', 'No missing values found in any column.'));
  } else {
    warnings.forEach(column => {
      warningList.append(element('li',
        column.name + ': ' + format(column.missing) + ' missing of ' +
        format(column.total) + ' (' + column.score + '% complete)'));
    });
  }
  section.append(heading, summary, progress, detail,
    element('h3', 'Column warnings'), warningList);
  document.querySelector('.stats').insertAdjacentElement('afterend', section);
}

function renderColumnInsights(data) {
  const qualityColumns = dataQuality(data).columns;
  const profiles = profileColumns(data).map(profile => ({
    ...profile,
    completeness: qualityColumns[profile.index].score,
    qualityStatus: qualityColumns[profile.index].status
  }));
  const section = element('section', undefined, 'card');
  section.id = 'column-insights';
  const heading = element('h2', 'Column insights');
  const description = element('p',
    'Automatic quality and numeric summaries for every CSV column.');
  const table = element('table');
  table.setAttribute('aria-label', 'Column quality and statistics');
  const head = element('thead');
  const headerRow = element('tr');
  ['Column', 'Type', 'Unique', 'Missing', 'Complete', 'Min', 'Max', 'Average'].forEach(label => {
    const cell = element('th', label);
    cell.scope = 'col';
    headerRow.append(cell);
  });
  head.append(headerRow);
  const body = element('tbody');
  profiles.forEach(profile => {
    const row = element('tr');
    const values = [
      profile.name,
      profile.type === 'numeric' ? 'Numeric' : 'Categorical',
      format(profile.unique),
      format(profile.missing),
      profile.completeness + '%',
      profile.numericCount ? profile.min.toLocaleString('en-IN', { maximumFractionDigits: 3 }) : '—',
      profile.numericCount ? profile.max.toLocaleString('en-IN', { maximumFractionDigits: 3 }) : '—',
      profile.numericCount ? profile.mean.toLocaleString('en-IN', { maximumFractionDigits: 3 }) : '—'
    ];
    values.forEach((value, index) => {
      const cell = element(index === 0 ? 'th' : 'td', value);
      if (index === 0) cell.scope = 'row';
      row.append(cell);
    });
    body.append(row);
  });
  table.append(head, body);
  section.append(heading, description, table);

  const stats = document.querySelector('.stats');
  stats.insertAdjacentElement('afterend', section);
}

function dashboard(data, stats) {
  get('records').textContent = format(stats.records);
  get('columns').textContent = format(stats.columns);
  get('numerical').textContent = format(stats.numbers.length);
  get('missing').textContent = format(stats.missing);
  get('side-file').textContent = data.name;
  get('side-size').textContent = sizeText(data.size);
  searchPreview(data);
  renderDataQuality(data);
  renderColumnInsights(data);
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
