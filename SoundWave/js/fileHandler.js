"use strict";
Studio.files = (() => {
    const audio = Studio.audio;
    let busy = false;

    function metadata(file, data) {
        const format = file ? file.name.split('.').pop().toUpperCase() : '—';
        const values = {
            current: file?.name || 'No recording loaded',
            name: file?.name || 'No file selected',
            format,
            size: file ? file.size.toLocaleString('en-US') + ' B' : '—',
            duration: data ? clock(data.duration) : '—',
            rate: data ? data.sampleRate.toLocaleString('en-US') + ' Hz' : '—',
            channels: data ? String(data.numberOfChannels) : '—',
            decoder: data ? 'Decoded' : 'Waiting',
            peak: '—',
            rms: '—',
            info: data ? format + '  ·  ' + data.sampleRate + ' Hz  ·  ' + data.numberOfChannels + ' ch' : 'No audio loaded',
            hint: data ? 'Click or tap to seek' : 'No audio'
        };
        for (const [id, value] of Object.entries(values)) el(id).textContent = value;
        el('empty').hidden = !!data;
        el('timeline').hidden = !data;
    }

    function toDbfs(value) {
        return value > 0
            ? (20 * Math.log10(value)).toFixed(1) + ' dBFS'
            : '-∞ dBFS';
    }

    function analyze(buffer) {
        let peak = 0;
        let sumSquares = 0;
        let sampleCount = 0;

        for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
            const samples = buffer.getChannelData(channel);

            for (let i = 0; i < samples.length; i++) {
                const value = Math.abs(samples[i]);
                peak = Math.max(peak, value);
                sumSquares += samples[i] * samples[i];
                sampleCount++;
            }
        }

        const rms = Math.sqrt(sumSquares / sampleCount);

        el('peak').textContent = toDbfs(peak);
        el('rms').textContent = toDbfs(rms);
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
            analyze(buffer);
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
