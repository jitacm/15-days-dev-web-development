"use strict";
(() => {
    const input = el('file');
    el('browse').onclick = el('import').onclick = () => input.click();
    input.onchange = () => {
        const files = Array.from(input.files);
        input.value = '';
        Studio.files.open(files);
    };
    el('remove').onclick = Studio.files.remove;
    window.addEventListener('dragover', event => {
        event.preventDefault();
        el('drop').classList.add('over');
    });
    window.addEventListener('dragleave', event => {
        if (!event.relatedTarget) el('drop').classList.remove('over');
    });
    window.addEventListener('drop', event => {
        event.preventDefault();
        el('drop').classList.remove('over');
        Studio.files.open(event.dataTransfer.files);
    });

    function panel(show) {
        el('metadata').hidden = !show;
        el('panel').classList.toggle('closed', !show);
        el('toggle').setAttribute('aria-expanded', String(show));
        const label = show ? 'Hide file information' : 'Show file information';
        el('toggle').title = label;
        el('toggle').setAttribute('aria-label', label);
    }
    const small = matchMedia('(max-width:850px)');
    panel(!small.matches);
    small.onchange = () => panel(!small.matches);
    el('toggle').onclick = () => panel(el('metadata').hidden);
    window.addEventListener('pagehide', event => {
        if (event.persisted) {
            if (Studio.audio.state === 'Playing') Studio.audio.pause()
        } else Studio.files.remove();
    });
    Studio.refresh();
})();
