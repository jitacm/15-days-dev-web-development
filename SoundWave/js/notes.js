"use strict";
// Note data without page access, so it can be tested outside the browser.
// A note is {time, text}. Lists stay in time order and are never changed in place.
Studio.notes = (() => {
    const longest = 300;
    const most = 500;

    // Identifies a recording by its content (FNV-1a over every byte, plus the size).
    // A renamed copy keeps its notes, and no file name has to be stored.
    function fingerprint(bytes) {
        const data = new Uint8Array(bytes);
        let hash = 0x811c9dc5;
        for (let i = 0; i < data.length; i++) hash = Math.imul(hash ^ data[i], 0x01000193);
        return (hash >>> 0).toString(16).padStart(8, '0') + '-' + data.length.toString(36);
    }

    // One line of text, because a label file uses tabs and line breaks as separators.
    // Array.from keeps an emoji at the limit from being cut in half.
    function clean(text) {
        return Array.from(String(text).replace(/\s+/g, ' ').trim()).slice(0, longest).join('').trim();
    }

    function add(list, time, text) {
        const note = {
            time: Math.round(time * 1000) / 1000,
            text: clean(text)
        };
        if (!note.text || list.length >= most) return list;
        const after = list.findIndex(item => item.time > note.time);
        return after < 0 ? [...list, note] : [...list.slice(0, after), note, ...list.slice(after)];
    }

    function edit(list, note, text) {
        const next = clean(text);
        return next ? list.map(item => item === note ? {
            time: item.time,
            text: next
        } : item) : list;
    }

    function remove(list, note) {
        return list.filter(item => item !== note);
    }

    function write(list) {
        return JSON.stringify(list.map(note => [note.time, note.text]));
    }

    // Stored text can be damaged or edited by hand, so anything that is not a usable note is dropped.
    function read(json, duration) {
        let rows;
        try {
            rows = JSON.parse(json);
        } catch {
            return [];
        }
        if (!Array.isArray(rows)) return [];
        return rows.reduce((list, row) => {
            if (!Array.isArray(row) || typeof row[1] !== 'string') return list;
            const time = row[0];
            return Number.isFinite(time) && time >= 0 && time <= duration + 0.001 ? add(list, time, row[1]) : list;
        }, []);
    }

    // Audacity label track: start, end and label separated by tabs. Equal times mark a point.
    function labels(list) {
        return list.map(note => {
            const time = note.time.toFixed(6);
            return time + '\t' + time + '\t' + note.text + '\n';
        }).join('');
    }
    return {
        longest,
        most,
        fingerprint,
        clean,
        add,
        edit,
        remove,
        write,
        read,
        labels
    };
})();
