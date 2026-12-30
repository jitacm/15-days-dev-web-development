'use strict';

const consolePanel = (() => {
  const log = createConsoleLog();
  const pane = byId('console');
  const toggle = byId('console-toggle');
  const filter = byId('console-filter');
  const output = byId('console-list');
  const preferences = restoreConsolePreferences();
  let run = null;
  let queued = false;
  let openPlace = () => {};

  function remember(change) {
    Object.assign(preferences, change);
    saveConsolePreferences(preferences);
  }

  function show(open) {
    pane.hidden = !open;
    toggle.setAttribute('aria-expanded', open);
  }

  function renderEntry(entry) {
    const row = document.createElement('li');
    row.className = 'console-' + entry.level;
    const level = document.createElement('b');
    level.textContent = entry.level;
    const text = document.createElement('code');
    text.textContent = entry.text;
    row.append(level, text);
    if (entry.repeats > 1) {
      const repeats = document.createElement('span');
      repeats.textContent = '×' + entry.repeats;
      repeats.title = 'Repeated ' + entry.repeats + ' times';
      row.append(repeats);
    }
    if (entry.place) {
      const { key, line } = entry.place;
      const link = document.createElement('button');
      link.textContent = fileNames[key] + ':' + line;
      link.setAttribute('aria-label', 'Go to ' + fileNames[key] + ' line ' + line);
      link.onclick = () => openPlace(entry.place);
      row.append(link);
    }
    return row;
  }

  function render() {
    queued = false;
    const atEnd = output.scrollHeight - output.scrollTop - output.clientHeight < 24;
    const rows = log.list(filter.value);
    output.replaceChildren(...rows.map(renderEntry));
    byId('console-empty').hidden = rows.length > 0;
    byId('console-empty').textContent = log.count()
      ? 'No messages match this filter.' : 'Messages and errors from the last run appear here.';
    if (atEnd) output.scrollTop = output.scrollHeight;
    const summary = byId('console-summary');
    const text = summarizeConsole(log);
    if (summary.textContent !== text) summary.textContent = text;
    summary.className = log.count('error') ? 'has-errors' : log.count('warn') ? 'has-warnings' : '';
  }

  // Several messages often arrive together. Draw them once per frame.
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(render);
  }

  addEventListener('message', event => {
    if (event.source !== byId('preview').contentWindow) return;
    const message = readConsoleMessage(event.data, run);
    if (!message) return;
    if (message.kind === 'clear') log.clear();
    else log.add(message);
    // Reveal the first error until the user has chosen to open or close the pane.
    if (message.level === 'error' && preferences.open === null) show(true);
    schedule();
  });

  toggle.onclick = () => {
    const open = pane.hidden;
    show(open);
    remember({ open });
  };
  filter.onchange = () => {
    remember({ filter: filter.value });
    render();
  };
  byId('console-clear').onclick = () => {
    log.clear();
    render();
  };

  filter.value = preferences.filter;
  show(preferences.open === true);
  render();

  return {
    begin(nextRun) {
      run = nextRun;
      log.clear();
      render();
    },
    onOpenPlace(handler) {
      openPlace = handler;
    }
  };
})();
