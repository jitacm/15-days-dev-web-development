"use strict";
// Clip calculations without page access, so they can be tested outside the browser.
Studio.wav = (() => {
    const shortest = 0.01;

    // Accepts "75.5", "1:15.5" or "01:15.500". Returns null for anything else.
    function parse(text) {
        const match = /^\s*(?:(\d+):)?(\d+(?:\.\d*)?|\.\d+)\s*$/.exec(text);
        if (!match || (match[1] && Number(match[2]) >= 60)) return null;
        return Number(match[1] || 0) * 60 + Number(match[2]);
    }

    // Orders and limits a range. Returns null when it is too short to hear.
    function range(a, b, duration) {
        const start = Math.max(0, Math.min(a, b));
        const end = Math.min(duration, Math.max(a, b));
        return end - start >= shortest ? {
            start,
            end
        } : null;
    }

    // Copies whole frames: inclusive at the start, exclusive at the end.
    function slice(buffer, start, end, fade = 0) {
        const first = Math.round(start * buffer.sampleRate);
        const last = Math.min(buffer.length, Math.round(end * buffer.sampleRate));
        const channels = Array.from({
            length: buffer.numberOfChannels
        }, (_, i) => buffer.getChannelData(i).slice(first, last));
        const length = last - first;
        const ramp = Math.min(Math.floor(length / 2), Math.round(fade * buffer.sampleRate));
        for (const samples of channels) {
            for (let i = 0; i < ramp; i++) {
                samples[i] *= i / ramp;
                samples[length - 1 - i] *= i / ramp;
            }
        }
        return channels;
    }

    const size = (frames, channels) => 44 + frames * channels * 2;

    // Builds a 16-bit PCM WAV file. Samples beyond full scale are limited, not wrapped.
    function encode(channels, sampleRate) {
        const frames = channels[0].length;
        const block = channels.length * 2;
        const bytes = new ArrayBuffer(size(frames, channels.length));
        const view = new DataView(bytes);
        const text = (at, value) => {
            for (let i = 0; i < value.length; i++) view.setUint8(at + i, value.charCodeAt(i));
        };
        text(0, 'RIFF');
        view.setUint32(4, bytes.byteLength - 8, true);
        text(8, 'WAVEfmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, channels.length, true);
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, sampleRate * block, true);
        view.setUint16(32, block, true);
        view.setUint16(34, 16, true);
        text(36, 'data');
        view.setUint32(40, frames * block, true);
        let at = 44;
        for (let i = 0; i < frames; i++) {
            for (const samples of channels) {
                const value = Math.max(-1, Math.min(1, samples[i]));
                view.setInt16(at, Math.round(value < 0 ? value * 32768 : value * 32767), true);
                at += 2;
            }
        }
        return bytes;
    }

    // "Talk.final.mp3" from 1:05 becomes "Talk.final-clip-01m05.000s.wav".
    function name(source, start) {
        const base = source.replace(/\.[^.]*$/, '').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_') || 'recording';
        return base + '-clip-' + clock(start).replace(':', 'm') + 's.wav';
    }
    return {
        parse,
        range,
        slice,
        size,
        encode,
        name
    };
})();
