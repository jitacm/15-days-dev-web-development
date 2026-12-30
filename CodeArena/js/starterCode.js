'use strict';

const starter = Object.freeze({
  title: 'Palette Studio',
  html: `<main>
  <header>
    <div>
      <small>COLOR COLLECTION</small>
      <h1>Coastal dusk</h1>
    </div>
    <button>↻ Shuffle</button>
  </header>
  <section aria-live="polite"></section>
</main>`,
  css: `body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  font-family: system-ui, sans-serif;
  color: #17223b;
}

main { width: min(90%, 720px); }

header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 22px 0 16px;
}

small {
  font-size: 10px;
  letter-spacing: 2px;
  font-weight: bold;
  color: #64748b;
}

h1 {
  font-size: clamp(20px, 5vw, 32px);
  letter-spacing: -1px;
  margin: 2px 0;
}

button {
  cursor: pointer;
  background: #17223b;
  color: white;
  border: none;
  border-radius: 24px;
  font: bold 14px system-ui;
  padding: 11px 18px;
}

button:hover { background: #354668; }

section {
  display: flex;
  border-radius: 16px;
  overflow: hidden;
  margin-bottom: 24px;
  box-shadow: 0 8px 22px #14285015;
}

span {
  flex: 1;
  text-align: center;
  font: bold clamp(10px, 2vw, 14px) monospace;
  padding-bottom: 14px;
}

span::before {
  content: "";
  display: block;
  height: clamp(86px, 34vh, 175px);
  background: var(--paint);
  margin-bottom: 14px;
}`,
  js: `const palettes = [
  ['Coastal dusk', '183B56', '297D98',
   '65C5BC', 'FADA96', 'F58179'],
  ['Berry punch', '42275A', '813772',
   'CD5C91', 'FB9A99', 'FFDBB6'],
  ['Forest walk', '16372D', '31725D',
   '85B797', 'D1DEAC', 'F8CC72']
];

let index = 0;
const row = document.querySelector('section');

function paint() {
  const [name, ...colors] = palettes[index];
  document.querySelector('h1').textContent = name;
  row.replaceChildren();

  for (const hex of colors) {
    const tile = document.createElement('span');
    tile.textContent = '#' + hex;
    tile.style.setProperty('--paint', '#' + hex);
    row.append(tile);
  }
}

document.querySelector('button').onclick = () => {
  index = (index + 1) % palettes.length;
  paint();
};

paint();`
});
