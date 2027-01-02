"use strict";
(() => {
    const audio = Studio.audio;
    const gaps = Studio.gaps;
    const longestList = 200;
    let levels = null,
        found = [],
        revision = 0,
        timer;

    const duration = () => audio.buffer.duration;

    function jump(gap) {
        audio.seek(gaps.landing(gap, duration()));
    }

    function step(direction) {
        const spot = gaps.neighbour(found, audio.position(), direction, duration());
        if (spot !== null) audio.seek(spot);
    }

    function band(gap) {
        const node = document.createElement('div');
        node.style.left = gap.start / duration() * 100 + '%';
        node.style.width = (gap.end - gap.start) / duration() * 100 + '%';
        return node;
    }

    function row(gap) {
        const item = document.createElement('li');
        const button = document.createElement('button');
        const times = document.createElement('span');
        const length = document.createElement('span');
        times.textContent = clock(gap.start) + ' – ' + clock(gap.end);
        length.textContent = (gap.end - gap.start).toFixed(2) + ' s';
        button.append(times, length);
        button.title = gap.end >= duration() ? 'Go to where sound stops' : 'Go to just before sound returns';
        button.onclick = () => jump(gap);
        item.append(button);
        return item;
    }

    function summary() {
        if (!audio.buffer) return 'Import a recording to look for quiet gaps';
        if (!levels) return 'Measuring…';
        if (!found.length) return 'No quiet gaps at this setting';
        const quiet = gaps.total(found);
        const share = Math.round(quiet / duration() * 100);
        const first = found[0];
        let text = found.length + (found.length === 1 ? ' gap, ' : ' gaps, ') + quiet.toFixed(1) + ' s (' + share + '% of the recording)';
        if (first.start === 0 && first.end < duration()) text += '. Sound begins at ' + clock(first.end);
        if (found.length > longestList) text += '. Showing the first ' + longestList;
        return text;
    }

    function show() {
        const ready = !!audio.buffer && !!levels;
        for (const id of ['gapLevel', 'gapLength', 'gapSkip']) el(id).disabled = !ready;
        for (const id of ['gapPrevious', 'gapNext']) el(id).disabled = !found.length;
        el('gapLevelValue').textContent = '−' + Math.abs(el('gapLevel').value) + ' dB';
        el('gapLengthValue').textContent = Number(el('gapLength').value).toFixed(1) + ' s';
        el('gapSummary').textContent = summary();
        el('gapList').replaceChildren(...found.slice(0, longestList).map(row));
        el('gapBands').replaceChildren(...found.slice(0, longestList).map(band));
    }

    function search() {
        found = levels ? gaps.find(levels, Number(el('gapLevel').value), Number(el('gapLength').value), duration()) : [];
        show();
    }

    // Levels are measured once per recording, in batches, so long files do not freeze the page.
    function measure() {
        const token = ++revision;
        const data = audio.buffer;
        levels = null;
        found = [];
        show();
        if (!data) return;
        const channels = Array.from({
            length: data.numberOfChannels
        }, (_, i) => data.getChannelData(i));
        const count = Math.ceil(data.duration / gaps.blockSeconds - 1e-6);
        const result = new Float32Array(Math.max(1, count));
        let block = 0;

        function batch() {
            if (token !== revision) return;
            const deadline = performance.now() + 9;
            while (block < result.length) {
                const first = Math.min(data.length - 1, Math.round(block * gaps.blockSeconds * data.sampleRate));
                const end = Math.min(data.length, Math.round((block + 1) * gaps.blockSeconds * data.sampleRate));
                result[block++] = gaps.level(channels, first, Math.max(first + 1, end));
                if (block % 16 === 0 && performance.now() > deadline) break;
            }
            if (block < result.length) return setTimeout(batch);
            levels = result;
            search();
        }
        batch();
    }

    // A timer keeps working in a background tab, where animation frames stop.
    function watch() {
        clearInterval(timer);
        if (!el('gapSkip').checked) return;
        timer = setInterval(() => {
            if (audio.state !== 'Playing') return;
            const next = gaps.skip(found, audio.position(), duration());
            if (next !== null) audio.seek(next);
        }, 50);
    }
    el('gapLevel').oninput = el('gapLength').oninput = search;
    el('gapPrevious').onclick = () => step(-1);
    el('gapNext').onclick = () => step(1);
    el('gapSkip').onchange = watch;
    window.addEventListener('recordingchange', measure);
    show();
})();
