import { contracts, phase, paid, returning, instruction, trackedContract } from './contracts.ts'
import { expeditions, landLimit, mapPercent } from './expeditions.ts'
import { houseWidth } from './settlements.ts'
import { guards } from './story.ts'
import { taskTarget } from './campaign.ts'
import { caves } from './geology.ts'
import { height, waterLevel } from './terrain.ts'
import { apron, landing } from './landing.ts'
import type { Interface } from './ui.ts'
import type { Point, World } from './world.ts'
import type { Rect } from './interiors.ts'

const shapes = {
  special: 'M12 2l3 6 7 1-5 5 1.2 7L12 18l-6.2 3L7 14 2 9l7-1Z',
  missionSite: 'M12 2v5m0 10v5M2 12h5m10 0h5M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0M12 11v2',
  cave: 'M2 20 7 8 13 3 20 10 22 20H2ZM8 20V15L12 11 16 15V20',
  contact: 'M8 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0M4 21v-3a8 5 0 0 1 16 0v3Z',
  ship: 'M12 2c-3 3-5 7-5 12l-2 4 5-1 2 4 2-4 5 1-2-4c0-5-2-9-5-12Z M10 11h4',
  site: 'M12 2v20m-10-10h20M5 7v10m14-10v10M7 5h10M7 19h10',
  shop: 'M3 9l2-5h14l2 5v3H3V9Zm2 3v8h14v-8m-8 8v-5h4v5M3 9h18',
  crash: 'M2 16l9-9 3 3-3 5m5-13-2 3 4 1-3 4m-2 9 3-6 3 1 3 6M2 21h20',
  base: 'M3 6h18v13H3zM3 10h18m-12 9v-5h6v5',
  city: 'M2 21h20m-19 0V10h5v11m0-12V3h8v18m0-12h5v12M11 7h2m-2 4h2m-2 4h2',
  village: 'M2 12l5-5 5 5m-8-1v9h6v-9m2-1 5-6 5 6m-9-1v11h7V9',
  camp: 'M2 20 12 4l10 16H2Zm6 0 4-8 4 8M12 4l2-2',
  relay: 'M12 13v8m-6 0h12M4 9a8 8 0 0 1 16 0M7 9a5 5 0 0 1 10 0m-5 0h.01',
  shelter: 'M2 11 12 3l10 8M4 10v11h16V10m-11 11v-7h6v7',
  cargo: 'M3 8l9-5 9 5v10l-9 4-9-4V8Zm0 0 9 5 9-5m-9 5v9M8 6l9 5',
  drill: 'M3 21h18M6 21l5-17h2l5 17M8 13h8m-10 5h12m-6-12v11',
  gate: 'M2 6h20v4H2zM5 10v11m3-11v11m8-11v11m3-11v11M3 21h7m4 0h7',
  crystal: 'M13 2l5 6-2 11-6 3-5-7 2-7 6-6Zm0 0-1 11 4 6m-4-6-7 2m14 1 3-5-3-3',
  solar: 'M5 5h14l3 12H2L5 5Zm7 0v12m-8-6h16m-8 6v4m-5 0h10',
  station: 'M3 20v-8l9-4 9 4v8H3Zm4 0v-5h4v5m4-5h3m-6-7V3h5',
  search: 'M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12Zm5 11 5 5m-10-13v6m-3-3h6',
} as const
type MapIcon = keyof typeof shapes
const icon = (kind: MapIcon) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${shapes[kind]}"/></svg>`

const localIcons: Readonly<Record<string, MapIcon>> = {
  client: 'special',
  assignment: 'missionSite',
  trace: 'search',
  parley: 'contact',
  operation: 'site',
  service: 'shelter',
  companion: 'contact',
  cave: 'cave',
  contact: 'contact',
  ship: 'ship',
  site: 'site',
  shop: 'shop',
  wreck: 'crash',
  base: 'base',
  city: 'city',
  village: 'village',
  camp: 'camp',
}
const surveyIcons: Record<string, MapIcon> = {
  Funkrelais: 'relay',
  Schutzhütte: 'shelter',
  Frachtwrack: 'cargo',
  Bohrfeld: 'drill',
  Steintor: 'gate',
  Kristallhain: 'crystal',
  Solarpark: 'solar',
  Aussenstation: 'station',
}

export function surfaceMap(ui: Interface) {
  const { s, world } = ui.e
  const button = ui.btn.bind(ui)
  const navigate = (id: string) => () => {
    s.waypoint = id
    ui.close()
  }
  const distance = (q: Point) => Math.round(Math.hypot(s.x - q.pos.x, s.z - q.pos.z))
  const focus = taskTarget(s, world.points)
  const tracked = trackedContract(s)
  const targets = world.points
    .filter(
      (q) =>
        q.kind === 'survey' ||
        (localIcons[q.kind] &&
          (!['assignment', 'trace', 'parley', 'operation', 'contact', 'service', 'companion'].includes(
            q.kind,
          ) ||
            q.mesh.visible)),
    )
    .map((q) => {
      const symbol = q.kind === 'survey' ? surveyIcons[expeditions[s.p][q.index]!.type] : localIcons[q.kind]
      const job = q.kind === 'client' || q.kind === 'assignment' ? contracts[q.index] : undefined
      const route = job?.id ?? q.id
      const done = job
        ? paid(s, job)
        : q.kind === 'camp'
          ? guards(q.id).every((id) => s.dead.includes(id))
          : q.kind === 'survey' && s.logs.includes(q.id)
      const selected =
        (q.kind === 'assignment' && tracked === job) ||
        q.id === focus ||
        (q.kind === 'camp' && focus.startsWith(q.id + 'guard'))
      const css = symbol + (done ? ' surveyed' : '') + (selected ? ' selected' : '')
      const subtitle = job
        ? q.kind === 'assignment'
          ? instruction(s, job)
          : job.base.sector +
            ' · ' +
            job.reward +
            ' CR · ' +
            (done
              ? 'Erledigt'
              : returning(s, job)
                ? 'Abholen'
                : phase(s, job)
                  ? 'Aktiv'
                  : job.enemies + ' Gegner')
        : q.kind === 'cave'
          ? caves[s.p][q.index].minerals
              .map((name) => {
                const wait = Math.min(
                  ...world.points
                    .filter((a) => a.cave === q.id && a.name === name)
                    .map((a) => (s.taken[a.id] ?? 0) - s.clock),
                )
                return wait > 0 ? name + ' in ' + Math.ceil(wait) + ' s' : name
              })
              .join(', ')
          : q.population
            ? q.culture?.people + ' · ' + q.population + ' Einwohner'
            : ''
      const title =
        q.name +
        ' · ' +
        distance(q) +
        ' m' +
        (job ? ' · ' + job.title : done ? (q.kind === 'camp' ? ' · Befreit' : ' · Erkundet') : '') +
        (subtitle ? ' · ' + subtitle : '')
      return { q, css, title, symbol, done, subtitle, route, job }
    })
  // The star marks the contact. The sidebar follows the current mission area
  // until the last wave is cleared, then points back to the contact.
  const clients = targets
    .filter(({ q }) => q.kind === 'client')
    .map((item) => {
      const active = targets.find((t) => t.q.kind === 'assignment' && t.job === item.job)
      if (!active) return item
      return {
        ...active,
        symbol: item.symbol,
        css: 'special' + (tracked === item.job ? ' selected' : ''),
        subtitle: active.job!.area.sector + ' · ' + active.job!.reward + ' CR · ' + active.subtitle,
      }
    })
  const sites = targets.filter(({ q }) => q.kind === 'survey')
  const completed = sites.filter(({ done }) => done).length
  const pins = targets
    .map(
      ({ q, css, title, symbol, done, route }) =>
        `<div class="surface-pin" data-x="${q.pos.x}" data-z="${q.pos.z}" data-label="${title}">
      ${button(icon(symbol) + (done ? '<i>✓</i>' : ''), navigate(route), false, 'map-marker ' + css, title)}
    </div>`,
    )
    .join('')
  const entry = ({ q, css, title, symbol, done, subtitle, route, job }: (typeof targets)[number]) => {
    const detail = ['city', 'village', 'camp'].includes(q.kind)
      ? `<button class="surface-detail" data-x="${q.pos.x}" data-z="${q.pos.z}" title="Grundriss ansehen" aria-label="Grundriss ansehen · ${q.name}">${icon('search')}</button>`
      : ''
    const label = job
      ? '<div>' +
        job.title +
        '<div class="destination-info">' +
        (q.kind === 'client' ? q.name + ' · ' : '') +
        subtitle +
        '</div></div>'
      : subtitle
        ? '<div>' + q.name + '<div class="destination-info">' + subtitle + '</div></div>'
        : q.name
    return `<div class="surface-destination">
      ${button(
        `<span>${icon(symbol)}</span>${label}<small>${done ? '✓ · ' : ''}${distance(q)} m</small>`,
        navigate(route),
        false,
        'surface-entry ' + css,
        title,
      )}
      ${detail}
    </div>`
  }
  return `<div class="surface-grid">
    <div class="surface-chart">
      <div class="surface-caption"><small>↑ Nord</small><small class="surface-target"></small><small>${completed} / ${sites.length} erkundet</small></div>
      <div class="surface-map" tabindex="0" aria-label="Geländekarte. Pfeiltasten zum Verschieben, Plus und Minus zum Zoomen.">
        <canvas id="relief" width="640" height="640"></canvas>
        <svg class="surface-leaders" viewBox="0 0 1000 1000" aria-hidden="true"></svg>
        ${pins}
        <div class="surface-player" title="Dein Standort" style="rotate:${-s.yaw}rad">▲</div>
      </div>
      <div class="surface-controls">
        <div class="surface-key"><span class="building-key"></span> Gebäude <span class="road-key"></span> Strasse</div>
        <div class="surface-scale" aria-hidden="true"></div>
        <div class="surface-zoom">
          <button data-zoom="out" aria-label="Verkleinern">−</button>
          <button data-zoom="reset">Übersicht</button>
          <button data-zoom="in" aria-label="Vergrössern">+</button>
        </div>
      </div>
    </div>
    <div class="surface-nav">
      <div class="flex">${button('Hauptmission', navigate(''))}${button('Sternenkarte', () => ui.open(5))}</div>
      <div class="destinations">
        <small>Spezialaufträge · ${clients.filter((item) => item.done).length} / 4 erledigt</small>
        ${clients
          .sort((a, b) => Number(a.done) - Number(b.done) || distance(a.q) - distance(b.q))
          .map(entry)
          .join('')}
        <small>Höhlen · Licht mit F</small>
        ${targets
          .filter(({ q }) => q.kind === 'cave')
          .sort((a, b) => distance(a.q) - distance(b.q))
          .map(entry)
          .join('')}
        <small>Städte</small>
        ${targets
          .filter(({ q }) => q.kind === 'city')
          .sort((a, b) => distance(a.q) - distance(b.q))
          .map(entry)
          .join('')}
        <small>Orte und Kontakte</small>
        ${targets
          .filter(({ q }) => !['survey', 'cave', 'city', 'client', 'assignment'].includes(q.kind))
          .map(entry)
          .join('')}
        <small>Erkundungsorte · E am Leuchtsignal</small>
        ${sites
          .sort((a, b) => distance(a.q) - distance(b.q))
          .map(entry)
          .join('')}
      </div>
    </div>
  </div>`
}

const mapWidth = 2 * landLimit
export function mountSurfaceMap(menu: HTMLElement, world: World) {
  const map = menu.querySelector<HTMLElement>('.surface-map')
  const canvas = map?.querySelector<HTMLCanvasElement>('#relief')
  const context = canvas?.getContext('2d')
  if (!map || !canvas || !context) return
  const relief = document.createElement('canvas')
  relief.width = relief.height = canvas.width
  drawRelief(relief, world.s.p)

  const pins = [...map.querySelectorAll<HTMLElement>('.surface-pin')]
  const player = map.querySelector<HTMLElement>('.surface-player')!
  const scaleBar = menu.querySelector<HTMLElement>('.surface-scale')!
  const target = menu.querySelector<HTMLElement>('.surface-target')!
  const leaders = map.querySelector<SVGElement>('.surface-leaders')!
  let zoom = 1,
    centerX = 0,
    centerZ = 0
  function render() {
    const width = map!.clientWidth
    if (!width) return
    const left = centerX - landLimit / zoom
    const top = centerZ - landLimit / zoom
    const size = canvas!.width
    const pixels = (size * zoom) / mapWidth
    const x = (value: number) => (value - left) * pixels
    const z = (value: number) => (value - top) * pixels
    context!.drawImage(
      relief,
      (mapPercent(left) * size) / 100,
      (mapPercent(top) * size) / 100,
      size / zoom,
      size / zoom,
      0,
      0,
      size,
      size,
    )
    const footprint = ({ x: px, z: pz, w, d }: Rect, fill: string, stroke?: string) => {
      context!.fillStyle = fill
      context!.fillRect(x(px - w / 2), z(pz - d / 2), w * pixels, d * pixels)
      if (stroke) {
        context!.strokeStyle = stroke
        context!.lineWidth = 1
        context!.strokeRect(x(px - w / 2), z(pz - d / 2), w * pixels, d * pixels)
      }
    }
    for (const road of world.mapRoads) footprint(road, '#14202c')
    if (!landing(world.s).occupied) footprint(apron, '#2a3942', '#f9bd63')
    for (const house of world.houses)
      footprint({ ...house, w: houseWidth, d: houseWidth }, '#b4c9ba', '#172632')
    for (const structure of world.mapStructures) footprint(structure, '#b7c8cb')
    for (const tent of world.mapTents) footprint(tent, '#eea481', '#39333c')

    const setPosition = (node: HTMLElement, px: number, pz: number) => {
      node.style.left = (px * 100) / width + '%'
      node.style.top = (pz * 100) / width + '%'
    }
    const px = ((world.s.x - left) * width * zoom) / mapWidth
    const pz = ((world.s.z - top) * width * zoom) / mapWidth
    player.hidden = px < 0 || pz < 0 || px > width || pz > width
    setPosition(player, px, pz)
    const placed = player.hidden ? [] : [{ x: px, z: pz }]
    const lines: string[] = []
    for (const pin of pins) {
      const x = ((+pin.dataset.x! - left) * width * zoom) / mapWidth
      const z = ((+pin.dataset.z! - top) * width * zoom) / mapWidth
      pin.hidden = x < 0 || z < 0 || x > width || z > width
      if (pin.hidden) continue
      const half = 13
      const fits = (a: number, b: number) =>
        a >= half &&
        b >= half &&
        a <= width - half &&
        b <= width - half &&
        placed.every((p) => Math.abs(p.x - a) >= 27 || Math.abs(p.z - b) >= 27)
      let a = Math.min(width - half, Math.max(half, x))
      let b = Math.min(width - half, Math.max(half, z))
      if (!fits(a, b)) {
        search: for (let r = 28; r <= 84; r += 14) {
          for (let i = 0; i < 16; i++) {
            const angle = (i * Math.PI) / 8
            const nextX = x + Math.cos(angle) * r,
              nextZ = z + Math.sin(angle) * r
            if (!fits(nextX, nextZ)) continue
            a = nextX
            b = nextZ
            break search
          }
        }
      }
      if (Math.hypot(x - a, z - b) > 4) {
        const unit = 1000 / width
        lines.push(
          `<path d="M${x * unit} ${z * unit}L${a * unit} ${b * unit}"/><circle cx="${x * unit}" cy="${z * unit}" r="3"/>`,
        )
      }
      placed.push({ x: a, z: b })
      setPosition(pin, a, b)
    }
    leaders.innerHTML = lines.join('')
    const meters = 200 / 2 ** Math.floor(Math.log2(zoom))
    scaleBar.style.width = (meters * zoom * width) / mapWidth + 'px'
    scaleBar.textContent = meters + ' m'
    map!.classList.toggle('can-pan', zoom > 1)
  }
  function view(nextZoom: number, x: number, z: number) {
    zoom = Math.max(1, Math.min(8, nextZoom))
    const limit = landLimit - landLimit / zoom
    centerX = Math.max(-limit, Math.min(limit, x))
    centerZ = Math.max(-limit, Math.min(limit, z))
    render()
  }
  for (const pin of pins) {
    const show = () => {
      target.textContent = pin.dataset.label ?? ''
    }
    const hide = () => {
      target.textContent = ''
    }
    pin.onpointerenter = show
    pin.onpointerleave = hide
    pin.addEventListener('focusin', show)
    pin.addEventListener('focusout', hide)
  }
  for (const control of menu.querySelectorAll<HTMLButtonElement>('[data-zoom]')) {
    control.onclick = () => {
      const how = control.dataset.zoom
      if (how === 'reset') view(1, 0, 0)
      else if (how === 'out') view(zoom / 2, centerX, centerZ)
      else view(zoom * 2, zoom === 1 ? world.s.x : centerX, zoom === 1 ? world.s.z : centerZ)
    }
  }
  for (const detail of menu.querySelectorAll<HTMLButtonElement>('.surface-detail')) {
    detail.onclick = () => view(8, +detail.dataset.x!, +detail.dataset.z!)
  }
  map.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      const rect = map.getBoundingClientRect()
      const next = Math.max(1, Math.min(8, zoom * (e.deltaY < 0 ? 1.25 : 0.8)))
      const shift = mapWidth * (1 / zoom - 1 / next)
      view(
        next,
        centerX + ((e.clientX - rect.left) / rect.width - 0.5) * shift,
        centerZ + ((e.clientY - rect.top) / rect.height - 0.5) * shift,
      )
    },
    { passive: false },
  )
  let drag: { x: number; z: number } | undefined
  map.onpointerdown = (e) => {
    if (e.button !== 0 || zoom === 1 || (e.target as Element).closest('button')) return
    drag = { x: e.clientX, z: e.clientY }
    map.setPointerCapture(e.pointerId)
  }
  map.onpointermove = (e) => {
    if (!drag) return
    const metersPerPixel = mapWidth / (map.clientWidth * zoom)
    view(
      zoom,
      centerX - (e.clientX - drag.x) * metersPerPixel,
      centerZ - (e.clientY - drag.z) * metersPerPixel,
    )
    drag = { x: e.clientX, z: e.clientY }
  }
  map.onlostpointercapture = () => {
    drag = undefined
  }
  map.onkeydown = (e) => {
    if (e.target !== map) return
    const step = 90 / zoom
    switch (e.key) {
      case 'ArrowLeft':
        view(zoom, centerX - step, centerZ)
        break
      case 'ArrowRight':
        view(zoom, centerX + step, centerZ)
        break
      case 'ArrowUp':
        view(zoom, centerX, centerZ - step)
        break
      case 'ArrowDown':
        view(zoom, centerX, centerZ + step)
        break
      case '+':
        view(zoom * 2, centerX, centerZ)
        break
      case '-':
        view(zoom / 2, centerX, centerZ)
        break
      default:
        return
    }
    e.preventDefault()
  }
  const observer = new ResizeObserver(render)
  observer.observe(map)
  render()
  return () => observer.disconnect()
}

// Use the same height field as the player, with shaded relief and 5 m contours.
export function drawRelief(canvas: HTMLCanvasElement, p: number) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const n = canvas.width,
    pixels = ctx.createImageData(n, n)
  const palette = [
    [0.85, 1.34, 0.77],
    [1.8, 1, 0.39],
    [0.38, 1.36, 1],
    [1.25, 1.57, 1.7],
    [1.6, 0.71, 0.48],
    [1.2, 0.8, 1.69],
  ]
  const row = new Float32Array(n)
  for (let j = 0; j < n; j++) {
    let left = 0
    for (let i = 0; i < n; i++) {
      const x = (((i + 0.5) * 2) / n - 1) * landLimit,
        z = (((j + 0.5) * 2) / n - 1) * landLimit
      const h = height(x, z, p)
      const slope = i && j ? 2 * h - row[i] - left : 0
      const bright = 38 + h * 0.77 + slope * 12 + (Math.abs(h % 5) < 0.38 ? 14 : 0)
      const index = (j * n + i) * 4
      if (h < waterLevel[p])
        pixels.data.set(
          p === 4 ? [255, 83, 24, 255] : p === 3 ? [119, 211, 236, 255] : [22, 114, 160, 255],
          index,
        )
      else {
        const tint = palette[p]
        pixels.data.set([bright * tint[0] + 10, bright * tint[1] + 15, bright * tint[2] + 22, 255], index)
      }
      row[i] = left = h
    }
  }
  ctx.putImageData(pixels, 0, 0)
}
