'use strict';

// Group by the exact X label. The mean uses only complete pairs.
function summarize(rows, x, y) {
  const groups = new Map();
  let skipped = 0;
  for (const row of rows) {
    if (!row[x] || !numeric(row[y])) {
      skipped++;
      continue;
    }
    const group = groups.get(row[x]) || { mean: 0, count: 0 };
    const value = Number(row[y]);
    group.count++;
    // Weighted online mean avoids overflowing a sum of otherwise finite values.
    group.mean = group.mean * ((group.count - 1) / group.count) + value / group.count;
    groups.set(row[x], group);
  }
  const bars = Array.from(groups, ([label, group]) =>
    ({ label, value: group.mean }));
  return { bars, skipped };
}

function shortText(ctx, text, width) {
  let result = text.slice(0, 100);
  while (result && ctx.measureText(result + '…').width > width) result = result.slice(0, -1);
  return result.length < text.length ? result + '…' : result;
}

function axisNumber(value) {
  if (!value) return '0';
  if (Math.abs(value) < 0.01 || Math.abs(value) >= 1000000) return value.toExponential(2);
  return Number(value.toPrecision(4)).toLocaleString('en-US', { maximumFractionDigits: 5 });
}

// Normalize the domain before subtracting so opposite extreme finite values do not overflow.
function chartDomain(values) {
  // Avoid spreading large datasets into Math.min/Math.max argument lists.
  let scale = 1;
  for (const value of values) scale = Math.max(scale, Math.abs(value));

  let low = 0;
  let high = 0;
  for (const value of values) {
    const normalized = value / scale;
    low = Math.min(low, normalized);
    high = Math.max(high, normalized);
  }
  if (high === low) high = 1;
  return { scale, low, high, range: high - low };
}

function drawBars(canvas, bars, xName, yName) {
  const width = Math.max(320, canvas.parentElement.clientWidth, 112 + bars.length * 96);
  const height = 352;
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  canvas.style.width = width + 'px';
  canvas.style.height = height + 'px';
  const ctx = canvas.getContext('2d');
  ctx.scale(ratio, ratio);
  const left = 96, right = width - 16, top = 24, bottom = height - 72;
  const domain = chartDomain(bars.map(bar => bar.value));
  const yAt = n => bottom - ((n / domain.scale - domain.low) / domain.range) * (bottom - top);
  const zero = yAt(0);
  const slot = (right - left) / bars.length;
  const barWidth = Math.min(72, slot * 0.58);

  ctx.font = '12px system-ui';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#475569';
  for (let i = 0; i <= 5; i++) {
    const value = domain.scale * (domain.low + domain.range * (i / 5));
    const y = yAt(value);
    ctx.strokeStyle = '#E2E8F0';
    ctx.beginPath();
    ctx.moveTo(left, y);
    ctx.lineTo(right, y);
    ctx.stroke();
    ctx.fillText(axisNumber(value), left - 8, y + 4, 62);
  }
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(left, zero, right - left, 1);
  ctx.textAlign = 'center';
  const colors = ['#2563eb', '#0d9488', '#8b5cf6', '#f59e0b'];
  bars.forEach((bar, index) => {
    const x = left + slot * (index + 0.5);
    const y = yAt(bar.value);
    ctx.fillStyle = colors[index % colors.length];
    ctx.fillRect(x - barWidth / 2, Math.min(y, zero), barWidth, Math.abs(y - zero));
    ctx.fillStyle = '#334155';
    ctx.fillText(shortText(ctx, bar.label, slot - 10), x, bottom + 22);
  });
  ctx.font = '600 13px system-ui';
  ctx.fillStyle = '#0f172a';
  ctx.fillText(shortText(ctx, xName, right - left), (left + right) / 2, height - 14);
  ctx.save();
  ctx.translate(16, (top + bottom) / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText(shortText(ctx, 'Mean ' + yName, bottom - top), 0, 0);
  ctx.restore();
}

function setupChart(data, stats) {
  const x = get('x');
  const y = get('y');
  const canvas = get('chart');
  const note = get('note');
  const generate = get('generate');
  let redraw = null;

  function empty(text) {
    redraw = null;
    canvas.hidden = true;
    note.textContent = text;
  }
  data.headers.forEach((name, index) => {
    x.add(new Option(name, index));
    if (stats.numbers.includes(index)) y.add(new Option(name, index));
  });
  if (!stats.numbers.length) {
    x.disabled = y.disabled = generate.disabled = true;
    empty('No numerical columns. Use a column containing only numbers and blank cells.');
    return;
  }
  const preferred = data.headers.indexOf('Energy_Source');
  x.selectedIndex = preferred >= 0 ? preferred : Math.max(0,
    data.headers.findIndex((_, i) => !stats.numbers.includes(i)));

  function render() {
    const a = Number(x.value), b = Number(y.value);
    const { bars, skipped } = summarize(data.rows, a, b);
    if (!bars.length) return empty('No complete pairs for these columns.');
    const visible = bars.slice(0, 24);
    const values = visible.map(bar => bar.value);
    const domain = chartDomain(values);
    if (!Number.isFinite(domain.range) || domain.range === 0) return empty('These numbers exceed the chart range. Select another measure.');
    canvas.hidden = false;
    canvas.parentElement.scrollLeft = 0;
    note.textContent = 'Mean by category · ' + visible.length + ' of ' + bars.length +
      ' groups in file order · ' + skipped + ' incomplete rows skipped';
    canvas.setAttribute('aria-label', 'Mean ' + data.headers[b] + ' by ' + data.headers[a] +
      '. ' + visible.map(bar => bar.label + ' ' + axisNumber(bar.value)).join(', '));
    redraw = () => drawBars(canvas, visible, data.headers[a], data.headers[b]);
    redraw();
  }

  x.onchange = y.onchange = () => empty('Press Generate chart to display these columns.');
  generate.onclick = render;
  new ResizeObserver(() => { if (redraw) redraw(); }).observe(canvas.parentElement);
  render();
}
