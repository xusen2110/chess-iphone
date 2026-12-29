/* Microphone samples in portions of 2048, for the recogniser and for the live teacher. */
class Mic extends AudioWorkletProcessor {
  constructor() { super(); this.b = new Float32Array(2048); this.n = 0 }
  process(i) { const c = i[0] && i[0][0]; if (c) { if (this.n + c.length > 2048) { this.port.postMessage(this.b.slice(0, this.n)); this.n = 0 } this.b.set(c, this.n); this.n += c.length; if (this.n === 2048) { this.port.postMessage(this.b.slice(0)); this.n = 0 } } return true }
}
registerProcessor('mic', Mic);
