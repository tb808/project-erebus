import * as T from 'three'
import { Parts, dark, gray, black, white } from './models.ts'

// A tileable height field. The broad layers stain the surface, the fine layers
// catch grazing light. Build once per world and let normal scene disposal own it.
export function patina() {
  const size = 256,
    data = new Uint8Array(size * size * 4)
  let seed = 7123
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const field = new Float32Array(size * size)
  for (const n of [4, 8, 16, 32, 64, 128, 256]) {
    const cells = Float32Array.from({ length: n * n }, random)
    const sample = (x: number, y: number) => cells[(x % n) + n * (y % n)]
    for (let i = 0; i < field.length; i++) {
      const u = ((i % size) * n) / size,
        v = (Math.floor(i / size) * n) / size,
        x = Math.floor(u),
        y = Math.floor(v)
      const row = (j: number) => sample(x, j) * (1 - u + x) + sample(x + 1, j) * (u - x)
      field[i] += (row(y) * (1 - v + y) + row(y + 1) * (v - y) - 0.5) * (n === 256 ? 78 : 52)
    }
  }
  for (let i = 0; i < field.length; i++) {
    const stain = field[(i % size) + size * Math.floor(i / size / 8)]
    const k = Math.min(255, Math.max(54, 192 + field[i] + stain * 0.35))
    data.set([k, Math.floor(k * 0.99), Math.floor(k * 0.96), 255], i * 4)
  }
  const map = new T.DataTexture(data, size, size)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.anisotropy = 4
  map.needsUpdate = true
  return new T.MeshStandardMaterial({
    map,
    bumpMap: map,
    bumpScale: 0.024,
    vertexColors: true,
    roughness: 0.86,
    metalness: 0.12,
  })
}
export function clad(group: T.Group, mat: T.Material) {
  for (const m of group.children) {
    if (!(m instanceof T.Mesh) || !m.material.isMeshStandardMaterial) continue
    m.material = mat
    const g = m.geometry,
      { position: p, normal: n, color: c } = g.attributes
    const uv = new Float32Array(p.count * 2)
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)
      uv[i * 2] = (Math.abs(n.getX(i)) > 0.65 ? z : x) / 5
      uv[i * 2 + 1] = (Math.abs(n.getY(i)) > 0.65 ? z : y) / 5
      const ao = 0.54 + 0.46 * Math.min(1, Math.max(0, y * 0.48))
      c.setXYZ(i, c.getX(i) * ao, c.getY(i) * ao, c.getZ(i) * ao)
    }
    g.setAttribute('uv', new T.BufferAttribute(uv, 2))
  }
  return group
}

export function workshop(b: Parts, w: number, d: number, h: number, accent: number) {
  const front = d / 2
  b.box(black, 0, h * 0.5 + 1.5, front, 3.1, h - 3, 0.5)
  if (h > 7) {
    b.box(0x7b382c, 0, h * 0.47 + 1.8, front + 0.27, 2.75, h * 0.9 - 4.5, 0.092)
    b.box(dark, 0, h * 0.54 + 1.5, front + 0.35, 1.26, 1.26, 0.12, 0, 0, 0.785)
    b.glow(0xffbb78, 0, h * 0.54 + 1.5, front + 0.43, 0.62, 0.62, 0.06)
    for (const sign of [-1, 1]) {
      b.box(gray, sign * 1.6, h * 0.52 + 1.23, front + 0.39, 0.27, h - 3, 0.45)
      b.box(black, sign * w * 0.305, h * 0.39, front + 0.47, w * 0.34, h * 0.17, 0.36)
      for (let k = 0; k < Math.floor(w / 4); k++)
        b.glow(
          k % 4 === 0 ? 0x815546 : 0xf8c890,
          sign * (w * 0.15 + k * 1.3),
          h * 0.39,
          front + 0.67,
          1.04,
          h * 0.093,
          0.07,
        )
      for (let j = 0; j < 3; j++) {
        const x = sign * (w * 0.455 + j * 0.36)
        b.tube(j === 0 ? 0x945645 : gray, x, h * 0.43, front + 0.52, 0.148, h * 0.86)
        for (const y of [1.2, h * 0.51, h * 0.77]) b.tube(black, x, y, front + 0.52, 0.18, 0.19)
      }
    }
  }
  b.box(gray, 0, 3.24, front + 0.32, 3.85, 0.22, 1.1)
  b.glow(white, 0, 3.1, front + 0.64, 2.6, 0.06, 0.11)
  for (const side of [-1, 1]) {
    const x = (side * w) / 2
    for (let i = 0; i <= Math.floor(d / 3); i++) {
      const z = d * (i / Math.floor(d / 3) - 0.5)
      b.box(gray, x, h / 2, z, 0.68, h, 0.17)
    }
    for (let i = 0; i < Math.floor(w / 2 - 2); i += 2) {
      const u = side * (2.65 + i)
      b.box(i % 4 ? 0x47545b : 0x4f5a60, u, h * 0.49, front + 0.29, 1.94, h - 0.92, 0.08)
      b.box(black, u, h * 0.63, front + 0.36, 1.69, 0.86, 0.1)
      for (let k = 0; k < 4; k++)
        b.box(gray, u, h * 0.63 - 0.32 + k * 0.2, front + 0.45, 1.57, 0.065, 0.16, 0.25)
      b.box(dark, u, 0.36, front + 0.32, 1.98, 0.72, 0.35)
    }
    b.box(0x667079, x, 0.4, 0, 0.76, 0.8, d)
    for (const y of [h * 0.66, h * 0.76]) {
      b.tube(gray, x + side * 0.42, y, 0, 0.1, d, Math.PI / 2)
      b.tube(accent, x + side * 0.42, y, 0, 0.12, 0.42, Math.PI / 2)
    }
    b.box(black, x * 0.84, h * 0.6, -front + 0.29, 0.65, h * 0.67, 0.25)
    for (let j = 0; j < 4; j++)
      b.glow(j === 3 ? accent : white, x * 0.84, h * 0.39 + j * 0.27, -front + 0.43, 0.29, 0.064, 0.06)
    for (const dz of [-0.33, 0, 0.33]) {
      b.box(gray, 0, h - 0.15, d * dz, w, 0.45, 0.2)
      b.glow(white, x * 0.46, h - 0.41, d * dz, w * 0.26, 0.07, 0.16)
    }
  }
}
