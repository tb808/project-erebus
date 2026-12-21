import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export const dark = 0x202b35,
  white = 0xd3d9d8,
  gray = 0x647584,
  black = 0x0d1720,
  orange = 0xf78028,
  blue = 0x65eaff,
  red = 0xff4435
const basic = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.67, metalness: 0.19 })
const light = new T.MeshBasicMaterial({ vertexColors: true })
export class Parts {
  groups: T.BufferGeometry[][] = [[], []]
  put(g: T.BufferGeometry, c: number, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, lit = false) {
    if (g.index) g = g.toNonIndexed()
    g.deleteAttribute('uv')
    g.rotateX(rx).rotateZ(rz).rotateY(ry).translate(x, y, z)
    const col = new T.Color(c),
      a = new Float32Array(g.attributes.position.count * 3)
    for (let i = 0; i < a.length; i += 3) col.toArray(a, i)
    g.setAttribute('color', new T.BufferAttribute(a, 3))
    this.groups[+lit].push(g)
  }
  box(
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rx = 0,
    ry = 0,
    rz = 0,
    r = 0,
    lit = false,
  ) {
    this.put(
      r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d),
      c,
      x,
      y,
      z,
      rx,
      ry,
      rz,
      lit,
    )
  }
  glow(c: number, x: number, y: number, z: number, w: number, h: number, d: number) {
    this.box(c, x, y, z, w, h, d, 0, 0, 0, 0, true)
  }
  tube(
    c: number,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    rx = 0,
    rz = 0,
    top = r,
    n = 12,
    lit = false,
  ) {
    this.put(new T.CylinderGeometry(top, r, h, n), c, x, y, z, rx, 0, rz, lit)
  }
  ball(c: number, x: number, y: number, z: number, w: number, h = w, d = w, lit = false) {
    this.put(new T.SphereGeometry(1, 16, 10).scale(w, h, d), c, x, y, z, 0, 0, 0, lit)
  }
  done() {
    const obj = new T.Group()
    this.groups.forEach((geos, i) => {
      if (!geos.length) return
      const mesh = new T.Mesh(mergeGeometries(geos), i ? light : basic)
      mesh.castShadow = mesh.receiveShadow = !i
      obj.add(mesh)
    })
    return obj
  }
}
export function shuttle(paint = white) {
  const m = new Parts(),
    b = m.box.bind(m),
    t = m.tube.bind(m)
  b(dark, 0, 1.95, 0, 3.9, 2.45, 9, 0, 0, 0, 0.62)
  b(paint, 0, 2.4, -0.55, 4.1, 2.2, 7.2, 0, 0, 0, 0.58)
  b(paint, 0, 1.75, -4, 3.65, 1.55, 4.2, -0.16, 0, 0, 0.5)
  b(0x193044, 0, 2.65, -4.1, 3.2, 1.1, 3.4, 0.0, 0, 0, 0.5)
  b(paint, 0, 3.31, -3.3, 3.3, 0.22, 2.3, 0.22, 0, 0, 0.08)
  b(black, 0, 1.8, 4.49, 2.35, 2.5, 0.2)
  for (let j = -1; j < 2; j++) b(gray, j * 0.58, 1.7, 4.61, 0.55, 2.16, 0.08)
  b(gray, 0, 0.43, 5.48, 2.1, 0.16, 2.4, 0.38)
  for (let j = 0; j < 8; j++) b(dark, 0, 0.85 - j * 0.106, 4.65 + j * 0.26, 1.95, 0.06, 0.13, 0.38)
  for (let i of [-1, 1]) {
    b(orange, i * 1.1, 1.79, 4.63, 0.15, 2.48, 0.12)
    m.glow(blue, i * 0.63, 2.96, 4.65, 0.72, 0.08, 0.08)
    b(gray, i * 3.2, 1.9, 0.3, 4.7, 0.49, 4.4, 0, -i * 0.29, 0, 0.16)
    b(paint, i * 3.56, 2.15, 0.32, 4.1, 0.28, 3.75, 0, -i * 0.29, 0, 0.12)
    b(dark, i * 4.55, 3.26, 2.23, 0.22, 2.9, 1.9, -0.39, 0, -i * 0.19)
    b(orange, i * 4.74, 4.28, 1.82, 0.23, 0.36, 2, -0.39, 0, -i * 0.19)
    m.glow(i < 0 ? red : blue, i * 5.73, 2.08, 1.9, 0.12, 0.12, 0.39)
    for (let z of [-2.6, 2.6]) {
      t(gray, i * 1.62, 0.66, z, 0.125, 1.46, 0, i * 0.32)
      b(dark, i * 1.85, 0.13, z, 0.82, 0.24, 1.42, 0, 0, 0, 0.09)
    }
    t(black, i * 2.61, 2.33, 0.4, 0.91, 7.25, Math.PI / 2, 0, 1)
    for (let j = 0; j < 5; j++)
      t(j === 3 ? orange : paint, i * 2.61, 2.33, -2.35 + j * 1.24, 1.035, 1.17, Math.PI / 2)
    for (let j = 0; j < 6; j++) t(gray, i * 2.61, 2.33, 3.35 + j * 0.13, 1.01, 0.053, Math.PI / 2)
    t(black, i * 2.61, 2.33, 4.1, 0.86, 0.33, Math.PI / 2, 0, 0.73)
    for (let j = 0; j < 22; j++) {
      const a = (j * Math.PI) / 11
      b(gray, i * 2.61 + Math.sin(a) * 0.82, 2.33 + Math.cos(a) * 0.82, 4.15, 0.18, 0.16, 0.29, 0, 0, -a)
    }
    t(gray, i * 2.61, 2.33, 4.32, 0.31, 0.04, Math.PI / 2)
    t(black, i * 2.61, 2.33, 4.35, 0.25, 0.04, Math.PI / 2)
    t(blue, i * 2.61, 2.33, 4.38, 0.13, 0.04, Math.PI / 2, 0, 0.13, 16, true)
    b(black, i * 0.57, 1.94, 4.664, 0.48, 0.52, 0.054)
    b(0x415766, i * 0.57, 1.93, 4.694, 0.39, 0.4, 0.04)
    for (let j = 0; j < 3; j++) b(black, i * 0.58, 1.1 + j * 0.11, 4.65, 0.51, 0.056, 0.046)
    m.glow(0xffdb9a, i * 0.92, 0.72, 4.68, 0.09, 0.48, 0.09)
    t(blue, i * 2.61, 2.33, 4.27, 0.65, 0.04, Math.PI / 2, 0, 0.65, 20, true)
    t(dark, i * 2.61, 2.33, 4.3, 0.53, 0.04, Math.PI / 2)
    for (let j = 0; j < 9; j++) b(gray, i * 1.2, 3.51, -1 + j * 0.39, 0.86, 0.1, 0.28)
  }
  return m.done()
}
export function pod(id: number, accent = orange) {
  const m = new Parts(),
    b = m.box.bind(m),
    t = m.tube.bind(m)
  b(dark, 0, -0.36, 0, 5.85, 1, 5.85, 0, 0, 0, 0.16)
  b(gray, 0, 0.14, 0, 5.85, 0.18, 5.85)
  if ([1, 7, 6, 12].includes(id)) {
    if (id === 1) {
      for (let j of [-1, 1]) {
        t(white, j * 1.36, 1, 0, 0.13, 2)
        b(white, j * 1.36, 2, 0, 2.64, 0.14, 5, 0.5)
        for (let i = 0; i < 8; i++)
          b(0x203764, j * 1.36, 3.12 - i * 0.53, -1.84 + i * 0.98 * 0.55, 2.53, 0.17, 0.57, 0.5)
      }
    } else if (id === 7) {
      t(white, 0, 5.8, 0, 0.54, 11, 0, 0, 0.18)
      m.ball(gray, 0, 11, 0, 0.54)
      for (let j = 0; j < 3; j++) {
        let a = (j * Math.PI * 2) / 3
        b(white, -2 * Math.sin(a), 11 + 2 * Math.cos(a), 0.46, 0.25, 4, 0.2, 0, 0, a)
      }
    } else
      for (let j of [-1, 1]) {
        t(gray, j, 1.35, 0, 0.83, 2.5)
        t(orange, j, 2.2, 0, 0.84, 0.28)
        m.glow(blue, j, 1.2, 0.84, 0.16, 1, 0.1)
        if (id === 6) t(white, j, 3.3, 0, 0.18, 3)
      }
  } else {
    b(white, 0, 3.45, 0, 5.97, 0.46, 5.97, 0, 0, 0, 0.18)
    for (let i of [-1, 1]) {
      b(white, i * 2.82, 1.72, 0, 0.22, 3.2, 5.8)
      b(dark, i * 2.82, 2, 0, 0.26, 1.07, 5)
      b(gray, i * 2.82, 0.6, 0, 0.37, 0.57, 5.9)
      for (let j of [-1, 1]) {
        b(dark, i * 2.65, 1.86, j * 2.73, 0.53, 3.44, 0.48, 0, 0, 0, 0.08)
        b(accent, i * 2.66, 2.67, j * 2.74, 0.56, 0.42, 0.53)
        b(white, i * 1.82, 1.84, j * 2.78, 1.75, 3.19, 0.21)
        b(0x234157, i * 1.85, 2, j * 2.79, 1.34, 0.98, 0.29)
        m.glow(blue, i * 1.8, 2.48, j * 2.95, 1.26, 0.045, 0.04)
      }
      b(gray, 0, 3, i * 2.78, 2, 0.52, 0.35)
      m.glow(0xffefba, 0, 2.72, i * 2.79, 1.5, 0.06, 0.23)
    }
    b(dark, -2, 1, 0, 1.24, 1.4, 3, 0, 0, 0, 0.12)
    m.glow(blue, -1.35, 1.39, 0, 0.07, 0.4, 1.8)
    for (let j = 0; j < 4; j++) b(gray, 1.86, 0.67, -1.5 + j, 0.84, 0.86, 0.91, 0, 0, 0, 0.06)
    b(white, 0, 3.84, 0, 3.5, 0.38, 2, 0, 0, 0, 0.12)
    if (id === 4 || id === 10 || id < 0) {
      t(gray, 1, 5, 0, 0.12, 3)
      t(white, 1, 6, 0, 0.65, 0.96, 0.75, 0, 1.9, 24)
      t(dark, -2, 5.8, 0, 0.05, 4.8)
      m.ball(red, -2, 8.2, 0, 0.1, 0.1, 0.1, true)
    }
  }
  return m.done()
}
export function actor(type: string, accent: number) {
  const m = new Parts(),
    b = m.box.bind(m)
  if (type === 'drone' || type === 'boss') {
    m.ball(dark, 0, 0, 0, 0.74, 0.58, 0.61)
    m.ball(red, 0, 0.02, 0.52, 0.26, 0.22, 0.18, true)
    for (let i of [-1, 1]) {
      b(white, i * 0.65, 0.05, 0, 0.43, 0.92, 0.81, 0, 0.1, -i * 0.38, 0.12)
      b(gray, i * 0.76, -0.3, 0, 0.33, 0.29, 1.62)
      m.glow(red, i * 0.76, -0.3, 0.82, 0.14, 0.12, 0.06)
      if (type === 'boss')
        for (let j = 0; j < 3; j++)
          b(accent, i * (1 + j * 0.2), 0.65 - j * 0.5, 0, 0.12, 1.3, 0.4, 0, 0, -i * 0.33)
    }
  } else if (type === 'animal' || type === 'beast') {
    m.ball(accent, 0, 0.96, 0, 0.47, 0.48, 0.9)
    m.ball(dark, 0, 1.26, 0.78, 0.32, 0.32, 0.53)
    for (let i of [-1, 1]) {
      for (let j of [-1, 1]) m.tube(dark, i * 0.32, 0.5, j * 0.54, 0.07, 1, j * 0.19, 0, 0.18)
      m.tube(accent, i * 0.22, 1.64, 0.61, 0.105, 0.89, -0.76, -i * 0.51, 0.003)
      m.ball(blue, i * 0.24, 1.35, 1.06, 0.054, 0.054, 0.054, true)
    }
  } else {
    for (let i of [-1, 1]) {
      b(dark, i * 0.18, 0.51, 0, 0.26, 0.93, 0.29, 0.05, 0, i * 0.09, 0.06)
      b(accent, i * 0.39, 1.33, 0.1, 0.24, 0.47, 0.32, 0.12, 0, i * 0.23, 0.08)
      b(gray, i * 0.41, 1.03, 0.24, 0.18, 0.23, 0.55, 0.3, 0, 0, 0.05)
    }
    b(gray, 0, 1.22, 0, 0.63, 0.63, 0.47, 0, 0, 0, 0.09)
    b(accent, 0, 1.36, 0.21, 0.56, 0.34, 0.13)
    m.ball(white, 0, 1.78, 0, 0.26, 0.28, 0.25)
    b(black, 0, 1.8, 0.17, 0.5, 0.22, 0.24, 0, 0, 0, 0.076)
    m.glow(type === 'pirate' ? red : blue, 0, 1.8, 0.3, 0.34, 0.035, 0.02)
    if (type === 'pirate') b(black, -0.34, 1.17, 0.62, 0.18, 0.2, 0.97)
  }
  return m.done()
}
export function gun(id: number, scope: boolean, ext: boolean, tool: boolean, gloves = true) {
  const m = new Parts(),
    b = m.box.bind(m),
    t = m.tube.bind(m)
  const l = tool ? 0.28 : [0.29, 0.44, 0.58, 0.54, 0.76, 0.48, 0.56][id],
    c = tool ? orange : [0xb9b8ae, gray, white, orange, 0x838677, blue, 0xbe78ff][id]
  // Local space in metres, muzzle along -Z
  b(dark, 0, -0.085, 0.004, 0.066, 0.19, 0.085, -0.22, 0, 0, 0.014)
  b(black, 0, -0.012, -0.09, 0.076, 0.067, 0.29, 0, 0, 0, 0.009)
  b(c, 0, 0.029, -l * 0.36, 0.083, 0.071, l * 0.83, 0, 0, 0, 0.011)
  b(dark, 0, 0.033, -l * 0.36, 0.084, 0.016, l * 0.75)
  b(black, 0, 0.023, 0.066, 0.082, 0.084, 0.03, 0, 0, 0, 0.009)
  b(gray, 0, 0.026, 0.08, 0.068, 0.067, 0.007, 0, 0, 0, 0.004)
  b(black, 0, 0.03, 0.084, 0.058, 0.033, 0.004)
  for (const i of [-1, 1]) {
    t(black, i * 0.024, 0.003, 0.085, 0.004, 0.004, Math.PI / 2)
    t(gray, i * 0.024, 0.003, 0.088, 0.002, 0.002, Math.PI / 2)
    b(black, i * 0.042, 0.04, -0.128, 0.004, 0.025, 0.053)
    for (let j = 0; j < 4; j++) b(gray, i * 0.044, 0.039, -0.109 - 0.012 * j, 0.004, 0.017, 0.004, 0.3)
  }
  for (let j = 0; j < 5; j++) b(dark, 0, 0.066, -0.068 - 0.019 * j, 0.045, 0.003, 0.01)
  b(black, 0, 0.067, -0.014, 0.058, 0.005, 0.05)
  m.glow(orange, 0, 0.07, -0.014, 0.011, 0.001, 0.034)
  for (let j = 0; j < 6; j++) m.glow(blue, -0.021 + j * 0.0084, 0.03, 0.087, 0.005, 0.009, 0.002)
  for (let i of [-1, 1]) {
    for (let j = 0; j < 6; j++) b(gray, i * 0.042, 0.031, 0.037 - j * 0.012, 0.008, 0.052, 0.006, 0.22)
    b(orange, i * 0.043, 0.036, -0.078, 0.006, 0.057, 0.019)
    b(black, i * 0.026, 0.078, 0.033, 0.016, 0.027, 0.032)
    m.glow(blue, i * 0.026, 0.081, 0.05, 0.008, 0.007, 0.002)
  }
  t(black, 0, 0.023, -l * 0.83, 0.031, l * 0.34, Math.PI / 2)
  t(gray, 0, 0.023, -l, 0.038, 0.058, Math.PI / 2)
  b(dark, 0, 0.075, -l * 0.728, 0.012, 0.023, 0.022)
  m.glow(orange, 0, 0.084, -l * 0.715, 0.007, 0.008, 0.005)
  if (id || tool) {
    b(dark, 0, -0.05, -0.21, 0.09, 0.12, 0.18, 0, 0, 0, 0.018)
    b(black, 0, -0.1, -0.136, 0.057, ext ? 0.28 : 0.17, 0.094, 0.22)
    for (let i = 0; i < 10; i++) b(black, 0, 0.069, -0.05 - i * 0.021, 0.067, 0.012, 0.014)
    if (gloves) {
      b(gray, -0.09, -0.19, -0.2, 0.117, 0.17, 0.43, 0.62, -0.41, 0, 0.033)
      b(black, -0.025, -0.085, -0.27, 0.126, 0.11, 0.124, 0, 0, 0.37, 0.03)
    }
  } else if (ext) b(gray, 0, -0.2, 0.03, 0.07, 0.08, 0.078, -0.22)
  if (scope || id === 4) {
    b(black, 0, 0.09, -0.05, 0.072, 0.04, 0.11)
    m.put(new T.TorusGeometry(0.042, 0.008, 8, 32), dark, 0, 0.134, -0.04)
    m.glow(red, 0, 0.134, -0.04, 0.004, 0.004, 0.003)
  }
  if (gloves) {
    b(gray, 0.028, -0.247, 0.165, 0.14, 0.156, 0.29, -0.54, 0.22, 0, 0.04)
    b(black, 0, -0.13, 0.035, 0.116, 0.125, 0.116, -0.22, 0, 0, 0.029)
    for (let i = 0; i < 4; i++) b(dark, -0.025, -0.08 - i * 0.024, -0.03, 0.087, 0.023, 0.04, 0, 0, 0, 0.007)
  }
  return m.done()
}
