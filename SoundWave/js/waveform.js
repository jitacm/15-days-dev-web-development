"use strict";
Studio.wave = (() => {
    const timeline = el('timeline');
    const ruler = el('ruler');
    const colors = getComputedStyle(document.documentElement);
    const color = name => colors.getPropertyValue('--' + name).trim();
    let revision = 0;

    const channelViews = [
        {
            container: el('left-channel'),
            wave: el('wave-left'),
            played: el('played-left'),
            label: 'L'
        },
        {
            container: el('right-channel'),
            wave: el('wave-right'),
            played: el('played-right'),
            label: 'R'
        }
    ];

    function clear() {
        revision++;
        timeline.hidden = true;
        el('hover').hidden = true;

        ruler.width = 1;
        ruler.height = 1;

        for (const view of channelViews) {
            view.wave.width = 1;
            view.played.width = 1;
        }
    }

    function draw() {
        const data = Studio.audio.buffer;
        if (!data || timeline.hidden) return;

        const token = ++revision;
        const width = timeline.clientWidth;
        const height = timeline.clientHeight;

        if (!width || !height) return;

        const ratio = window.devicePixelRatio || 1;
        const columns = Math.max(1, Math.round(width * ratio));
        const mono = data.numberOfChannels === 1;

        channelViews[1].container.hidden = mono;
        channelViews[0].label = mono ? 'MONO' : 'L';

        if (data.numberOfChannels > 2) {
            channelViews[0].label = 'CH 1';
            channelViews[1].label = 'CH 2';
        }

        const rulerHeight = 32;
        const divisions = Math.max(1, Math.floor(width / 106));

        ruler.width = columns;
        ruler.height = Math.round(rulerHeight * ratio);

        const rulerContext = ruler.getContext('2d');
        rulerContext.scale(
            columns / width,
            ruler.height / rulerHeight
        );

        rulerContext.fillStyle = color('bg');
        rulerContext.fillRect(0, 0, width, rulerHeight);
        rulerContext.fillStyle = color('border');
        rulerContext.fillRect(0, 31, width, 1);
        rulerContext.font = '11px monospace';

        for (let i = 0; i < divisions; i++) {
            const x = i * width / divisions;

            rulerContext.fillStyle = color('border');
            rulerContext.fillRect(x, 26, 1, 6);

            for (let j = 1; j < 5; j++) {
                rulerContext.fillRect(
                    x + j * width / divisions / 5,
                    26,
                    1,
                    5
                );
            }

            rulerContext.fillStyle = color('muted');
            rulerContext.fillText(
                clock(data.duration * i / divisions),
                x + 6,
                18
            );
        }

        const activeViews = channelViews.slice(
            0,
            Math.min(2, data.numberOfChannels)
        );

        const jobs = activeViews.map((view, index) => {
            const samples = data.getChannelData(index);
            const rect = view.container.getBoundingClientRect();

            const rowHeight = rect.height;
            const rowWidth = rect.width;

            const canvases = [view.wave, view.played].map(canvas => {
                canvas.width = Math.max(1, Math.round(rowWidth * ratio));
                canvas.height = Math.max(1, Math.round(rowHeight * ratio));

                const ctx = canvas.getContext('2d');
                ctx.scale(
                    canvas.width / rowWidth,
                    canvas.height / rowHeight
                );

                ctx.fillStyle = color('border');
                ctx.fillRect(0, rowHeight / 2, rowWidth, 1);

                return ctx;
            });

            view.container.querySelector('.channel-label').textContent =
                data.numberOfChannels > 2
                    ? `CH ${index + 1}`
                    : view.label;

            canvases[0].fillStyle = color('wave');
            canvases[1].fillStyle = color('played');

            return {
                samples,
                canvases,
                rowHeight,
                rowWidth
            };
        });

        let x = 0;

        function batch() {
            if (token !== revision) return;

            const deadline = performance.now() + 9;

            while (x < columns) {
                const first = Math.floor(x * data.length / columns);
                const end = Math.max(
                    first + 1,
                    Math.floor((x + 1) * data.length / columns)
                );

                for (const job of jobs) {
                    let low = Infinity;
                    let high = -Infinity;

                    for (let i = first; i < end; i++) {
                        const value = job.samples[i];

                        if (value < low) low = value;
                        if (value > high) high = value;
                    }

                    const radius = Math.max(1, (job.rowHeight - 20) / 2);
                    const mid = job.rowHeight / 2;

                    const top = mid - Math.min(1, high) * radius;
                    const bottom = mid - Math.max(-1, low) * radius;

                    const drawWidth = job.rowWidth / columns;

                    for (const ctx of job.canvases) {
                        ctx.fillRect(
                            x * drawWidth,
                            top,
                            drawWidth,
                            Math.max(1 / ratio, bottom - top)
                        );
                    }
                }

                x++;

                if (x % 16 === 0 && performance.now() > deadline) {
                    break;
                }
            }

            if (x < columns) {
                requestAnimationFrame(batch);
            }
        }

        batch();
    }

    function progress(fraction) {
        const percent = fraction * 100;

        for (const view of channelViews) {
            view.played.style.clipPath =
                `inset(0 ${100 - percent}% 0 0)`;
        }

        el('cursor').style.left = percent + '%';
    }

    function fraction(event) {
        const rect = timeline.getBoundingClientRect();

        return Math.max(
            0,
            Math.min(1, (event.clientX - rect.left) / rect.width)
        );
    }

    timeline.onclick = event => {
        const data = Studio.audio.buffer;
        if (!data) return;

        Studio.audio.seek(
            fraction(event) * data.duration
        );
    };

    timeline.onpointermove = event => {
        if (event.pointerType === 'touch' || !Studio.audio.buffer) {
            return;
        }

        const f = fraction(event);

        el('hover').hidden = false;
        el('hover').style.left = f * 100 + '%';
        el('tip').style.transform = `translateX(-${f * 100}%)`;
        el('tip').textContent = clock(
            f * Studio.audio.buffer.duration
        );
    };

    timeline.onpointerleave = () => {
        el('hover').hidden = true;
    };

    timeline.onkeydown = event => {
        const data = Studio.audio.buffer;
        if (!data) return;

        const current = Studio.audio.position();
        const duration = data.duration;

        const times = {
            ArrowLeft: current - 1,
            ArrowRight: current + 1,
            Home: 0,
            End: duration
        };

        if (Object.hasOwn(times, event.key)) {
            event.preventDefault();
            Studio.audio.seek(times[event.key]);
        }
    };

    new ResizeObserver(draw).observe(timeline);
    window.addEventListener('resize', draw);

    return {
        draw,
        clear,
        progress
    };
})();
