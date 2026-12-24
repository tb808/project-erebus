import * as T from 'three'
import { merchants } from './market.ts'
import { hall, wings } from './station-layout.ts'
import { person, pose } from './characters.ts'
import { Parts, gray, white, black, dark, orange, blue, nameplate } from './models.ts'
import type { World } from './world.ts'

const sides = [-1, 1],
  half = Math.PI / 2,
  mint = 0x61ffca,
  gold = 0xffbe63
const timber = 0x884a33
function label(world: World, x: number, y: number, z: number, text: string, c: number, w: number, angle = 0) {
  const group = new T.Group()
  group.position.set(x, y, z)
  group.rotation.y = angle
  nameplate(group, text, c, w, w * 0.13, 0, 0.04, true)
  world.scene.add(group)
}
function shop(world: World, m: Parts, i: number, offset: number) {
  const { id, x, z, name, keeper, color: c } = merchants[i]
  const coat = i < 3 ? 0x303745 : 0x205159
  m.box(coat, x, 2.5, z + 5, 14, 5, 0.6)
  m.box(dark, x, 0.63, z, 12, 1.26, 1.45)
  m.box(white, x, 1.23, z, 12.3, 0.16, 1.6)
  m.glow(c, x, 1, z - 0.76, 12, 0.1, 0.05)
  m.box(coat, x, 5.2, z + 1.8, 15, 0.52, 8.6)
  m.glow(c, x, 4.9, z - 2.48, 15, 0.14, 0.15)
  m.box(black, x, 4.02, z - 2.39, 13.8, 1.78, 0.22)
  label(world, x, 4.03, z - 2.58, name, c, 12, Math.PI)
  label(world, x, 0.56, z - 0.78, keeper, c, 4, Math.PI)
  for (const s of sides) {
    m.box(gray, x + s * 6.9, 2.45, z, 0.38, 5, 7)
    m.glow(c, x + s * 6.9, 2.45, z - 3.55, 0.12, 4.8, 0.11)
    for (let row = 0; row < 3; row++) {
      const h = 0.72 + row * 1.32
      m.box(timber, x + s * 3, h, z + 4, 5.7, 0.14, 1.2)
      for (let j = 0; j < 5; j++) {
        const a = x + s * (1 + j)
        m.box(row % 2 ? gray : coat, a, h + 0.56, z + 4, 0.9, 0.98, 0.92)
        m.glow(c, a, h + 0.66, z + 3.52, 0.49, 0.15, 0.03)
      }
    }
    for (let j = 0; j < 4; j++) {
      const a = x + s * (1.5 + j * 1.12)
      if (i < 2) {
        m.box(black, a, 1.4, z, 0.99, 0.18, 1.14)
        m.put(
          new T.DodecahedronGeometry(0.49),
          [0xae7958, 0xe6bf8d, 0x98a7b8, 0x586977][j],
          a,
          1.93,
          z,
          0.4,
          j,
        )
        if (i === 1) m.ring(c, a, 1.56, z, 0.48, 0.025, half, true)
      } else if (id === 'fuel') {
        m.tube(gray, a, 1.92, z, 0.37, 1.24)
        m.tube(c, a, 1.9, z, 0.39, 0.54)
        m.tube(black, a, 2.6, z, 0.13, 0.21)
        m.ring(orange, a, 2.71, z, 0.17, 0.044, half)
      } else if (id === 'botanic') {
        m.tube(timber, a, 1.58, z, 0.33, 0.55, 0, 0, 0.44)
        for (let k = -1; k <= 1; k++)
          m.put(
            new T.IcosahedronGeometry(0.27).scale(0.7, 2, 1),
            k ? 0x48865b : 0x9cc452,
            a + k * 0.21,
            2.05,
            z,
            0.24,
            0,
            k * -0.58,
          )
      } else if (id === 'outdoor') {
        m.ball(white, a, 1.82, z, 0.45, 0.51, 0.45)
        m.ball(0x123045, a, 1.86, z - 0.15, 0.39, 0.26, 0.39)
        m.glow(gold, a, 1.96, z - 0.5, 0.35, 0.045, 0.06)
      } else {
        m.box(gray, a, 1.7, z, 0.95, 0.75, 1)
        m.glow(c, a, 1.74, z - 0.52, 0.66, 0.09, 0.06)
        m.tube(black, a, 2.14, z, 0.31, 0.13)
        m.put(new T.OctahedronGeometry(0.35), c, a, 2.66, z, 0, 0.35, j * 0.31, true)
      }
    }
  }
  const clerk = person(i, i, false, c)
  m.box(coat, x, 0.135, z + 1.9, 3, 0.27, 2.2)
  clerk.position.set(x, 0.27, z + 1.6)
  clerk.rotation.y = Math.PI
  clerk.name = keeper
  world.scene.add(clerk)
  world.block(x, z + 2, 14.35, 6.2, 5.5)
  // Keep the front of the counter approachable despite the projecting canopy.
  world.point(id, name + ' · ' + keeper, x, z - 1.1, new T.Group(), 'shop', offset + i)
  return clerk
}
export function tradeHalls(world: World, m: Parts, offset: number) {
  const { edge, north, south, passage } = wings,
    inside = hall.width / 2
  const w = edge - inside,
    depth = south - north,
    mid = (north + south) / 2
  const visitors: T.Group[] = [],
    trolleys: T.Group[] = []
  for (const s of sides) {
    const center = (s * (edge + inside)) / 2,
      west = s < 0,
      c = west ? gold : mint,
      theme = west ? 0x47362d : 0x183e43
    const name = west ? 'West   /   Industrie' : 'Ost   /   Versorgung'
    m.box(black, center, -0.23, mid, w, 0.42, depth)
    for (let i = 0; i < 10; i++)
      for (let j = 0; j < 8; j++) {
        m.box(
          (i + j) % 2 ? 0x334351 : 0x374b59,
          s * (inside + ((i + 0.5) * w) / 10),
          -0.044,
          north + ((j + 0.5) * depth) / 8,
          w / 10 - 0.04,
          0.088,
          depth / 8 - 0.04,
        )
      }
    m.box(dark, center, 14, mid, w, 0.45, depth)
    m.box(theme, center, 6.9, north, w, 13.8, 0.42)
    m.pane(s * edge, 7, mid, depth, 14, half)
    m.pane(center, 7, south, w, 14)
    m.box(black, center, 0.78, south, w, 1.56, 0.44)
    m.glow(c, center, 1.56, south, w, 0.1, 0.52)
    for (const z of [north, south]) world.block(center, z, w, 0.55, 14)
    for (const z of [passage - 2.7, passage + 2.7, -9, -4]) {
      m.glow(c, center, 0.014, z, w, 0.025, 0.09)
      m.glow(white, center, 13.62, z, w, 0.1, 0.26)
    }
    for (let j = 0; j < 9; j++) {
      const x = s * (inside + 4 + 8.5 * j)
      m.box(gray, x, 7, mid, 0.52, 14, 0.7)
      world.block(x, mid, 0.65, 0.8, 14)
      m.box(gray, x, 7, south - 0.37, 0.6, 14, 0.66)
      m.box(gray, x, 13.5, mid, 0.5, 0.75, depth)
      m.beam(gray, [x, 8, mid], [x, 13.4, mid - 7], 0.23)
      m.glow(c, x, 5, mid - 0.41, 0.1, 8, 0.11)
      for (const k of sides)
        m.box(c, x, 0.035, passage + k * 0.52, 1.4, 0.03, 0.15, 0, -s * k * 0.58, 0, 0, true)
    }
    // Service lockers, insulated pipes and signs above the cross aisles.
    for (const y of [9, 10.3]) m.tube(y === 9 ? gray : theme, center, y, north + 0.85, 0.52, w, 0, half)
    for (let j = 0; j < 8; j++) {
      const x = s * (22 + 8.5 * j)
      m.box(gray, x, 6.9, north + 0.48, 0.61, 13.8, 0.66)
      m.box(dark, x, 9.6, north + 1, 0.83, 3, 0.91)
      m.glow(c, x, 4, north + 0.85, 0.13, 6, 0.14)
      const a = x + s * 4.25
      m.box(black, a, 2.35, north + 0.42, 7.25, 4.7, 0.52)
      for (let k = -2; k <= 2; k++) {
        const u = a + 1.39 * k
        m.box(k % 2 ? theme : gray, u, 2.34, north + 0.72, 1.32, 4.3, 0.18)
        m.box(black, u, 2.45, north + 0.83, 0.86, 1.1, 0.14)
        m.glow(c, u, 2.55, north + 0.92, 0.47, 0.13, 0.04)
        for (let r = 0; r < 3; r++) m.box(black, u, 0.68 + r * 0.23, north + 0.82, 0.81, 0.09, 0.05)
      }
      world.block(x + s * 2.1, north + 0.5, 4.4, 1, 13.8)
      world.block(a, north + 0.5, 7.4, 1, 4.7)
    }
    for (const x of [s * 41, s * 63]) {
      for (const k of sides) m.tube(gray, x + k * 2.7, 9.4, -23, 0.08, 8.6)
      label(world, x, 4.92, -23, west ? '↑  Giesserei' : '↑  Frachtterminal', c, 6.8, Math.PI)
      m.glow(c, x, 4.35, -23, 6.8, 0.09, 0.09)
      for (let j = -21; j < -9; j += 2) m.box(c, x, 0.017, j, 0.13, 0.026, 1.12, 0, 0, 0, 0, true)
    }
    // Open junction at the north end of the bazaar.
    m.box(black, s * inside, 9.5, passage, 0.5, 9, 8)
    m.glow(c, s * inside, 5.1, passage, 0.65, 0.15, 8)
    label(world, s * inside, 6.15, passage, name, c, 7.5, -s * half)
    label(
      world,
      s * 7,
      4.51,
      passage + 2,
      west ? '←  Erze   /   Giesserei' : 'Fracht   /   Ausrüstung  →',
      c,
      7.1,
    )
    label(world, s * 50, 6.8, north + 1.06, name, c, 24)
    world.point(west ? 'westGate' : 'eastGate', name, s * inside, passage, new T.Group(), 'junction')
    const id = west ? 'foundry' : 'freightDesk'
    const title = west ? 'Giesserei' : 'Frachtterminal'
    world.point(id + 'Aisle', 'Durchgang · ' + title, s * 41, -26, new T.Group(), 'junction')
    m.box(theme, center, 0.78, 1, 8, 1.56, 2.3)
    m.glow(c, center, 1.5, 1, 8.1, 0.13, 2.4)
    m.box(black, center, 2.08, 1, 6, 1.13, 0.4)
    label(world, center, 2.08, 0.72, title, c, 5.7, Math.PI)
    world.point(id, title, center, -0.35, new T.Group(), id)
    world.block(center, 1, 8.2, 2.4, 2.7)
    for (const k of sides) {
      const x = center + 18 * k
      if (west) {
        for (let j = -1; j <= 1; j++) {
          const a = x + 4.6 * j
          m.tube(gray, a, 5, 6, 2, 10, 0, 0, 1.7, 16)
          for (const y of [1, 3, 7, 9]) m.tube(dark, a, y, 6, 2.1, 0.4)
          for (let b = 0; b < 6; b++) m.glow(0xff7b33, a - 1.16 + 0.46 * b, 5, 4, 0.21, 2.7, 0.16)
          m.tube(gray, a, 11, 6, 1, 4)
          world.block(a, 6, 4.4, 4.4, 13)
        }
      } else {
        for (let j = -1; j <= 1; j++)
          for (let k = 0; k < 2; k++) {
            const a = x + j * 4.1
            m.box(k ? 0x3f817f : gray, a, 1.48 + 3 * k, 6, 3.9, 2.9, 6)
            for (const side of sides) m.box(dark, a + side * 1.22, 1.48 + 3 * k, 6, 0.27, 2.98, 6.1)
            m.glow(c, a, 1.73 + 3 * k, 2.93, 1.45, 0.18, 0.08)
          }
        world.block(x, 6, 12.2, 6.1, 6)
      }
      if (k === 1)
        for (const row of [-7, 11]) {
          const x = s * 78
          m.box(white, x, 0.41, row, 8, 0.82, 1.54)
          m.box(theme, x, 0.91, row + 0.6, 8, 1, 0.36)
          world.block(x, row, 8, 1.54, 1.4)
        }
    }
    // Transport crane running along the warehouse rail.
    m.box(dark, center, 12, 5, 61, 0.72, 1.1)
    const crane = new Parts()
    crane.box(orange, 0, 11.4, 5, 5, 1.24, 2)
    for (const k of sides) crane.tube(gray, k * 1.5, 10.1, 5, 0.07, 2.6)
    crane.box(theme, 0, 8, 5, 4, 1.97, 2.56)
    crane.glow(c, 0, 7.34, 3.68, 3.9, 0.14, 0.12)
    const trolley = crane.done()
    world.scene.add(trolley)
    trolleys.push(trolley)
    for (let j = 0; j < 6; j++) {
      const guest = person((j + (west ? 0 : 3)) % 6, j, false, j % 2 ? c : gray)
      world.scene.add(guest)
      visitors.push(guest)
    }
  }
  const staff = merchants.map((_, i) => shop(world, m, i, offset))
  return (t: number) => {
    for (const [i, clerk] of staff.entries()) pose(clerk, t + i, 0)
    for (const [i, cart] of trolleys.entries()) cart.position.x = (i ? 52 : -52) + Math.sin(0.32 * t + i) * 9
    for (const [i, guest] of visitors.entries()) {
      const a = t * 0.115 + i * 2.1,
        sign = i < 6 ? -1 : 1
      guest.position.set(sign * (51 + Math.sin(a) * 28), 0, i % 2 ? -6 + (i % 3) : passage - 1.8 + (i % 4))
      guest.rotation.y = Math.atan2(sign * Math.cos(a), 0.1)
      pose(guest, t + i, 0.42 * Math.cos(a) * Math.sin(t * 5))
    }
  }
}
