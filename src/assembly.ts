import type { MissionId } from './story.ts'

type Shape = 'pump' | 'board' | 'coil' | 'valve' | 'crystal' | 'lens' | 'pipe'
type Component = { name: string; shape: Shape; x: number; y: number; turn: number }
function part(name: string, shape: Shape, x: number, y: number, turn: number): Component {
  return { name, shape, x, y, turn }
}
export const assemblies: Partial<Record<MissionId, Component[]>> = {
  toma: [part('Steuerplatine', 'board', 390, 106, 1)],
  sefa: [part('O₂-Kupplung', 'pipe', 430, 137, 2)],
  miners: [part('Handrad', 'valve', 341, 118, 3)],
  serum: [part('Filterlinse', 'lens', 430, 95, 2)],
  heater: [part('Heizpatrone', 'coil', 416, 150, 1)],
  reactor: [part('Kühlleitung', 'pipe', 293, 92, 3), part('Thermalkristall', 'crystal', 495, 152, 1)],
  copy: [part('Energiekern', 'crystal', 388, 122, 2)],
}

export function fitting(name: string, shape: Shape) {
  const i = ['board', 'pipe', 'coil', 'crystal', 'pump', 'valve', 'lens'].indexOf(shape)
  return [part(name, shape, 275 + i * 38, 75 + ((i * 43) % 96), 1 + (i % 3))]
}
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))
export class Assembly {
  parts: Component[]
  index = 0
  x = 85
  y = 120
  turn = 0
  lock = 0
  constructor(parts: Component[]) {
    this.parts = parts
  }
  get target() {
    return this.parts[this.index]
  }
  get aligned() {
    return Math.hypot(this.x - this.target.x, this.y - this.target.y) <= 18
  }
  get ready() {
    return this.aligned && this.turn === this.target.turn
  }
  move(dx: number, dy: number) {
    if (this.lock) return
    this.x = clamp(this.x + dx, 54, 580)
    this.y = clamp(this.y + dy, 54, 186)
  }
  rotate() {
    if (!this.lock) this.turn = (this.turn + 1) % 4
  }
  tick(dt: number, keys: Set<string>) {
    const dx =
      Number(keys.has('KeyD') || keys.has('ArrowRight')) - Number(keys.has('KeyA') || keys.has('ArrowLeft'))
    const dy =
      Number(keys.has('KeyS') || keys.has('ArrowDown')) - Number(keys.has('KeyW') || keys.has('ArrowUp'))
    this.move(dx * dt * 220, dy * dt * 220)
    if (!this.ready || !(keys.has('KeyE') || keys.has('Mouse0'))) {
      this.lock = 0
      return false
    }
    this.x = this.target.x
    this.y = this.target.y
    this.lock += dt / 0.82
    if (this.lock < 1) return false
    this.lock = 0
    this.x = 85
    this.y = 120
    this.turn = 0
    return ++this.index === this.parts.length
  }
}

const shapes: Record<Shape, string> = {
  pump: '<path d="M-36 -12 H36 V12 H-36Z"/><circle r="26"/><circle r="16" fill="#194154"/><path d="M-6 12 L0 -13 L6 12Z" fill="#ffa85f"/>',
  board:
    '<rect x="-31" y="-25" width="62" height="50" rx="5" fill="#187568"/><path d="M-28 -14H24M-28 0H24M-28 14H24M-19 -25V25M19 -25V25" stroke="#98f4bb"/><rect x="-11" y="-12" width="22" height="24" fill="#183140"/>',
  coil: '<rect x="-30" y="-18" width="60" height="36" rx="5"/><path d="M-17 -18V18M-9 -18V18M-1 -18V18M7 -18V18M15 -18V18" stroke="#ff9651" stroke-width="6"/>',
  valve:
    '<circle r="28" stroke="#f77747" stroke-width="8" fill="#1b3544"/><path d="M-25 0H25M0 -25V25" stroke="#f77747" stroke-width="6"/><circle r="8"/>',
  crystal:
    '<path d="M0 -31 L22 -8L14 21L0 29L-14 21L-22 -8Z" fill="#56e4df"/><path d="M0 -31L9 -6L0 29L-9 -6Z" fill="#cbffff"/>',
  lens: '<circle r="28"/><circle r="21" fill="#4484cc"/><path d="M-16 0Q-12 -17 5 -14" fill="none" stroke="#fff" stroke-width="4"/>',
  pipe: '<path d="M-26 32V-4Q-26 -22 -8 -22H31V-2H-4V32Z"/><path d="M-34 25H3M24 -30V6" stroke="#ed9a56" stroke-width="10"/>',
}
function piece(c: Component, x = c.x, y = c.y, turn = c.turn) {
  return `<g transform="translate(${x} ${y}) rotate(${turn * 90})" stroke="#d0edf1" fill="#55788a" stroke-width="2">
    ${shapes[c.shape]}<path d="M-8 -33L0 -43L8 -33Z" fill="#fff2be" stroke="none"/></g>`
}
export function workbench(a: Assembly) {
  const t = a.target
  const status = a.ready
    ? 'E halten · Verriegeln'
    : a.aligned
      ? 'R · Pfeile ausrichten'
      : 'In die goldene Fassung bewegen'
  return `<header><b>${t.name}</b><span>MONTAGE　${a.index + 1} / ${a.parts.length}</span></header>
    <svg viewBox="0 0 640 240" aria-label="${t.name} · ${status}">
      <defs><pattern id="wGrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" stroke="#284150" fill="none"/></pattern></defs>
      <rect width="640" height="240" fill="url(#wGrid)"/>
      <rect x="18" y="28" width="134" height="184" rx="8" fill="#172934" stroke="#385566"/>
      <text x="85" y="196" text-anchor="middle" font-size="12" fill="#acccda">TEIL</text>
      ${a.parts.map((c) => `<path d="M${c.x} ${c.y}V213H641" fill="none" stroke="#355362" stroke-width="9"/>`).join('')}
      ${a.parts
        .map((c, i) => {
          const col = i < a.index ? '#77faca' : i === a.index ? '#ffc671' : '#638293'
          return `<g transform="translate(${c.x} ${c.y})"><circle r="50" fill="#081825" stroke="${col}" stroke-width="3" stroke-dasharray="6 4"/>
        <path transform="rotate(${90 * c.turn})" d="M-9 -51L0 -64L9 -51Z" fill="${col}"/>
        <text y="6" text-anchor="middle" fill="${col}" font-size="18">${i + 1}</text></g>
        ${i < a.index ? piece(c) : ''}`
        })
        .join('')}
      ${piece(t, a.x, a.y, a.turn)}
      ${a.ready ? `<circle cx="${t.x}" cy="${t.y}" r="50" fill="none" stroke="#75ffbe" stroke-width="5" pathLength="100" stroke-dasharray="${a.lock * 100} 100"/>` : ''}
    </svg><strong>${status}</strong>
    <footer>Maus / WASD bewegen　 R drehen　 E halten　 ⌫ Abbrechen</footer>`
}
