"use strict";
Studio.audio = (() => {
    let context, gain, source, buffer = null,
        offset = 0,
        started = 0,
        limit = 0,
        muted = false;
    let state = 'Idle',
        version = 0;

    function prepare() {
        if (context) return context;
        const AudioEngine = window.AudioContext || window.webkitAudioContext;
        if (!AudioEngine) throw Error('Web Audio is unavailable in this browser.');
        context = new AudioEngine();
        gain = context.createGain();
        gain.connect(context.destination);
        volume();
        return context;
    }

    function volume() {
        if (gain) gain.gain.value = muted ? 0 : Number(el('volume').value) / 100;
    }

    function position() {
        if (!source) return offset;
        return Math.min(limit, offset + context.currentTime - started);
    }
    // A source can only be started once. Detach its callback before replacing it.
    function detach() {
        version++;
        if (!source) return;
        source.onended = null;
        source.stop();
        source.disconnect();
        source = null;
    }

    function load(next) {
        detach();
        buffer = next;
        offset = 0;
        state = buffer ? 'Ready' : 'Idle';
        Studio.refresh();
        window.dispatchEvent(new Event('recordingchange'));
    }
    // Plays to the end of the recording unless an earlier end is given.
    async function play(start = offset, end = Infinity) {
        if (!buffer) return;
        detach();
        offset = start >= buffer.duration ? 0 : start;
        limit = Math.min(end, buffer.duration);
        const ticket = version;
        state = 'Starting';
        Studio.refresh();
        try {
            if (context.state !== 'running') await context.resume();
            if (ticket !== version) return;
            source = context.createBufferSource();
            source.buffer = buffer;
            source.connect(gain);
            source.onended = () => {
                if (ticket !== version || !source) return;
                source.disconnect();
                source = null;
                offset = limit;
                state = limit < buffer.duration ? 'Paused' : 'Ended';
                Studio.refresh();
            };
            started = context.currentTime;
            source.start(started, offset, limit - offset);
            state = 'Playing';
        } catch {
            if (ticket !== version) return;
            detach();
            state = 'Paused';
            message('Playback could not start. Check your audio output and browser permissions.');
        }
        Studio.refresh();
    }

    function pause() {
        offset = position();
        detach();
        state = 'Paused';
        Studio.refresh();
    }

    function stop() {
        detach();
        offset = 0;
        state = 'Stopped';
        Studio.refresh();
    }

    function seek(seconds) {
        if (!buffer) return;
        const next = Math.max(0, Math.min(buffer.duration, seconds));
        if ((source || state === 'Starting') && next < buffer.duration) {
            // Moving ahead inside a passage still stops at its end. Any other move plays on.
            return play(next, next >= position() && next < limit ? limit : Infinity);
        }
        detach();
        offset = next;
        state = offset === buffer.duration ? 'Ended' : 'Paused';
        Studio.refresh();
    }

    function release() {
        load(null);
        if (gain) gain.disconnect();
        if (context && context.state !== 'closed') context.close().catch(() => {});
        context = gain = null;
    }
    return {
        prepare,
        load,
        play,
        pause,
        stop,
        seek,
        release,
        position,
        volume,
        get buffer() {
            return buffer
        },
        get state() {
            return state
        },
        get muted() {
            return muted
        },
        set muted(value) {
            muted = value;
            volume()
        }
    };
})();
