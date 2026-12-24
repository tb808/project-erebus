import * as T from 'three'
import { ships, worlds } from './data.ts'
import { decks, leviathan } from './decks.ts'
import { apron, deckLevel, landing, stern } from './landing.ts'
import { Parts, black, gray, dark, white, nameplate, shuttle } from './models.ts'
import type { World } from './world.ts'

// Low, flush guidance lights keep the perimeter walkable on all six worlds.
function field(world: World, occupied: boolean) {
  const { x, z, w, d } = apron
  const m = new Parts()
  const c = worlds[world.s.p].accent
  const yellow = 0xffbb55
  const y = deckLevel + 0.012
  const sides = [-1, 1]
  // Do not pave over legacy colonies.
  if (occupied) return
  m.box(black, 0, 0, 0, w, 0.16, d)
  const surface = new T.Color(worlds[world.s.p].stone).lerp(new T.Color(0x475363), 0.65)
  const slabs = [surface.getHex(), surface.multiplyScalar(0.91).getHex()]
  const tile = 8
  const cols = Math.ceil(w / tile),
    rows = Math.ceil(d / tile)
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      m.box(
        slabs[(i + j) % 2],
        ((i + 0.5) * w) / cols - w / 2,
        0.094,
        ((j + 0.5) * d) / rows - d / 2,
        w / cols - 0.03,
        0.052,
        d / rows - 0.03,
      )
    }
  for (const s of sides) {
    // Perimeter and service lanes.
    m.box(white, s * (w / 2 - 1.1), y, 0, 0.14, 0.017, d - 2)
    m.box(white, 0, y, s * (d / 2 - 1.1), w - 2, 0.017, 0.14)
    m.box(dark, s * (w / 2 - 3.2), y, 0, 1.2, 0.016, d - 2.5)
    for (let j = 0; j < d / 4; j++) {
      const dz = 2 + 4 * j - d / 2
      m.glow(c, s * (w / 2 - 0.45), y + 0.01, dz, 0.31, 0.035, 1.46)
      m.box(yellow, s * (w / 2 - 3.2), y + 0.02, dz, 0.14, 0.02, 1.85)
    }
    for (const t of sides) {
      const px = s * (w / 2 - 4),
        pz = t * (d / 2 - 4)
      m.box(yellow, px - s * 2.4, y, pz, 5, 0.02, 0.36)
      m.box(yellow, px, y, pz - t * 2.4, 0.36, 0.02, 5)
      for (let j = 0; j < 6; j++)
        m.box(yellow, s * (w / 2 - 4 - j * 0.85), y, t * (d / 2 - 2.5), 0.33, 0.023, 1.1, 0, -0.49)
    }
    for (let j = 0; j < 8; j++) m.glow(c, s * 1.87, y + 0.018, -d / 2 + 0.44 + j * 0.78, 0.13, 0.03, 0.56)
  }
  // Heading and landing target.
  for (const r of [10, 10.7]) m.ring(r === 10 ? white : yellow, 0, y, 0, r, 0.066, Math.PI / 2)
  for (const dx of [-2.65, 2.65]) m.box(white, dx, y, 0, 1, 0.03, 9)
  m.box(white, 0, y, 0, 5, 0.03, 1)
  for (let j = 0; j < 3; j++)
    for (const s of sides)
      m.box(yellow, s * 0.53, y + 0.015, -d / 2 + 1.9 + j * 1.32, 1.22, 0.034, 0.24, 0, s * 0.53)
  const obj = m.done()
  obj.name = 'Grossschifffeld'
  obj.position.set(x, 0, z)
  world.scene.add(obj)
  world.block(x, z, w, d, deckLevel, 0)
}

export function parkShip(world: World) {
  const { ship } = world.s
  const { x, y, z, heavy, lift, door, occupied } = landing(world.s)
  const { wing, bow, accent } = decks[ship]
  field(world, occupied)
  const model = shuttle(ship, lift ? 'flight' : 'land')
  world.playerShip = model
  model.position.set(x, y, z)
  if (heavy) model.rotation.y = Math.PI
  world.scene.add(model)
  if (lift) {
    // Existing player buildings stay accessible. The short path to the old
    // lift remains available even when the entire strip has been built over.
    const m = new Parts()
    m.tube(dark, x, 0.12, 8, 2.32, 0.24, 0, 0, 2.32, 32)
    m.ring(accent, x, 0.25, 8, 2.18, 0.055, Math.PI / 2, true)
    for (const s of [-1, 1]) {
      m.box(gray, x + s * 1.65, 1.72, 8, 0.4, 3.44, 0.64)
      m.glow(accent, x + s * 1.65, 1.75, 8.34, 0.12, 3.32, 0.08)
      m.beam(accent, [x + s * 1.45, 3.64, 8], [x + s * 1.45, y + 1, stern], 0.035, true)
    }
    m.box(dark, x, 3.55, 8, 4.1, 0.71, 0.69)
    world.scene.add(m.done())
    const pad = new T.Group()
    nameplate(pad, 'Bordlift  /  ' + ships[ship][0], accent, 3.9, 0.57, 3.55, 8.36, false)
    pad.position.x = x
    world.scene.add(pad)
    world.block(x, 8, 3.8, 0.72, 3.9)
  } else if (heavy) {
    // The saucer's rim is circular. Keep its corners open for walking.
    if (ship === 5) {
      for (let i = -bow; i < bow; i++) {
        const dz = Math.min(Math.abs(i), Math.abs(i + 1))
        world.block(x, z + i + 0.5, 2 * Math.sqrt(wing * wing - dz * dz), 1, 11, deckLevel)
      }
    } else world.block(x, z, 2 * wing, 2 * bow, ship === leviathan ? 35 : ship === 7 ? 15 : 13, deckLevel)
    world.block(x, stern - 1.36, 3.18, 2.88, 0.85, deckLevel)
  } else {
    world.block(x, 4, 7.2, 9.4, 3.4)
    world.block(x, -1.45, 2.43, ship === 1 ? 3.8 : 2.13, 2.3, 0)
    if (ship === 2) for (const side of [-1, 1]) world.block(x + side * 4.1, 4.25, 1.76, 5.4, 2.19, 1)
  }
  world.point('ship', ships[ship][0], x, door, new T.Group())
}
