import * as T from 'three'
import { Parts, blue, dark, gray, white, black, orange, nameplate } from './models.ts'
import { center, sections, gallery, hall, upper, wings } from './station-layout.ts'
import { elevators } from './promenade.ts'
import { berths } from './showroom.ts'
import { decks } from './decks.ts'
const gold = 0xffb54f,
  mint = 0x60ffcb,
  side = [-1, 1],
  half = Math.PI / 2

// Traffic control sits on the eastern side of the high bay, clear of the central skylight.
export function controlTower(m: Parts) {
  const x = 51,
    z = -145
  m.tube(dark, x, 26, z, 22, 8, 0, 0, 16, 16)
  m.ring(gold, x, 29, z, 17, 1, half, true)
  m.tube(gray, x, 46, z, 12, 34, 0, 0, 7, 12)
  for (let j = 0; j < 8; j++) {
    const a = (j * Math.PI) / 4,
      dx = Math.cos(a),
      dz = Math.sin(a)
    m.beam(white, [x + dx * 18, 26, z + dz * 18], [x + dx * 8, 56, z + dz * 8], 1.4)
    m.beam(blue, [x + dx * 12, 32, z + dz * 12], [x + dx * 8, 56, z + dz * 8], 0.56, true)
  }
  m.tube(white, x, 60, z, 10, 8, 0, 0, 22, 16)
  m.tube(black, x, 69, z, 22, 10, 0, 0, 25, 16)
  for (const y of [65, 70]) m.ring(blue, x, y, z, y === 65 ? 22.4 : 24, 0.92, half, true)
  m.tube(white, x, 75, z, 26, 4, 0, 0, 21, 16)
  m.tube(gray, x, 79, z, 18, 5, 0, 0, 12, 16)
  m.ring(gold, x, 82, z, 12, 0.75, half, true)
  for (let j = -1; j <= 1; j++) {
    const a = x + j * 9,
      h = j ? 17 : 36
    m.tube(gray, a, 81 + h / 2, z, 1.9, h, 0, 0, 0.61)
    m.ball(j ? gold : 0xff5042, a, 81 + h, z, 1.28, 1.28, 1.28, true)
  }
}

// Also visible through the windows of the two trading floors.
export function tankBanks(m: Parts) {
  for (const s of side) {
    const c = s < 0 ? gold : mint
    for (const z of [-31, 6]) {
      m.box(dark, s * (wings.edge + 16), -5, z, 35, 5, 5)
      m.beam(gray, [s * 67, -8, z], [s * 108, 2, z], 2.1)
    }
    for (let j = 0; j < 2; j++) {
      const x = s * (wings.edge + 13 + j * 15)
      m.tube(white, x, 4, -12, 6.6, 43, half, 0, 6.6, 20)
      for (const k of side) {
        m.ball(gray, x, 4, -12 + k * 21, 6.36, 6.36, 5)
        m.tube(dark, x, 4, -12 + k * 16, 7, 7, half)
        m.ring(c, x, 4, -12 + k * 16, 7, 0.82, 0, true)
        m.ring(gray, x, 4, -12 + k * 5, 6.8, 0.8)
      }
    }
  }
}

export function stationHull(view: 'orbit' | 'promenade' = 'orbit') {
  const onDeck = view === 'promenade'
  const m = new Parts()
  controlTower(m)
  tankBanks(m)
  const colors = [blue, orange, mint, gold, gold, gold, mint]
  for (const [i, { x, z, w, d, height: h, base: y }] of sections().entries()) {
    if (onDeck && y === upper.y) continue
    const c = colors[i],
      roof = y + h
    m.box(black, x, y - 4, z, w + 1, 8, d + 1, 0, 0, 0, 2)
    m.box(gray, x, y - 2, z, w + 2, 3, d + 2)
    m.box(0x17374a, x, y + h * 0.45, z, w, h * 0.9, d)
    // Strips of armoured glass and overhead beams distinguish the three hangar heights.
    const lanes = Math.ceil(w / 14),
      columns = Math.ceil(d / 14)
    for (const t of side) {
      m.glow(c, x, y - 0.4, z + t * (d / 2 + 0.92), w, 0.94, 0.6)
      m.glow(c, x + t * (w / 2 + 0.92), y - 0.4, z, 0.6, 0.94, d)
      m.box(white, x + (t * w) / 2, roof, z, 2.4, 2.8, d + 2)
      m.box(white, x, roof, z + (t * d) / 2, w, 2.8, 2.4)
      for (let j = 0; j < columns; j++) {
        const row = z - d / 2 + (d * (j + 0.5)) / columns
        m.box(0x1f4b63, x + (t * w) / 2, y + h / 2, row, 0.92, h - 3, d / columns - 0.6)
        m.box(gray, x + (t * w) / 2, y + h / 2, row - d / columns / 2, 2.5, h, 1.1)
        m.glow(c, x + t * (w / 2 + 0.53), y + h * 0.68, row, 0.2, 0.68, (d / columns) * 0.8)
      }
      for (let j = 0; j < lanes; j++) {
        const a = x - w / 2 + (w * (j + 0.5)) / lanes
        m.box(0x214058, a, y + h / 2, z + (t * d) / 2, w / lanes - 0.7, h - 2, 1)
        m.box(white, a - w / lanes / 2, y + h / 2, z + (t * d) / 2, 1.35, h, 2.1)
        for (const l of [-1, 0, 1])
          m.glow(
            c,
            a + (w / lanes) * l * 0.23,
            y + h * 0.65,
            z + t * (d / 2 + 0.6),
            (w / lanes) * 0.15,
            1,
            0.24,
          )
      }
    }
    for (let j = 0; j < columns; j++) {
      const row = z - d / 2 + (d * (j + 0.5)) / columns
      m.box(0x235572, x, roof - 0.78, row, w - 2, 0.9, d / columns - 0.66)
      m.box(gray, x, roof, row - d / columns / 2, w, 1.4, 1.2)
    }
    for (let j = 1; j < lanes; j++) m.box(0x769ba8, x - w / 2 + (w * j) / lanes, roof, z, 0.62, 1, d)
    if (i === 6) {
      for (let j = 0; j < 10; j++) {
        const row = z + (j / 9 - 0.5) * d
        for (const t of side) m.beam(white, [0, roof + 4, row], [t * 14, roof, row], 0.69)
      }
      for (const t of side) m.box(0x286484, t * 7, roof + 2, z, 14.52, 0.68, d, 0, 0, -t * 0.278)
      m.glow(mint, 0, roof + 4, z, 0.75, 0.7, d)
      for (const t of side) {
        m.box(white, t * 27, roof - 1, z, 26, 3, d)
        m.glow(mint, t * 14, roof + 0.6, z, 0.75, 0.58, d)
        m.box(dark, t * 27, roof + 0.64, z, 17, 0.75, d - 9)
      }
    }
    for (const t of side)
      for (const k of side)
        m.ball(t < 0 ? 0xff4e43 : mint, x + (t * w) / 2, roof + 1.42, z + (k * d) / 2, 0.65, 0.65, 0.65, true)
  }

  // Inclined transfer shafts run from the two lifts in the bazaar to the promenade.
  if (!onDeck)
    for (const lift of elevators) {
      const a: [number, number, number] = [lift.x, 8, lift.z],
        b: [number, number, number] = [0, upper.y, upper.z + lift.upperZ]
      m.beam(gray, a, b, 4)
      m.beam(mint, [a[0] + 4, 8, a[2]], [4, b[1], b[2]], 0.46, true)
    }
  // Reinforced keel, power conduits and radiators under the decks.
  m.box(dark, 0, -12, -135, 26, 13, 329, 0, 0, 0, 3)
  for (const t of side) {
    m.tube(orange, t * 9, -18, -135, 2.3, 314, half)
    for (let j = 0; j < 10; j++) {
      const z = -27 * j
      m.box(gray, 0, -15, z, 29, 10, 4)
      m.glow(blue, t * 15, -16, z, 1.3, 1.5, 3)
    }
    m.box(gray, t * 100, -6, -136, 68, 5, 5)
    for (let j = 0; j < 4; j++) {
      const x = t * (86 + j * 15)
      m.box(0x142650, x, -3, -136, 13, 1.6, 78)
      for (let k = -5; k <= 5; k++) m.box(0x3a68a1, x, -2, -136 + k * 6.8, 13, 0.6, 0.62)
      m.glow(blue, x, -2, -136, 0.36, 0.8, 78)
    }
    // Mooring arms frame the arrival gate without closing off the view from Hangar 01.
    m.box(dark, t * 12, -3, 52, 4, 6, 29)
    m.glow(blue, t * 12, 0.2, 52, 0.55, 0.52, 29)
    m.box(white, t * 12, 6, 64, 3, 17, 3)
    m.glow(gold, t * 12, 7, 65.6, 1, 14, 0.4)
    for (let j = 0; j < 4; j++) m.glow(blue, t * 5, -0.25, 46 + j * 5, 1.5, 0.5, 2)
    // Wing loading locks.
    const x = t * (wings.edge - 19)
    m.box(black, x, 6, wings.south + 1, 21, 13, 3)
    for (const k of side) m.glow(t < 0 ? orange : mint, x + k * 9, 6, wings.south + 2.6, 0.72, 12, 0.28)
    m.glow(t < 0 ? orange : mint, x, 11.8, wings.south + 2.6, 18, 0.6, 0.32)
  }
  for (const { id, x, z, color } of berths) {
    const length = decks[id].bow * 2
    const y = (z < gallery.annex ? 46 : z < gallery.split ? 22 : 16) + 1
    for (const t of side) m.glow(color, x + length * t * 0.5, y, z, 0.65, 0.55, decks[id].wing * 1.6)
  }
  // Service gantries on the flagship hangar.
  for (const x of [-178, -126, -74, -22]) {
    m.box(white, x, 48, -251, 5, 4, 120)
    m.box(dark, x, 51, -251, 8, 2, 86)
    m.glow(gold, x, 52, -251, 1.3, 0.75, 76)
  }
  m.box(dark, 0, 7, hall.south + 1, 23, 13, 2)
  m.glow(blue, 0, 12, hall.south + 2.1, 22, 0.86, 0.4)
  for (const a of side) m.glow(blue, a * 10.7, 6, hall.south + 2.1, 0.72, 12, 0.4)
  if (!onDeck) m.box(black, 0, 28, 49, 76, 11, 1.8)
  const shell = m.done()
  if (!onDeck) nameplate(shell, 'MERIDIAN', gold, 71, 10.3, 28, 50, false)
  const bay = new T.Group()
  bay.position.x = -109
  nameplate(bay, '02     /     LEVIATHAN   IX', gold, 86, 9, 26, gallery.annex + 1.5, false)
  shell.add(bay)
  if (onDeck) {
    shell.position.set(0, -upper.y, -upper.z)
    shell.traverse((mesh) => (mesh.castShadow = false))
    return shell
  }
  // Compose around the actual centre of the flight collision sphere.
  shell.position.set(-center.x, -center.y, -center.z)
  const station = new T.Group()
  station.add(shell)
  return station
}
