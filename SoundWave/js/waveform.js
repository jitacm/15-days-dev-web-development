"use strict";
Studio.wave = (() => {
    const timeline = el('timeline');
    const colors = getComputedStyle(document.documentElement);
    const color = name => colors.getPropertyValue('--' + name).trim();
    let revision = 0;

    function clear() {
        revision++;
        timeline.hidden = true;
        el('hover').hidden = true;
        for (const id of ['wave', 'played']) el(id).width = 1;
    }

    function draw() {
        const data = Studio.audio.buffer;
        if (!data || timeline.hidden) return;
        const token = ++revision;
        const {
            width,
            height
        } = timeline.getBoundingClientRect();
        if (!width || !height) return;
        const ratio = window.devicePixelRatio || 1;
        const columns = Math.max(1, Math.round(width * ratio));
        const layers = ['wave', 'played'].map(id => {
            const canvas = el(id);
            canvas.width = columns;
            canvas.height = Math.round(height * ratio);
            const ctx = canvas.getContext('2d');
            ctx.scale(columns / width, canvas.height / height);
            return ctx;
        });
        const mid = (height + 32) / 2;
        const radius = (height - 44) / 2;
        const divisions = Math.max(1, Math.floor(width / 106));
        for (const ctx of layers) {
            ctx.fillStyle = color('bg');
            ctx.fillRect(0, 0, width, height);
            ctx.fillStyle = color('border');
            ctx.fillRect(0, 31, width, 1);
            ctx.fillRect(0, mid, width, 1);
            ctx.font = '11px monospace';
            for (let i = 0; i < divisions; i++) {
                const x = i * width / divisions;
                ctx.fillStyle = color('border');
                ctx.fillRect(x, 26, 1, height - 26);
                for (let j = 1; j < 5; j++) ctx.fillRect(x + j * width / divisions / 5, 26, 1, 5);
                ctx.fillStyle = color('muted');
                ctx.fillText(clock(data.duration * i / divisions), x + 6, 18);
            }
        }
        layers[0].fillStyle = color('wave');
        layers[1].fillStyle = color('played');
        const channels = Array.from({
            length: data.numberOfChannels
        }, (_, i) => data.getChannelData(i));
        let x = 0;
        // Use every channel's extrema. Averaging channels could erase opposite phases.
        function batch() {
            if (token !== revision) return;
            const deadline = performance.now() + 9;
            while (x < columns) {
                const first = Math.floor(x * data.length / columns);
                const end = Math.max(first + 1, Math.floor((x + 1) * data.length / columns));
                let low = Infinity,
                    high = -Infinity;
                for (const samples of channels) {
                    for (let i = first; i < end; i++) {
                        const value = samples[i];
                        if (value < low) low = value;
                        if (value > high) high = value;
                    }
                }
                const top = mid - Math.min(1, high) * radius;
                const bottom = mid - Math.max(-1, low) * radius;
                for (const ctx of layers) ctx.fillRect(x * width / columns, top, width / columns, Math.max(1 / ratio, bottom - top));
                x++;
                if (x % 16 === 0 && performance.now() > deadline) break;
            }
            if (x < columns) requestAnimationFrame(batch);
        }
        batch();
    }

    function progress(fraction) {
        const percent = fraction * 100;
        el('played').style.clipPath = 'inset(0 ' + (100 - percent) + '% 0 0)';
        el('cursor').style.left = percent + '%';
    }

    function loopMarkers(a, b, duration) {
        const markerA = el('marker-a');
        const markerB = el('marker-b');
        const region = el('loop-region');

        const hasDuration = duration > 0;
        const hasA = hasDuration && a !== null;
        const hasB = hasDuration && b !== null;

        markerA.hidden = !hasA;
        markerB.hidden = !hasB;
        region.hidden = !(hasA && hasB && b > a);

        if (!hasDuration) return;

        if (hasA) {
            markerA.style.left = (a / duration * 100) + '%';
            markerA.style.transform = a === 0
                ? 'translateX(0)'
                : 'translateX(-50%)';
        }

        if (hasB) {
            markerB.style.left = (b / duration * 100) + '%';
            markerB.style.transform = b === duration
                ? 'translateX(-100%)'
                : 'translateX(-50%)';
        }

        if (hasA && hasB && b > a) {
            region.style.left = (a / duration * 100) + '%';
            region.style.width = ((b - a) / duration * 100) + '%';
        }
    }

    function fraction(event) {
        const rect = timeline.getBoundingClientRect();
        return Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    }
    timeline.onclick = e => Studio.audio.seek(fraction(e) * Studio.audio.buffer.duration);
    timeline.onpointermove = e => {
        if (e.pointerType === 'touch' || !Studio.audio.buffer) return;
        const f = fraction(e);
        el('hover').hidden = false;
        el('hover').style.left = f * 100 + '%';
        el('tip').style.transform = 'translateX(-' + f * 100 + '%)';
        el('tip').textContent = clock(f * Studio.audio.buffer.duration);
    };
    timeline.onpointerleave = () => el('hover').hidden = true;
    timeline.onkeydown = e => {
        const current = Studio.audio.position(),
            duration = Studio.audio.buffer.duration;
        const times = {
            ArrowLeft: current - 1,
            ArrowRight: current + 1,
            Home: 0,
            End: duration
        };
        if (Object.hasOwn(times, e.key)) {
            e.preventDefault();
            Studio.audio.seek(times[e.key])
        }
    };
    new ResizeObserver(draw).observe(timeline);
    window.addEventListener('resize', draw);
    return {
        draw,
        clear,
        progress,
        loopMarkers
    };
})();
