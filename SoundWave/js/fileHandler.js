"use strict";
Studio.files = (() => {
    const audio = Studio.audio;
    let busy = false;

    function analyzeClipping(buffer) {
        const threshold = 0.999;
        const channelCounts = [];
        let total = 0;

        for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
            const samples = buffer.getChannelData(channel);
            let count = 0;

            for (let i = 0; i < samples.length; i++) {
                if (Math.abs(samples[i]) >= threshold) {
                    count++;
                }
            }

            channelCounts.push(count);
            total += count;
        }

        return { total, channelCounts };
    }

    function metadata(file, data) {
        const format = file ? file.name.split('.').pop().toUpperCase() : '—';
        const clipping = data ? analyzeClipping(data) : null;
        const clippingDetails = clipping
            ? clipping.channelCounts.map((count, index) =>
                `Ch ${index + 1}: ${count.toLocaleString('en-US')}`
              ).join(' · ')
            : '—';
        const values = {
            current: file?.name || 'No recording loaded',
            name: file?.name || 'No file selected',
            format,
            size: file ? file.size.toLocaleString('en-US') + ' B' : '—',
            duration: data ? clock(data.duration) : '—',
            rate: data ? data.sampleRate.toLocaleString('en-US') + ' Hz' : '—',
            channels: data ? String(data.numberOfChannels) : '—',
            'clipping-status': clipping
                ? (clipping.total > 0 ? 'Potential clipping detected' : 'No potential clipping detected')
                : 'Waiting',
            'clipping-count': clipping
                ? `Total: ${clipping.total.toLocaleString('en-US')} · ${clippingDetails}`
                : '—',
            decoder: data ? 'Decoded' : 'Waiting',
            info: data ? format + '  ·  ' + data.sampleRate + ' Hz  ·  ' + data.numberOfChannels + ' ch' : 'No audio loaded',
            hint: data ? 'Click or tap to seek' : 'No audio'
        };
        for (const [id, value] of Object.entries(values)) el(id).textContent = value;
        el('clipping-status').classList.toggle(
            'warning',
            !!clipping && clipping.total > 0
        );
        el('empty').hidden = !!data;
        el('timeline').hidden = !data;
    }

    function remove() {
        Studio.wave.clear();
        audio.release();
        metadata(null, null);
        message();
        setStatus('Idle');
    }
    async function open(files) {
        if (busy || !files.length) return;
        const file = files[0];
        if (files.length !== 1) return message('Import a single recording at a time.');
        if (!/\.(wav|mp3|m4a|aac|flac|ogg|opus|webm)$/i.test(file.name)) return message('Unsupported extension. Try WAV, MP3, M4A, AAC, FLAC, OGG, OPUS or WEBM.');
        if (!file.size) return message('The selected file is empty.');
        remove();
        busy = true;
        metadata(file, null);
        el('decoder').textContent = 'Reading';
        setStatus('Reading…');
        el('import').disabled = el('browse').disabled = true;
        el('drop').setAttribute('aria-busy', 'true');
        try {
            const context = audio.prepare();
            const bytes = await file.arrayBuffer();
            setStatus('Decoding…');
            el('decoder').textContent = 'Decoding';
            const buffer = await context.decodeAudioData(bytes);
            if (!buffer.length) throw Error();
            metadata(file, buffer);
            audio.load(buffer);
            Studio.wave.draw();
            setStatus('Decoded');
        } catch {
            remove();
            el('decoder').textContent = 'Failed';
            setStatus('Import failed');
            message('Could not read or decode this recording. Check the file and browser codec support, or try a shorter PCM WAV.');
        } finally {
            busy = false;
            el('import').disabled = el('browse').disabled = false;
            el('drop').setAttribute('aria-busy', 'false');
        }
    }
    return {
        open,
        remove
    };
})();
