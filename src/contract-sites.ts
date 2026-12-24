import { localContracts, stageOf, actionId, phase, type Contract } from './contracts.ts'
import type { World } from './world.ts'
import { person } from './characters.ts'
import { Parts, dark, gray, black, orange, white, blue } from './models.ts'
import { waterLevel } from './terrain.ts'

const gold = 0xffc65c

// Survey pads already have level terrain and clear approaches on all six worlds.
export function placeClients(w: World) {
  for (const c of localContracts(w.s.p)) {
    const { x, z } = c.base
    const client = person(w.s.p, c.index % 4, false, [0x38c6b4, 0xf6a649, 0x8ca8ff, 0xbd8df5][c.index % 4])
    const badge = new Parts()
    badge.box(black, 0, 2.58, 0, 0.68, 0.68, 0.09, 0, 0, Math.PI / 4)
    badge.glow(gold, 0, 2.68, 0, 0.092, 0.33, 0.11)
    badge.glow(gold, 0, 2.39, 0, 0.096, 0.09, 0.11)
    const sign = badge.done()
    sign.name = 'offer'
    client.add(sign)
    w.point(c.id, c.client, x, z + 9, client, 'client', c.index)
    deployStage(w, c)
  }
}

function equipment(action: string) {
  const b = new Parts()
  if (action === 'collect') {
    b.box(dark, 0, 0.45, 0, 1.48, 0.9, 0.95, 0, 0, 0, 0.07)
    for (const j of [-1, 1]) b.box(orange, j * 0.5, 0.46, 0, 0.15, 0.94, 1)
    b.glow(gold, 0, 0.51, 0, 0.4, 0.13, 1.03)
  } else if (action === 'scan') {
    b.tube(gray, 0, 0.24, 0, 0.6, 0.48, 0, 0, 0.46)
    for (let i = 0; i < 3; i++) b.ring(blue, 0, 0.65 + i * 0.22, 0, 0.55 - i * 0.13, 0.036, Math.PI / 2, true)
    b.tube(white, 0, 0.86, 0, 0.04, 0.95)
  } else {
    b.box(dark, 0, 0.81, 0, 0.86, 1.62, 0.73)
    for (const j of [-1, 1]) {
      b.box(gray, j * 0.47, 0.81, 0, 0.13, 1.62, 0.82)
      b.glow(gold, j * 0.47, 1.55, 0, 0.15, 0.12, 0.87)
    }
    for (let i = 0; i < 4; i++)
      b.glow(i % 2 ? blue : white, 0, 0.95 + 0.14 * i, 0, 0.57 - i * 0.079, 0.055, 0.76)
    if (action === 'send') {
      b.tube(gray, 0, 2.5, 0, 0.06, 2)
      b.ball(gold, 0, 3.56, 0, 0.13, 0.13, 0.13, true)
    }
  }
  return b.done()
}

export function deployStage(w: World, c: Contract) {
  const s = w.s,
    stage = stageOf(s, c)
  if (!stage || w.points.some((q) => q.id === actionId(s, c))) return
  const site = c.area
  // Keep task props off roads, existing terminals, deposits and player buildings.
  const free = (x: number, z: number, r: number) => {
    const y = w.ground(x, z)
    return (
      y > waterLevel[s.p] + 0.35 &&
      !w.solid(x, z, y, r) &&
      !w.points.some((q) => q.mesh.visible && (q.pos.x - x) ** 2 + (q.pos.z - z) ** 2 < 2.5 ** 2)
    )
  }
  const pads = [
    [0, 9],
    [-12, 8],
    [12, 8],
    [-6, 12],
    [6, 12],
    [0, 16],
    [-15, 0],
    [15, 0],
  ]
  const [dx, dz] = pads.slice(phase(s, c) - 1).find(([x, z]) => free(site.x + x, site.z + z, 1)) ?? pads[0]
  const obj = stage.action === 'free' ? person(s.p, phase(s, c), false, blue) : equipment(stage.action)
  const q = w.point(actionId(s, c), stage.label, site.x + dx, site.z + dz, obj, 'assignment', c.index)
  q.mesh.userData.captive = stage.action === 'free'
  const placed: { x: number; z: number }[] = []
  for (const [i, id] of stage.guards.entries()) {
    if (s.dead.includes(id)) continue
    const boss = stage.boss && i === 0
    const kind = boss ? 'boss' : (i + phase(s, c)) % 3 === 0 ? 'drone' : 'pirate'
    let x = site.x,
      z = site.z + 16
    for (let attempt = 0; attempt < 72; attempt++) {
      const angle = (i / stage.guards.length) * Math.PI * 2 + phase(s, c) * 1.35 + attempt * 2.4
      const radius = 18 - (attempt % 4) * 2
      const a = site.x + Math.cos(angle) * radius,
        b = site.z + Math.sin(angle) * radius
      if (!free(a, b, boss ? 2 : 1) || placed.some((p) => (p.x - a) ** 2 + (p.z - b) ** 2 < 16)) continue
      if (attempt < 48 && Math.hypot(a - s.x, b - s.z) < 10) continue
      x = a
      z = b
      break
    }
    placed.push({ x, z })
    const name = boss ? 'Belagerungsdrohne' : kind === 'drone' ? 'Jagddrohne' : 'Sturmwache'
    const hp = (boss ? 330 : kind === 'drone' ? 80 : 100) + s.p * (boss ? 26 : 10)
    w.enemy(id, kind, x, z, hp, name, w.ground(x, z) + (boss ? 3 : kind === 'drone' ? 2 : 0))
    const e = w.enemies.at(-1)!
    e.cool = 1.25 + i * 0.44
    e.mesh.userData.contract = c.id
  }
}
