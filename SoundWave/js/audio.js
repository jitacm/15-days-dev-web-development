"use strict";
Studio.audio = (() => {
    let context, gain, source, buffer = null,
        offset = 0,
        started = 0,
        muted = false;

    let state = 'Idle',
        version = 0,
        loopA = null,
        loopB = null,
        loopEnabled = false;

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
        if (gain) {
            gain.gain.value = muted ? 0 : Number(el('volume').value) / 100;
        }
    }

    function loopValid() {
        return loopA !== null &&
            loopB !== null &&
            loopB - loopA >= 0.1;
    }

    function position() {
        if (!source) return offset;

        const elapsed = offset + context.currentTime - started;

        if (loopEnabled && loopValid() && elapsed >= loopB) {
            return loopA + ((elapsed - loopA) % (loopB - loopA));
        }

        return Math.min(buffer.duration, elapsed);
    }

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
        loopA = null;
        loopB = null;
        loopEnabled = false;

        state = buffer ? 'Ready' : 'Idle';

        Studio.refresh();
    }

    async function play(start = offset) {
        if (!buffer) return;

        detach();

        if (loopEnabled && loopValid()) {
            offset = start >= loopA && start < loopB
                ? start
                : loopA;
        } else {
            offset = start >= buffer.duration
                ? 0
                : Math.max(0, start);
        }

        const ticket = version;

        state = 'Starting';
        Studio.refresh();

        try {
            if (context.state !== 'running') {
                await context.resume();
            }

            if (ticket !== version) return;

            source = context.createBufferSource();
            source.buffer = buffer;

            if (loopEnabled && loopValid()) {
                source.loop = true;
                source.loopStart = loopA;
                source.loopEnd = loopB;
            }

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

        let next = Math.max(0, Math.min(buffer.duration, seconds));

        if (loopEnabled && loopValid()) {
            if (next < loopA || next >= loopB) {
                next = loopA;
            }
        }

        if ((source || state === 'Starting') && next < buffer.duration) {
            return play(next);
        }

        detach();

        offset = next;
        state = offset === buffer.duration ? 'Ended' : 'Paused';

        Studio.refresh();
    }

    function setLoopPoint(point) {
        if (!buffer) return false;

        const wasPlaying = !!source || state === 'Starting';
        const time = position();

        if (point === 'A') {
            if (time > buffer.duration - 0.1) {
                message('Point A must be at least 0.1 seconds before the end of the recording.');
                return false;
            }

            loopA = time;

            if (loopB !== null && loopB - loopA < 0.1) {
                loopB = null;
            }
        } else {
            if (loopA === null || time - loopA < 0.1) {
                message('Set point A first. Point B must be at least 0.1 seconds after A.');
                return false;
            }

            loopB = time;
        }

        loopEnabled = false;
        message('');

        if (wasPlaying) {
            play(time);
        } else {
            Studio.refresh();
        }

        return true;
    }

    function toggleLoop() {
        if (!loopEnabled && !loopValid()) {
            message('Set valid A and B points before enabling the loop.');
            return;
        }

        const wasPlaying = !!source || state === 'Starting';
        const current = position();

        loopEnabled = !loopEnabled;
        message('');

        if (wasPlaying) {
            const next = loopEnabled &&
                (current < loopA || current >= loopB)
                ? loopA
                : current;

            play(next);
        } else {
            if (loopEnabled && (offset < loopA || offset >= loopB)) {
                offset = loopA;
            }

            Studio.refresh();
        }
    }

    function clearLoop() {
        const wasPlaying = !!source || state === 'Starting';
        const current = position();

        loopEnabled = false;
        loopA = null;
        loopB = null;

        message('');

        if (wasPlaying) {
            play(current);
        } else {
            Studio.refresh();
        }
    }

    function release() {
        load(null);

        if (gain) gain.disconnect();

        if (context && context.state !== 'closed') {
            context.close().catch(() => {});
        }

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
        setLoopPoint,
        toggleLoop,
        clearLoop,

        get loopA() {
            return loopA;
        },

        get loopB() {
            return loopB;
        },

        get loopEnabled() {
            return loopEnabled;
        },

        get buffer() {
            return buffer;
        },

        get state() {
            return state;
        },

        get muted() {
            return muted;
        },

        set muted(value) {
            muted = value;
            volume();
        }
    };
})();
