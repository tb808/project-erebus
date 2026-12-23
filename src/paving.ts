import * as T from 'three'
import { rng } from './expeditions.ts'
import type { Theatre } from './theatre.ts'

// Bake expansion joints, tyre runs and the soft contact shadows into the
// pavement once. A single depth surface avoids flickering decals at a distance.
export function paving(t: Theatre, x: number, z: number, w: number, d: number, roads: number[][]) {
  if (typeof document === 'undefined') return
  const canvas = document.createElement('canvas')
  const scale = Math.min(18, 2048 / Math.max(w, d))
  canvas.width = Math.ceil(w * scale)
  canvas.height = Math.ceil(d * scale)
  const c = canvas.getContext('2d')!
  c.scale(canvas.width / w, canvas.height / d)
  const random = rng(8091 + w * 2)
  c.fillStyle = '#383f43'
  c.fillRect(0, 0, w, d)
  for (let j = 0; j < d; j += 5)
    for (let i = 0; i < w; i += 5) {
      const v = Math.floor(87 + random() * 21)
      c.fillStyle = 'rgb(' + v + ',' + (v + 3) + ',' + (v + 5) + ')'
      c.fillRect(i + 0.03, j + 0.03, 4.94, 4.94)
      c.fillStyle = '#27272586'
      for (const a of [0.26, 4.74]) for (const b of [0.26, 4.74]) c.fillRect(i + a, j + b, 0.12, 0.12)
    }
  c.translate(w / 2 - x, d / 2 - z)
  for (const [a, b, length, angle = 0] of roads) {
    c.save()
    c.translate(a, b)
    c.rotate(angle)
    c.fillStyle = '#42474b'
    c.fillRect(-5, -length / 2, 10, length)
    c.fillStyle = '#d6a354'
    for (const side of [-1, 1]) {
      c.fillStyle = '#d6a354'
      c.fillRect(side * 4.7 - 0.09, -length / 2, 0.18, length)
      c.fillStyle = '#24272b'
      c.fillRect(side * 5 - 0.18, -length / 2, 0.36, length)
      c.fillStyle = '#686766'
      for (let i = 0; i < length; i += 0.31) c.fillRect(side * 5 - 0.18, i - length / 2, 0.36, 0.08)
      c.fillStyle = '#1d141221'
      for (let k = 0; k < 55; k++)
        c.fillRect(
          side * (1 + random() * 0.5 + (k % 2) * 2),
          -length / 2 + random() * length * 0.6,
          0.12,
          random() * length * 0.4,
        )
    }
    c.fillStyle = '#ddd2b8'
    for (let v = 1; v < length - 2; v += 5) c.fillRect(-0.085, v - length / 2, 0.17, 2)
    for (let v = 12; v < length; v += 32)
      for (const side of [-1, 1]) {
        c.save()
        c.translate(side * 2.25, v - length / 2)
        if (side > 0) c.rotate(Math.PI)
        c.beginPath()
        c.moveTo(-0.18, 1.8)
        for (const [u, r] of [
          [0.18, 1.8],
          [0.18, -0.3],
          [0.78, -0.3],
          [0, -1.7],
          [-0.78, -0.3],
          [-0.18, -0.3],
        ])
          c.lineTo(u, r)
        c.fill()
        c.restore()
      }
    c.restore()
  }
  const left = x - w / 2,
    top = z - d / 2
  for (const { x: a, z: b, w: u, d: v, h } of t.world.blocks) {
    if (h <= 0 || a + u < left || a - u > left + w || b + v < top || b - v > top + d) continue
    for (let j = 1; j <= 9; j++) {
      const r = j * Math.min(0.42, h * 0.062)
      c.fillStyle = 'rgba(9,14,19,' + (0.125 - j * 0.011) + ')'
      c.fillRect(a - u - r, b - v - r, 2 * (u + r), 2 * (v + r))
    }
  }
  // Fine fissures, dust and irregular oil spots.
  for (let i = 0; i < w * d * 0.022; i++) {
    let a = left + random() * w,
      b = top + random() * d
    const theta = random() * 6.28
    c.strokeStyle = '#1c181668'
    c.lineWidth = 0.06 + random() * 0.05
    c.beginPath()
    c.moveTo(a, b)
    for (let k = 0; k < 10; k++) {
      a += 0.25 * Math.cos(theta) + random() * 0.4 - 0.2
      b += 0.25 * Math.sin(theta) + random() * 0.4 - 0.2
      c.lineTo(a, b)
    }
    c.stroke()
    const r = random() ** 3 * 1.9 + 0.04
    const g = c.createRadialGradient(a, b, 0, a, b, r)
    g.addColorStop(0, i % 3 ? '#2318106b' : '#c998582e')
    g.addColorStop(1, '#39261100')
    c.fillStyle = g
    c.fillRect(a - r, b - r, r * 2, r * 2)
  }
  const pixels = c.getImageData(0, 0, canvas.width, canvas.height)
  for (let i = 0; i < pixels.data.length; i += 4) {
    const value = (random() - 0.5) * 23
    for (let j = 0; j < 3; j++) pixels.data[i + j] += value
  }
  c.putImageData(pixels, 0, 0)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  const mat = new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.032, roughness: 0.88 })
  // Keep the ground from bleeding through at the far end of aerial shots.
  mat.polygonOffset = true
  mat.polygonOffsetUnits = -4
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.gravel = { value: t.finish.map }
    shader.uniforms.yardSize = { value: new T.Vector2(w, d) }
    shader.fragmentShader =
      'uniform sampler2D gravel; uniform vec2 yardSize;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
      #include <map_fragment>
      float grain=texture2D(gravel,vMapUv*yardSize*.34).r;
      diffuseColor.rgb*=.25+grain;
    `,
      )
  }
  const plane = new T.Mesh(new T.PlaneGeometry(w, d), mat)
  plane.rotation.x = -Math.PI / 2
  plane.receiveShadow = true
  plane.position.set(x, 0.018, z)
  t.group.add(plane)
  return plane
}
