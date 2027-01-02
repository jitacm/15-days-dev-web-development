"use strict";
(() => {
    const audio = Studio.audio;
    let frame;

    function tick() {
        const now = audio.position();
        const duration = audio.buffer?.duration || 0;

        el('elapsed').textContent = clock(now);
        el('timeline').setAttribute('aria-valuenow', String(now));
        el('timeline').setAttribute('aria-valuetext', clock(now));

        Studio.wave.progress(duration ? now / duration : 0);

        if (audio.state === 'Playing') {
            frame = requestAnimationFrame(tick);
        }
    }

    function action(id, icon, label) {
        el(id).setAttribute('aria-label', label);
        el(id).title = label;
        el(id).querySelector('img').src = 'assets/icons/' + icon + '.svg';
    }

    function showLoop() {
        const hasBuffer = !!audio.buffer;
        const hasA = audio.loopA !== null;
        const hasB = audio.loopB !== null;
        const valid = hasA && hasB && audio.loopB - audio.loopA >= 0.1;

        el('set-a').disabled = !hasBuffer;
        el('set-b').disabled = !hasBuffer || !hasA;
        el('loop-toggle').disabled = !valid;
        el('loop-clear').disabled = !hasA && !hasB;

        el('loop-a-time').textContent = hasA ? clock(audio.loopA) : '--:--.---';
        el('loop-b-time').textContent = hasB ? clock(audio.loopB) : '--:--.---';

        el('loop-toggle').textContent = audio.loopEnabled
            ? 'Disable Loop'
            : 'Enable Loop';

        el('loop-toggle').setAttribute(
            'aria-pressed',
            String(audio.loopEnabled)
        );
    }

    Studio.refresh = () => {
        cancelAnimationFrame(frame);

        const active = ['Playing', 'Starting'].includes(audio.state);

        el('state').textContent = audio.state;

        for (const id of ['play', 'restart', 'stop', 'mute', 'volume', 'remove']) {
            el(id).disabled = !audio.buffer;
        }

        action(
            'play',
            active ? 'pause' : 'play',
            active ? 'Pause' : 'Play'
        );

        const duration = audio.buffer?.duration || 0;

        el('total').textContent = clock(duration);
        el('timeline').setAttribute('aria-valuemax', String(duration));

        showLoop();
        Studio.wave.loopMarkers(audio.loopA, audio.loopB, duration);
        tick();
    };

    el('play').onclick = () => {
        ['Playing', 'Starting'].includes(audio.state)
            ? audio.pause()
            : audio.play();
    };

    el('restart').onclick = () => audio.play(0);
    el('stop').onclick = () => audio.stop();

    el('set-a').onclick = () => {
        audio.setLoopPoint('A');
    };

    el('set-b').onclick = () => {
        audio.setLoopPoint('B');
    };

    el('loop-toggle').onclick = () => {
        audio.toggleLoop();
    };

    el('loop-clear').onclick = () => {
        audio.clearLoop();
    };

    function showVolume() {
        action(
            'mute',
            audio.muted ? 'muted' : 'speaker',
            audio.muted ? 'Unmute' : 'Mute'
        );

        el('level').textContent = audio.muted
            ? 'Muted'
            : el('volume').value + '%';
    }

    el('volume').oninput = () => {
        audio.muted = false;
        showVolume();
    };

    el('mute').onclick = () => {
        audio.muted = !audio.muted;
        showVolume();
    };
})();
