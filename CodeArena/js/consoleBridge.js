'use strict';

const consoleChannel = 'codearena-console';
const consoleLimits = Object.freeze({ messages: 300, errors: 50, text: 2000, items: 40, depth: 3 });

// Runs inside the sandboxed preview, before any playground code. preview.js
// copies its source text into the child document, so it must not use anything
// declared outside its own body.
function previewConsole(channel, run, limits) {
  const post = parent.postMessage.bind(parent);
  const sent = { messages: 0, errors: 0 };

  function send(message) {
    // Errors have their own limit, so a loop that logs cannot hide them.
    const type = message.level === 'error' ? 'errors' : 'messages';
    if (sent[type] > limits[type]) return;
    sent[type] += 1;
    if (sent[type] > limits[type]) {
      message = {
        kind: 'entry',
        level: 'warn',
        text: 'Further ' + type + ' are hidden. This run reached the limit of ' + limits[type] + '.'
      };
    }
    post({ channel, run, ...message }, '*');
  }

  const shorten = text => text.length > limits.text
    ? text.slice(0, limits.text - 1) + '…' : text;

  function describeElement(node) {
    const id = node.id ? ' id="' + node.id + '"' : '';
    const names = node.getAttribute('class');
    return '<' + node.localName + id + (names ? ' class="' + names + '"' : '') + '>';
  }

  function list(parts, total, open, close) {
    if (total > parts.length) parts.push('… ' + (total - parts.length) + ' more');
    return parts.length ? open + parts.join(', ') + close : (open + close).replace(/ /g, '');
  }

  function format(value, depth, parents) {
    if (typeof value === 'string') return depth ? JSON.stringify(shorten(value)) : value;
    if (typeof value === 'bigint') return value + 'n';
    if (Object.is(value, -0)) return '-0';
    if (typeof value === 'function') return 'ƒ ' + (value.name || 'anonymous') + '()';
    if (value === null || typeof value !== 'object') return String(value);
    if (value instanceof Error) return value.name + ': ' + value.message;
    if (value instanceof Element) return describeElement(value);
    if (value instanceof Date) return isNaN(value) ? 'Invalid Date' : value.toISOString();
    if (value instanceof RegExp) return String(value);
    if (parents.includes(value)) return '[Circular]';

    const next = [...parents, value];
    const inner = item => format(item, depth + 1, next);
    const isList = Array.isArray(value) || ArrayBuffer.isView(value) && 'length' in value;
    const name = value.constructor && value.constructor.name || 'Object';
    if (depth >= limits.depth) return isList ? 'Array(' + value.length + ')' : name + ' {…}';

    if (isList) {
      return list(Array.from({ length: Math.min(value.length, limits.items) },
        (_, index) => inner(value[index])), value.length, '[', ']');
    }
    if (value instanceof Map) {
      return 'Map(' + value.size + ') ' + list([...value].slice(0, limits.items)
        .map(([key, item]) => inner(key) + ' => ' + inner(item)), value.size, '{ ', ' }');
    }
    if (value instanceof Set) {
      return 'Set(' + value.size + ') ' + list([...value].slice(0, limits.items)
        .map(inner), value.size, '{ ', ' }');
    }
    const keys = Object.keys(value);
    const parts = keys.slice(0, limits.items).map(key => {
      let item;
      try {
        item = inner(value[key]);
      } catch {
        item = '[Unreadable]';
      }
      return key + ': ' + item;
    });
    return (name === 'Object' ? '' : name + ' ') + list(parts, keys.length, '{ ', ' }');
  }

  function describe(values) {
    return shorten(values.map(value => {
      try {
        return format(value, 0, []);
      } catch {
        return '[Unreadable]';
      }
    }).join(' '));
  }

  // The first frame outside this function belongs to the playground.
  function locate(stack) {
    const match = /(script\.js|about:srcdoc):(\d+)(?::(\d+))?/.exec(String(stack || ''));
    return match ? { file: match[1], line: Number(match[2]), column: Number(match[3]) || 1 } : {};
  }

  function report(level, text, place) {
    send({ kind: 'entry', level, text, ...place });
  }

  for (const [method, level] of Object.entries({
    log: 'log', info: 'info', debug: 'debug', warn: 'warn', error: 'error', dir: 'log', table: 'log'
  })) {
    const native = console[method].bind(console);
    console[method] = (...values) => {
      native(...values);
      report(level, describe(values), locate(new Error().stack));
    };
  }

  const nativeAssert = console.assert.bind(console);
  console.assert = (passed, ...values) => {
    nativeAssert(passed, ...values);
    if (passed) return;
    report('error', 'Assertion failed' + (values.length ? ': ' + describe(values) : ''),
      locate(new Error().stack));
  };

  const nativeClear = console.clear.bind(console);
  console.clear = () => {
    nativeClear();
    send({ kind: 'clear' });
  };

  addEventListener('error', event => {
    report('error', shorten(event.message || 'Unknown error'),
      { file: event.filename, line: event.lineno, column: event.colno });
  });

  addEventListener('unhandledrejection', event => {
    const reason = event.reason;
    report('error', 'Unhandled rejection: ' + describe([reason]),
      locate(reason instanceof Error ? reason.stack : ''));
  });

  document.addEventListener('securitypolicyviolation', event => {
    report('warn', shorten('Blocked by the preview policy (' + event.effectiveDirective + '): ' +
      event.blockedURI), {});
  });
}
