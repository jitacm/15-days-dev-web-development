"use strict";
(() => {
    const audio = Studio.audio;
    const notes = Studio.notes;
    const text = el('noteText');
    let list = [],
        key = null,
        time = null,
        previous = null;

    function say(words = '') {
        el('noteStatus').textContent = words;
    }

    function store() {
        try {
            if (list.length) localStorage.setItem(key, notes.write(list));
            else localStorage.removeItem(key);
            return true;
        } catch {
            return false;
        }
    }

    function fetchNotes() {
        try {
            return notes.read(localStorage.getItem(key) ?? '[]', audio.buffer.duration);
        } catch {
            return [];
        }
    }

    function change(next, words, undo = null) {
        list = next;
        previous = undo;
        say(store() ? words : 'This browser did not save the notes. Export them before you close the page.');
        show();
    }

    function row(note) {
        const item = document.createElement('li');
        const jump = document.createElement('button');
        const field = document.createElement('textarea');
        const remove = document.createElement('button');
        const at = clock(note.time);
        jump.textContent = at;
        jump.title = 'Go to ' + at;
        jump.onclick = () => audio.seek(note.time);
        field.rows = 1;
        field.maxLength = notes.longest;
        field.value = note.text;
        field.setAttribute('aria-label', 'Note at ' + at);
        field.onkeydown = event => {
            if (event.key === 'Enter') {
                event.preventDefault();
                field.blur();
            }
            if (event.key === 'Escape') {
                field.value = note.text;
                field.blur();
            }
        };
        // Only this row changes, so focus moving to another row is not lost.
        field.onblur = () => {
            const next = notes.edit(list, note, field.value);
            const index = list.indexOf(note);
            if (index < 0) return;
            const changed = next !== list && next[index].text !== note.text;
            if (changed) {
                list = next;
                note = list[index];
                previous = null;
                el('noteUndo').hidden = true;
                say(store() ? 'Note saved.' : 'This browser did not save the notes. Export them before you close the page.');
            }
            field.value = note.text;
        };
        remove.textContent = '×';
        remove.className = 'noteDelete';
        remove.title = 'Delete note';
        remove.setAttribute('aria-label', 'Delete note at ' + at);
        remove.onclick = () => {
            const index = list.indexOf(note);
            change(notes.remove(list, note), 'Note deleted.', list);
            const rows = el('noteList').children;
            (rows[Math.min(index, rows.length - 1)]?.querySelector('.noteDelete') || text).focus();
        };
        item.append(jump, field, remove);
        return item;
    }

    function flag(note) {
        const node = document.createElement('i');
        node.style.left = note.time / audio.buffer.duration * 100 + '%';
        return node;
    }

    function form() {
        const ready = !!audio.buffer && list.length < notes.most;
        text.disabled = !ready;
        el('noteAdd').disabled = !ready || !notes.clean(text.value);
        el('noteTime').textContent = time === null ? 'Uses the playhead position' : 'At ' + clock(time);
    }

    function show() {
        el('noteCount').textContent = list.length || '';
        el('noteList').replaceChildren(...list.map(row));
        el('noteFlags').replaceChildren(...list.map(flag));
        el('noteExport').disabled = el('noteClear').disabled = !list.length;
        el('noteUndo').hidden = !previous;
        el('noteEmpty').hidden = list.length > 0;
        el('noteEmpty').textContent = audio.buffer ? 'No notes yet. With the waveform focused, press M to add one.' : 'Import a recording to add notes.';
        form();
    }

    // Typing takes time and playback goes on, so a note keeps the moment the writing began.
    function begin() {
        if (time === null) time = audio.position();
        form();
    }

    function reset() {
        text.value = '';
        time = null;
    }
    text.oninput = () => {
        if (text.value) begin();
        else {
            time = null;
            form();
        }
    };
    text.onkeydown = event => {
        if (event.key !== 'Escape') return;
        reset();
        form();
        el('timeline').focus();
    };
    text.onblur = () => {
        if (text.value) return;
        time = null;
        form();
    };
    el('noteForm').onsubmit = event => {
        event.preventDefault();
        if (!audio.buffer || !notes.clean(text.value)) return;
        const at = time ?? audio.position();
        const next = notes.add(list, at, text.value);
        reset();
        change(next, 'Note added at ' + clock(at) + '.');
        text.focus();
    };
    el('timeline').addEventListener('keydown', event => {
        if (event.key.toLowerCase() !== 'm' || event.ctrlKey || event.metaKey || event.altKey || text.disabled) return;
        event.preventDefault();
        if (!text.value) time = null;
        begin();
        text.focus();
    });
    el('noteClear').onclick = () => {
        change([], 'All notes deleted.', list);
        el('noteUndo').focus();
    };
    el('noteUndo').onclick = () => {
        change(previous, 'Notes restored.');
        text.focus();
    };
    el('noteExport').onclick = () => {
        const url = URL.createObjectURL(new Blob([notes.labels(list)], {
            type: 'text/plain'
        }));
        const link = document.createElement('a');
        link.href = url;
        link.download = el('name').textContent.replace(/\.[^.]+$/, '') + ' notes.txt';
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
        say('Notes exported.');
    };

    window.addEventListener('recordingchange', () => {
        key = audio.buffer ? 'soundwave-notes:' + Studio.files.key : null;
        list = key ? fetchNotes() : [];
        previous = null;
        reset();
        say(list.length ? 'Notes from an earlier visit were loaded.' : '');
        show();
    });
    // The same recording can be open in two tabs. Show the other tab's changes instead of overwriting them.
    window.addEventListener('storage', event => {
        if (!key || (event.key !== key && event.key !== null)) return;
        list = fetchNotes();
        previous = null;
        say('Notes were changed in another tab.');
        show();
    });
    show();
})();
