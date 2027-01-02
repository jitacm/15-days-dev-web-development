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
        if (audio.state === 'Playing') frame = requestAnimationFrame(tick);
    }

    function action(id, icon, label) {
        el(id).setAttribute('aria-label', label);
        el(id).title = label;
        el(id).querySelector('img').src = 'assets/icons/' + icon + '.svg';
    }
    Studio.refresh = () => {
        cancelAnimationFrame(frame);
        const active = ['Playing', 'Starting'].includes(audio.state);
        el('state').textContent = audio.state;
        for (const id of ['play', 'restart', 'stop', 'mute', 'volume', 'remove']) el(id).disabled = !audio.buffer;
        action('play', active ? 'pause' : 'play', active ? 'Pause' : 'Play');
        const duration = audio.buffer?.duration || 0;
        el('total').textContent = clock(duration);
        el('timeline').setAttribute('aria-valuemax', String(duration));
        tick();
    };
    el('play').onclick = () => ['Playing', 'Starting'].includes(audio.state) ? audio.pause() : audio.play();
    el('restart').onclick = () => audio.play(0);
    el('stop').onclick = audio.stop;

    function showVolume() {
        action('mute', audio.muted ? 'muted' : 'speaker', audio.muted ? 'Unmute' : 'Mute');
        el('level').textContent = audio.muted ? 'Muted' : el('volume').value + '%';
    }
    el('volume').oninput = () => {
        audio.muted = false;
        showVolume()
    };
    el('mute').onclick = () => {
        audio.muted = !audio.muted;
        showVolume()
    };
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (event) => {
        const target = event.target;

        // Avoid shortcuts while typing or using form controls
        if (
            target.isContentEditable ||
            ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(target.tagName)
        ) return;

        if (event.ctrlKey || event.altKey || event.metaKey) return;

        const key = event.key.toLowerCase();

        if (key === ' ' && audio.buffer) {
            event.preventDefault();

            if (['Playing', 'Starting'].includes(audio.state)) {
                audio.pause();
            } else {
                audio.play();
            }
        }

        if (key === 'm' && audio.buffer) {
            audio.muted = !audio.muted;
            showVolume();
        }

        if (key === 'r' && audio.buffer) {
            audio.play(0);
        }

        if (key === 's' && audio.buffer) {
            audio.stop();
        }
    });

})();
