'use strict';

// These checks never read or write the saved playground.
const cases = [];
const test = (name, body) => cases.push({ name, body });

function equal(actual, expected) {
  const [a, b] = [actual, expected].map(value => JSON.stringify(value));
  if (a !== b) throw new Error('Expected ' + b + ' but got ' + a);
}

const source = (parts = {}) => ({ html: '', css: '', js: '', ...parts });
const entry = (parts = {}) => ({
  channel: consoleChannel, run: 7, kind: 'entry', level: 'log', text: 'hi', ...parts
});
const sampleRun = () => createRun(7, source({ html: 'a\nb', js: '1\n2\n3' }), 100);

// Run code in a frame with the same sandbox as the app and collect its messages.
let runId = 1000;
async function execute(parts, { until = messages => messages.length > 0, wait = 4000 } = {}) {
  const code = source(parts);
  const run = createRun(runId += 1, code, countLines(previewHead(code.css, runId)));
  const frame = document.createElement('iframe');
  frame.setAttribute('sandbox', 'allow-scripts');
  frame.srcdoc = previewDocument(code, run.id);
  const messages = [];
  const listen = event => {
    if (event.source !== frame.contentWindow) return;
    const message = readConsoleMessage(event.data, run);
    if (message) messages.push(message);
  };
  addEventListener('message', listen);
  document.body.append(frame);
  const limit = performance.now() + wait;
  while (!until(messages) && performance.now() < limit) {
    await new Promise(done => setTimeout(done, 20));
  }
  removeEventListener('message', listen);
  frame.remove();
  return messages;
}
const texts = messages => messages.map(message => message.text);
const place = message => message.place && [message.place.key, message.place.line];

// Message validation
test('Accepts a well-formed message', () => {
  equal(readConsoleMessage(entry(), sampleRun()), { kind: 'entry', level: 'log', text: 'hi', place: null });
});
test('Ignores messages from an earlier run', () => {
  equal(readConsoleMessage(entry({ run: 6 }), sampleRun()), null);
});
test('Ignores malformed messages', () => {
  const bad = [null, 'text', 5, {}, entry({ channel: 'other' }), entry({ kind: 'eval' }),
    entry({ level: 'fatal' }), entry({ level: 'toString' }), entry({ text: { a: 1 } })];
  equal(bad.map(data => readConsoleMessage(data, sampleRun())), bad.map(() => null));
  equal(readConsoleMessage(entry(), null), null);
});
test('Shortens text that is too long', () => {
  equal(readConsoleMessage(entry({ text: 'x'.repeat(9000) }), sampleRun()).text.length, consoleLimits.text);
});
test('Stops accepting messages after the limit', () => {
  const run = sampleRun();
  const accepted = level => Array.from({ length: 1000 },
    () => readConsoleMessage(entry({ level }), run)).filter(Boolean).length;
  equal([accepted('log'), accepted('error')], [consoleLimits.messages + 2, consoleLimits.errors]);
});
test('Maps positions to the editors', () => {
  const at = (file, line, column) => editorPosition({ file, line, column }, sampleRun());
  equal(at('script.js', 3, 4), { key: 'js', line: 3, column: 4 });
  equal(at('about:srcdoc', 101, 2), { key: 'html', line: 2, column: 2 });
});
test('Drops positions outside the source', () => {
  const at = (file, line) => editorPosition({ file, line }, sampleRun());
  equal([at('script.js', 0), at('script.js', 4), at('script.js', 1.5), at('script.js', '2'),
    at('about:srcdoc', 99), at('about:srcdoc', 102), at('other.js', 1), at(undefined, 1)],
  Array(8).fill(null));
});

// Message list
test('Groups repeated messages', () => {
  const log = createConsoleLog();
  for (const text of ['a', 'a', 'b', 'a']) log.add({ level: 'log', text, place: null });
  equal(log.list().map(item => [item.text, item.repeats]), [['a', 2], ['b', 1], ['a', 1]]);
  equal(log.count(), 4);
});
test('Keeps equal messages from different lines apart', () => {
  const log = createConsoleLog();
  for (const line of [1, 2]) log.add({ level: 'log', text: 'a', place: { key: 'js', line, column: 1 } });
  equal(log.list().length, 2);
});
test('Filters by level and clears', () => {
  const log = createConsoleLog();
  for (const level of consoleLevels) log.add({ level, text: level, place: null });
  equal(['all', 'error', 'warn', 'log'].map(filter => log.count(filter)), [5, 1, 1, 3]);
  log.clear();
  equal(log.count(), 0);
});
test('Summarizes errors and warnings first', () => {
  const log = createConsoleLog();
  equal(summarizeConsole(log), '');
  log.add({ level: 'log', text: 'a', place: null });
  equal(summarizeConsole(log), '1 message');
  log.add({ level: 'error', text: 'b', place: null });
  log.add({ level: 'warn', text: 'c', place: null });
  log.add({ level: 'warn', text: 'd', place: null });
  equal(summarizeConsole(log), '1 error, 2 warnings');
});

// Stored preferences
const memory = initial => {
  const data = { ...initial };
  return () => ({ getItem: key => data[key] ?? null, setItem: (key, value) => { data[key] = value; } });
};
test('Preferences survive a round trip', () => {
  const storage = memory();
  equal(restoreConsolePreferences(storage), { open: null, filter: 'all' });
  saveConsolePreferences({ open: false, filter: 'warn' }, storage);
  equal(restoreConsolePreferences(storage), { open: false, filter: 'warn' });
});
test('Invalid preferences fall back to defaults', () => {
  for (const raw of ['{', 'null', '[]', '{"open":"yes","filter":"constructor"}']) {
    equal(restoreConsolePreferences(memory({ [consoleKey]: raw })), { open: null, filter: 'all' });
  }
});
test('Blocked storage does not stop the console', () => {
  const blocked = () => { throw new Error('denied'); };
  equal(restoreConsolePreferences(blocked), { open: null, filter: 'all' });
  saveConsolePreferences({ open: true, filter: 'all' }, blocked);
});

// Editor
test('Selects a line and stays within the text', () => {
  const field = document.createElement('textarea');
  field.value = 'one\ntwo\n';
  document.body.append(field);
  const selected = line => {
    selectLine(field, line);
    return [field.selectionStart, field.selectionEnd];
  };
  const result = [selected(2), selected(3), selected(99), selected(0)];
  field.remove();
  equal(result, [[4, 7], [8, 8], [8, 8], [0, 3]]);
});

// Real code in the sandbox
test('Reports a log with its line', async () => {
  const [message] = await execute({ js: '\nconsole.log("total", 3);' });
  equal([message.level, message.text, place(message)], ['log', 'total 3', ['js', 2]]);
});
test('Reports a runtime error with its line', async () => {
  const [message] = await execute({ js: 'const a = 1;\n\nmissing();' });
  equal([message.level, /missing is not defined|missing/.test(message.text), place(message)], ['error', true, ['js', 3]]);
});
test('Reports a syntax error with its line', async () => {
  const [message] = await execute({ js: 'let a = 1;\nlet b = ;' });
  equal([message.level, /SyntaxError/.test(message.text), place(message)], ['error', true, ['js', 2]]);
});
test('Reports script errors in the HTML editor', async () => {
  const [message] = await execute({ css: 'p {\n}\n', html: '<p>Hi</p>\n<script>\nmissing();\n</script>' });
  equal(place(message), ['html', 3]);
});
test('Reports unhandled rejections', async () => {
  const [message] = await execute({ js: '\nPromise.reject(new Error("late"));' });
  equal([message.level, message.text, place(message)], ['error', 'Unhandled rejection: Error: late', ['js', 2]]);
});
test('Reports resources blocked by the policy', async () => {
  const [message] = await execute({ html: '<img alt="" src="https://example.com/a.png">' });
  equal([message.level, /img-src/.test(message.text), /example\.com/.test(message.text)], ['warn', true, true]);
});
test('Formats common values', async () => {
  const js = `console.log([1, 'a', null, undefined], { x: { y: -0 } });
console.log(new Map([['k', 1]]), new Set([2]), 5n, function add() {});
document.body.innerHTML = '<p id="x" class="y"></p>';
console.log(document.querySelector('p'), new Error('bad'), [], {});`;
  equal(texts(await execute({ js }, { until: messages => messages.length === 3 })), [
    '[1, "a", null, undefined] { x: { y: -0 } }',
    'Map(1) { "k" => 1 } Set(1) { 2 } 5n ƒ add()',
    '<p id="x" class="y"> Error: bad [] {}'
  ]);
});
test('Formats cycles, throwing getters and deep or long values', async () => {
  const js = `const loop = {}; loop.self = loop; console.log(loop);
console.log({ get bad() { throw 1; } });
console.log({ a: { b: { c: { d: 1 } } } });
console.log(Array(100).fill(0));
console.log('x'.repeat(5000));`;
  const result = texts(await execute({ js }, { until: messages => messages.length === 5 }));
  equal(result.slice(0, 3), ['{ self: [Circular] }', '{ bad: [Unreadable] }', '{ a: { b: { c: Object {…} } } }']);
  equal([result[3].endsWith('… 60 more]'), result[4].length], [true, consoleLimits.text]);
});
test('console.assert reports failures only', async () => {
  const messages = await execute({ js: 'console.assert(true, "no"); console.assert(false, "yes");' });
  equal(texts(messages), ['Assertion failed: yes']);
});
test('console.clear is passed on', async () => {
  const messages = await execute({ js: 'console.log(1); console.clear(); console.log(2);' },
    { until: messages => messages.length === 3 });
  equal(messages.map(message => message.kind), ['entry', 'clear', 'entry']);
});
test('An error after a flood of messages is still shown', async () => {
  const messages = await execute({ js: 'for (let i = 0; i < 5000; i++) console.log(i);\nmissing();' },
    { until: messages => messages.some(message => message.level === 'error') });
  equal([messages.length, messages.at(-2).text], [consoleLimits.messages + 2,
    'Further messages are hidden. This run reached the limit of 300.']);
  equal(place(messages.at(-1)), ['js', 2]);
});
test('A flood of errors ends with one notice', async () => {
  const messages = await execute({ js: 'for (let i = 0; i < 500; i++) console.error(i);\nconsole.log("end");' },
    { until: messages => messages.some(message => message.text === 'end') });
  equal([messages.length, messages.at(-2).text], [consoleLimits.errors + 2,
    'Further errors are hidden. This run reached the limit of 50.']);
});
test('Markup in messages and source stays text', async () => {
  const [message] = await execute({ js: 'console.log("</script><img src=x onerror=alert(1)>");' });
  equal(message.text, '</script><img src=x onerror=alert(1)>');
});
test('The preview keeps its isolation', async () => {
  const js = `let blocked = 0;
for (const probe of [() => parent.document, () => localStorage]) { try { probe(); } catch { blocked++; } }
console.log(blocked, origin);`;
  const [message] = await execute({ js });
  equal(message.text, '2 null');
  equal(previewDocument(source(), 1).indexOf('Content-Security-Policy') < previewDocument(source(), 1).indexOf('<script'), true);
});
test('The starter runs without messages', async () => {
  equal(await execute(starter, { until: () => false, wait: 600 }), []);
});

(async () => {
  let failed = 0;
  for (const { name, body } of cases) {
    const row = document.createElement('li');
    try {
      await body();
      row.textContent = 'PASS  ' + name;
    } catch (error) {
      failed += 1;
      row.textContent = 'FAIL  ' + name + ' — ' + error.message;
    }
    byId('results').append(row);
  }
  byId('score').textContent = (cases.length - failed) + ' passed, ' + failed + ' failed';
  document.title = byId('score').textContent;
})();
