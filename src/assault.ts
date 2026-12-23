import * as T from 'three'
import { Parts, black, gray, dark, blue, red } from './models.ts'
import type { World, Point, Enemy } from './world.ts'
import { forces, objective } from './operations.ts'

type Beam = (from: T.Vector3, to: T.Vector3, color: number) => void
type Unit = Point & { hp?: number }
const health = (p: Unit) => p.hp ?? p.mesh.userData.hp
const barrel = new T.Vector3(0, 1.36, 0)
const chest = new T.Vector3(0, 1.23, 0)

// The game keeps one independent collision/target transform per soldier. Only
// the draw calls are shared. Legs pivot at the hips, separately from the rifle.
function battalion(parent: T.Group, units: Unit[], friendly: boolean) {
  const armor = friendly ? 0x899eab : 0x594e4b,
    stripe = friendly ? 0x358fcc : 0xb63726,
    light = friendly ? blue : red
  const b = new Parts()
  b.tube(dark, 0, 1.16, 0, 0.21, 0.56, 0, 0, 0.26, 8)
  b.box(armor, 0, 1.31, 0.044, 0.51, 0.43, 0.37, 0.09, 0, 0, 0.08)
  b.box(black, 0, 1.2, -0.23, 0.38, 0.54, 0.23, 0, 0, 0, 0.055)
  b.box(armor, 0, 1.24, -0.34, 0.32, 0.39, 0.07)
  b.tube(black, -0.12, 1.59, -0.31, 0.009, 0.52)
  b.glow(light, 0, 1.32, -0.38, 0.22, 0.046, 0.02)
  b.tube(black, 0, 1.5, 0.07, 0.125, 0.2)
  b.ball(armor, 0, 1.67, 0.085, 0.17, 0.192, 0.19)
  b.box(black, 0, 1.65, 0.198, 0.31, 0.145, 0.19, 0, 0, 0, 0.05)
  b.glow(light, 0, 1.66, 0.295, 0.218, 0.034, 0.02)
  b.box(stripe, 0, 1.74, 0.107, 0.36, 0.045, 0.265)
  b.box(black, 0, 0.97, 0, 0.46, 0.14, 0.34)
  for (const j of [-1, 1]) {
    b.box(armor, j * 0.152, 1.055, 0.178, 0.128, 0.192, 0.09)
    b.box(gray, j * 0.17, 1.63, 0.08, 0.05, 0.138, 0.1)
    b.tube(dark, j * 0.29, 1.27, 0.12, 0.099, 0.36, -0.55)
    b.box(armor, j * 0.286, 1.399, 0.064, 0.18, 0.22, 0.245, -0.25, 0, 0, 0.046)
    b.box(stripe, j * 0.29, 1.41, 0.06, 0.193, 0.078, 0.26, -0.25)
    b.beam(dark, [j * 0.28, 1.14, 0.2], [0.105, 1.32, j > 0 ? 0.34 : 0.56], 0.079)
  }
  b.box(black, 0.114, 1.36, 0.43, 0.125, 0.17, 0.65)
  b.box(gray, 0.114, 1.48, 0.4, 0.07, 0.08, 0.2)
  b.box(gray, 0.114, 1.22, 0.42, 0.082, 0.22, 0.111, -0.24)
  b.tube(black, 0.114, 1.37, 0.79, 0.039, 0.33, Math.PI / 2)
  b.glow(light, 0.114, 1.39, 0.693, 0.134, 0.019, 0.08)
  const leg = new Parts()
  leg.tube(dark, 0, -0.22, 0, 0.104, 0.436, 0, 0, 0.13, 8)
  leg.box(armor, 0, -0.437, 0.067, 0.178, 0.2, 0.14, -0.12, 0, 0, 0.04)
  leg.tube(armor, 0, -0.63, 0, 0.084, 0.362, 0, 0, 0.099, 8)
  leg.box(black, 0, -0.808, 0.043, 0.192, 0.17, 0.33, 0, 0, 0, 0.04)
  const batch = (mesh: T.Mesh, j: number) => {
    const m = new T.InstancedMesh(mesh.geometry, mesh.material, units.length)
    m.castShadow = m.receiveShadow = mesh.castShadow
    m.frustumCulled = false
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    parent.add(m)
    return { m, j }
  }
  const batches = b.done().children.map((o) => batch(o as T.Mesh, 0))
  const boot = leg.done().children[0] as T.Mesh
  for (const j of [-1, 1]) batches.push(batch(boot, j))
  const local = new T.Matrix4(),
    world = new T.Matrix4()
  return (time: number) => {
    let n = 0
    for (const { mesh } of units) {
      if (!mesh.visible) continue
      const u = mesh.userData
      mesh.updateMatrix()
      const step = u.walk ? Math.sin(time * 10 + u.index) * 0.39 : 0
      for (const { m, j } of batches) {
        if (j) {
          local.makeRotationX(j * (step + 0.09)).setPosition(j * 0.134, 0.886, 0)
          world.multiplyMatrices(mesh.matrix, local)
        } else world.copy(mesh.matrix)
        m.setMatrixAt(n, world)
      }
      n++
    }
    for (const { m } of batches) {
      m.count = n
      m.instanceMatrix.needsUpdate = true
    }
  }
}

// Keep the front spread over four or five files instead of spawning a ring
// around the player. Narrow the formation between the two rear gatehouses.
export class Assault {
  world: World
  group = new T.Group()
  allies: Point[] = []
  foes: Enemy[] = []
  draw: (time: number) => void
  active = false
  center: T.Vector3
  constructor(w: World) {
    this.world = w
    const s = w.s,
      m = objective(s),
      [cx, cz, n] = m.battle!
    this.center = new T.Vector3(cx, 0, cz)
    this.active = Math.hypot(s.x - cx, s.z - cz) < 43
    const names = forces(s)
    if (s.decisions.recruit === 2) names.push('Schmiedebund')
    const strength = 34 + names.length
    const slot = (id: string, i: number, friendly: boolean) => {
      const save = s.battle[id]
      if (save && Math.hypot(save.x - cx, save.z - cz) < 48 && !w.solid(save.x, save.z, 0)) return save
      const row = Math.floor(i / 10),
        column = i % 10
      const dz = 6 + row * (m.id === 'last' ? 1.95 : 3.9) + Math.sin(3 * i + row) * 1.6
      const x = cx + (column - 4.5) * (m.id === 'flank' ? 4.1 : 4.85) + Math.sin(i * 37) * 1.33
      const z = cz + (friendly ? dz : -dz)
      for (const offset of [0, 1.8, -1.8, 3.6, -3.6, 5.4, -5.4]) {
        if (!w.solid(x, z + offset, 0, 0.6)) return { x, z: z + offset }
      }
      return { x: cx, z }
    }
    const init = (p: Point, i: number, friendly: boolean) => {
      const obj = p.mesh
      obj.rotation.y = friendly ? Math.PI : 0
      obj.scale.setScalar(0.97 + (0.064 * (i % 5)) / 4)
      Object.assign(obj.userData, {
        platoon: true,
        index: i,
        cool: (i * 0.372) % 2,
        hit: 0,
        hp: s.battle[p.id]?.hp ?? 100,
        walk: false,
      })
    }
    for (let i = 0; i < strength; i++) {
      const id = 'ally' + i,
        { x, z } = slot(id, i, true)
      const p = w.point(id, names[i % names.length], x, z, new T.Group(), 'companion')
      init(p, i, true)
      this.allies.push(p)
    }
    for (let i = 0; i < n; i++) {
      const id = m.defeat![i]
      if (s.dead.includes(id)) continue
      const { x, z } = slot(id, i, false)
      const p = w.point(id, 'Obsidian · Garde', x, z, new T.Group(), 'pirate')
      init(p, i, false)
      const e = {
        ...p,
        hp: s.battle[id]?.hp ?? 130,
        max: 130,
        cool: 0.5 + ((i * 0.783) % 2),
        alert: 0,
        home: p.pos.clone(),
        phase: i * 2.4,
      }
      w.enemies.push(e)
      this.foes.push(e)
    }
    const a = battalion(this.group, this.allies, true),
      b = battalion(this.group, this.foes, false)
    this.draw = (time) => {
      a(time)
      b(time)
    }
    w.scene.add(this.group)
    this.draw(s.clock)
  }
  target<U extends Unit>(p: Unit, others: U[], player?: T.Vector3) {
    const u = p.mesh.userData
    let nearest: U | undefined,
      best = 45 ** 2
    // Only the soldiers in front can focus on the player. The remainder
    // suppress opposing fireteams, with different preferences per squad.
    if (player && u.index % 5 === 0) {
      const distance = p.pos.distanceToSquared(player)
      // Two designated marksmen challenge the player beyond the first rank.
      if (u.index % 25 === 0 && distance < 36 ** 2 && this.world.clear(p.pos.clone().add(barrel), player))
        return
      best = Math.min(best, distance)
    }
    for (const q of others) {
      if (health(q) <= 0) continue
      const d =
        p.pos.distanceToSquared(q.pos) * (1 + ((q.mesh.userData.index * 13 + u.index * 7) % 17) * 0.036)
      if (d < best) {
        best = d
        nearest = q
      }
    }
    return nearest
  }
  move(p: Point, to: T.Vector3, dt: number, ally: boolean) {
    const { mesh, pos } = p,
      u = mesh.userData
    const yaw = Math.atan2(to.x - pos.x, to.z - pos.z),
      d = Math.hypot(to.x - pos.x, to.z - pos.z)
    mesh.rotation.y = yaw
    const speed = d > 14 + (u.index % 8) ? (ally ? 3.4 : 1.95) : d < 6 ? -1 : 0
    const strafe = Math.cos(this.world.s.clock * 1.48 + u.index * 2.4) * 0.95
    let dx = Math.sin(yaw) * speed + Math.cos(yaw) * strafe
    let dz = Math.cos(yaw) * speed - Math.sin(yaw) * strafe
    for (const other of ally ? this.allies : this.foes) {
      if (other === p || health(other) <= 0) continue
      const sx = pos.x - other.pos.x,
        sz = pos.z - other.pos.z
      const d2 = sx * sx + sz * sz
      if (d2 < 2.25) {
        const push = (2.6 * (1.5 - Math.sqrt(d2))) / Math.max(0.1, Math.sqrt(d2))
        dx += sx * push
        dz += sz * push
      }
    }
    dx *= dt
    dz *= dt
    u.walk = !!speed
    if (!this.world.solid(pos.x + dx, pos.z, 0)) pos.x += dx
    if (!this.world.solid(pos.x, pos.z + dz, 0)) pos.z += dz
    return d
  }
  tick(dt: number, beam: Beam) {
    const w = this.world,
      s = w.s
    const distance = Math.hypot(s.x - this.center.x, s.z - this.center.z)
    if (distance < 43 || this.foes.some((e) => e.alert > 0)) this.active = true
    if (!this.active || distance > 92) return
    for (const q of this.allies) {
      const u = q.mesh.userData
      u.cool -= dt
      u.hit = Math.max(0, u.hit - dt * 2)
      if (u.hp <= 0) {
        u.hp = Math.max(-24, u.hp) + dt * 1.5
        if (u.hp > 0) u.hp = 35
      } else u.hp = Math.min(100, u.hp + dt * 0.45)
      q.mesh.visible = Math.hypot(q.pos.x - s.x, q.pos.z - s.z) > 1
      q.mesh.rotation.x = u.hp <= 0 ? -1.37 : u.hit * 0.22
      if (u.hp > 0) {
        const e = this.target(q, this.foes)
        const d = this.move(q, e?.pos ?? this.center, dt, true)
        if (e && d < 39 && u.cool <= 0) {
          const from = q.pos.clone().add(barrel),
            to = e.pos.clone().add(chest)
          if (w.clear(from, to)) {
            u.cool = (q.name === 'Lyr' && s.decisions.treaty === 1 ? 1.2 : 1.89) + (u.index % 7) * 0.12
            beam(from, to, blue)
            e.alert = 5
            e.hp -= 10
            if (e.hp <= 0) {
              e.mesh.visible = false
              s.dead.push(e.id)
              delete s.battle[e.id]
            }
          } else u.cool = 0.3
        }
      }
      s.battle[q.id] = { x: q.pos.x, z: q.pos.z, hp: u.hp }
    }
    if (s.decisions.recruit === 1) s.hp = Math.min(100, s.hp + dt * 1.8)
    for (const e of this.foes) if (e.hp > 0) s.battle[e.id] = { x: e.pos.x, z: e.pos.z, hp: e.hp }
    this.draw(s.clock)
  }
  defend(e: Enemy, player: T.Vector3, dt: number, beam: Beam, damage: (n: number) => void) {
    const w = this.world,
      s = w.s
    if (e.alert > 0) this.active = true
    if (!this.active || this.center.distanceToSquared(player) > 92 ** 2) return
    const ally = this.target(e, this.allies, player)
    const dest = ally?.pos ?? (e.pos.distanceToSquared(player) < 39 ** 2 ? player : this.center)
    const d = this.move(e, dest, dt, false)
    if (s.battle[e.id]) Object.assign(s.battle[e.id], { x: e.pos.x, z: e.pos.z, hp: e.hp })
    e.cool -= dt
    if (e.cool > 0 || d > 39 || dest === this.center) return
    const from = e.pos.clone().add(barrel),
      to = ally ? dest.clone().add(chest) : player.clone()
    if (!w.clear(from, to)) {
      e.cool = 0.3
      return
    }
    e.alert = 3
    e.cool = 2 + Math.random() * 0.85
    const miss = Math.random() < (ally ? 0.18 : 0.42)
    if (miss) to.x += 1.8
    beam(from, to, red)
    if (miss) return
    if (ally) {
      ally.mesh.userData.hp -= 13
      ally.mesh.userData.hit = 1
      if (s.battle[ally.id]) s.battle[ally.id].hp = ally.mesh.userData.hp
    } else damage(7)
  }
}
