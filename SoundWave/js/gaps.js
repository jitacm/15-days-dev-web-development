"use strict";
// Level and gap calculations without page access, so they can be tested outside the browser.
Studio.gaps = (() => {
    const blockSeconds = 0.01;

    // How far each channel moves around its own average in one block, as the loudest channel's RMS.
    // Removing the average keeps a microphone's constant offset from looking like sound.
    function level(channels, first, end) {
        let loudest = 0;
        for (const samples of channels) {
            let sum = 0,
                squares = 0;
            for (let i = first; i < end; i++) {
                sum += samples[i];
                squares += samples[i] * samples[i];
            }
            const mean = sum / (end - first);
            loudest = Math.max(loudest, squares / (end - first) - mean * mean);
        }
        return Math.sqrt(loudest);
    }

    // Decibels relative to full scale, where a full-scale square wave is 0 dB.
    const amplitude = decibels => 10 ** (decibels / 20);

    // Finds runs of blocks below the threshold that last at least `shortest` seconds.
    function find(levels, decibels, shortest, duration) {
        const limit = amplitude(decibels);
        const gaps = [];
        let from = -1;
        for (let i = 0; i <= levels.length; i++) {
            if (i < levels.length && levels[i] < limit) {
                if (from < 0) from = i;
                continue;
            }
            if (from < 0) continue;
            const start = from * blockSeconds;
            const end = i === levels.length ? duration : i * blockSeconds;
            if (end - start >= shortest - 1e-9) gaps.push({
                start,
                end
            });
            from = -1;
        }
        return gaps;
    }

    function total(gaps) {
        return gaps.reduce((sum, gap) => sum + gap.end - gap.start, 0);
    }

    // Where to listen from: just before sound returns, or the start of a gap that ends the recording.
    function landing(gap, duration) {
        return gap.end >= duration ? gap.start : Math.max(gap.start, gap.end - 0.5);
    }

    // The first gap landing after the position, or the last one before it.
    function neighbour(gaps, position, direction, duration) {
        const spots = gaps.map(gap => landing(gap, duration));
        const margin = 0.02;
        return (direction > 0 ? spots.find(spot => spot > position + margin)
            : spots.reverse().find(spot => spot < position - margin)) ?? null;
    }

    // During playback, returns the time to continue from, or null to keep playing.
    // A short lead on each side keeps the first and last sounds from being cut off.
    function skip(gaps, position, duration, lead = 0.15) {
        const gap = gaps.find(item => position >= item.start + lead && position < item.end - lead * 2);
        if (!gap) return null;
        return gap.end >= duration ? duration : gap.end - lead;
    }
    return {
        blockSeconds,
        level,
        amplitude,
        find,
        total,
        landing,
        neighbour,
        skip
    };
})();
