'use strict';

// Only the child document permits inline code. No external assets are required.
const previewPolicy = [
  "default-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "connect-src 'none'",
  "object-src 'none'",
  "frame-src 'none'",
  "worker-src 'none'",
  "img-src data:",
  "style-src 'unsafe-inline'",
  "script-src 'unsafe-inline'"
].join('; ');

// Keep literal closing tags inside JS and CSS strings from ending a script.
function scriptString(value) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

// Load the console first so that it also covers scripts in the HTML editor.
// The sourceURL names keep its frames apart from playground code in errors.
function previewHead(css, runId) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${previewPolicy}">
<meta name="referrer" content="no-referrer">
<meta name="viewport" content="width=device-width,initial-scale=1">
<script>
(${previewConsole})(${scriptString(consoleChannel)}, ${runId}, ${JSON.stringify(consoleLimits)});
//# sourceURL=codearena-console.js
</script>
<script>
  {
    const sheet = document.createElement('style');
    sheet.textContent = ${scriptString(css)};
    document.head.append(sheet);
  }
</script>
</head>
<body>
`;
}

function previewDocument({ html, css, js }, runId) {
  return `${previewHead(css, runId)}${html}
<script>
  {
    const program = document.createElement('script');
    program.textContent = ${scriptString(js + '\n//# sourceURL=script.js')};
    document.body.append(program);
  }
</script>
</body>
</html>`;
}

let previewRuns = 0;

function renderPreview(code) {
  const frame = byId('preview');
  if (frame.getAttribute('sandbox') !== 'allow-scripts') {
    showDialog('Preview blocked', 'The iframe sandbox configuration is invalid.');
    return;
  }
  previewRuns += 1;
  // The HTML editor starts on the last line of the head markup.
  consolePanel.begin(createRun(previewRuns, code, countLines(previewHead(code.css, previewRuns))));
  frame.srcdoc = previewDocument(code, previewRuns);
}
