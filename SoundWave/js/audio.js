"use strict";
Studio.audio = (() => {
    let context, gain, source, buffer = null,
        offset = 0,
        started = 0,
        playbackRate = 1,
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
        return Math.min(
            buffer.duration,
            offset + (context.currentTime - started) * playbackRate
        );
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
    }
    async function play(start = offset) {
        if (!buffer) return;
        detach();
        offset = start >= buffer.duration ? 0 : start;
        const ticket = version;
        state = 'Starting';
        Studio.refresh();
        try {
            if (context.state !== 'running') await context.resume();
            if (ticket !== version) return;
            source = context.createBufferSource();
            source.buffer = buffer;
            source.playbackRate.value = playbackRate;
            source.connect(gain);
            source.onended = () => {
                if (ticket !== version || !source) return;
                source.disconnect();
                source = null;
                offset = buffer.duration;
                state = 'Ended';
                Studio.refresh();
            };
            started = context.currentTime;
            source.start(started, offset);
            state = 'Playing';
        } catch {
            if (ticket !== version) return;
            detach();
            state = 'Paused';
            message('Playback could not start. Check your audio output and browser permissions.');
        }
        Studio.refresh();
    }

    function setPlaybackRate(rate) {
        const supportedRates = [0.5, 0.75, 1, 1.25, 1.5, 2];

        if (!supportedRates.includes(rate) || rate === playbackRate) return;

        const wasPlaying = state === 'Playing' || state === 'Starting';
        const current = position();

        playbackRate = rate;

        if (wasPlaying && current < buffer.duration) {
            return play(current);
        }

        if (wasPlaying) {
            detach();
            offset = buffer.duration;
            state = 'Ended';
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
        if ((source || state === 'Starting') && next < buffer.duration) return play(next);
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
        setPlaybackRate,
        pause,
        stop,
        seek,
        release,
        position,
        volume,
        get buffer() {
            return buffer
        },
        get playbackRate() {
            return playbackRate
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
