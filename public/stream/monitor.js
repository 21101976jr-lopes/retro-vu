/* global AudioWorkletProcessor, sampleRate, registerProcessor */
// Separate read and write positions let playback continue during missing input blocks.
class USBMonitor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.size = 5 * sampleRate;
    this.channels = [new Float32Array(this.size), new Float32Array(this.size)];
    this.read = this.count = this.fade = 0;
    this.playing = false;
    this.closed = false;
    this.port.onmessage = () => { this.closed = true; };
  }
  process([input], [[left, right]]) {
    if (this.closed) return false;
    const [a, b = a] = input;
    const [l, r] = this.channels;
    for (let i = 0; i < left.length; i++) {
      if (this.count === this.size && !this.playing) {
        this.playing = true;
        this.port.postMessage('playing');
      }
      if (this.playing) {
        this.fade = Math.min(1, this.fade + 200 / sampleRate);
        const gain = Math.min(this.fade, this.count * 200 / sampleRate);
        left[i] = l[this.read] * gain;
        right[i] = r[this.read] * gain;
        this.read = (this.read + 1) % this.size;
        this.count--;
      }
      if (a) {
        const write = (this.read + this.count) % this.size;
        l[write] = a[i];
        r[write] = b[i];
        this.count++;
      }
      if (this.playing && !this.count) {
        this.playing = false;
        this.fade = 0;
        this.port.postMessage('buffering');
      }
    }
    return true;
  }
}
registerProcessor('usb-monitor', USBMonitor);
