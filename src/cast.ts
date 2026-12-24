import { person, equipWorker, pose } from './characters.ts'
import type * as T from 'three'
import { blue, orange, black, white, Parts } from './models.ts'
import { completed, story, stepOf } from './story.ts'
import type { Game } from './state.ts'
import type { World, Point } from './world.ts'
import type { Group } from 'three'

const roles: Record<string, [number, number, number]> = {
  carry: [0, 1, 0xff984a],
  watch: [0, 0, 0xffc16a],
  refuge: [1, 0, 0xfd9941],
  walk: [1, 2, 0x41dfdc],
  runner: [3, 5, 0xff993f],
  staking: [4, 2, 0xffab62],
  rescue: [5, 0, 0x83aaff],
}
export function traveller(p: number, id: string, i: number) {
  const role = id === 'minersHome' && i === 3 ? roles.walk : !i && roles[id]
  if (role) {
    const [home, job, c] = role
    const model = person(home, job, false, c)
    equipWorker(model, job)
    return model
  }
  return person(
    p,
    id === 'evac' ? i + 2 : i,
    id === 'patrol' || id === 'convoy',
    id === 'evac' ? orange : blue,
  )
}

export function onDuty(s: Game, id: string) {
  switch (id) {
    case 'voss':
      return !completed(s, 'voss_6')
    case 'dispatch':
      return !completed(s, 'dispatch')
    case 'triage':
      return completed(s, 'stairs') && !completed(s, 'triage')
    case 'alias':
      return !completed(s, 'refuge')
    case 'guest':
      return completed(s, 'freight') && !completed(s, 'guest')
    case 'walk':
    case 'witness':
      return completed(s, 'table')
    case 'face':
      return completed(s, 'ice') && !completed(s, 'face')
    case 'recruit':
      return completed(s, 'bunks')
    case 'arm':
      return completed(s, 'stores')
    case 'vossFinal':
      return completed(s, 'codes')
    default:
      return story[s.step].id === id
  }
}

// The passenger keeps walking from the actual hand-off point to their post.
// A loaded save starts at the post rather than replaying the arrival.
export class Arrivals {
  w: World
  seats: { actor: Point; id: string; i: number; x: number; z: number; extra: boolean }[] = []
  constructor(w: World, truck: () => Group) {
    this.w = w
    const posts: Record<string, [number, number, string?]> = {
      carry: [6, 15, 'livHome'],
      watch: [-110, -80, 'ennoHome'],
      runner: [-6, -68, 'eddaPost'],
      staking: [99, 21, 'relay'],
      walk: [-113, -36],
      rescue: [-188, 57],
      refuge: [310, -49],
      convoy: [164, -146],
      evac: [3, 16],
      patrol: [-182, -84],
      minersHome: [119, -82],
    }
    for (const m of story) {
      if (!m.escort || m.planet !== w.s.p) continue
      const [x, z, contact] = posts[m.id]
      for (let i = 0; i < m.escort[3]; i++) {
        const post = m.id === 'minersHome' && i === 3 ? 'sarun' : !i ? contact : undefined
        const existing = post ? w.points.find((q) => q.id === post) : undefined
        const tx = existing?.pos.x ?? x + 1.4 * i,
          tz = existing?.pos.z ?? z + (i % 2) * 1.35
        const actor =
          existing ??
          w.point(
            'arrival-' + m.id + i,
            m.escort[2],
            tx,
            tz,
            m.id === 'convoy' && !i ? truck() : traveller(m.planet, m.id, i),
            'arrival',
          )
        actor.mesh.visible = completed(w.s, m.id)
        this.seats.push({ actor, id: m.id, i, x: tx, z: tz, extra: !existing })
      }
    }
  }
  sync(crew: Point[], previous: number) {
    for (const { actor, id, i, x, z, extra } of this.seats) {
      if (!completed(this.w.s, id) || (id === 'refuge' && completed(this.w.s, 'archive'))) {
        if (extra) actor.mesh.visible = false
        continue
      }
      if (previous === stepOf(id) && crew[i]) actor.pos.copy(crew[i].pos)
      else if (!actor.mesh.visible) actor.pos.set(x, this.w.ground(x, z), z)
      actor.mesh.visible = true
    }
  }
  tick(dt: number) {
    for (const { actor, id, i, x, z } of this.seats) {
      if (!actor.mesh.visible) continue
      const a = actor.pos,
        dx = x - a.x,
        dz = z - a.z,
        r = Math.hypot(dx, dz)
      if (r < 0.05) continue
      const t = Math.min(1, (dt * 2.6) / r)
      a.x += dx * t
      a.z += dz * t
      a.y = this.w.ground(a.x, a.z)
      actor.mesh.rotation.y = Math.atan2(dx, dz)
      if (id !== 'convoy' || i) pose(actor.mesh, this.w.s.clock, 0.31 * Math.sin(this.w.s.clock * 9))
    }
  }
}

export function admiral() {
  const root = person(0, 3, false, 0x24365a)
  const uniform = new Parts(),
    cap = new Parts(),
    gold = 0xffc46c
  for (const side of [-1, 1]) {
    uniform.box(0x0c1826, side * 0.304, 1.469, 0.04, 0.216, 0.056, 0.42)
    for (let i = 0; i < 3; i++)
      uniform.box(gold, side * (0.246 + i * 0.055), 1.505, 0.045, 0.026, 0.022, 0.36)
    uniform.box(gold, side * 0.194, 1.306, 0.297, 0.024, 0.318, 0.018, 0, 0, -side * 0.17)
    cap.box(0xccccbd, side * 0.169, -0.061, 0.105, 0.036, 0.16, 0.098, 0, -side * 0.36, side * -0.14)
  }
  for (let j = 0; j < 3; j++)
    uniform.box([gold, 0xc24d38, white][j], -0.14 + 0.041 * j, 1.246, 0.304, 0.036, 0.05, 0.016)
  cap.tube(0x17243d, 0, 0.208, 0, 0.236, 0.124, 0, 0, 0.269, 20)
  cap.tube(gold, 0, 0.153, 0, 0.24, 0.022, 0, 0, 0.24, 20)
  cap.box(gold, 0, 0.215, 0.268, 0.063, 0.063, 0.014, 0, 0, Math.PI / 4)
  root.add(uniform.done())
  root.getObjectByName('head')!.add(cap.done())
  return root
}

export function expression(actor: T.Object3D, time: number, active: boolean) {
  const head = actor.getObjectByName('head')
  if (!head) return
  let lip = head.getObjectByName('speaking')
  if (!lip && active && actor.userData.unmasked) {
    const parts = new Parts()
    parts.ball(0x421f1d, 0, 0, 0, 0.042, 0.019, 0.008)
    lip = parts.done()
    lip.name = 'speaking'
    lip.position.set(0, -0.127, 0.215)
    head.add(lip)
  }
  if (lip) {
    lip.visible = active
    lip.scale.y = 0.12 + 0.9 * Math.abs(Math.sin(time * 12) * Math.cos(time * 3))
  }
}

export function nursery(w: World) {
  const frame = new Parts(),
    whale = new Parts(),
    lamp = new Parts()
  frame.box(0x254356, 0, 0.57, 0, 1.48, 1, 0.81)
  frame.box(white, 0, 1.07, 0, 1.68, 0.16, 0.93)
  frame.box(0x165060, 0, 0.65, 0.412, 1.25, 0.43, 0.05)
  for (let i = 0; i < 12; i++)
    frame.glow(0x76efbe, -0.49 + i * 0.09, 0.66, 0.45, 0.045, 0.09 + 0.18 * Math.sin(i) ** 8, 0.02)
  for (const k of [-1, 1]) {
    frame.tube(white, k * 0.79, 1.4, 0, 0.037, 0.64)
    frame.pane(0, 1.46, k * 0.43, 1.58, 0.72)
  }
  frame.box(white, 0, 1.83, 0, 1.69, 0.09, 0.93)
  frame.ball(0x8adfd3, -0.11, 1.19, 0, 0.48, 0.16, 0.29)
  frame.ball(0x965337, -0.46, 1.29, 0.08, 0.13, 0.12, 0.12)
  frame.ball(0xffdcad, -0.5, 1.34, 0.04, 0.13, 0.118, 0.14)
  lamp.ball(0x59ffb9, 0, 0, 0, 0.075, 0.075, 0.075, true)
  whale.ball(blue, 0.47, 1.29, 0.16, 0.19, 0.125, 0.112)
  whale.ball(black, 0.4, 1.33, 0.266, 0.018)
  for (const k of [-1, 1]) whale.ball(blue, 0.65, 1.36, 0.15 + k * 0.07, 0.055, 0.063, 0.087)
  const pod = frame.done(),
    toy = whale.done(),
    power = lamp.done()
  power.position.set(0.77, 1.94, 0)
  pod.add(toy, power)
  pod.name = 'Inkubator'
  pod.position.set(2.7, w.ground(2.7, 12), 12)
  w.block(2.7, 12, 1.72, 0.98, 1.92)
  w.scene.add(pod)
  toy.name = 'Stoffwal'
  const update = (t: number) => {
    toy.visible = completed(w.s, 'carry_3')
    power.visible = completed(w.s, 'toma') || Math.sin(t * 4) > 0
  }
  update(w.s.clock)
  return update
}
