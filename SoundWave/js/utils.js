"use strict";
// Classic deferred scripts share this namespace, including on file URLs.
const Studio = {};
const el = id => document.getElementById(id);

function clock(seconds) {
    const ms = Math.round(seconds * 1000);
    const pad = value => String(value).padStart(2, '0');
    return pad(Math.floor(ms / 60000)) + ':' + pad(Math.floor(ms / 1000) % 60) + '.' + String(ms % 1000).padStart(3, '0');
}

function message(text = '') {
    el('error').textContent = text;
    el('error').hidden = !text;
}

function setStatus(text) {
    el('process').textContent = text;
    el('status').textContent = 'Local · ' + text;
}
