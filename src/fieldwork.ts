import * as T from 'three'
import type { World } from './world.ts'
import { Parts, blue, orange, dark, white, gray, black } from './models.ts'
import { story } from './story.ts'
import { devices } from './episodes.ts'
import { reservedForLanding } from './landing.ts'
import { waterLevel } from './terrain.ts'

// Equipment lives in the world even between jobs. Only the active marker changes.
export function fieldwork(w: World) {
  const m = new Parts(),
    anchors: { step: number; marker: T.Object3D }[] = []
  const occupied = w.points
    .filter((p) =>
      ['operation', 'service', 'site', 'contact', 'field', 'base', 'shop', 'trace'].includes(p.kind),
    )
    .map((q) => q.pos)
  for (const [step, mission] of story.entries()) {
    const f = mission.field
    if (!f || mission.planet !== w.s.p || f.action.startsWith('@')) continue
    const code = f.action
    for (let attempt = 0; attempt < 640; attempt++) {
      const a = f.index * 1.18 + f.x * 0.05 + attempt * 2.4
      const r = 7 + ((step * 17) % 14) + Math.floor(attempt / 28)
      const x = Math.round(f.x + Math.sin(a) * r),
        z = Math.round(f.z + Math.cos(a) * r),
        y = w.ground(x, z)
      // Leave the first building plot and the path between Mara and the ramp free.
      if (w.s.p === 0 && Math.abs(x) < 5 && z >= 1 && z <= 18) continue
      if (
        reservedForLanding(x, z, 1.4) ||
        y < waterLevel[w.s.p] + 0.25 ||
        w.solid(x, z, y, 1.2) ||
        w.inside(x, z, y)
      )
        continue
      if (w.s.p === 5 && [34, -68, -150].some((g) => (z - g) * (f.z - g) <= 0)) continue
      if (occupied.some((p) => (p.x - x) ** 2 + (p.z - z) ** 2 < 12)) continue
      const color = code === 'K' ? orange : code === 'X' ? 0x91ffad : code === 'N' ? 0xffc56b : blue
      const marker = new Parts()
      marker.ring(0xffcb66, 0, 0.09, 0, 0.99, 0.047, Math.PI / 2, true)
      marker.put(new T.OctahedronGeometry(0.19), 0xffcb66, 0, 2.3, 0, 0, 0, 0, true)
      const q = w.point(
        mission.target!,
        devices[code] + ' · ' + mission.title,
        x,
        z,
        marker.done(),
        'operation',
      )
      occupied.push(q.pos)
      anchors.push({ step, marker: q.mesh })
      m.box(dark, x, y - 0.14, z, 1.5, 0.4, 1.24)
      if (code === 'X') {
        for (let j = 0; j < 4; j++)
          m.box(
            j % 2 ? white : gray,
            x - 0.44 + j * 0.29,
            y + 0.13,
            z + Math.cos(j) * 0.24,
            0.26,
            0.14,
            0.49,
            0,
            j * 0.56,
          )
        m.ring(color, x, y + 0.23, z, 0.56, 0.024, Math.PI / 2, true)
      } else if (code === 'K') {
        m.box(gray, x, y + 0.46, z, 1.38, 0.84, 1)
        m.box(black, x, y + 0.81, z, 1.4, 0.14, 1.03)
        for (const d of [-1, 1]) m.box(orange, x + d * 0.46, y + 0.48, z, 0.13, 0.88, 1.07)
        m.glow(color, x, y + 0.94, z, 0.5, 0.03, 0.14)
      } else if (code === 'F') {
        m.tube(gray, x, y + 1, z, 0.13, 2)
        for (let j = 0; j < 3; j++)
          m.ring(
            j === 1 ? white : color,
            x,
            y + 1.28 + j * 0.25,
            z,
            0.38 + j * 0.13,
            0.046,
            Math.PI / 2,
            j === 1,
          )
        m.ball(orange, x, y + 2, z, 0.09, 0.09, 0.09, true)
      } else if (code === 'A' || code === 'B' || code === 'N') {
        m.box(gray, x, y + 0.62, z, 0.38, 1.17, 0.48)
        m.box(black, x, y + 1.29, z, 1.33, 0.84, 0.28, -0.17)
        for (const side of [-1, 1])
          for (let j = 0; j < 4; j++)
            m.glow(
              j ? color : white,
              x,
              y + 1.01 + j * 0.17,
              z + side * 0.19 + 0.047 - j * 0.029,
              1 - 0.15 * j,
              0.068,
              0.055,
            )
      } else {
        m.tube(gray, x, y + 0.49, z, 0.47, 0.88)
        m.tube(dark, x, y + 0.99, z, 0.61, 0.25)
        m.ring(orange, x, y + 1.16, z, 0.48, 0.056, Math.PI / 2, true)
        m.tube(white, x, y + 1.22, z, 0.24, 0.39, 0, 0, 0.16)
      }
      break
    }
  }
  w.scene.add(m.done())
  return (step: number) => {
    for (const a of anchors) a.marker.visible = step === a.step
  }
}
