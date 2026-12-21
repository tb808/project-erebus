import { Parts, gray, white, black, dark, blue, orange, red } from './models.ts'
import * as T from 'three'

export function fieldBeacon(accent: number) {
  const m = new Parts()
  m.tube(dark, 0, 0.16, 0, 0.94, 0.4, 0, 0, 0.73, 8)
  m.tube(white, 0, 0.84, 0, 0.53, 1.16, 0, 0, 0.43, 8)
  m.tube(black, 0, 1.52, 0, 0.56, 0.31)
  m.tube(accent, 0, 1.52, 0, 0.58, 0.1, 0, 0, 0.58, 12, true)
  m.put(new T.OctahedronGeometry(0.38), accent, 0, 2.12, 0, 0, 0, 0, true)
  for (const side of [-1, 1]) {
    m.box(gray, side * 0.54, 1.2, 0, 0.16, 2.4, 0.2)
    m.glow(blue, side * 0.54, 2.4, 0, 0.17, 0.32, 0.21)
  }
  return m.done()
}

type Palette = { stone: number; accent: number }
export function stoneGate({ stone, accent }: Palette) {
  const m = new Parts()
  for (const side of [-1, 1]) {
    for (let j = 0; j < 5; j++) {
      m.box(stone, side * 5, 1.15 + j * 2.4, 0, 3.6 - j * 0.26, 2.35, 3.2, 0, j * 0.06)
      m.glow(accent, side * 5, 1.15 + j * 2.4, 1.66, 0.15, 1.92, 0.14)
    }
  }
  m.box(stone, 0, 12.8, 0, 14, 1.8, 3.6)
  m.glow(accent, 0, 11.86, 0, 8.1, 0.14, 1.2)
  m.put(new T.OctahedronGeometry(1.24), accent, 0, 9.8, 0, 0, 0, 0, true)
  return m.done()
}
export function crystals({ stone, accent }: Palette) {
  const m = new Parts()
  for (let i = 0; i < 6; i++) {
    const a = i * 2.4,
      h = 12 - i * 1.6
    const x = Math.cos(a) * i * 0.59,
      z = Math.sin(a) * i * 0.59
    m.tube(stone, x, h / 2, z, 1.3, h + 1, 0, 0, 0.85, 5)
    m.tube(accent, x, h + 1.6, z, 0.86, 2.2, 0, 0, 0.01, 5, true)
    m.tube(accent, x, h * 0.74, z, 1.02, 0.23, 0, 0, 1.02, 5, true)
  }
  return m.done()
}

export function landmark(p: number) {
  const m = new Parts()
  const b = m.box.bind(m),
    t = m.tube.bind(m)
  if (p === 0 || p === 3) {
    // Tracking array with an offset feed and a trussed mast.
    const h = p ? 18 : 10
    for (let i of [-1, 1]) {
      b(gray, i * 1.5, h / 2, 0, 0.44, h + 2, 0.44, 0, 0, i * 0.13)
      for (let j = 0; j < h - 1; j += 2) b(dark, 0, j + 1, 0, 0.17, 3.3, 0.17, 0, 0, i * 0.93)
    }
    t(white, 0, h, 0, 1, 1.6, 0, 0, 1.5)
    t(white, 0, h + 2, 0, 0.56, 3.1, 0.99, 0, 5, 28)
    t(gray, 0, h + 3, 1.5, 0.1, 7, 0.99)
    m.ball(orange, 0, h + 5, 4.2, 0.44)
    m.ball(red, 0, h + 5.5, 4.2, 0.19, 0.19, 0.19, true)
    if (p)
      for (let j = 0; j < 16; j++) {
        t(0x8ed6ff, Math.sin(j) * 5, 1, Math.cos(j) * 5, 1.36, 4 + 4 * Math.sin(j), 0.21, 0, 0.01, 5)
      }
  } else if (p === 1) {
    for (let j of [-1, 1]) {
      t(gray, j * 3.8, 5, 0, 1.92, 11, 0, 0, 1.92, 18)
      t(orange, j * 3.8, 9, 0, 1.94, 1.28, 0, 0, 1.94, 18)
      t(black, j * 3.8, 11, 0, 1.62, 0.94, 0, 0, 0.89)
      b(orange, j * 2, 8, 0, 0.52, 17, 0.52, 0, 0, j * 0.15)
      for (let i = 0; i < 6; i++) b(gray, 0, 1.5 + i * 2.38, 0, 0.19, 4.2 - i * 0.3, 0.18, 0, 0, j * 0.71)
    }
    b(orange, 0, 16.7, 0, 16, 0.72, 0.72)
    b(gray, 0, 18, 0, 3.4, 2.2, 3)
    m.glow(blue, 0, 18, 1.51, 2.54, 0.52, 0.08)
    t(black, -7, 13, 0, 0.069, 7)
    b(dark, -7, 9.5, 0, 2.25, 1.72, 2)
  } else if (p === 2) {
    for (let i = 0; i < 13; i++) {
      const x = Math.sin(i * 2.1) * (2 + i * 0.46),
        z = Math.cos(i * 2.1) * (2 + i * 0.41),
        h = 3 + 2.1 * (1 + Math.sin(i * 6.91))
      t(0x579196, x, h / 2, z, 0.48, h, 0, 0, 0.18)
      m.ball(0x82419b, x, h, z, 2.1, 0.84, 2.1)
      t(i % 2 ? blue : 0xf473fb, x, h - 0.33, z, 2, 0.18, 0, 0, 2, 20, true)
    }
  } else if (p === 4) {
    for (let j of [-1, 1]) {
      t(dark, j * 3, 8, 0, 2.39, 17, 0, 0, 1.61, 18)
      for (let i = 0; i < 9; i++) t(i % 3 ? gray : orange, j * 3, i * 1.8, 0, 2.52 - 0.074 * i, 0.32)
      t(red, j * 3, 16.6, 0, 1.81, 0.48, 0, 0, 1.81, 18, true)
      for (let i = 0; i < 19; i++)
        m.ball(
          orange,
          j * 3 + Math.cos(i * 2.4) * 1.5,
          17 + i * 0.37,
          Math.sin(i) * 1.4,
          0.09,
          0.19,
          0.1,
          true,
        )
    }
  } else {
    for (let i = 0; i < 3; i++) {
      m.put(new T.TorusGeometry(7 + i * 2, 0.58, 8, 48), dark, 0, 12, 0, 0, i * 0.47, 0)
      m.put(new T.TorusGeometry(7 + i * 2, 0.105, 6, 48), blue, 0, 12, 0.54, 0, i * 0.47, 0, true)
    }
    m.put(new T.OctahedronGeometry(4), 0x94ffef, 0, 12, 0, 0, 0, 0, true)
    for (let j of [-1, 1]) {
      b(black, j * 4, 5, 0, 2.2, 11, 3, 0, 0, -j * 0.37)
      m.glow(blue, j * 4, 5, 1.6, 0.22, 9, 0.14)
    }
  }
  return m.done()
}
