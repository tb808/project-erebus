import { expeditions, landLimit, mapPercent } from './expeditions.ts'
import { height, lake } from './terrain.ts'
import type { Interface } from './ui.ts'
import type { Point } from './world.ts'

export function surfaceMap(ui: Interface) {
  const { s, world } = ui.e,
    button = ui.btn.bind(ui)
  const navigate = (id: string) => () => {
    s.waypoint = id
    ui.close()
  }
  const position = (x: number, z: number) => `left:${mapPercent(x)}%;top:${mapPercent(z)}%`
  const distance = (q: Point) => Math.round(Math.hypot(s.x - q.pos.x, s.z - q.pos.z))
  const symbols: Record<string, string> = { ship: '◆', site: '✦', shop: '+', wreck: '×', base: '▪' }
  const targets = world.points.filter((q) => q.kind === 'survey' || symbols[q.kind])
  const sites = targets.filter((q) => q.kind === 'survey')
  const completed = sites.filter((q) => s.logs.includes(q.id)).length
  const pins = targets
    .map((q) => {
      const done = s.logs.includes(q.id)
      const css = (q.id === s.waypoint ? ' selected' : '') + (done ? ' surveyed' : '')
      const sector = q.kind === 'survey' ? expeditions[s.p][q.index]?.sector : ''
      const label = sector ? (done ? '✓ ' : '') + sector : symbols[q.kind]
      const title = q.name + ' · ' + distance(q) + ' m'
      const offset = sector && distance(q) < 75 ? (s.z < q.pos.z ? ' below' : ' above') : ''
      return `<div class="surface-pin${offset}" style="${position(q.pos.x, q.pos.z)}" title="${title}">
      ${button(label, navigate(q.id), false, (sector ? 'sector' : 'local-pin') + css, title)}
    </div>`
    })
    .join('')
  const entry = (q: Point) =>
    button(
      `<span>${symbols[q.kind] || (s.logs.includes(q.id) ? '✓' : '◇')}</span>${q.name}<small>${distance(q)} m</small>`,
      navigate(q.id),
      false,
      q.id === s.waypoint ? 'active' : '',
    )
  return `<div class="surface-grid">
    <div>
      <div class="surface-caption"><small>↑ Nord · ${2 * landLimit} m × ${2 * landLimit} m</small><small>${completed} / ${sites.length} erkundet</small></div>
      <div class="surface-map">
        <canvas id="relief" width="360" height="360"></canvas>
        ${pins}
        <div class="surface-player" style="${position(s.x, s.z)};transform:translate(-50%,-50%) rotate(${-s.yaw}rad)">▲</div>
      </div>
    </div>
    <div class="surface-nav">
      <div class="flex">${button('Hauptmission', navigate(''))}${button('Sternenkarte', () => ui.open(5))}</div>
      <small>Navigationsziel wählen</small>
      <div class="destinations">
        ${targets
          .filter((q) => q.kind !== 'survey')
          .map(entry)
          .join('')}
        <small>Erkundungsorte · E am Leuchtsignal</small>
        ${sites
          .sort((a, b) => distance(a) - distance(b))
          .map(entry)
          .join('')}
      </div>
    </div>
  </div>`
}

// Use the same height field as the player, with shaded relief and 5 m contours.
export function drawRelief(canvas: HTMLCanvasElement, p: number) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const n = canvas.width,
    pixels = ctx.createImageData(n, n)
  const row = new Float32Array(n)
  for (let j = 0; j < n; j++) {
    let left = 0
    for (let i = 0; i < n; i++) {
      const x = (((i + 0.5) * 2) / n - 1) * landLimit,
        z = (((j + 0.5) * 2) / n - 1) * landLimit
      const h = height(x, z, p)
      const slope = i && j ? 2 * h - row[i] - left : 0
      const bright = 24 + h * 0.85 + slope * 12 + (Math.abs(h % 5) < 0.38 ? 14 : 0)
      const index = (j * n + i) * 4
      if (lake(x, z) < 23) pixels.data.set([27, 109, 148, 255], index)
      else pixels.data.set([bright * 0.63, bright + 20, bright + 24, 255], index)
      row[i] = left = h
    }
  }
  ctx.putImageData(pixels, 0, 0)
}
