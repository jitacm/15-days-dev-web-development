"use strict";
Studio.clip = (() => {
    const audio = Studio.audio;
    const wav = Studio.wav;
    const timeline = el('timeline');
    const fadeSeconds = 0.01;
    const dragPixels = 5;
    let selection = null,
        drag = null,
        dragged = false;

    function bytes(count) {
        return count < 1e6 ? Math.ceil(count / 1000) + ' kB' : (count / 1e6).toFixed(1) + ' MB';
    }

    function show() {
        const data = audio.buffer;
        for (const id of ['clipStart', 'clipEnd', 'markStart', 'markEnd', 'clipFade']) el(id).disabled = !data;
        for (const id of ['clipPlay', 'clipExport', 'clipClear']) el(id).disabled = !selection;
        el('clipStart').value = selection ? clock(selection.start) : '';
        el('clipEnd').value = selection ? clock(selection.end) : '';
        el('region').hidden = !selection;
        if (!selection) {
            el('clipInfo').textContent = data ? 'Drag across the waveform or enter times' : 'Import a recording to select a passage';
            return;
        }
        const {
            start,
            end
        } = selection;
        el('region').style.left = start / data.duration * 100 + '%';
        el('region').style.width = (end - start) / data.duration * 100 + '%';
        const frames = Math.round((end - start) * data.sampleRate);
        el('clipInfo').textContent = clock(end - start) + ' selected · WAV about ' + bytes(wav.size(frames, data.numberOfChannels));
    }

    function select(a, b) {
        selection = wav.range(a, b, audio.buffer.duration);
        show();
    }

    function clear() {
        selection = null;
        drag = null;
        show();
    }

    function typed() {
        const start = wav.parse(el('clipStart').value || '0');
        const end = wav.parse(el('clipEnd').value || String(audio.buffer.duration));
        if (start === null || end === null) {
            message('Enter a time such as 1:05.250 or 65.25.');
            return show();
        }
        if (!wav.range(start, end, audio.buffer.duration) || start > end) {
            message('The end must be after the start and inside the recording.');
            return show();
        }
        message();
        select(start, end);
    }

    // Marking an edge past the other one starts a new passage from or to that point.
    function mark(edge) {
        const now = audio.position();
        const duration = audio.buffer.duration;
        message();
        if (edge === 'start') select(now, selection && selection.end > now ? selection.end : duration);
        else select(selection && selection.start < now ? selection.start : 0, now);
        if (!selection) message(edge === 'start' ? 'Move the playhead before the end first.' : 'Move the playhead past the start first.');
    }

    function save() {
        const data = audio.buffer;
        const channels = wav.slice(data, selection.start, selection.end, el('clipFade').checked ? fadeSeconds : 0);
        const url = URL.createObjectURL(new Blob([wav.encode(channels, data.sampleRate)], {
            type: 'audio/wav'
        }));
        const link = document.createElement('a');
        link.href = url;
        link.download = wav.name(el('name').textContent, selection.start);
        link.click();
        // Leave the browser time to start the download before the clip is released.
        setTimeout(() => URL.revokeObjectURL(url), 10000);
        el('clipInfo').textContent = 'Exported ' + link.download;
    }

    function seconds(event) {
        const rect = timeline.getBoundingClientRect();
        return Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)) * audio.buffer.duration;
    }
    timeline.addEventListener('pointerdown', event => {
        dragged = false;
        if (!audio.buffer || !event.isPrimary || event.button !== 0) return;
        drag = {
            pointer: event.pointerId,
            x: event.clientX,
            from: seconds(event)
        };
    });
    timeline.addEventListener('pointermove', event => {
        if (!drag || event.pointerId !== drag.pointer) return;
        if (!dragged && Math.abs(event.clientX - drag.x) < dragPixels) return;
        if (!dragged) timeline.setPointerCapture(event.pointerId);
        dragged = true;
        select(drag.from, seconds(event));
    });
    for (const type of ['pointerup', 'pointercancel']) timeline.addEventListener(type, () => drag = null);
    // A drag ends with a click. Stop it here so the playhead stays where it was.
    el('drop').addEventListener('click', event => {
        if (!dragged) return;
        dragged = false;
        event.stopPropagation();
    }, true);

    el('clipStart').onchange = el('clipEnd').onchange = typed;
    el('markStart').onclick = () => mark('start');
    el('markEnd').onclick = () => mark('end');
    el('clipPlay').onclick = () => audio.play(selection.start, selection.end);
    el('clipExport').onclick = save;
    el('clipClear').onclick = clear;
    window.addEventListener('recordingchange', clear);
    show();
})();
