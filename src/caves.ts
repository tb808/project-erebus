import * as T from 'three'
import { rng } from './expeditions.ts'
import { type Cave, centerAt, widthAt, floorAt } from './geology.ts'
import { Parts } from './models.ts'

// Rock, bedding, luminous detail. Use the same geological palette at the mouth and at depth.
const palette = [
  [0x626659, 0x87a046, 0x9fffb1],
  [0x995637, 0xeda75d, 0xffcc79],
  [0x304452, 0x426e69, 0xf58aff],
  [0x387baa, 0xb6eaff, 0x8dffff],
  [0x332734, 0x623936, 0xff631c],
  [0x464168, 0x776694, 0x62ffed],
]
export const caveLight = (p: number) => palette[p][2]

export function gallery(c: Cave) {
  const { p, direction, length } = c
  const random = rng(p * 21349 + length * 83)
  const [rock, vein, accent] = palette[p]
  const points: number[] = [],
    colors: number[] = []
  type Vec = [number, number, number]
  function triangle(a: Vec, b: Vec, d: Vec, tint: number, brightness: number) {
    const color = new T.Color(tint).multiplyScalar(brightness * (0.72 + random() * 0.45))
    points.push(...a, ...b, ...d)
    for (let i = 0; i < 3; i++) colors.push(color.r, color.g, color.b)
  }
  function stitch(a: Vec[], b: Vec[], shade: number) {
    for (let i = 0; i < a.length - 1; i++) {
      const color = p === 1 ? (i % 3 === 1 ? vein : rock) : random() < 0.19 ? vein : rock
      triangle(a[i], a[i + 1], b[i], color, shade)
      triangle(b[i], a[i + 1], b[i + 1], color, shade)
    }
  }
  const detail = new Parts()
  let lastInner: Vec[] = [],
    lastOuter: Vec[] = []
  // The arch starts below the terrain, leaving the actual sloped terrain as the walking surface.
  for (let d = 0; d <= length; d += 2) {
    const x = centerAt(c, d) - c.x,
      y = floorAt(c, d) - c.y,
      z = d * direction
    const w = widthAt(c, d),
      h = 4.9 + (w - 3) * 0.66 + 0.45 * Math.cos(d * 0.43)
    const inner: Vec[] = [],
      outer: Vec[] = []
    const summit = 8.4 + Math.sin(d * 0.41) * 1.3 + 5 * Math.sin((Math.PI * d) / length) + random() * 2
    for (let i = -1; i <= 13; i++) {
      const angle = (Math.PI * Math.min(12, Math.max(0, i))) / 12
      const u = -Math.cos(angle),
        v = Math.sin(angle)
      const drop = i < 0 || i > 12
      const jitter = () => random() - 0.5
      inner.push([
        x + u * (w + 0.15 + random() * 0.48),
        y + (drop ? -1.2 : 1.95 + v * (h - 1.95) + jitter() * 0.6),
        z,
      ])
      outer.push([
        u * (15.6 + random() * 0.9),
        drop ? y - 1.7 : 1.85 + v * (summit + jitter() * 3),
        z + direction * (d === 0 ? -random() * 1.7 : d === length ? 4 + random() * 2 : jitter()),
      ])
    }
    if (d === 0) {
      stitch(inner, outer, 1)
      for (let i = 2; i <= 12; i++) {
        const [u, v] = inner[i]
        const scale = 0.72 + random() * 0.63
        detail.put(
          new T.DodecahedronGeometry(scale).scale(1.5, 1.15, 1),
          i % 4 === 1 ? vein : rock,
          u * 1.33,
          v * 1.22,
          -direction * 0.65,
          random(),
          random(),
          0.45 * i,
        )
      }
    } else {
      stitch(lastInner, inner, 0.25 + 0.47 * Math.exp(-d / 8))
      stitch(lastOuter, outer, 1)
    }
    if (d === length) {
      for (let i = 0; i < inner.length; i++) {
        const next = (i + 1) % inner.length
        triangle(inner[i], inner[next], [x, y + 2, z + direction * 1.6], rock, 0.32)
        triangle(outer[i], outer[next], [0, y + 1, z + direction * 6], rock, 0.9)
      }
      for (let j = -3; j <= 3; j++) {
        const t = 0.65 + random() * 1.55
        detail.put(
          new T.DodecahedronGeometry(t).scale(0.76, 1.38, 0.53),
          j === 1 ? vein : rock,
          x + j * 0.91,
          y + 0.32,
          z + direction * 0.36,
          random(),
          0,
          random() * 0.55,
        )
      }
    }
    lastInner = inner
    lastOuter = outer
    for (const side of [-1, 1]) {
      const edge = x + side * (w - 0.12)
      const size = 0.35 + random() * 0.65
      for (let j = 0; j < 4; j++) {
        const chip = random() * 0.19 + 0.06
        detail.put(
          new T.IcosahedronGeometry(chip).scale(1.25, 0.7, 1.05),
          random() < 0.35 ? vein : rock,
          edge - side * random() * w * 0.74,
          y + 0.015,
          z + random(),
          random(),
        )
      }
      detail.put(
        new T.DodecahedronGeometry(size).scale(0.7, 1, 1.3),
        rock,
        edge,
        y + 0.1,
        z,
        random(),
        0,
        random(),
      )
      if (d === 0) {
        for (let j = 0; j < 5; j++) {
          const k = 1.7 + random() * 1.2
          detail.put(
            new T.DodecahedronGeometry(k).scale(1, 1.4, 0.75),
            j === 2 ? vein : rock,
            side * (w + 2.3 + j * 2.1),
            0.6 + random() * 1.6,
            -direction * 0.8,
            0,
            random(),
            random() * 0.5,
          )
        }
      }
      const a = x + side * (w - 0.55)
      switch (p) {
        case 0: {
          // Moss pads and hanging roots
          detail.put(new T.IcosahedronGeometry(1, 1).scale(0.65, 0.19, 1.14), vein, edge, y + size * 0.73, z)
          const tip: Vec = [a, y + 2.4 + random() * 1.25, z]
          detail.beam(0x4b3528, [a - side * 0.4, y + h, z], tip, 0.07)
          detail.beam(0x6d7039, tip, [edge, y + 1.05 + random(), z + 0.7], 0.038)
          detail.beam(0x847643, tip, [a - side * random() * 0.6, y + 1.7 + random(), z - 0.45], 0.03)
          if (d % 4 === 0) detail.ball(accent, a, y + 0.58, z, 0.075, 0.14, 0.075, true)
          break
        }
        case 1: // Layered sandstone and mineral seams
          for (let j = 0; j < 3; j++)
            detail.put(
              new T.DodecahedronGeometry(1).scale(1.25, 0.19 + random() * 0.3, 1.75),
              j === 1 ? 0xb8793e : vein,
              edge + side * 0.57,
              y + 0.8 + j * 1.25 + 0.36 * Math.sin(d * 0.21),
              z,
              0.09,
              0,
              side * 0.15,
            )
          if (d % 6 === 0) detail.beam(accent, [a, y + 1, z], [edge, y + 1.28, z + 1], 0.036, true)
          break
        case 2: // Bioluminescent fungi
          for (let j = 0; j < 3; j++) {
            const t = random() * 1.75 + 0.3,
              b = edge - side * random() * 0.7
            detail.tube(0x56866b, b, y + t / 2, z + j * 0.32, 0.065, t)
            detail.tube(
              j === 1 ? 0x79ffd4 : accent,
              b,
              y + t,
              z + j * 0.32,
              0.28,
              t * 0.17,
              0,
              0,
              0.045,
              7,
              true,
            )
          }
          break
        case 3: // Fractured ice and suspended icicles
          detail.tube(
            vein,
            a,
            y + 0.65,
            z,
            0.22 + random() * 0.38,
            1.6 + random() * 1.8,
            0,
            side * 0.16,
            0.015,
            5,
          )
          detail.tube(0x8ee2ff, x + side * w * 0.5, y + h - 0.9, z, 0.018, 2 + random() * 1.4, 0, 0, 0.46, 5)
          detail.beam(accent, [edge, y + 0.02, z], [a, y + 0.03, z + 1], 0.038, true)
          break
        case 4: {
          // Basalt columns with fissures
          const t = 1 + random() * 3.2
          detail.tube(rock, edge, y + t / 2, z, 0.69, t, 0, 0, 0.63, 6)
          if (random() < 0.62) detail.tube(accent, edge, y + t * 0.71, z, 0.7, 0.075, 0, 0, 0.69, 6, true)
          detail.beam(accent, [a, y + 0.1, z], [a + side * 0.3, y + t * 0.69, z + 0.26], 0.045, true)
          detail.beam(accent, [edge, y + 0.04, z - 1], [a, y - 0.04, z + 1], 0.08, true)
          break
        }
        case 5: // Archive conduits embedded in the stone
          if (d % 6 === 0) {
            detail.box(0x25233b, edge, y + 1.75, z, 1.1, 4.4, 1.25)
            for (let j = 0; j < 5; j++)
              detail.glow(
                accent,
                edge - side * 0.56,
                y + 0.65 + j * 0.55,
                z,
                0.06,
                0.085,
                j % 2 ? 0.35 : 0.72,
              )
            detail.beam(vein, [edge, y + 3.8, z], [x, y + h, z], 0.22)
          }
      }
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  const shell = new T.Mesh(
    geometry,
    new T.MeshStandardMaterial({
      vertexColors: true,
      side: T.DoubleSide,
      roughness: p === 3 ? 0.28 : 0.94,
      flatShading: true,
    }),
  )
  shell.castShadow = shell.receiveShadow = true
  const group = detail.done()
  group.add(shell)
  return group
}
