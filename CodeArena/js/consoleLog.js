'use strict';

const consoleLevels = ['log', 'info', 'debug', 'warn', 'error'];
const consoleFilters = {
  all: consoleLevels,
  error: ['error'],
  warn: ['warn'],
  log: ['log', 'info', 'debug']
};

const countLines = text => text.split('\n').length;

// Describes one execution. The line counts let a message be checked against the
// source that produced it, even after the editors change.
function createRun(id, code, htmlStart) {
  return {
    id,
    htmlStart,
    received: { messages: 0, errors: 0 },
    lines: { html: countLines(code.html), js: countLines(code.js) }
  };
}

// Convert a child document position to an editor position, or drop it.
function editorPosition({ file, line, column }, run) {
  const key = file === 'script.js' ? 'js' : file === 'about:srcdoc' ? 'html' : null;
  if (!key || !Number.isInteger(line)) return null;
  const local = key === 'html' ? line - run.htmlStart + 1 : line;
  if (local < 1 || local > run.lines[key]) return null;
  return { key, line: local, column: Number.isInteger(column) && column > 0 ? column : 1 };
}

// Playground code can post any value to the parent, so treat it as untrusted.
// Returns null for anything that is not a well-formed message from this run.
function readConsoleMessage(data, run) {
  if (!run || !data || typeof data !== 'object' ||
      data.channel !== consoleChannel || data.run !== run.id) return null;
  const type = data.level === 'error' ? 'errors' : 'messages';
  // Two extra messages carry the notices that a limit was reached.
  if (run.received[type] >= consoleLimits[type] + (type === 'messages' ? 2 : 0)) return null;
  run.received[type] += 1;
  if (data.kind === 'clear') return { kind: 'clear' };
  if (data.kind !== 'entry' || !consoleLevels.includes(data.level) ||
      typeof data.text !== 'string') return null;
  return {
    kind: 'entry',
    level: data.level,
    text: data.text.slice(0, consoleLimits.text),
    place: editorPosition(data, run)
  };
}

function createConsoleLog() {
  let entries = [];
  const samePlace = (a, b) => a === b ||
    Boolean(a && b) && a.key === b.key && a.line === b.line && a.column === b.column;

  return {
    add({ level, text, place }) {
      const last = entries[entries.length - 1];
      if (last && last.level === level && last.text === text && samePlace(last.place, place)) {
        last.repeats += 1;
      } else {
        entries.push({ level, text, place, repeats: 1 });
      }
    },
    clear() {
      entries = [];
    },
    list(filter = 'all') {
      return entries.filter(entry => consoleFilters[filter].includes(entry.level));
    },
    count(filter = 'all') {
      return this.list(filter).reduce((total, entry) => total + entry.repeats, 0);
    }
  };
}

function summarizeConsole(log) {
  const plural = (count, word) => count + ' ' + word + (count === 1 ? '' : 's');
  const errors = log.count('error');
  const warnings = log.count('warn');
  const parts = [];
  if (errors) parts.push(plural(errors, 'error'));
  if (warnings) parts.push(plural(warnings, 'warning'));
  return parts.join(', ') || (log.count() ? plural(log.count(), 'message') : '');
}
