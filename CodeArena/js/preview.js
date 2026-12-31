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

function previewDocument({ html, css, js }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${previewPolicy}">
<meta name="referrer" content="no-referrer">
<meta name="viewport" content="width=device-width,initial-scale=1">
<script>
  {
    const sheet = document.createElement('style');
    sheet.textContent = ${scriptString(css)};
    document.head.append(sheet);
  }
</script>
</head>
<body>
${html}
<script>
  {
    const program = document.createElement('script');
    program.textContent = ${scriptString(js)};
    document.body.append(program);
  }
</script>
</body>
</html>`;
}

function renderPreview(code) {
  const frame = byId('preview');
  if (frame.getAttribute('sandbox') !== 'allow-scripts') {
    showDialog('Preview blocked', 'The iframe sandbox configuration is invalid.');
    return;
  }
  frame.srcdoc = previewDocument(code);
}
