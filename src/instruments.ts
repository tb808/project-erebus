// Two small, reversible puzzles. Their state stays local to the current conversation.
export class Instrument {
  kind: 'N' | 'F'
  goal: number
  cursor = 2
  phase = 0
  band = 0
  circuit = 0
  toggles = 0
  remaining = 0
  constructor(kind: 'N' | 'F', seed: number) {
    this.kind = kind
    this.goal = 1 + ((seed * 17) % 31)
    // On a five-switch panel, toggling 1, 2, 4 and 5 cancels out.
    if (kind === 'N' && this.goal === 27) this.goal = 7
    this.remaining = this.goal
    this.circuit = 31
    for (let i = 0; i < 5; i++) if (this.goal & (1 << i)) this.switchAt(i)
  }
  switchAt(i: number) {
    this.circuit ^= ((7 << i) >> 1) & 31
  }
  get aligned() {
    return this.kind === 'F'
      ? this.band === this.goal % 6 && this.phase === Math.floor(this.goal / 6)
      : this.circuit === 31
  }
  key(code: string) {
    const dx = Number(['ArrowRight', 'KeyD'].includes(code)) - Number(['ArrowLeft', 'KeyA'].includes(code))
    const dy = Number(['ArrowUp', 'KeyW'].includes(code)) - Number(['ArrowDown', 'KeyS'].includes(code))
    if (this.kind === 'F') {
      this.band = (this.band + dx + 6) % 6
      this.phase = (this.phase + dy + 6) % 6
    } else {
      this.cursor = (this.cursor + dx + 5) % 5
      if (/^Digit[1-5]$/.test(code)) this.cursor = Number(code.at(-1)) - 1
      if (code === 'KeyE' || /^Digit[1-5]$/.test(code)) {
        this.switchAt(this.cursor)
        this.remaining ^= 1 << this.cursor
        this.toggles++
      }
    }
    return this.aligned && code === 'Space'
  }
  waveform(band: number, phase: number, c: string) {
    const points = Array.from({ length: 301 }, (_, j) =>
      [j * 2, 72 + 51 * Math.sin((j * Math.PI * (band + 2)) / 150 + (phase * Math.PI) / 3)].join(','),
    ).join(' ')
    return '<polyline stroke="' + c + '" stroke-width="3" fill="none" points="' + points + '"/>'
  }
  html() {
    const b = this.goal % 6,
      p = Math.floor(this.goal / 6)
    const monitor =
      this.kind === 'F'
        ? `<strong>Funkempfänger　 /　 Signal suchen</strong>
      <p>Lege die türkise Welle auf die goldene Vorlage.</p>
      <svg viewBox="0 0 600 144"><path d="M0 72H600" stroke="#496075"/>${this.waveform(b, p, '#ffb960')}${this.waveform(this.band, this.phase, '#81f7ef')}</svg>
      <p>A / D　 Frequenz ${this.band + 2} von ${b + 2}　 ·　 W / S　 Phase ${this.phase * 60}° von ${p * 60}°</p>`
        : `<strong>Lastverteiler　 /　 Alle fünf Kreise einschalten</strong>
      <p>${this.toggles >= 6 && !this.aligned ? 'Tipp · Betätige als Nächstes Schalter ' + (32 - Math.clz32(this.remaining)) + '.' : 'Jeder Schalter kippt auch seine direkten Nachbarn.'}</p>
      <div class="breakers">${Array.from({ length: 5 }, (_, i) => '<span class="' + (i === this.cursor ? 'selected ' : '') + ((1 << i) & this.circuit ? 'live' : '') + '">' + (i + 1) + '<br>' + ((1 << i) & this.circuit ? 'EIN' : 'AUS') + '</span>').join('')}</div>
      <p>1 – 5　 Direkt schalten　 ·　 A / D　 Wählen　 ·　 E　 Schalten</p>`
    return (
      '<div class="workbench instrument">' +
      monitor +
      '<footer>⌫ Abbrechen <b>' +
      (this.aligned ? 'Verbunden　 ·　 Leertaste zum Fortfahren' : 'Verbindung unterbrochen') +
      '</b></footer></div>'
    )
  }
}
