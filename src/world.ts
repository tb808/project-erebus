import * as T from 'three'
import { landmark } from './landmarks.ts'
import { planetMaterial } from './orbit.ts'
import { buildings, worlds, ships } from './data.ts'
import { daylight, storm, type Game, type settings } from './state.ts'
import { Parts, blue, red, gray, white, dark, orange, black, shuttle, pod, actor } from './models.ts'
import { terrain, skyDome, height, rng, clamp, lake } from './terrain.ts'
export const V = T.Vector3
export type Point = {
  id: string
  name: string
  pos: T.Vector3
  mesh: T.Object3D
  kind: string
  index: number
}
export type Enemy = Point & {
  hp: number
  max: number
  cool: number
  alert: number
  home: T.Vector3
  phase: number
}
type Block = { x: number; z: number; w: number; d: number; h: number; base: number }
export function dispose(obj: T.Object3D) {
  obj.traverse((o) => {
    if (o instanceof T.Mesh || o instanceof T.Points || o instanceof T.LineSegments) {
      o.geometry.dispose()
      if (o.material.map) o.material.map.dispose()
      o.material.dispose()
    }
  })
  obj.removeFromParent()
}
export class World {
  scene = new T.Scene()
  points: Point[] = []
  enemies: Enemy[] = []
  blocks: Block[] = []
  sun = new T.DirectionalLight(0xffe1b4, 2.55)
  hemi = new T.HemisphereLight(0xcceaff, 0xc5a187, 1.55)
  sky: ReturnType<typeof skyDome> | null = null
  rain?: T.Points
  orb?: T.Mesh
  s: Game
  cfg: typeof settings
  constructor(s: Game, cfg: typeof settings) {
    this.s = s
    this.cfg = cfg
    this.scene.add(this.hemi, this.sun, this.sun.target)
    this.sun.position.set(36, 50, -34)
    if (s.mode === 'space') this.space()
    else if (s.mode === 'cabin') this.cabin()
    else this.land()
  }
  ground(x: number, z: number) {
    return this.s.mode === 'land' ? height(x, z, this.s.p) : 0
  }
  point(
    id: string,
    name: string,
    x: number,
    z: number,
    mesh: T.Object3D,
    kind = id,
    index = 0,
    y = this.ground(x, z),
  ) {
    mesh.position.set(x, y, z)
    this.scene.add(mesh)
    const point = { id, name, pos: mesh.position, mesh, kind, index }
    this.points.push(point)
    return point
  }
  block = (x: number, z: number, w: number, d: number, h: number, base = this.ground(x, z)) => {
    this.blocks.push({ x, z, w: w * 0.5, d: d * 0.5, h, base })
  }
  solid(x: number, z: number, y: number, r = 0.34) {
    return this.blocks.some(
      (b) =>
        Math.abs(b.x - x) < b.w + r &&
        Math.abs(b.z - z) < b.d + r &&
        b.base + b.h > y + 0.38 &&
        b.base < y + 1.7,
    )
  }
  floor(x: number, z: number, y: number) {
    let floor = this.ground(x, z)
    for (const b of this.blocks)
      if (Math.abs(b.x - x) < b.w + 0.33 && Math.abs(b.z - z) < b.d + 0.33 && b.base + b.h <= y + 0.39)
        floor = Math.max(floor, b.base + b.h)
    return floor
  }
  clear(a: T.Vector3, b: T.Vector3) {
    const dx = b.x - a.x,
      dz = b.z - a.z
    for (const r of this.blocks) {
      if (Math.abs(r.x - a.x) > Math.abs(dx) + r.w || Math.abs(r.z - a.z) > Math.abs(dz) + r.d) continue
      const t = clamp(((r.x - a.x) * dx + (r.z - a.z) * dz) / (dx * dx + dz * dz || 1), 0, 1)
      const y = a.y + (b.y - a.y) * t
      if (
        y < r.base + r.h &&
        y >= r.base &&
        Math.abs(a.x + dx * t - r.x) < r.w &&
        Math.abs(a.z + dz * t - r.z) < r.d
      )
        return false
    }
    return true
  }
  canBuild(x: number, z: number) {
    return (
      this.s.p === 0 &&
      this.s.mode === 'land' &&
      Math.hypot(x, z) < 91 &&
      lake(x, z) > 30 &&
      !this.blocks.some((b) => Math.abs(x - b.x) < b.w + 2.95 && Math.abs(z - b.z) < b.d + 2.95) &&
      !this.points.some(
        (p) =>
          Math.abs(p.pos.x - x) < (p.kind === 'base' ? 6 : 3.6) &&
          Math.abs(p.pos.z - z) < (p.kind === 'base' ? 6 : 3.6),
      ) &&
      Math.max(
        ...[-3, 3].flatMap((i) =>
          [-3, 3].map((j) => Math.abs(this.ground(x + i, z + j) - this.ground(x, z))),
        ),
      ) < 0.88
    )
  }
  room(x: number, z: number, id: number, turn = 0, index = -1) {
    const obj = pod(id, id === 10 ? blue : orange)
    obj.rotation.y = (turn * Math.PI) / 2
    const h = this.ground(x, z)
    if (index >= 0) this.point('base' + index, buildings[id][0], x, z, obj, 'base', index)
    else {
      obj.position.set(x, h, z)
      this.scene.add(obj)
    }
    if ([1, 6, 7, 12].includes(id)) {
      this.block(x, z, 2.7, 1.8, 2.4)
      return
    }
    const rect = (a: number, b: number, w: number, d: number) =>
      turn % 2 ? this.block(x + b, z + a, d, w, 3.3, h) : this.block(x + a, z + b, w, d, 3.3, h)
    for (let i of [-1, 1]) {
      rect(i * 2.34, 0, 1.18, 5.7)
      for (let j of [-1, 1]) rect(i * 1.84, j * 2.79, 1.84, 0.26)
    }
    this.block(x, z, 5.85, 5.85, 0.21, h)
  }
  enemy(id: string, type: string, x: number, z: number, hp: number, name: string) {
    if (this.s.dead.includes(id)) return
    const obj = type === 'fighter' ? shuttle(gray) : actor(type, type === 'beast' ? 0xcc5838 : red)
    if (type === 'boss') obj.scale.setScalar(2.35)
    const q = this.point(id, name, x, z, obj, type)
    this.enemies.push({
      ...q,
      hp,
      max: hp,
      cool: 1.7,
      alert: 0,
      home: q.pos.clone(),
      phase: Math.random() * 6,
    })
  }
  land() {
    const { p, base, ship } = this.s,
      w = worlds[p],
      rand = rng(947 + p)
    this.sky = skyDome(p)
    this.scene.add(this.sky)
    this.scene.fog = new T.FogExp2(w.haze, 0.006)
    this.sun.castShadow = !!this.cfg.shadow
    this.sun.shadow.mapSize.setScalar(this.cfg.shadow === 2 ? 2048 : 1024)
    Object.assign(this.sun.shadow.camera, { left: -33, right: 33, top: 33, bottom: -33, near: 0.2, far: 165 })
    this.sun.shadow.normalBias = 0.036
    this.sun.shadow.bias = -0.00023
    terrain(this.scene, p, this.cfg.density, this.block)
    const shipObj = shuttle([white, orange, gray, dark][ship])
    shipObj.position.set(-10, 0, 4)
    this.scene.add(shipObj)
    this.block(-10, 4, 7.2, 9.4, 3.4)
    this.point('ship', ships[ship][0], -10, 10, new T.Group())
    this.room(0, -77, -1)
    const poi = landmark(p)
    poi.position.set(10, this.ground(10, -77), -77)
    this.scene.add(poi)
    this.block(10, -77, p === 0 ? 4 : 10, 4, 10)
    this.room(-7, -77, 3)
    this.room(40, -5, 10)
    this.room(47, -5, 2)
    this.point('shop', 'Freie Händler', 40, 0, actor('npc', orange))
    const m = new Parts()
    for (let i of [-1, 1]) {
      m.box(dark, i * 1.42, 2, 0, 0.44, 5, 0.46, 0, 0, i * -0.14)
      m.glow(w.accent, i * 1.39, 2, 0.25, 0.077, 3.8, 0.05)
      m.tube(gray, i * 9, 5, -6, 0.3, 11)
      m.ball(red, i * 9, 10.6, -6, 0.16, 0.16, 0.16, true)
      this.block(i * 1.42, -71, 0.45, 0.45, 4)
    }
    m.tube(black, 0, 0.43, 0, 1.2, 1.05, 0, 0, 0.7)
    m.put(new T.OctahedronGeometry(0.65), w.accent, 0, 1.85, 0, 0, 0, 0, true)
    this.point('site', w.site, 0, -71, m.done())
    this.block(0, -71, 1.6, 1.6, 1)
    const wreck = shuttle(gray)
    wreck.rotation.z = 0.53
    wreck.rotation.y = 0.65
    wreck.position.set(-52, this.ground(-52, -32) - 1.36, -32)
    this.scene.add(wreck)
    this.block(-52, -32, 7, 6, 3)
    this.point('wreck', 'Schiffswrack', -52, -27, new T.Group())
    if (!p) base.forEach((b, i) => this.room(b.x, b.z, b.id, b.turn, i))
    const ores = [0xade1fd, 0xff8541, 0x87ffe8, 0xbbec65]
    for (let i = 0; i < 152; i++) {
      let [x, z] = [
        [-3, 10],
        [4, 8],
        [7, 20],
        [-6, 23],
        [9, -3],
        [13, 8],
        [14, 22],
        [-1, 28],
      ][i] || [rand() * 186 - 93, rand() * 186 - 93]
      if (
        i > 7 &&
        (this.solid(x, z, this.ground(x, z), 1.1) ||
          lake(x, z) < 27 ||
          Math.abs(x) < 5 ||
          Math.hypot(x, z - 10) < 19)
      )
        continue
      const k = i % 4,
        id = p + 'ore' + i
      const node = new Parts()
      node.put(new T.DodecahedronGeometry(0.69).scale(1.36, 0.85, 1), w.stone, 0, 0.18, 0)
      for (let j = 0; j < 6; j++) {
        let a = j * 1.05
        node.tube(
          ores[k],
          Math.cos(a) * 0.38,
          0.66 + rand() * 0.27,
          Math.sin(a) * 0.38,
          0.145,
          0.66,
          Math.sin(a) * 0.44,
          -Math.cos(a) * 0.54,
          0.066,
          5,
        )
      }
      node.tube(ores[k], 0, 0.94, 0, 0.17, 0.63, 0, 0, 0.06, 6, true)
      this.point(id, w.ore[k], x, z, node.done(), 'ore', k)
    }
    for (let j = 0; j < 7; j++) {
      const x = j ? rand() * 115 - 57 : 13,
        z = j ? rand() * 88 - 65 : -9
      this.point('animal' + j, w.fauna, x, z, actor('animal', p === 2 ? blue : 0xccaa67), 'animal', j)
    }
    this.enemy(
      p + 'a',
      p === 1 ? 'pirate' : 'drone',
      0,
      -54,
      68 + p * 18,
      p === 1 ? 'Der Wüstenjäger' : 'Sicherheitsdrohne',
    )
    this.enemy(p + 'b', 'pirate', -43, -26, 90 + p * 16, 'Plünderer')
    if (p > 0)
      this.enemy(
        p + 'c',
        p === 2 ? 'beast' : 'pirate',
        9,
        -62,
        70 + p * 17,
        p === 2 ? 'Sumpfjäger' : 'Söldner',
      )
    if (p === 5) this.enemy('warden', 'boss', 0, -65, 560, 'Archivwächter')
    const particles = new Float32Array(1100 * 3)
    for (let i = 0; i < particles.length; i++) particles[i] = rand() * 36 - 18
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.BufferAttribute(particles, 3))
    this.rain = new T.Points(
      geo,
      new T.PointsMaterial({
        color: p === 4 ? orange : white,
        size: p === 3 ? 0.1 : 0.045,
        transparent: true,
        opacity: 0.68,
      }),
    )
    this.scene.add(this.rain)
  }
  cabin() {
    const m = new Parts()
    for (let i of [-1, 1]) {
      m.box(gray, i * 2.44, 1.5, 0, 0.24, 3.5, 11)
      m.box(dark, 0, 1.5, i * 5.4, 5, 3.5, 0.23)
      for (let j = -5; j <= 5; j++) {
        m.box(white, i * 2.32, 1.88, j, 0.12, 2.1, 0.95)
        m.box(dark, i * 2.26, 1.8, j, 0.13, 0.64, 0.85)
        m.box(gray, 0, -0.06, j, 4.9, 0.12, 0.98)
        m.glow(blue, i * 1.55, 0.01, j, 0.045, 0.02, 0.88)
        m.glow(0xffedcd, i * 1.42, 3.06, j, 0.22, 0.06, 0.89)
      }
    }
    m.box(dark, 0, 3.2, 0, 5, 0.2, 11)
    m.box(0x32648b, 0, 2, -5.2, 3.8, 1.67, 0.1)
    m.box(black, 0, 1, -4.57, 3.4, 0.9, 1.23, 0.28)
    for (let i = -2; i <= 2; i++) m.glow(blue, i * 0.59, 1.34, -3.97, 0.49, 0.22, 0.03)
    m.box(white, 0, 1.25, 5.2, 2, 2.5, 0.12)
    m.glow(orange, 0, 2.37, 5.11, 1.8, 0.15, 0.04)
    m.box(orange, 1.73, 0.66, 0, 1.2, 1.32, 2, 0, 0, 0, 0.12)
    for (const i of [-1, 1]) {
      m.box(black, 1.73 + i * 0.39, 0.69, 1, 0.12, 1.28, 0.08)
      m.box(gray, 1.73 + i * 0.39, 1.34, 0, 0.11, 0.08, 1.9)
      m.glow(blue, 1.73 + i * 0.39, 1.06, 1.05, 0.09, 0.12, 0.02)
      m.box(gray, i * 1.81, 1.5, -4.56, 0.28, 3.1, 0.5, 0, 0, i * 0.16)
      for (let j = -4; j < 5; j++) {
        m.box(black, i * 2.13, 0.74, j, 0.42, 1.18, 0.96)
        m.box(gray, i * 2.04, 0.82, j, 0.27, 0.83, 0.78)
        m.glow(j % 3 ? blue : orange, i * 1.89, 1.13, j, 0.04, 0.042, 0.51)
        m.box(dark, i * 2.12, 2.73, j, 0.48, 0.61, 0.92, 0, 0, -i * 0.52)
        m.box(black, i * 1.08, 0.018, j, 0.33, 0.026, 0.8)
        m.box(gray, i * 0.57, 3.13, j, 0.88, 0.12, 0.83)
        for (let k = 0; k < 5; k++) m.box(gray, i * 1.08, 0.04, j - 0.3 + k * 0.15, 0.3, 0.03, 0.054)
      }
    }
    m.box(dark, 1.73, 0.72, 1.03, 0.47, 0.39, 0.07)
    m.glow(blue, 1.73, 0.8, 1.07, 0.29, 0.036, 0.017)
    m.box(dark, 0, 1.16, 5.07, 1.7, 2.19, 0.14)
    m.box(gray, 0, 1.14, 4.97, 1.38, 2.01, 0.12)
    m.glow(blue, 0, 1.45, 4.88, 0.77, 0.12, 0.08)
    this.scene.add(m.done())
    this.block(1.73, 0, 1.2, 2, 1.32)
    this.point('pilot', 'Cockpit', 0, -4, new T.Group())
    this.point('cargo', 'Frachtraum', 1.73, 0, new T.Group())
    this.point('exit', 'Ausstieg', 0, 5, new T.Group())
  }
  space() {
    const w = worlds[this.s.p],
      rand = rng(234)
    this.scene.background = new T.Color(0x020714)
    const stars = []
    for (let i = 0; i < 11000; i++)
      stars.push(...new V(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize().multiplyScalar(480).toArray())
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(stars, 3))
    this.scene.add(new T.Points(g, new T.PointsMaterial({ size: 0.83, color: 0xd3edff })))
    const globe = new T.Mesh(new T.SphereGeometry(128, 128, 80), planetMaterial(this.s.p))
    this.orb = globe
    this.point('planet', w.name, 0, -310, globe, 'planet', 0, -54)
    this.sun.position.set(50, 45, -20)
    this.hemi.intensity = 0.38
    const rocks = new T.InstancedMesh(
      new T.DodecahedronGeometry(1),
      new T.MeshStandardMaterial({ color: w.stone }),
      320,
    )
    for (let i = 0; i < 320; i++) {
      const x = (rand() - 0.5) * 610,
        y = (rand() - 0.5) * 235
      rocks.setMatrixAt(
        i,
        new T.Matrix4()
          .makeScale(rand() * 5, rand() * 5, rand() * 6)
          .setPosition(x + Math.sign(x) * 42, y, rand() * 270 - 220),
      )
    }
    this.scene.add(rocks)
    const m = new Parts()
    for (let i of [-1, 1]) m.put(new T.TorusGeometry(15, 1.75, 8, 40), white, 0, 0, i * 4)
    m.tube(gray, 0, 0, 0, 4, 24, Math.PI / 2)
    m.glow(blue, 0, 0, 12, 5, 5, 1)
    this.point('dock', 'Station Meridian', -85, -88, m.done(), 'dock', 0, 9)
    this.enemy(this.s.p + 'space', 'fighter', 28, -76, 160, 'Abfangjäger')
  }
  update(cam: T.Vector3, dt: number) {
    const s = this.s,
      p = s.p,
      t = s.clock
    if (this.orb) this.orb.rotation.y += dt * 0.025
    if (!this.sky) return
    const bad = storm(s),
      day = clamp(0.34 + daylight(s), 0.13, 1) * (bad ? 0.63 : 1),
      u = this.sky.material.uniforms
    this.sky.position.copy(cam)
    u.day.value = day
    u.time.value = t
    const fog = this.scene.fog as T.FogExp2
    fog.density = ((bad ? 0.025 : 0.0048) * 275) / this.cfg.range
    fog.color.copy(u.haze.value).multiplyScalar(day * 0.78)
    this.sun.position.copy(cam).add(new V(38, 47, -55))
    this.sun.target.position.copy(cam)
    this.sun.intensity = day * 2.28
    this.hemi.intensity = 0.42 + day * 1.26
    if (this.rain) {
      this.rain.visible = bad && !!this.cfg.particles
      if (this.rain.visible) {
        this.rain.position.copy(cam)
        const a = this.rain.geometry.attributes.position
        for (let i = 0; i < a.count; i++) a.setY(i, ((a.getY(i) + 54 - dt * (p === 3 ? 3 : 14)) % 36) - 18)
        a.needsUpdate = true
      }
    }
    for (const q of this.points) {
      if (q.kind === 'ore')
        q.mesh.visible = !(s.taken[q.id] > t) && q.pos.distanceToSquared(cam) < this.cfg.range ** 2 * 0.15
      if (q.kind === 'animal') {
        const a = q.index + t * 0.35
        const d = q.pos.distanceTo(cam)
        q.mesh.rotation.y = d < 5 ? Math.atan2(q.pos.x - cam.x, q.pos.z - cam.z) : a
        q.mesh.translateZ(dt * (d < 5 ? 3 : 0.62))
        q.pos.y = this.ground(q.pos.x, q.pos.z) + Math.sin(t * 6) * 0.04
      }
    }
  }
}
