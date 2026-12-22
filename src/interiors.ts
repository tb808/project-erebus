import * as T from 'three'
import { Parts, dark, gray, black, white, blue, orange, nameplate } from './models.ts'

export const storey = 3.3,
  threshold = 0.16
export const liftX = 2.13,
  liftZ = 1.85
export const trades = [
  { title: 'Kurier', place: 'Poststelle', task: 'Pakete sortieren', color: 0xf1a43c },
  { title: 'Botanikerin', place: 'Pflanzenlabor', task: 'Setzlinge pflegen', color: 0x7cd986 },
  { title: 'Mechaniker', place: 'Werkstatt', task: 'Antriebe reparieren', color: 0xf5783b },
  { title: 'Sanitäterin', place: 'Praxis', task: 'Medikamente mischen', color: 0x42e4da },
  { title: 'Koch', place: 'Garküche', task: 'Essen kochen', color: 0xffcf76 },
  { title: 'Geologin', place: 'Steinlabor', task: 'Proben untersuchen', color: 0xc98bff },
  { title: 'Händlerin', place: 'Warenlager', task: 'Waren verkaufen', color: 0x7ab9ff },
]
export type House = { x: number; z: number; floors: number; trade: number; facing: number }
export type Rect = { x: number; z: number; w: number; d: number }
export const furnishings = [
  { x: -2.28, z: -1.52, w: 1.48, d: 2.62, h: 0.65 }, // bed
  { x: -2.83, z: 1.69, w: 0.7, d: 2.65, h: 2.53 }, // shelves
  { x: -1.82, z: 1.83, w: 1.16, d: 1.68, h: 0.89 }, // settee
  { x: 2.54, z: -1.58, w: 1.25, d: 2.64, h: 1.2 }, // workbench
]
const finishes = [
  { floor: 0x996949, fabric: 0x278474, edge: 0xffca7a, frame: 0x50342a },
  { floor: 0xc28a57, fabric: 0x883631, edge: 0xffcd6d, frame: 0x814021 },
  { floor: 0x27564e, fabric: 0x933d94, edge: 0x71ffde, frame: 0x133736 },
  { floor: 0x657f99, fabric: 0x275585, edge: 0xffb261, frame: 0xcddfe3 },
  { floor: 0x4e4242, fabric: 0xb8431d, edge: 0xff8135, frame: 0x262533 },
  { floor: 0x383455, fabric: 0x6262bb, edge: 0x57ffe7, frame: 0x221d3f },
]
// All apartments use the same free centre aisle, with fittings along the walls.
// Meshes are shared across matching floors. Only nearby rooms are rendered.
export function apartment(p: number, job: number, lift: boolean) {
  const { floor, fabric, edge, frame } = finishes[p]
  const m = new Parts(),
    b = m.box.bind(m),
    g = m.glow.bind(m)
  const metal = p >= 3 ? gray : frame
  const accent = trades[job].color
  const plant = (x: number, y: number, z: number, size: number) => {
    m.tube(fabric, x, y + 0.15 * size, z, 0.16 * size, 0.31 * size, 0, 0, 0.23 * size, 8)
    for (let j = 0; j < 6; j++) {
      const a = j * 2.4
      m.put(
        new T.OctahedronGeometry(1).scale(0.097 * size, (0.29 + 0.04 * j) * size, 0.07 * size),
        p === 2 ? 0x53eec0 : j % 2 ? 0x458c44 : 0x96c846,
        x + Math.cos(a) * 0.14 * size,
        y + 0.52 * size,
        z - Math.sin(a) * 0.14 * size,
        0,
        a,
        -0.48,
      )
    }
  }
  // Flooring, outlined rug, skirting and recessed overhead lighting.
  for (let i = 0; i < 11; i++) b(floor, 0, 0.009, (i - 5) * 0.585, 6.43, 0.018, 0.577)
  b(fabric, 0, 0.026, 0, 1.93, 0.015, 4.68)
  for (const s of [-1, 1]) {
    b(edge, s * 0.86, 0.036, 0, 0.045, 0.008, 4.54)
    b(edge, 0, 0.036, s * 2.21, 1.76, 0.008, 0.044)
    b(frame, s * 3.135, 0.14, 0, 0.1, 0.28, 6.36)
    b(frame, s * 3, 2.95, 0, 0.36, 0.22, 6.46)
    g(edge, s * 2.87, 2.826, 0, 0.049, 0.023, 6.38)
    b(metal, s * 1.9, 3.01, 0, 0.18, 0.14, 6.35)
  }
  b(frame, 0, 2.987, 0, 1.15, 0.15, 2.2)
  g(0xffedce, 0, 2.9, 0, 0.72, 0.04, 1.94)
  // Bunk, quilt, pillow and reading lights.
  b(frame, -2.28, 0.245, -1.52, 1.48, 0.43, 2.62)
  b(white, -2.28, 0.505, -1.52, 1.42, 0.18, 2.53, 0, 0, 0, 0.08)
  b(fabric, -2.28, 0.599, -1.14, 1.445, 0.121, 1.84, 0, 0, 0, 0.05)
  b(frame, -2.28, 0.68, -2.83, 1.51, 1.32, 0.15)
  b(0xffedd4, -2.28, 0.697, -2.406, 0.98, 0.209, 0.47, 0, 0, 0, 0.099)
  for (let i = 0; i < 3; i++) b(edge, -2.28, 0.664, -0.44 - i * 0.125, 1.4, 0.009, 0.05)
  for (const s of [-1, 1]) {
    g(edge, -2.28 + s * 0.59, 1.22, -2.73, 0.108, 0.19, 0.053)
    b(metal, -2.83, 1.24, 1.69 + s * 1.27, 0.69, 2.48, 0.1)
  }
  b(frame, -2.86, 1.27, 1.69, 0.61, 2.54, 2.65, 0, 0, 0, 0.04)
  // Recessed storage with books, cargo and a cushioned seat.
  for (let j = 0; j < 3; j++) {
    b(black, -2.54, 1.13 + j * 0.49, 1.69, 0.04, 0.41, 2.4)
    b(metal, -2.4, 0.912 + j * 0.49, 1.69, 0.29, 0.074, 2.43)
    for (let k = 0; k < 8; k++) {
      const color = [fabric, gray, edge, white, accent][(j + k * 3) % 5]
      b(color, -2.409, 1.116 + j * 0.49, 0.76 + k * 0.254, 0.224, 0.32, 0.202)
      b(frame, -2.29, 1.19 + j * 0.49, 0.76 + k * 0.254, 0.015, 0.036, 0.18)
    }
  }
  b(frame, -1.82, 0.231, 1.83, 1.16, 0.462, 1.68)
  b(fabric, -1.8, 0.522, 1.83, 1.12, 0.24, 1.61, 0, 0, 0, 0.092)
  b(fabric, -2.231, 0.738, 1.83, 0.23, 0.47, 1.6, 0, 0, 0.13, 0.07)
  plant(-2.78, 2.54, 1.94, 0.56)
  // The right-hand bench changes with the profession.
  b(frame, 2.54, 0.481, -1.58, 1.13, 0.96, 2.55)
  b(metal, 2.54, 0.98, -1.58, 1.25, 0.108, 2.64)
  for (let i = 0; i < 3; i++) {
    b(fabric, 1.958, 0.5, -0.78 - i * 0.8, 0.068, 0.76, 0.74)
    b(edge, 1.907, 0.72, -0.78 - i * 0.8, 0.051, 0.043, 0.27)
  }
  b(black, 3.045, 1.79, -1.55, 0.095, 1.3, 2.52)
  for (const s of [-1, 1]) g(accent, 2.99, 1.82, -1.55 + s * 1.134, 0.031, 1.1, 0.048)
  if (job === 1) {
    for (let i = 0; i < 3; i++) plant(2.44, 1.032, -0.8 - i * 0.77, 0.8 + i * 0.13)
    g(0xc2ffae, 2.56, 2.36, -1.54, 0.6, 0.081, 2.2)
  } else if (job === 2) {
    for (let i = 0; i < 5; i++) b(gray, 2.96, 1.83, -0.87 - i * 0.31, 0.072, 0.5, 0.092, 0.21)
    for (let i = 0; i < 3; i++)
      m.tube(i === 1 ? orange : gray, 2.4, 1.27, -1.52 + i * 0.31, 0.26, 0.28, Math.PI / 2)
    m.tube(blue, 2.4, 1.27, -1.04, 0.18, 0.042, Math.PI / 2, 0, 0.18, 12, true)
  } else if (job === 3) {
    g(0x78ffca, 2.97, 1.86, -1.58, 0.07, 0.8, 0.21)
    g(0x78ffca, 2.97, 1.86, -1.58, 0.07, 0.21, 0.8)
    for (let j = 0; j < 6; j++) {
      m.tube(white, 2.31, 1.21, -0.71 - j * 0.33, 0.109, 0.355)
      m.tube(j % 2 ? blue : orange, 2.31, 1.35, -0.71 - j * 0.33, 0.119, 0.084)
    }
  } else if (job === 4) {
    for (const z of [-2.12, -1.03]) {
      m.tube(orange, 2.47, 1.08, z, 0.429, 0.043, 0, 0, 0.429, 12, true)
      m.tube(gray, 2.47, 1.3, z, 0.343, 0.42)
      m.tube(black, 2.47, 1.54, z, 0.382, 0.063)
      m.tube(fabric, 2.47, 1.618, z, 0.093, 0.119)
    }
    b(gray, 2.61, 2.35, -1.58, 0.79, 0.19, 2.14)
  } else if (job === 5) {
    for (let j = 0; j < 5; j++)
      m.put(
        new T.OctahedronGeometry(0.257).scale(1, 1 + j * 0.37, 1),
        j % 2 ? blue : accent,
        2.46,
        1.27,
        -0.728 - j * 0.428,
        0,
        0,
        0.22,
        true,
      )
  } else {
    for (let j = 0; j < 3; j++) {
      const z = -0.86 - 0.72 * j
      b(job === 0 ? 0xd19c65 : gray, 2.46, 1.3, z, 0.78, 0.51, 0.65)
      b(accent, 2.46, 1.3, z, 0.8, 0.53, 0.1)
      b(white, 2.059, 1.32, z + 0.152, 0.012, 0.19, 0.17)
    }
  }
  planetDecor(m, p, frame, fabric, edge, plant)
  if (lift) {
    m.tube(black, liftX, 0.04, liftZ, 0.917, 0.05, 0, 0, 0.917, 12)
    m.ring(blue, liftX, 0.079, liftZ, 0.79, 0.036, Math.PI / 2, true)
    for (const s of [-1, 1]) {
      b(gray, 3.069, 1.48, liftZ + s * 0.8, 0.151, 2.97, 0.159)
      g(blue, 2.98, 1.48, liftZ + s * 0.8, 0.036, 2.87, 0.054)
      for (const v of [-1, 1])
        b(blue, 2.95, 1.42 + s * 0.22, liftZ + v * 0.124, 0.034, 0.065, 0.343, s * v * 0.61, 0, 0, 0, true)
    }
  } else plant(2.64, 0, 1.78, 1.84)
  const group = m.done()
  nameplate(group, trades[job].place, accent, 2.42, 0.37, 2.637, 3.81)
  return group
}

function planetDecor(
  m: Parts,
  p: number,
  frame: number,
  fabric: number,
  edge: number,
  plant: (x: number, y: number, z: number, size: number) => void,
) {
  const b = m.box.bind(m),
    g = m.glow.bind(m)
  switch (p) {
    case 0:
      // Timber beams, window boxes and hanging ferns.
      for (const z of [-2.66, 0, 2.66]) {
        b(frame, 0, 2.787, z, 6.35, 0.213, 0.214)
        for (const s of [-1, 1]) b(frame, s * 2.8, 2.48, z, 0.134, 1.034, 0.168, 0, 0, -s * 0.8)
      }
      for (const z of [-2.35, -1.36, -0.366]) plant(-2.956, 1.48, z, 0.71)
      b(frame, -2.96, 1.413, -1.33, 0.43, 0.13, 2.99)
      break
    case 1:
      for (const z of [-2.84, -0.26])
        for (const x of [-2.97, -1.59]) {
          m.tube(frame, x, 1.42, z, 0.04, 2.78)
          m.tube(edge, x, 2.31, z, 0.062, 0.1)
        }
      b(fabric, -2.28, 2.42, -1.55, 1.58, 0.079, 2.8)
      for (const z of [-2.84, -0.26]) b(edge, -2.28, 2.29, z, 1.54, 0.19, 0.062)
      for (let i = -4; i <= 4; i++) {
        b(
          i % 2 ? 0x267682 : fabric,
          i * 0.642,
          2.78 - 0.15 * Math.abs(i),
          0,
          0.675,
          0.062,
          5.46,
          0,
          0,
          -Math.sign(i) * 0.232,
        )
        b(edge, 0, 0.045, i * 0.458, 0.36, 0.012, 0.36, 0, 0.785)
      }
      for (const x of [-1.48, 1.48]) {
        m.tube(frame, x, 2.68, 0.1, 0.031, 0.78)
        m.tube(edge, x, 2.25, 0.1, 0.176, 0.46, 0, 0, 0.176, 6, true)
        for (const s of [-1, 1]) m.tube(frame, x, 2.25 + s * 0.24, 0.1, 0.208, 0.066, 0, 0, 0.208, 6)
      }
      break
    case 2:
      for (let i = 0; i < 6; i++) {
        m.put(
          new T.OctahedronGeometry(1).scale(0.21, 0.52, 0.43),
          i % 2 ? 0x449576 : 0x387871,
          -3.04,
          0.64,
          -0.54 - i * 0.37,
          0.52,
        )
        m.ball(edge, -1.542, 0.36, -0.54 - i * 0.37, 0.046, 0.046, 0.046, true)
      }
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6,
          x = 1.95 * Math.cos(a),
          z = 2.44 * Math.sin(a)
        const len = 0.38 + 0.385 * (1 + Math.cos(i * 2.73))
        m.tube(0x326853, x, 3.05 - len * 0.5, z, 0.027, len)
        m.ball(i % 2 ? edge : 0xff77ea, x, 3.05 - len, z, 0.081, 0.137, 0.081, true)
      }
      for (let i = 0; i < 6; i++)
        m.put(
          new T.OctahedronGeometry(0.42).scale(0.42, 1.58, 1),
          i % 2 ? fabric : 0x499d74,
          -3.05,
          1.65,
          i * 0.54 - 2.82,
          0.41,
        )
      break
    case 3:
      for (let i = 0; i < 6; i++)
        b(i % 2 ? white : 0xc9deed, -2.28, 0.706, -0.58 - i * 0.28, 1.41, 0.109, 0.27, 0, 0, 0, 0.047)
      for (const z of [-2.65, -0.11, 2.65]) {
        for (const s of [-1, 1]) {
          b(frame, s * 3, 1.16, z, 0.268, 2.32, 0.266)
          b(frame, s * 2.58, 2.52, z, 0.265, 1.29, 0.267, 0, 0, s * 0.86)
        }
        b(frame, 0, 2.93, z, 4.37, 0.19, 0.261)
      }
      for (let i = 0; i < 8; i++)
        m.put(
          new T.DodecahedronGeometry(0.42).scale(1, 0.05, 1),
          i % 2 ? white : 0xdbe5ea,
          Math.sin(i * 2.5) * 0.5,
          0.061,
          Math.cos(i * 2.5) * 1.12,
        )
      for (let i = 0; i < 7; i++)
        b(i % 2 ? edge : orange, -3.032, 1.37, -0.48 - i * 0.334, 0.115, 0.99, 0.14, 0, 0, 0, 0, true)
      break
    case 4:
      for (let i = 0; i < 3; i++) {
        m.tube(gray, -3.02, 1.53, -0.66 - i * 0.9, 0.087, 2.98)
        m.tube(edge, -3.02, 1.91, -0.66 - i * 0.9, 0.094, 0.17, 0, 0, 0.094, 9, true)
      }
      for (const s of [-1, 1]) {
        for (let i = 0; i < 3; i++)
          m.tube(i === 1 ? orange : gray, s * (2.05 + i * 0.27), 2.68, 0, 0.122, 6.52, Math.PI / 2)
        for (const z of [-2, 0, 2]) b(black, s * 2.32, 2.68, z, 1.02, 0.32, 0.16)
        for (let i = 0; i < 18; i++)
          b(i % 2 ? 0xffb32f : black, s * 0.98, 0.037, -2.32 + i * 0.275, 0.24, 0.01, 0.18, 0, 0.48)
      }
      break
    case 5:
      for (const z of [-2.84, -0.25]) {
        m.ring(edge, -2.28, 1.11, z, 0.755, 0.033, 0, true)
        m.ring(frame, -2.28, 1.11, z, 0.825, 0.062)
      }
      for (let i = 0; i < 3; i++)
        m.ring(i % 2 ? 0xff81ff : edge, 0, 2.74 + i * 0.085, 0, 1 + i * 0.23, 0.025, Math.PI / 2, true)
      for (const s of [-1, 1]) {
        for (let j = 0; j < 7; j++) g(edge, s * 1.21, 0.022, j * 0.86 - 2.58, 0.054, 0.009, 0.67)
        for (const z of [-2.98, 2.98]) g(edge, s * 2.99, 1.62, z, 0.053, 2.73, 0.053)
      }
      m.put(new T.OctahedronGeometry(0.49).scale(0.34, 1.52, 1), 0x9d76ff, -2.91, 1.76, -1.63, 0, 0, 0, true)
  }
}
