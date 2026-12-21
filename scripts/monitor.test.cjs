const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const script = fs.readFileSync(require.resolve('../public/stream/monitor.js'), 'utf8');
for (const sampleRate of [44100, 48000]) {
  test('USB monitor reserve, gap, recovery and stop at ' + sampleRate, () => {
    let monitor;
    const events = [];
    vm.runInNewContext(script, {
      sampleRate,
      AudioWorkletProcessor: class { port = { postMessage: value => events.push(value) }; },
      registerProcessor: (_, Processor) => { monitor = new Processor(); }
    });
    function render(n, stereo = true) {
      const input = [new Float32Array(n).fill(.5), new Float32Array(n).fill(-.25)];
      const output = [new Float32Array(n), new Float32Array(n)];
      monitor.process([stereo === null ? [] : stereo ? input : input.slice(0,1)], [output]);
      return output.map(channel => channel[n-1]);
    }
    const reserve = 5 * sampleRate;
    assert.deepEqual(render(reserve), [0, 0]);
    assert.deepEqual(render(512), [.5, -.25]);
    assert.deepEqual(render(128, null), [.5, -.25]);
    assert.deepEqual(render(128), [.5, -.25]);
    render(reserve - 128, null);
    assert.deepEqual(render(reserve, false), [0, 0]);
    assert.deepEqual(render(512, false), [.5, .5]);
    assert.deepEqual(events, ['playing', 'buffering', 'playing']);
    monitor.port.onmessage();
    assert.equal(monitor.process([[]], [[new Float32Array(128), new Float32Array(128)]]), false);
  });
}
