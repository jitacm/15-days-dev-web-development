'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// The app uses classic scripts that share one scope, so load them the same way here.
const source = ['utils.js', 'wav.js']
    .map(file => fs.readFileSync(path.join(__dirname, '../js', file), 'utf8').replace('"use strict";', ''));
const wav = vm.runInNewContext(source.join('\n') + '\nStudio.wav;');
const plain = value => JSON.parse(JSON.stringify(value));

function recording(channels, sampleRate) {
    return {
        sampleRate,
        length: channels[0].length,
        numberOfChannels: channels.length,
        duration: channels[0].length / sampleRate,
        getChannelData: i => channels[i]
    };
}

test('reads times as seconds or minutes and seconds', () => {
    assert.equal(wav.parse('75.5'), 75.5);
    assert.equal(wav.parse('1:15.5'), 75.5);
    assert.equal(wav.parse(' 01:15.500 '), 75.5);
    assert.equal(wav.parse('90:00'), 5400);
    assert.equal(wav.parse('.5'), 0.5);
});

test('rejects text that is not a time', () => {
    for (const text of ['', 'abc', '-1', '1:60', '1:2:3', '1,5', '1e3', '.', ':30']) {
        assert.equal(wav.parse(text), null, text);
    }
});

test('orders a range, keeps it inside the recording and rejects very short ones', () => {
    assert.deepEqual(plain(wav.range(4, 1, 10)), { start: 1, end: 4 });
    assert.deepEqual(plain(wav.range(-3, 99, 10)), { start: 0, end: 10 });
    assert.equal(wav.range(2, 2.001, 10), null);
    assert.equal(wav.range(11, 12, 10), null);
});

test('copies exactly the selected frames and leaves the recording unchanged', () => {
    const left = Float32Array.from({ length: 100 }, (_, i) => i / 100);
    const right = left.map(value => -value);
    const clip = wav.slice(recording([left, right], 10), 2, 5, 1);
    assert.equal(clip.length, 2);
    assert.equal(clip[0].length, 30);
    assert.equal(left[20], Math.fround(0.2));
    const exact = wav.slice(recording([left], 10), 2, 5)[0];
    assert.deepEqual([exact[0], exact[29]], [left[20], left[49]]);
});

test('joins neighbouring clips without losing or repeating a frame', () => {
    const samples = Float32Array.from({ length: 1000 }, (_, i) => i);
    const data = recording([samples], 441);
    const joined = [...wav.slice(data, 0, 1.2345)[0], ...wav.slice(data, 1.2345, data.duration)[0]];
    assert.deepEqual(joined, [...samples]);
});

test('fades both edges and keeps the middle', () => {
    const clip = wav.slice(recording([new Float32Array(100).fill(1)], 100), 0, 1, 0.1)[0];
    assert.equal(clip[0], 0);
    assert.equal(clip[99], 0);
    assert.equal(clip[5], 0.5);
    assert.equal(clip[50], 1);
    const short = wav.slice(recording([new Float32Array(100).fill(1)], 100), 0, 0.04, 0.1)[0];
    assert.ok(short.every(Number.isFinite));
});

test('writes a valid 16-bit PCM header and interleaves the channels', () => {
    const bytes = wav.encode([Float32Array.of(0, 1, 2), Float32Array.of(-1, -2, 0.5)], 48000);
    const file = Buffer.from(bytes);
    assert.equal(file.toString('latin1', 0, 4) + file.toString('latin1', 8, 16), 'RIFFWAVEfmt ');
    assert.equal(file.readUInt32LE(4), file.length - 8);
    assert.deepEqual([file.readUInt16LE(20), file.readUInt16LE(22), file.readUInt32LE(24)], [1, 2, 48000]);
    assert.deepEqual([file.readUInt32LE(28), file.readUInt16LE(32), file.readUInt16LE(34)], [192000, 4, 16]);
    assert.equal(file.toString('latin1', 36, 40), 'data');
    assert.equal(file.readUInt32LE(40), 12);
    assert.equal(file.length, wav.size(3, 2));
    const samples = Array.from({ length: 6 }, (_, i) => file.readInt16LE(44 + i * 2));
    assert.deepEqual(samples, [0, -32768, 32767, -32768, 32767, 16384]);
});

test('names the clip after the recording and its start time', () => {
    assert.equal(wav.name('Talk.final.mp3', 65), 'Talk.final-clip-01m05.000s.wav');
    assert.equal(wav.name('a/b:c.wav', 0), 'a_b_c-clip-00m00.000s.wav');
    assert.equal(wav.name('.wav', 0), 'recording-clip-00m00.000s.wav');
});
