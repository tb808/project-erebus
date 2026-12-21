export class Sound {
  ctx?: AudioContext
  gain?: GainNode
  start(vol: number) {
    if (!this.ctx) {
      this.ctx = new AudioContext()
      this.gain = this.ctx.createGain()
      this.gain.connect(this.ctx.destination)
      for (let freq of [55, 82.4, 110.15, 164.81, 220.1]) {
        const o = this.ctx.createOscillator(),
          g = this.ctx.createGain()
        o.frequency.value = freq
        g.gain.value = 0.026
        o.connect(g).connect(this.gain)
        o.start()
        const lfo = this.ctx.createOscillator(),
          amp = this.ctx.createGain()
        amp.gain.value = 0.023
        lfo.frequency.value = 0.032 + Math.random() * 0.09
        lfo.connect(amp).connect(g.gain)
        lfo.start()
      }
    }
    this.ctx.resume()
    this.gain!.gain.value = vol / 100
  }
  play(f = 550, end = 880, d = 0.15, v = 0.17, noise = false) {
    const c = this.ctx
    if (!c || !this.gain) return
    const g = c.createGain(),
      o = c.createOscillator(),
      t = c.currentTime
    o.frequency.value = f
    o.frequency.exponentialRampToValueAtTime(end, t + d)
    o.type = f < 240 ? 'triangle' : 'sine'
    g.gain.value = v
    g.gain.exponentialRampToValueAtTime(0.0001, t + d)
    o.connect(g).connect(this.gain)
    o.start()
    o.stop(t + d)
    if (noise) {
      const b = c.createBuffer(1, Math.floor(c.sampleRate * d), c.sampleRate),
        a = b.getChannelData(0)
      for (let i = 0; i < a.length; i++) a[i] = Math.random() - 0.5
      const n = c.createBufferSource()
      n.buffer = b
      n.connect(g)
      n.start()
    }
  }
}
