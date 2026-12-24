import * as T from 'three'
import {
  Parts,
  black,
  dark,
  white,
  gray,
  orange,
  blue,
  red,
  shuttle,
  nameplate,
  weaponModel,
} from './models.ts'
import { decks, equipment, type Facility } from './decks.ts'
import { ships } from './data.ts'
import { berths } from './showroom.ts'
import type { World } from './world.ts'

// The visitor looks across the aisle. Only rebuild the visible side of the
// hangar outside the glass, without adding a second set of interaction points.
export function cockpitWindow(world: World, m: Parts, id: number) {
  const berth = berths[id],
    opposite = berths[id ^ 1]
  const across = -Math.abs(berth.x - opposite.x)
  // The frame and floor shift forward with the bridge. The other ship is in scene coordinates.
  const offset = decks[id].d - 5.4
  m.box(dark, 0, 0.67, -5.4, 5, 1.36, 0.23)
  m.box(dark, 0, 3.04, -5.4, 5, 0.44, 0.24)
  for (const side of [-1, 1]) {
    m.box(dark, side * 2.17, 2.1, -5.4, 0.62, 1.65, 0.24)
    m.beam(gray, [side * 1.68, 1.33, -5.19], [side * 1.89, 2.88, -5.19], 0.068)
    m.glow(blue, side * 1.03, 2.79, -5.21, 1.61, 0.035, 0.04)
  }
  m.pane(0, 2.08, -5.35, 3.84, 1.55)
  const vessel = shuttle(opposite.id)
  vessel.position.set(0, id >= 4 ? -3 : -0.62, across)
  vessel.rotation.y = Math.PI
  world.scene.add(vessel)
  const sign = new T.Group()
  nameplate(
    sign,
    opposite.name,
    opposite.color,
    id >= 4 ? 18 : 9,
    id >= 4 ? 2 : 1.22,
    id >= 4 ? 13 : 6.28,
    across,
    false,
  )
  world.scene.add(sign)
  if (id >= 4) {
    m.box(0x2a3747, 0, -3.21, -60, 96, 0.36, 110)
    for (const s of [-1, 1]) m.glow(blue, 0, -3, -Math.abs(berth.x) + s * 3 + offset, 96, 0.09, 0.18)
    m.ring(opposite.color, 0, -2.99, across + offset, decks[opposite.id].bow + 2, 0.09, Math.PI / 2, true)
  } else {
    m.box(0x2a3747, 0, -0.92, -27, 64, 0.34, 43)
    m.box(dark, 0, 0.17, -48, 64, 1.85, 0.27)
    m.glow(blue, 0, 1.2, -47.8, 64, 0.1, 0.1)
    m.ring(opposite.color, 0, -0.62, across + offset, 9, 0.07, Math.PI / 2, true)
    for (const dz of [-3.1, 3.1]) m.glow(blue, 0, -0.72, across / 2 + dz, 64, 0.03, 0.12)
    for (let x = -28; x <= 28; x += 8) {
      m.box(gray, x, 6.6, -47.82, 0.6, 14.6, 0.65)
      m.beam(gray, [x, 7.2, -47.6], [x, 14, -36], 0.36)
      m.beam(blue, [x, 6.6, -47.6], [x, 13.4, -36], 0.05, true)
      m.beam(white, [x, 14, -36], [x, 16, -16], 0.25)
    }
  }
  const stars = []
  for (let i = 0; i < 1300; i++) stars.push(100 * Math.sin(i * 67.1), 18 + 28 * Math.cos(i * 16.7), -92)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(stars, 3))
  world.scene.add(
    new T.Points(g, new T.PointsMaterial({ size: 1.4, sizeAttenuation: false, color: 0xcce8ff })),
  )
  world.scene.background = new T.Color(0x091428)
}

export function outfit(world: World, m: Parts) {
  const side = -1.57
  // Bunk, folded blanket and reading lamp.
  m.box(dark, side, 0.33, 0, 1.25, 0.66, 2.52)
  m.box(white, side, 0.79, 0, 1.2, 0.28, 2.46, 0, 0, 0, 0.12)
  m.box(0x287884, side, 0.94, 0.37, 1.21, 0.21, 1.72, 0, 0, 0, 0.08)
  m.box(white, side, 1.05, -0.86, 0.94, 0.27, 0.59, 0, 0, 0, 0.12)
  for (const z of [0.77, 0.94]) m.box(orange, side, 1.05, z, 1.23, 0.03, 0.07)
  m.box(dark, side, 2.43, 0, 1.19, 0.18, 2.56)
  m.glow(0xffdcac, side, 2.33, -0.86, 0.7, 0.04, 0.27)
  world.block(side, 0, 1.25, 2.52, 1.13)
  for (const s of [-1, 1]) {
    m.glow(orange, s * 1.06, 3.01, 0, 0.045, 0.07, 8.75)
    m.glow(orange, s * 0.95, 1.27, 4.91, 0.058, 2.3, 0.04)
  }
}

const half = Math.PI / 2,
  sides = [-1, 1]
export function plaque(
  world: World,
  text: string,
  color: number,
  x: number,
  y: number,
  z: number,
  width: number,
  yaw = 0,
) {
  const sign = new T.Group()
  sign.position.set(x, y, z)
  sign.rotation.y = yaw
  nameplate(sign, text, color, width, width * 0.147, 0, 0.02, false)
  world.scene.add(sign)
}

export function freight(world: World, m: Parts, x: number, z: number, high: boolean) {
  const side = Math.sign(x)
  const layers = high ? 2 : 1
  for (let i = 0; i < layers; i++) {
    const y = 0.64 + i * 1.3
    m.box(i ? 0xa86e25 : 0x49647c, x, y, z, 1.34, 1.26, 2.06, 0, 0, 0, 0.1)
    for (const s of sides) m.box(black, x, y, z + s * 0.71, 1.38, 1.3, 0.12)
    m.box(white, x - side * 0.678, y + 0.2, z, 0.042, 0.33, 0.75)
    for (let j = -3; j <= 3; j++)
      m.box(black, x - side * 0.711, y + 0.21, z + j * 0.074, 0.025, 0.21, j % 2 ? 0.025 : 0.053)
    m.glow(orange, x - side * 0.705, y - 0.28, z, 0.05, 0.087, 0.56)
  }
  world.block(x, z, 1.38, 2.06, layers * 1.3)
}

export function station(world: World, m: Parts, key: Facility, x: number, z: number, visiting: boolean) {
  const [label, menu, c] = equipment[key]
  const sign = Math.sign(x),
    face = x - sign * 0.69
  const b = m.box.bind(m),
    g = m.glow.bind(m)
  const pointX = x - sign * 0.82
  world.point(
    visiting ? 'show-' + key : key === 'hold' ? 'cargo' : key,
    label,
    pointX,
    z,
    new T.Group(),
    visiting ? 'exhibit' : key === 'hold' ? 'cargo' : 'facility',
    menu,
  )
  plaque(world, label, c, face, 2.47, z, 2.25, -sign * half)
  if (key === 'hold') {
    freight(world, m, x, z, false)
    b(dark, x, 1.76, z, 1.34, 0.76, 1.24)
    g(c, face, 1.75, z, 0.04, 0.51, 0.95)
    for (let j = 0; j < 3; j++) b(black, face - sign * 0.024, 1.63 + j * 0.12, z, 0.025, 0.06, 0.66)
    return
  }
  world.block(x, z, 1.35, 2.34, 2.3)
  b(dark, x, 0.46, z, 1.24, 0.92, 2.24)
  b(key === 'med' ? white : gray, x, 0.97, z, 1.38, 0.14, 2.35, 0, 0, 0, 0.064)
  g(c, face, 0.85, z, 0.048, 0.045, 2.19)
  if (key === 'med') {
    b(0x38728a, x, 1.11, z, 1.17, 0.17, 2.17, 0, 0, 0, 0.075)
    b(white, x, 1.25, z - 0.8, 0.92, 0.15, 0.5, 0, 0, 0, 0.069)
    b(white, x + sign * 0.49, 1.81, z, 0.17, 1.8, 2.35)
    g(0x28ac78, x + sign * 0.39, 1.92, z, 0.06, 0.57, 0.17)
    g(0x28ac78, x + sign * 0.39, 1.92, z, 0.06, 0.17, 0.58)
    for (const dz of [-0.98, 0.98]) {
      b(gray, x, 1.51, z + dz, 1.35, 1.1, 0.07)
      g(c, x, 2.08, z + dz, 1.4, 0.06, 0.09)
    }
  } else if (key === 'chart' || key === 'lab') {
    m.tube(black, x, 1.12, z, 0.59, 0.21, 0, 0, 0.56, 32)
    m.ring(c, x, 1.24, z, 0.51, 0.027, half, true)
    if (key === 'chart') {
      m.ball(0xffb747, x, 1.78, z, 0.16, 0.16, 0.16, true)
      for (let j = 0; j < 3; j++) {
        const r = 0.32 + 0.16 * j
        m.ring(c, x, 1.78, z, r, 0.012, 1.3 + 0.25 * j, true)
        m.ball(j ? blue : white, x, 1.78 + Math.cos(1.3 + 0.25 * j) * r, z + r, 0.068, 0.068, 0.068, true)
      }
    } else {
      for (let j = 0; j < 14; j++) {
        const dx = 0.21 * Math.cos(j * 0.51),
          dz = 0.21 * Math.sin(j * 0.51),
          y = 1.32 + j * 0.072
        m.beam(white, [x - dx, y, z - dz], [x + dx, y, z + dz], 0.014)
        for (const s of sides)
          m.ball(s === 1 ? c : blue, x + s * dx, y, z + s * dz, 0.052, 0.052, 0.052, true)
      }
      for (const s of sides)
        for (let j = 0; j < 3; j++) {
          m.tube(gray, x + (j - 1) * 0.29, 1.32, z + s * 0.89, 0.099, 0.59)
          m.tube(
            j === 0 ? c : blue,
            x + (j - 1) * 0.29,
            1.41,
            z + s * 0.89,
            0.103,
            0.24,
            0,
            0,
            0.103,
            12,
            true,
          )
        }
    }
  } else {
    b(black, x + sign * 0.55, 1.76, z, 0.19, 1.55, 2.31)
    for (let j = 0; j < 7; j++) b(gray, x + sign * 0.43, 1.19 + j * 0.19, z, 0.07, 0.055, 2.26)
    if (key === 'arms') {
      const gun = weaponModel(1, [])
      gun.position.set(x, 1.77, z)
      gun.scale.setScalar(1.6)
      world.scene.add(gun)
      for (let i = 0; i < 5; i++) m.tube(orange, x, 1.19, z + 0.51 + i * 0.127, 0.056, 0.3)
    } else {
      // Articulated fabrication arm and stock clamped on the bed.
      m.tube(black, x, 1.17, z - 0.78, 0.23, 0.28)
      m.beam(orange, [x, 1.28, z - 0.78], [x, 2.15, z - 0.52], 0.09)
      m.beam(orange, [x, 2.15, z - 0.52], [x, 1.78, z + 0.29], 0.083)
      m.ball(gray, x, 2.15, z - 0.52, 0.16)
      m.tube(dark, x, 1.62, z + 0.29, 0.1, 0.34)
      g(blue, x, 1.36, z + 0.29, 0.032, 0.2, 0.032)
      b(gray, x, 1.15, z + 0.32, 0.77, 0.23, 0.69)
      m.ring(c, x, 1.27, z + 0.32, 0.28, 0.027, half, true)
    }
    for (let j = 0; j < 6; j++) g(j === 0 ? blue : c, face, 0.61, z - 0.85 + j * 0.31, 0.04, 0.09, 0.18)
  }
}

export function planter(world: World, m: Parts, x: number, z: number) {
  m.box(0x6b4936, x, 0.37, z, 1.12, 0.74, 2.77, 0, 0, 0, 0.13)
  m.box(0x372f21, x, 0.75, z, 0.98, 0.05, 2.58)
  world.block(x, z, 1.12, 2.77, 1.6)
  for (let i = -1; i <= 1; i++)
    for (let j = -2; j <= 2; j++) {
      const h = 0.45 + 0.21 * Math.cos(i * 13 + j * 5)
      m.put(
        new T.SphereGeometry(1, 7, 6).scale(0.129, h, 0.19),
        j % 2 ? 0x5d9748 : 0x85ba58,
        x + j * 0.154,
        0.85 + h * 0.6,
        z + i * 0.83,
        0.27 * i,
        0,
        -j * 0.34,
      )
    }
}

export function buildDeck(world: World, id: number, visiting: boolean) {
  const { w, d, height: h, accent: c, rooms, walls } = decks[id]
  const m = new Parts(),
    b = m.box.bind(m),
    g = m.glow.bind(m)
  const light = id === 5 || id === 7,
    steel = id === 2 || id === 4
  const panel = light ? 0xd8e5df : id === 3 ? 0x452935 : steel ? 0x677882 : 0x35475b
  const lane = id === 7 ? 1.88 : id === 5 ? 2.42 : id === 6 ? 1.63 : 1
  b(black, 0, -0.14, 0, 2 * w, 0.25, 2 * d)
  b(dark, 0, h + 0.1, 0, 2 * w, 0.2, 2 * d)
  const tiles = Math.ceil(d * 1.5),
    pitch = (2 * d) / tiles
  for (let i = 0; i < tiles; i++) {
    const z = -d + (i + 0.5) * pitch
    b(light ? 0x8b9b9b : 0x344454, 0, -0.055, z, 2 * w, 0.11, pitch - 0.024)
    b(id === 7 ? 0x83634d : id === 3 ? 0x291d27 : 0x23323d, 0, 0.008, z, lane * 2, 0.017, pitch - 0.039)
    for (const s of sides) {
      b(panel, s * w, h / 2, z, 0.23, h, pitch - 0.032)
      b(black, s * (w - 0.14), 1.8, z, 0.08, 1.08, pitch - 0.16)
      if (id === 1 || light)
        g(id === 1 ? 0x316599 : 0x386a81, s * (w - 0.19), 1.8, z, 0.04, 0.85, pitch - 0.27)
      g(c, s * lane, 0.022, z, 0.052, 0.025, pitch - 0.13)
      if (steel)
        for (let j = 0; j < 4; j++) b(gray, s * 0.74, 0.022, z + (pitch * (j - 1.5)) / 5, 0.38, 0.02, 0.056)
      if (i % 2 === 0) {
        m.beam(gray, [s * (w - 0.19), h - 0.97, z], [s * (w - 1.13), h - 0.15, z], 0.132)
        b(dark, s * (w - 0.16), h / 2, z, 0.24, h, 0.134)
      }
      for (let x = lane; x < w - 0.1; x += 3.5) {
        b(black, s * x, h - 0.055, z, 0.41, 0.12, pitch - 0.04)
        g(light ? 0xfff4cb : 0xc1efff, s * x, h - 0.13, z, 0.19, 0.051, pitch - 0.27)
      }
    }
  }
  for (const [x, z, width, depth] of walls) {
    b(panel, x, h / 2, z, width, h, depth)
    world.block(x, z, width, depth, h)
    b(dark, x, 1.32, z, width + 0.038, 0.48, depth + 0.038)
    g(c, x, 1.5, z, width + 0.052, 0.05, depth + 0.052)
    if (width > depth) {
      const post = x - (Math.sign(x) * width) / 2
      b(black, post, h / 2, z, 0.25, h, 0.4)
      g(c, post, 1.42, z, 0.085, 2.8, 0.42)
      if (x > 0 && walls.some(([other, row]) => other === -x && row === z))
        b(dark, 0, (h + 2.57) / 2, z, Math.abs(post) * 2, h - 2.57, 0.26)
    }
  }
  // Bow, instruments and aft pressure door.
  if (visiting) {
    const windowFrame = new Parts()
    cockpitWindow(world, windowFrame, id)
    const frame = windowFrame.done()
    frame.position.z = 5.4 - d
    world.scene.add(frame)
  } else {
    b(dark, 0, 1.6, -d, 5, 3.2, 0.23)
    g(0x214961, 0, 1.96, -d + 0.14, 4.49, 1.48, 0.06)
    for (let j = -2; j <= 2; j++) b(gray, j * 0.94, 2, -d + 0.19, 0.085, 1.6, 0.09)
  }
  for (const s of sides) b(panel, (s * (w + 2.5)) / 2, h / 2, -d, w - 2.5, h, 0.26)
  if (h > 3.2) b(panel, 0, (h + 3.2) / 2, -d, 5, h - 3.2, 0.26)
  b(black, 0, 0.49, -d + 0.74, 3.11, 0.98, 1.18, 0, 0, 0, 0.13)
  for (let j = -1; j <= 1; j++) {
    b(gray, j, 1.02, -d + 0.88, 0.96, 0.28, 0.76, 0.23)
    g(j ? blue : c, j, 1.176, -d + 0.88, 0.76, 0.03, 0.44)
    for (let k = -2; k <= 2; k++)
      b(black, j + k * 0.14, 1.2, -d + 0.88, 0.056, 0.025, 0.17 + 0.11 * Math.cos(k + j))
  }
  plaque(world, ships[id][0], c, 0, 2.82, -d + 0.29, 2.6)
  b(panel, 0, h / 2, d, 2 * w, h, 0.28)
  b(black, 0, 1.48, d - 0.17, 2.89, 2.96, 0.32)
  for (const s of sides) {
    b(gray, s * 0.6, 1.22, d - 0.36, 1.15, 2.44, 0.14)
    g(c, s * 1.21, 1.21, d - 0.44, 0.084, 2.42, 0.07)
    b(black, s * 0.6, 1.55, d - 0.45, 0.7, 0.41, 0.08)
  }
  plaque(world, visiting ? 'Hangar 02' : 'Ausstieg', c, 0, 2.67, d - 0.45, 2.47, Math.PI)
  // Distinct fittings and circulation for each class.
  if (id === 1) {
    for (const z of [-3.45, 0.47, 4.46])
      for (const s of sides) {
        m.beam(gray, [s * 2.48, 0.2, z], [s * 1.4, 3.34, z], 0.09)
        m.beam(c, [s * 2.38, 0.2, z], [s * 1.32, 3.31, z], 0.026, true)
      }
    m.ring(blue, 0, 0.037, -1.45, 1.54, 0.025, half, true)
  } else if (id === 2) {
    for (const s of sides) {
      for (const z of [-0.62, 1.67, 3.96]) if (s < 0 || z !== 1.67) freight(world, m, s * 3.45, z, true)
      b(orange, s * 1.8, 3.46, 1.41, 0.17, 0.28, 7.2)
      for (const z of [-1.8, 3.15]) b(gray, 0, 3.55, z, 7.7, 0.24, 0.2)
    }
  } else if (id === 3) {
    for (const s of sides)
      for (const z of [-3.77, -1.82]) {
        b(black, s * 1.54, 1.32, z, 0.29, 2.46, 1.33)
        for (let i = 0; i < 6; i++) g(red, s * 1.38, 0.67 + i * 0.25, z, 0.06, 0.089, 0.94)
      }
  } else if (id === 4) {
    for (const s of sides) b(orange, 1.35 * s, h - 0.4, 0, 0.25, 0.35, 2 * d)
    b(gray, 0, h - 0.68, -1, 7.9, 0.32, 0.52)
    b(orange, -2, h - 0.81, -1, 1.24, 0.45, 0.78)
    for (let j = 0; j < 4; j++) {
      const z = -3.68 + j * 1.66
      m.tube(gray, 3.2, 1.33, z, 0.61, 2.66)
      for (const y of [0.35, 1.98]) m.tube(orange, 3.2, y, z, 0.65, 0.21)
      world.block(3.2, z, 1.25, 1.25, 2.65)
    }
    for (const z of [3.55, 5.95]) freight(world, m, -3, z, true)
  } else if (id === 5) {
    for (const r of [2.13, 2.4, 2.75]) m.ring(r === 2.4 ? c : white, 0, h - 0.23, 0, r, 0.081, half, true)
    m.ring(c, 0, 0.042, 0, 2.5, 0.038, half, true)
    m.ball(0x227885, 0, h - 0.22, 0, 2.02, 0.77, 2.02)
    for (const s of sides)
      for (const t of sides) {
        m.tube(white, s * 4, h / 2, t * 3.7, 0.55, h)
        for (const y of [0.4, 2.98]) m.tube(c, s * 4, y, t * 3.7, 0.58, 0.15, 0, 0, 0.58, 24, true)
        world.block(s * 4, t * 3.7, 1.11, 1.11, h)
      }
  } else if (id === 6) {
    for (const s of sides) {
      for (const z of [-15, -9, -3, 4, 11, 15]) {
        b(black, s * 1.87, 2.1, z, 0.47, 4.2, 0.66)
        g(red, s * 1.61, 1.78, z, 0.06, 2.8, 0.14)
        m.beam(gray, [s * 1.8, 3.15, z], [s * 0.91, 4.24, z], 0.19)
        world.block(s * 1.87, z, 0.47, 0.66, h)
      }
      for (const z of [-9.25, -2.55]) {
        m.tube(gray, s * 4.35, 1.52, z, 0.62, 3.04)
        for (const y of [0.4, 1.8, 2.83]) m.tube(red, s * 4.35, y, z, 0.65, 0.24)
        world.block(s * 4.35, z, 1.3, 1.3, 3.04)
      }
    }
    for (const z of [4.69, 11.09]) freight(world, m, -5.59, z, true)
  } else {
    for (const z of [-13, 0, 13]) {
      m.ring(c, 0, h - 0.42, z, 1.86, 0.09, half, true)
      m.ball(0x38736e, 0, h - 0.3, z, 1.72, 0.61, 1.72)
    }
    for (const s of sides) {
      for (const z of [-16.6, -8.4, -3.68, 3.68, 8.4, 16.6]) planter(world, m, 1.64 * s, z)
      for (const z of [-13, 0, 13]) {
        for (const t of sides) {
          const x = 5.8 * s
          b(0x835b41, x, 0.33, z + t * 4, 4.6, 0.66, 1.13)
          b(white, x, 0.71, z + t * 4, 4.69, 0.17, 1.15)
          b(dark, x, 1.05, z + t * 4.5, 4.69, 0.84, 0.2)
          for (const dx of [-1.75, 0, 1.75]) b(gray, x + dx, 0.88, z + t * 4, 0.09, 0.34, 1.16)
          world.block(x, z + t * 4, 4.6, 1.14, 0.8)
        }
      }
      for (const z of [20.64, 22.95]) freight(world, m, s * 6, z, true)
    }
  }
  for (const [key, x, z] of rooms) {
    station(world, m, key, x, z, visiting)
    if (w >= 6) {
      const [label, , color] = equipment[key]
      // Equipment on the outer wall keeps the approach to each console open.
      const s = Math.sign(x)
      for (const t of sides) {
        const rz = z + t * 2.62
        const rx = s * (w - 0.97)
        if (key === 'hold') {
          if (id === 7) freight(world, m, rx, rz, true)
          continue
        }
        if (key === 'chart') {
          planter(world, m, rx, rz)
          continue
        }
        if (key === 'med') {
          b(white, rx, 1.32, rz, 1.05, 2.64, 1.84, 0, 0, 0, 0.12)
          b(0x328785, rx - 0.54 * s, 1.7, rz, 0.09, 1.18, 1.58)
          for (const [dy, dz] of [
            [0.72, 0.25],
            [0.25, 0.72],
          ])
            g(white, rx - 0.61 * s, 1.7, rz, 0.08, dy, dz)
          world.block(rx, rz, 1.05, 1.84, 2.64)
        } else if (key === 'lab') {
          m.tube(white, rx, 1.59, rz, 0.61, 3.18, 0, 0, 0.61, 24)
          m.tube(0x257577, rx, 1.59, rz, 0.63, 2.47, 0, 0, 0.63, 24)
          for (const y of [0.43, 1.59, 2.76]) m.ring(color, rx, y, rz, 0.64, 0.043, half, true)
          world.block(rx, rz, 1.28, 1.28, 3.18)
        } else if (key === 'shop' || key === 'arms') {
          b(black, rx, 1.55, rz, 1, 3.1, 1.94)
          for (let j = 0; j < 5; j++) {
            const y = 0.36 + j * 0.58
            b(gray, rx - s * 0.22, y, rz, 0.78, 0.5, 1.75)
            b(dark, rx - s * 0.63, y, rz, 0.074, 0.17, 1.16)
            g(color, rx - s * 0.683, y, rz + 0.66, 0.06, 0.09, 0.16)
          }
          world.block(rx, rz, 1.21, 1.94, 3.1)
        }
      }
      const edge = id === 5 ? 3 : id === 7 ? 2.35 : 2
      plaque(world, label, color, Math.sign(x) * (edge - 0.18), 2.53, z, 2.96, -Math.sign(x) * half)
      const dx = s * (edge - 1.04)
      b(black, dx, 2.71, z + 1.85, 1.86, 0.37, 0.1)
      plaque(world, label, color, dx, 2.71, z + 1.92, 1.85)
      b(gray, dx, (h + 2.86) / 2, z + 1.85, 0.054, h - 2.86, 0.054)
      for (let step = 0; step < 4; step++)
        g(color, Math.sign(x) * (0.91 + 0.43 * step), 0.04, z, 0.2, 0.03, 0.36)
    }
  }
  world.scene.add(m.done())
  world.point(
    visiting ? 'catalog' : 'pilot',
    visiting ? 'Bordcomputer' : 'Cockpit',
    0,
    -d + 1.45,
    new T.Group(),
    visiting ? 'catalog' : 'pilot',
    id,
  )
  world.point(
    visiting ? 'return' : 'exit',
    visiting ? 'Zurück in Hangar 02' : 'Ausstieg',
    0,
    d - 0.58,
    new T.Group(),
    visiting ? 'return' : 'exit',
    id,
  )
}
