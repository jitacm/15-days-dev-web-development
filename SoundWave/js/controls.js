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
    // Keyboard shortcut: Space = Play/Pause
  document.addEventListener('keydown', (e) => {
    if (e.code !== 'Space' || !audio.buffer) return;
    if (e.target.closest('button, input, select, textarea')) return;
    e.preventDefault();
    ['Playing', 'Starting'].includes(audio.state) ? audio.pause() : audio.play();
  });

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
})();
