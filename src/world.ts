import { placeClients } from './contract-sites.ts'
import { contracts, paid } from './contracts.ts'
import * as T from 'three'
import { completed, type MissionId } from './story.ts'
import {
  caves,
  centerAt,
  caveWall,
  clearApproach,
  insideCave,
  nearCave,
  surfaceOres,
  widthAt,
} from './geology.ts'
import { gallery, caveLight } from './caves.ts'
import { landmark, fieldBeacon, stoneGate, crystals } from './landmarks.ts'
import { expeditions, landLimit, nearbySite, type Site } from './expeditions.ts'
import { planetMaterial, sunMaterial } from './orbit.ts'
import { bazaar, stationHull } from './meridian.ts'
import { cockpitWindow, outfit, buildDeck } from './outfitting.ts'
import { buildLeviathan } from './leviathan.ts'
import { decks, leviathan, stairs, upperFloor } from './decks.ts'
import { reservedForLanding } from './landing.ts'
import { parkShip } from './landing-field.ts'
import { planets, meridian, starRadius, arrival, locked } from './system.ts'
import { buildings, worlds, ships } from './data.ts'
import { daylight, localHour, storm, type Game, type settings } from './state.ts'
import { apartment, liftX, liftZ, storey, threshold, trades, type House, type Rect } from './interiors.ts'
import { plans, type Plan } from './routines.ts'
import {
  Parts,
  blue,
  red,
  gray,
  white,
  dark,
  orange,
  black,
  shuttle,
  drone,
  nameplate,
  sharedPartMaterial,
} from './models.ts'
import { pod, outdoor } from './buildings.ts'
import { person, creature, pose, equipWorker, workerPose } from './characters.ts'
import { communities, cultures, district, inTown } from './settlements.ts'
import { residentName, type Culture } from './cities.ts'
import { terrain, skyDome, height, rng, clamp, waterLevel, type Terrain } from './terrain.ts'
import { Theatre } from './theatre.ts'
import { fieldDistance } from './operations.ts'
export const V = T.Vector3
export type Point = {
  id: string
  name: string
  pos: T.Vector3
  mesh: T.Object3D
  kind: string
  index: number
  activity?: string
  culture?: Culture
  population?: number
  cave?: string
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
  const geometries = new Set<T.BufferGeometry>()
  const materials = new Set<T.Material & { map?: T.Texture | null }>()
  obj.traverse((o) => {
    if (o instanceof T.InstancedMesh) o.dispose()
    if (o instanceof T.Mesh || o instanceof T.Points || o instanceof T.LineSegments) {
      geometries.add(o.geometry)
      if (Array.isArray(o.material)) o.material.forEach((material) => materials.add(material))
      else materials.add(o.material)
    }
  })
  for (const geometry of geometries) geometry.dispose()
  const textures = new Set<T.Texture>()
  for (const material of materials) {
    if (sharedPartMaterial(material)) continue
    if (material.map) textures.add(material.map)
    material.dispose()
  }
  for (const texture of textures) texture.dispose()
  obj.removeFromParent()
}
export class World {
  theatre?: Theatre
  scene = new T.Scene()
  playerShip?: T.Group
  points: Point[] = []
  enemies: Enemy[] = []
  blocks: Block[] = []
  residents: { q: Point; x: number; z: number; plan: Plan }[] = []
  houses: (House & { y: number; rooms: T.Group[] })[] = []
  mapRoads: Rect[] = []
  mapStructures: Rect[] = []
  mapTents: Rect[] = []
  roomLight = new T.PointLight(0xffeddb, 0, 5.6)
  herd: { q: Point; x: number; z: number; angle: number }[] = []
  districts: Point[] = []
  fires: T.Object3D[] = []
  transit: T.Object3D[] = []
  templates = new Map<string, T.Group>()
  modules = new Map<number, T.Group>()
  rotors: T.Object3D[] = []
  terrainBlocks = new Map<number, Block[]>()
  landscape?: Terrain
  sun = new T.DirectionalLight(0xffe1b4, 2.55)
  hemi = new T.HemisphereLight(0xcceaff, 0xc5a187, 1.55)
  sky: ReturnType<typeof skyDome> | null = null
  rain?: T.Points
  globes: T.Mesh[] = []
  stars?: T.Points
  animateMarket?: (time: number) => void
  s: Game
  cfg: typeof settings
  constructor(s: Game, cfg: typeof settings, defer = false) {
    this.s = s
    this.cfg = cfg
    this.scene.add(this.hemi, this.sun, this.sun.target)
    this.sun.position.set(36, 50, -34)
    if (!defer)
      for (const _ of this.build()) {
        /* Synchronous rebuilds share the same creation steps. */
      }
  }
  private *build() {
    if (this.s.tour === leviathan || (this.s.mode === 'cabin' && this.s.ship === leviathan))
      yield* buildLeviathan(this, this.s.tour === leviathan)
    else if (this.s.mode === 'station' && this.s.tour >= 0) this.cabin()
    else if (this.s.mode === 'space' || this.s.mode === 'station') yield* this.space()
    else if (this.s.mode === 'cabin') this.cabin()
    else yield* this.land()
    if (this.s.mode === 'land' || this.s.mode === 'space') this.theatre = new Theatre(this)
  }
  static async prepare(s: Game, cfg: typeof settings, yieldTask: () => Promise<unknown>) {
    const world = new World(s, cfg, true)
    let deadline = performance.now() + 6
    try {
      for (const _ of world.build()) {
        if (performance.now() < deadline) continue
        await yieldTask()
        deadline = performance.now() + 6
      }
      return world
    } catch (error) {
      dispose(world.scene)
      throw error
    }
  }
  ground(x: number, z: number) {
    return this.s.mode === 'land' ? (this.landscape?.sample(x, z) ?? height(x, z, this.s.p)) : 0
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
  // Index the thousands of static rocks and trees separately from structures.
  terrainBlock = (x: number, z: number, w: number, d: number, h: number, base = this.ground(x, z)) => {
    if (clearApproach(this.s.p, x, z)) return
    const b = { x, z, w: w / 2, d: d / 2, h, base }
    for (let i = Math.floor((x - b.w) / 32); i <= Math.floor((x + b.w) / 32); i++)
      for (let j = Math.floor((z - b.d) / 32); j <= Math.floor((z + b.d) / 32); j++) {
        const key = i * 100 + j
        if (!this.terrainBlocks.has(key)) this.terrainBlocks.set(key, [])
        this.terrainBlocks.get(key)!.push(b)
      }
  };
  *obstacles(x: number, z: number, w: number, d = w) {
    yield* this.blocks
    if (Math.abs(x) > 2 * landLimit || Math.abs(z) > 2 * landLimit) return
    for (let i = Math.floor((x - w) / 32); i <= Math.floor((x + w) / 32); i++)
      for (let j = Math.floor((z - d) / 32); j <= Math.floor((z + d) / 32); j++) {
        const cell = this.terrainBlocks.get(i * 100 + j)
        if (cell) yield* cell
      }
  }
  solid(x: number, z: number, y: number, r = 0.34) {
    if (this.s.mode === 'land' && caveWall(this.s.p, x, z, r)) return true
    for (const b of this.obstacles(x, z, r)) {
      if (
        Math.abs(b.x - x) < b.w + r &&
        Math.abs(b.z - z) < b.d + r &&
        b.base + b.h > y + 0.38 &&
        b.base < y + 1.7
      )
        return true
    }
    return false
  }
  floor(x: number, z: number, y: number) {
    // The treads share a continuous walking plane so the eye does not bounce on each step.
    if (this.s.tour === leviathan || (this.s.mode === 'cabin' && this.s.ship === leviathan)) {
      if (Math.abs(x - stairs.x) < stairs.width / 2) {
        for (const center of stairs.centers) {
          const distance = center + stairs.run / 2 - z
          if (distance >= 0 && distance <= stairs.run) return (upperFloor * distance) / stairs.run
        }
      }
      return y > upperFloor - 0.5 ? upperFloor : 0
    }
    let floor = this.ground(x, z)
    for (const b of this.obstacles(x, z, 0.33))
      if (Math.abs(b.x - x) < b.w + 0.33 && Math.abs(b.z - z) < b.d + 0.33 && b.base + b.h <= y + 0.39)
        floor = Math.max(floor, b.base + b.h)
    return floor
  }
  clear(a: T.Vector3, b: T.Vector3) {
    const dx = b.x - a.x,
      dz = b.z - a.z
    if (this.s.mode === 'land') {
      const steps = Math.ceil(Math.hypot(dx, dz) / 2)
      for (let i = 1; i < steps; i++) {
        const t = i / steps
        if (
          caveWall(this.s.p, a.x + dx * t, a.z + dz * t, 0) ||
          this.ground(a.x + dx * t, a.z + dz * t) > a.y + (b.y - a.y) * t
        )
          return false
      }
    }
    for (const r of this.obstacles((a.x + b.x) / 2, (a.z + b.z) / 2, Math.abs(dx) / 2, Math.abs(dz) / 2)) {
      if (Math.abs(r.x - a.x) > Math.abs(dx) + r.w || Math.abs(r.z - a.z) > Math.abs(dz) + r.d) continue
      // Intersect the whole segment with the box, including the ends of long walls.
      if (r.h <= 0) continue
      const ax = (r.x - a.x - r.w) / (dx || 1e-12),
        bx = (r.x - a.x + r.w) / (dx || 1e-12)
      const az = (r.z - a.z - r.d) / (dz || 1e-12),
        bz = (r.z - a.z + r.d) / (dz || 1e-12)
      const dy = b.y - a.y || 1e-12,
        ay = (r.base - a.y) / dy,
        by = (r.base + r.h - a.y) / dy
      if (
        Math.max(0, Math.min(ax, bx), Math.min(az, bz), Math.min(ay, by)) <
        Math.min(1, Math.max(ax, bx), Math.max(az, bz), Math.max(ay, by))
      )
        return false
    }
    return true
  }
  canBuild(x: number, z: number) {
    return (
      this.s.p === 0 &&
      this.s.mode === 'land' &&
      Math.max(Math.abs(x), Math.abs(z)) <= landLimit - 4 &&
      fieldDistance(0, x, z) > 5 &&
      !reservedForLanding(x, z, 4) &&
      !inTown(x, z, 0, 4) &&
      !nearCave(0, x, z, 6) &&
      this.ground(x, z) > waterLevel[0] + 1 &&
      !Array.from(this.obstacles(x, z, 3)).some(
        (b) => Math.abs(x - b.x) < b.w + 2.95 && Math.abs(z - b.z) < b.d + 2.95,
      ) &&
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
    this.landscape?.clearPad(x, z)
    this.mapStructures.push({ x, z, w: 5.85, d: 5.85 })
    // Repeated outposts share geometry, materials and signage within this world.
    if (!this.modules.has(id)) this.modules.set(id, pod(id, this.s.p))
    const obj = this.modules.get(id)!.clone()
    const rotor = obj.getObjectByName('rotor')
    if (rotor) this.rotors.push(rotor)
    obj.rotation.y = (turn * Math.PI) / 2
    const h = this.ground(x, z)
    if (index >= 0) this.point('base' + index, buildings[id][0], x, z, obj, 'base', index)
    else {
      obj.position.set(x, h, z)
      this.scene.add(obj)
    }
    const rect = (a: number, b: number, w: number, d: number, height = 3.3) =>
      turn % 2 ? this.block(x + b, z + a, d, w, height, h) : this.block(x + a, z + b, w, d, height, h)
    this.block(x, z, 5.85, 5.85, 0.21, h)
    if (outdoor(id)) {
      if (id === 7) rect(0, 0, 1.75, 1.75, 10.7)
      else rect(0, 0, 2.7, 1.8, id === 6 ? 7.3 : 3)
      if (id === 1) {
        const angle = (turn * Math.PI) / 2
        this.block(
          x + 1.9 * Math.sin(angle),
          z + 1.9 * Math.cos(angle),
          turn % 2 ? 1.3 : 5.64,
          turn % 2 ? 5.64 : 1.3,
          0.7,
          h + 1.29,
        )
      }
      return
    }
    for (let i of [-1, 1]) {
      rect(i * 2.34, 0, 1.18, 5.7)
      const edge = id === 9 ? 1.61 : 0.9
      for (let j of [-1, 1]) rect((i * (2.94 + edge)) / 2, j * 2.79, 2.94 - edge, 0.32)
    }
  }
  enemy(id: string, type: string, x: number, z: number, hp: number, name: string, y = this.ground(x, z)) {
    if (this.s.dead.includes(id)) return
    if (!this.templates.has(type)) {
      const model =
        type === 'fighter'
          ? shuttle(3, 'flight')
          : type === 'pirate'
            ? person(this.s.p, 2, true)
            : type === 'beast'
              ? creature(this.s.p, true)
              : drone(type, red)
      this.templates.set(type, model)
    }
    const obj = this.templates.get(type)!.clone()
    if (type === 'boss') obj.scale.setScalar(2.35)
    const q = this.point(id, name, x, z, obj, type, 0, y)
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
  private *land() {
    const { p, base } = this.s,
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
    this.landscape = yield* terrain(this.scene, p, this.cfg.density, this.terrainBlock)
    parkShip(this)
    this.room(0, -77, -1)
    const poi = landmark(p)
    poi.position.set(10, this.ground(10, -77), -77)
    this.scene.add(poi)
    this.block(10, -77, p === 0 ? 4 : 10, 4, 10)
    this.room(-7, -77, 3)
    this.room(40, -5, 10)
    this.room(47, -5, 2)
    yield* this.populate()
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
    const wreck = shuttle(0, 'wreck')
    wreck.rotation.z = 0.53
    wreck.rotation.y = 0.65
    wreck.position.set(-52, this.ground(-52, -32) - 1.36, -32)
    this.scene.add(wreck)
    this.block(-52, -32, 7, 6, 3)
    this.point('wreck', 'Schiffswrack', -52, -27, new T.Group())
    if (!p)
      for (const [i, b] of base.entries()) {
        this.room(b.x, b.z, b.id, b.turn, i)
        yield
      }
    const minerals: Record<string, number> = {
      Silizium: 0x87ffe8,
      Quarz: 0xffdeab,
      Leuchtkristall: 0xf19aff,
      Kryokristall: 0x99ebff,
      Thermalkristall: 0xff9138,
      Energiekern: 0x70ffed,
    }
    const ores = w.ore.map((name, k) => minerals[name] ?? [0xade1fd, 0xff8541, 0x87ffe8, 0xbbec65][k])
    const samples: T.Object3D[] = []
    for (let k = 0; k < w.ore.length; k++) {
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
      samples.push(node.done())
    }
    for (const [index, c] of caves[p].entries()) {
      const entrance = this.point(c.id, c.name, c.x, c.z, gallery(c), 'cave', index, c.y)
      entrance.mesh.name = c.name
      // Keep the first four IDs and sides for saves. Fill the gaps along both walls.
      const depths = [0.32, 0.61, 0.84, 0.92, 0.12, 0.19, 0.49, 0.38, 0.64, 0.51, 0.74, 0.77]
      for (const [j, ratio] of depths.entries()) {
        const depth = Math.round(c.length * ratio)
        const k = w.ore.indexOf(c.minerals[j % c.minerals.length])
        const x = centerAt(c, depth) + (j % 2 ? 1 : -1) * (widthAt(c, depth) - 1.52)
        const q: Point = this.point(
          c.id + 'ore' + j,
          w.ore[k],
          x,
          c.z + c.direction * depth,
          samples[k].clone(),
          'ore',
          k,
        )
        q.cave = c.id
        q.mesh.visible = false
      }
      yield
    }
    // Preserve the original twelve placements and the RNG sequence used by weather.
    const common = surfaceOres[p]
    const extra = rng(3741 + p)
    for (let i = 0; i < 36; i++) {
      const random = i < 12 ? rand : extra
      const k = w.ore.indexOf(common[i % common.length])
      for (let attempt = 0; attempt < 240; attempt++) {
        // The southern sector can be completely taken up by the landing field.
        // Try the other sectors before giving up a guaranteed resource slot.
        const sector = attempt < 12 ? i % 12 : (i + (attempt - 11) * 5) % 12
        const angle = ((sector + random() * 0.7) * Math.PI) / 6,
          radius = 23 + random() * (attempt < 60 ? 48 : 70)
        const x = Math.cos(angle) * radius,
          z = Math.sin(angle) * radius
        const y = this.ground(x, z)
        if (
          reservedForLanding(x, z, 1.5) ||
          (i >= 12 && fieldDistance(p, x, z) < 4) ||
          this.solid(x, z, y, 1.1) ||
          y < waterLevel[p] + 0.5 ||
          inTown(x, z, p, 3) ||
          nearCave(p, x, z, 5) ||
          this.points.some((q) => Math.hypot(x - q.pos.x, z - q.pos.z) < 7)
        )
          continue
        this.point(p + 'field' + i, w.ore[k], x, z, samples[k].clone(), 'ore', k)
        break
      }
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
    yield* this.wilderness(samples, wreck)
    placeClients(this)
    this.wildlife(creature(p))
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
  inside(x: number, z: number, y: number) {
    const house = this.houses.find(
      (h) =>
        Math.abs(x - h.x) < 3.48 &&
        Math.abs(z - h.z) < 3.48 &&
        y >= h.y - 0.25 &&
        y < h.y + h.floors * storey,
    )
    if (!house) return
    const floor = Math.max(0, Math.floor((y - house.y) / storey))
    return { house, floor }
  }
  liftAt(x: number, z: number, y: number): Point | undefined {
    const room = this.inside(x, z, y)
    if (!room) return
    const { house: h, floor } = room
    const a = h.x + h.facing * liftX,
      b = h.z + h.facing * liftZ
    if (h.floors < 2 || Math.hypot(x - a, z - b) > 1.02) return
    const next = (floor + 1) % h.floors
    return {
      id: 'lift',
      kind: 'lift',
      index: next,
      name: 'Lift · ' + (next ? next + '. OG' : 'Erdgeschoss'),
      pos: new V(a, h.y + next * storey + threshold, b),
      mesh: h.rooms[floor],
    }
  }
  // These contacts stay on duty independently of the residents' daily schedules.
  private contacts() {
    const p = this.s.p
    const contact = (
      id: string,
      name: string,
      x: number,
      z: number,
      job: number,
      color: number,
      until?: MissionId,
      after?: MissionId,
    ) => {
      const mesh = person(p, job, false, color)
      equipWorker(mesh, job)
      mesh.userData.until = until
      mesh.userData.after = after
      this.point(id, name, x, z, mesh, 'contact', job)
    }
    const [city, village, , , camp, , , court, avenue] = communities[p]
    if (p === 0) {
      contact('mara', 'Mara · Sanitäterin', 1, 12, 3, 0x3ac6aa)
      contact('liv', 'Liv · Pilotin', -47, -28, 1, 0xff984a, 'liv', 'voss_6')
      contact('livHome', 'Liv · Pilotin', 6, 15, 1, 0xff984a, undefined, 'carry')
      contact('toma', 'Toma · Mechaniker', 34, 0, 2, 0xffbc43)
      contact('elio', 'Elio · Segelbauer', avenue.x, avenue.z + 30, 2, avenue.culture.trim)
      contact('juna', 'Juna · Talwacht', city.x, city.z + 30, 5, 0x58b2ff)
      contact('enno', 'Enno · Kurier', camp.x, camp.z + 5, 0, 0xffc16a, 'manifest')
      contact('ennoHome', 'Enno · Kurier', city.x, city.z + 24, 0, 0xffc16a, undefined, 'watch')
    }
    if (p === 1) {
      contact('hadi', 'Hadi · Schichtleiter', camp.x, camp.z + 5, 0, 0xfd9941, 'miners', 'sefa')
      contact('salia', 'Salia · Salzgilde', court.x, court.z + 30, 5, court.culture.trim)
      contact('sefa', 'Sefa · Bergfrau', -4, -65, 2, 0x41dfdc, 'cage')
      contact('sarun', 'Sefa · Sarun', city.x, city.z + 30, 2, 0x41dfdc, undefined, 'minersHome')
    }
    if (p === 2) contact('nima', 'Nima · Heilerin', city.x, city.z + 30, 3, 0xffae54)
    if (p === 2) contact('yli', 'Yli · Sporenzüchterin', court.x, court.z + 30, 1, court.culture.trim)
    if (p === 3) contact('edda', 'Edda · Funkerin', village.x, village.z + 16, 5, 0xff993f, 'heater')
    if (p === 3) contact('eddaPost', 'Edda · Boreas', -6, -68, 5, 0xff993f, undefined, 'runner')
    if (p === 3) contact('yrsa', 'Yrsa · Polarfunk', court.x, court.z + 30, 2, court.culture.trim)
    if (p === 4) {
      contact('vika', 'Vika · Schichtleiterin', camp.x, camp.z + 5, 2, 0xffab62, 'shift')
      contact('kord', 'Kord · Erzgiesser', avenue.x, avenue.z + 30, 2, avenue.culture.trim)
      contact('relay', 'Vika · Schichtleiterin', 99, 21, 2, 0xffab62, undefined, 'staking')
    }
    if (p === 5) {
      contact('liael', 'Liael · Archivarin', avenue.x, avenue.z + 30, 5, avenue.culture.trim)
      contact('orin', 'Orin · Bote', camp.x, camp.z + 5, 0, 0x83aaff, 'scribe')
      contact('nevi', 'Nevi · Technikerin', city.x, city.z + 30, 2, city.culture.trim)
    }
  }
  private *populate() {
    const p = this.s.p
    this.scene.add(this.roomLight)
    this.contacts()
    const trader = this.point('shop', 'Freie Händler', 40, 0, person(p))
    trader.mesh.rotation.y = -1.25
    const workers = new Map<Culture, T.Group[]>()
    for (const t of communities[p]) {
      yield
      const { x, z, kind, id, name } = t
      const y = this.ground(x, z)
      const {
        group: area,
        houses,
        obstacles,
        roads,
        tents,
      } = yield* district(t, p, (a, b, w, d, h, base) => this.terrainBlock(x + a, z + b, w, d, h, y + base))
      for (const road of roads) this.mapRoads.push({ ...road, x: x + road.x, z: z + road.z })
      for (const tent of tents) this.mapTents.push({ ...tent, x: x + tent.x, z: z + tent.z })
      if (kind === 'city') this.transit.push(...area.children.filter((obj) => obj.name === 'transit'))
      const point: Point = this.point(id, name, x, z, area, kind)
      if (kind === 'city') {
        point.culture = t.culture
        point.population = houses.length
      }
      this.districts.push(point)
      if (kind === 'camp') {
        this.fires.push(area.getObjectByName('fire')!)
        for (let i = 0; i < 4; i++)
          this.enemy(
            id + 'guard' + i,
            'pirate',
            x + (i % 2 ? 5 : -5),
            z + (i < 2 ? -7 : 8),
            75 + p * 11,
            'Bandit · ' + cultures[p].people,
          )
        continue
      }
      for (const h of houses) {
        yield
        const rooms: T.Group[] = []
        for (let i = 0; i < h.floors; i++) {
          const job = (h.trade + i) % trades.length
          const key = 'room' + job + (h.floors > 1 ? 'lift' : '')
          if (!this.templates.has(key)) this.templates.set(key, apartment(p, job, h.floors > 1))
          const room = this.templates.get(key)!.clone()
          room.position.set(h.x, i * storey + threshold, h.z)
          if (h.facing < 0) room.rotation.y = Math.PI
          room.visible = false
          area.add(room)
          rooms.push(room)
        }
        this.houses.push({ ...h, x: x + h.x, z: z + h.z, y, rooms })
      }
      let i = 0
      const locals = workers.get(t.culture) ?? []
      workers.set(t.culture, locals)
      for (const plan of plans(p, houses, obstacles, t)) {
        if (!locals[plan.job]) {
          const worker = person(p, plan.job, false, trades[plan.job].color, t.city)
          equipWorker(worker, plan.job)
          locals[plan.job] = worker
        }
        const q: Point = this.point(
          id + (plan.vendor ? 'market' : 'local' + i),
          kind === 'city' ? residentName(p, t, i, plan.title) : t.culture.people + ' · ' + plan.title,
          x,
          z,
          locals[plan.job].clone(),
          'resident',
          i,
        )
        q.culture = t.culture
        this.residents.push({ q, x, z, plan })
        i++
        yield
      }
    }
    this.updateResidents()
  }
  updateResidents(cam?: T.Vector3) {
    const hour = localHour(this.s)
    for (const { q, x, z, plan } of this.residents) {
      const state = plan.at(hour)
      const working = state.activity === plan.task
      const sleeping = state.activity === 'Schlafen'
      q.activity = state.activity
      q.kind = plan.vendor && working ? 'vendor' : 'resident'
      const px = x + state.x,
        pz = z + state.z
      const ground = this.ground(px, pz)
      const indoors = this.inside(px, pz, ground)
      q.pos.set(px, ground + (indoors ? threshold + 0.028 : 0.046), pz)
      if (sleeping) {
        q.pos.x = x + plan.home.x - 2.28 * plan.home.facing
        q.pos.z = z + plan.home.z - 0.53 * plan.home.facing
        q.pos.y += 0.97
      }
      q.mesh.visible = !cam || q.pos.distanceToSquared(cam) < 90 ** 2
      if (!q.mesh.visible) continue
      const time = this.s.clock + q.index
      const yaw =
        cam && !state.moving && (!working || plan.vendor) && q.pos.distanceToSquared(cam) < 8
          ? Math.atan2(cam.x - q.pos.x, cam.z - q.pos.z)
          : state.angle
      q.mesh.rotation.set(
        sleeping ? -Math.PI / 2 : 0,
        sleeping ? (plan.home.facing < 0 ? Math.PI : 0) : yaw,
        0,
        'YXZ',
      )
      workerPose(q.mesh, time, plan.job, state.moving, working && !plan.vendor, sleeping)
    }
  }
  updateRooms(cam: T.Vector3) {
    const current = this.inside(cam.x, cam.z, cam.y)
    this.roomLight.intensity = current ? 6 : 0
    if (current)
      this.roomLight.position.set(
        current.house.x,
        current.house.y + storey * current.floor + 2.42,
        current.house.z,
      )
    for (const h of this.houses) {
      const d = (h.x - cam.x) ** 2 + (h.z - cam.z) ** 2
      h.rooms.forEach((room, i) => {
        room.visible = d < 34 ** 2 && Math.abs(cam.y - (h.y + storey * i + 1.6)) < 5
      })
    }
  }
  wildlife(model: T.Group) {
    const p = this.s.p,
      random = rng(6724 + p)
    const spawn = (id: string, x: number, z: number, i: number) => {
      const y = this.ground(x, z)
      if (
        reservedForLanding(x, z, 2) ||
        y < waterLevel[p] + 0.3 ||
        this.solid(x, z, y, 0.7) ||
        inTown(x, z, p, 1)
      )
        return
      const obj = model.clone()
      obj.scale.setScalar(i === 0 ? 1 : 0.72 + random() * 0.4)
      const q = this.point(id, worlds[p].fauna, x, z, obj, 'animal', i, y + (p === 2 || p === 5 ? 2.5 : 0))
      this.herd.push({ q, x, z, angle: random() * 6.28 })
    }
    spawn('animal0', 13, -9, 0)
    for (let i = 1; i < 10; i++) spawn('animal' + i, random() * 111 - 55, random() * 88 - 65, i)
    for (let i = 0; i < 88; i++) {
      const x = (random() - 0.5) * 1240,
        z = (random() - 0.5) * 1240
      for (let j = 0; j < 3; j++) spawn('herd' + i + 'x' + j, x + 4 * j, z + random() * 7, 10 + i * 3 + j)
    }
    for (const site of expeditions[p])
      if (site) spawn(site.id + 'animal', site.x - 10, site.z + 8, 300 + this.herd.length)
  }
  animateLife(cam: T.Vector3, dt: number) {
    const { p, clock: t } = this.s
    this.transit.forEach((craft, index) => {
      const i = index % 2
      const a = t * (i ? -0.21 : 0.29) + index * 2
      craft.position.set(Math.sin(a) * 39, 45 + i * 6 + 2 * Math.sin(a * 3), Math.cos(a) * 37)
      craft.rotation.set(0.05 * Math.cos(3 * a), a + ((i ? -1 : 1) * Math.PI) / 2, 0.19, 'YXZ')
    })
    for (const q of this.districts) q.mesh.visible = q.pos.distanceToSquared(cam) < (this.cfg.range + 65) ** 2
    for (const f of this.fires) {
      f.scale.y = 1 + Math.sin(t * 14) * 0.15 + Math.cos(t * 23) * 0.19
      f.rotation.y = t * 2
    }
    this.updateRooms(cam)
    this.updateResidents(cam)
    for (const animal of this.herd) {
      const { q, x, z } = animal,
        d = q.pos.distanceToSquared(cam)
      q.mesh.visible = q.id === 'animal0' || d < 127 ** 2
      if (d > 127 ** 2) continue
      const flying = p === 2 || p === 5,
        flee = d < 6 ** 2
      const phase = t + q.index * 2.4
      const far = (x - q.pos.x) ** 2 + (z - q.pos.z) ** 2 > 16 ** 2
      if (far) animal.angle = Math.atan2(x - q.pos.x, z - q.pos.z)
      else if (flee) animal.angle = Math.atan2(q.pos.x - cam.x, q.pos.z - cam.z)
      else animal.angle += dt * (0.24 + 0.48 * Math.sin(phase * 0.83))
      const speed = flee ? 3.9 : flying ? 2.3 : Math.sin(phase * 0.51) > 0.65 ? 0 : 0.86
      const nx = q.pos.x + Math.sin(animal.angle) * speed * dt,
        nz = q.pos.z + Math.cos(animal.angle) * speed * dt
      const ground = this.ground(nx, nz)
      const y = flying ? Math.max(ground, waterLevel[p]) + 2.65 + 0.59 * Math.sin(phase * 1.8) : ground
      if (
        Math.max(Math.abs(nx), Math.abs(nz)) > landLimit - 1 ||
        reservedForLanding(nx, nz, 1.5) ||
        (!flying && ground < waterLevel[p] + 0.2) ||
        this.solid(nx, nz, y, 0.65)
      )
        animal.angle += 1.2
      else q.pos.set(nx, y, nz)
      q.mesh.rotation.y = animal.angle
      pose(q.mesh, phase, speed ? Math.sin(phase * (flee ? 11 : 5)) * (flee ? 0.5 : 0.25) : 0)
    }
  }
  private *wilderness(samples: T.Object3D[], wreck: T.Group) {
    const p = this.s.p,
      w = worlds[p],
      random = rng(8253 + p)
    const beacon = fieldBeacon(w.accent)

    const ore = (id: string, x: number, z: number, k: number) => {
      const name = surfaceOres[p][k % surfaceOres[p].length]
      const slot = w.ore.indexOf(name)
      this.point(p + 'fieldVein' + id, name, x, z, samples[slot].clone(), 'ore', slot)
    }
    for (const [index, site] of expeditions[p].entries()) {
      if (!site) continue
      yield
      const { x, z, id, name, type } = site
      this.point(id, name, x, z, beacon.clone(), 'survey', index)
      this.block(x, z, 1.1, 1.1, 1.7)
      this.outpost(site, wreck)
      if (type === 'Bohrfeld' || type === 'Kristallhain') {
        ore(site.sector, x + 10, z + 9, index)
        ore(site.sector + 'L', x - 10, z + 9, index)
        ore(site.sector + 'S', x + 1, z + 14, index)
      }
      if (type === 'Frachtwrack' || type === 'Bohrfeld')
        this.enemy(id + 'guard', 'pirate', x - 9, z + 6, 85 + 13 * p, 'Plünderer')
      else if (type === 'Steintor' || type === 'Aussenstation')
        this.enemy(id + 'guard', 'drone', x + 7, z + 10, 70 + 15 * p, 'Wachdrohne')
      else if (type === 'Kristallhain' && (p === 2 || p === 4))
        this.enemy(id + 'guard', 'beast', x - 7, z + 9, 115, 'Revierjäger')
    }
    // Count successful placements, not attempts. A rejected point in water or
    // inside rock must not reduce the number of extra veins of that mineral.
    const coordinate = () => (random() * 2 - 1) * (landLimit - 6)
    const available = (x: number, z: number) => {
      if (p === 5 && fieldDistance(p, x, z) < 4) return false
      if (reservedForLanding(x, z, 3) || Math.max(Math.abs(x), Math.abs(z)) < 105 || nearCave(p, x, z, 5))
        return false
      const site = nearbySite(x, z, p)
      if (site && Math.hypot(x - site.x, z - site.z) < 26) return false
      const y = this.ground(x, z)
      return !inTown(x, z, p, 2) && y > waterLevel[p] + 0.4 && !this.solid(x, z, y, 1)
    }
    // Preserve mined-vein IDs when the apron and the two relocated southern sites
    // displace a deposit. Use a separate seed to leave the other veins unchanged.
    const displaced = [[], [31], [78], [18, 93], [52], [61]][p]
    const relocate = rng(6323 + p)
    const original: number[] = []
    for (let i = 0; i < 96; i++) {
      if (i % 24 === 0) yield
      let x = coordinate(),
        z = coordinate()
      if (displaced.includes(i)) {
        for (let attempt = 0; attempt < 100 && !available(x, z); attempt++) {
          x = (relocate() - 0.5) * 350
          z = 125 + relocate() * 195
        }
      }
      if (!available(x, z)) continue
      ore(String(i), x, z, i)
      original.push(i)
    }
    for (const i of original) {
      if (i % 12 === 0) yield
      for (const suffix of ['A', 'B']) {
        for (let attempt = 0; attempt < 100; attempt++) {
          const x = coordinate(),
            z = coordinate()
          if (!available(x, z) || fieldDistance(p, x, z) < 4) continue
          if (this.points.some((q) => (x - q.pos.x) ** 2 + (z - q.pos.z) ** 2 < 9 ** 2)) continue
          ore(i + suffix, x, z, i)
          break
        }
      }
    }
  }
  outpost(site: Site, wreck: T.Group) {
    const { x, z, type } = site,
      p = this.s.p
    const place = (obj: T.Group, dx: number, dz: number, width: number, depth: number, h: number, dy = 0) => {
      obj.position.set(x + dx, this.ground(x + dx, z + dz) + dy, z + dz)
      this.scene.add(obj)
      this.block(x + dx, z + dz, width, depth, h)
      if (type !== 'Kristallhain') this.mapStructures.push({ x: x + dx, z: z + dz, w: width, d: depth })
    }
    switch (type) {
      case 'Schutzhütte':
        this.room(x, z - 6, 0)
        this.room(x - 7, z - 6, 7)
        break
      case 'Frachtwrack':
        place(wreck.clone(), 0, -9, 8, 8, 3, -1.3)
        this.room(x - 10, z - 4, 2)
        break
      case 'Funkrelais':
        place(landmark(0), 0, -8, 4, 4, 13)
        this.room(x + 8, z - 6, 4)
        break
      case 'Bohrfeld':
        place(landmark(1), 0, -9, 11, 4, 12)
        this.room(x - 10, z, 6)
        this.room(x + 10, z, 6)
        break
      case 'Solarpark':
        for (const dx of [-8, 0, 8]) for (const dz of [-6, -13]) this.room(x + dx, z + dz, 1)
        this.room(x - 11, z + 1, 7)
        break
      case 'Aussenstation':
        place(landmark(p), 0, -10, 11, 6, 12)
        this.room(x - 11, z - 4, 4)
        this.room(x + 11, z - 4, 2)
        break
      case 'Steintor':
        for (const dz of [-10, -3, 4]) {
          const gate = stoneGate(worlds[p])
          gate.position.set(x, this.ground(x, z), z + dz)
          this.scene.add(gate)
          for (const sign of [-1, 1]) this.block(x + sign * 5, z + dz, 3, 3, 12)
        }
        break
      case 'Kristallhain':
        for (let j = 0; j < 7; j++) {
          const a = j * 0.77 - 2.31,
            k = 0.75 + Math.cos(j * 2.8) * 0.34
          const cluster = crystals(worlds[p])
          cluster.scale.setScalar(k)
          place(cluster, Math.sin(a) * 10, -Math.cos(a) * 10, 4 * k, 4 * k, 9 * k)
        }
    }
  }
  cabin() {
    const m = new Parts()
    const visiting = this.s.mode === 'station'
    const id = visiting ? this.s.tour : this.s.ship
    if (id > 0) return buildDeck(this, id, visiting)
    const accent = decks[id].accent
    outfit(this, m)
    for (let i of [-1, 1]) {
      m.box(gray, i * 2.44, 1.5, 0, 0.24, 3.5, 11)
      if (!visiting || i > 0) m.box(dark, 0, 1.5, i * 5.4, 5, 3.5, 0.23)
      for (let j = -5; j <= 5; j++) {
        m.box(white, i * 2.32, 1.88, j, 0.12, 2.1, 0.95)
        m.box(dark, i * 2.26, 1.8, j, 0.13, 0.64, 0.85)
        m.box(gray, 0, -0.06, j, 4.9, 0.12, 0.98)
        m.glow(blue, i * 1.55, 0.01, j, 0.045, 0.02, 0.88)
        m.glow(0xffedcd, i * 1.42, 3.06, j, 0.22, 0.06, 0.89)
      }
    }
    m.box(dark, 0, 3.2, 0, 5, 0.2, 11)
    if (visiting) cockpitWindow(this, m, id)
    else m.box(0x32648b, 0, 2, -5.2, 3.8, 1.67, 0.1)
    const instruments = new Parts()
    instruments.box(black, 0, 1, -4.57, 3.4, 0.9, 1.23, 0.28)
    for (let i = -2; i <= 2; i++) instruments.glow(blue, i * 0.59, 1.34, -3.97, 0.49, 0.22, 0.03)
    for (const s of [-1, 1]) {
      m.beam(gray, [s * 1.28, 2.87, -5.04], [s * 0.97, 1.28, -5.04], 0.068)
      instruments.box(dark, s * 0.94, 1.64, -4.44, 1.02, 0.65, 0.16, -0.25)
      instruments.glow(0x0d2e40, s * 0.94, 1.64, -4.32, 0.92, 0.55, 0.08)
      for (let j = 0; j < 6; j++) {
        const x = s * 0.94 + (j - 2.5) * 0.13
        const h = 0.21 + Math.cos(j * 2 + s) * 0.11
        instruments.glow(j === 4 ? accent : blue, x, 1.45 + h / 2, -4.27, 0.068, h, 0.024)
        instruments.box(j % 3 ? gray : accent, x, 1.19, -3.88, 0.091, 0.067, 0.11)
      }
      m.box(accent, s * 2.226, 2.24, 0, 0.074, 0.077, 10.3)
      for (const z of [-3.44, -1.36, 1.36, 3.44]) {
        m.box(dark, s * 2.19, 1.5, z, 0.18, 2.96, 0.15)
        m.beam(gray, [s * 2.13, 2.5, z], [s * 1.48, 3.09, z], 0.078)
        m.glow(blue, s * 2.08, 0.4, z, 0.04, 0.32, 0.04)
      }
    }
    instruments.box(dark, 0, 1.65, -4.46, 0.78, 0.79, 0.16)
    instruments.ring(blue, 0, 1.66, -4.36, 0.29, 0.014, 0, true)
    instruments.ring(gray, 0, 1.66, -4.36, 0.19, 0.012)
    instruments.glow(blue, 0, 1.66, -4.34, 0.63, 0.014, 0.02)
    instruments.glow(orange, 0.12, 1.82, -4.34, 0.041, 0.041, 0.021)
    const consolePanel = instruments.done()
    consolePanel.position.y = visiting ? -0.64 : 0
    this.scene.add(consolePanel)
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
    const cabin = m.done()
    nameplate(cabin, ships[id][0], accent, 2.24, 0.34, 2.84, -4.87, false)
    this.scene.add(cabin)
    this.block(1.73, 0, 1.2, 2, 1.32)
    if (visiting) {
      this.point('show-hold', 'Frachtraum', 1.73, 0, new T.Group(), 'exhibit')
      this.point('catalog', 'Bordcomputer', 0, -4, new T.Group(), 'catalog', id)
      this.point('return', 'Zurück in Hangar 02', 0, 5, new T.Group(), 'return', id)
      return
    }
    this.point('pilot', 'Cockpit', 0, -4, new T.Group())
    this.point('cargo', 'Frachtraum', 1.73, 0, new T.Group())
    this.point('exit', 'Ausstieg', 0, 5, new T.Group())
  }
  private *space() {
    const indoor = this.s.mode === 'station',
      rand = rng(234)
    this.scene.background = new T.Color(0x020714)
    const stars = []
    for (let i = 0; i < 12500; i++) {
      const v = new V().randomDirection().multiplyScalar(indoor ? 710 : 26800)
      stars.push(v.x, v.y, v.z)
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(stars, 3))
    this.stars = new T.Points(g, new T.PointsMaterial({ size: 1.3, sizeAttenuation: false, color: 0xd3edff }))
    this.scene.add(this.stars)
    const sky = new T.Group()
    sky.add(new T.Mesh(new T.SphereGeometry(starRadius, 64, 32), sunMaterial()))
    this.scene.add(sky)
    if (indoor) {
      sky.scale.setScalar(0.065)
      sky.position.copy(meridian.center).multiplyScalar(-0.065)
      this.animateMarket = bazaar(this)
    }
    for (const body of planets) {
      yield
      const { id, index, name, center, radius } = body
      const globe = new T.Mesh(new T.SphereGeometry(radius, 80, 56), planetMaterial(index, true))
      this.globes.push(globe)
      if (indoor) {
        globe.position.copy(center)
        sky.add(globe)
        continue
      }
      this.point(id, name, center.x, center.z, globe, 'planet', index, center.y)
      const spawn = arrival(body)
      if (!locked(this.s, index))
        this.enemy(index + 'space', 'fighter', spawn.x, spawn.z - 70, 160, 'Abfangjäger', spawn.y)
      const rocks = new T.InstancedMesh(
        new T.DodecahedronGeometry(1),
        new T.MeshStandardMaterial({ color: worlds[index].stone }),
        240,
      )
      for (let i = 0; i < rocks.count; i++) {
        const a = rand() * Math.PI * 2,
          r = radius * (1.4 + rand() * 1.35)
        rocks.setMatrixAt(
          i,
          new T.Matrix4()
            .makeScale(2 + rand() * 9, 2 + rand() * 7, 3 + rand() * 11)
            .setPosition(Math.sin(a) * r, (rand() - 0.5) * 200, Math.cos(a) * r),
        )
      }
      rocks.position.copy(center)
      rocks.rotation.z = (index - 2) * 0.18
      this.scene.add(rocks)
    }
    if (indoor) return
    this.sun.position.set(50, 65, 36)
    this.hemi.intensity = 1.08
    const { id, name, center } = meridian
    this.point(id, name, center.x, center.z, stationHull(), 'dock', 0, center.y)
  }
  update(cam: T.Vector3, dt: number) {
    this.theatre?.sync()
    const s = this.s,
      p = s.p,
      t = s.clock
    this.stars?.position.copy(cam)
    for (const globe of this.globes) globe.rotation.y += dt * 0.015
    this.animateMarket?.(t)
    if (!this.sky) return
    this.animateLife(cam, dt)
    for (const rotor of this.rotors) rotor.rotation.z = t * 0.81
    const bad = storm(s),
      day = clamp(0.34 + daylight(s), 0.13, 1) * (bad ? 0.63 : 1),
      u = this.sky.material.uniforms
    this.landscape?.update(cam, this.cfg.range, t, day)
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
    const cave = insideCave(p, cam.x, cam.z)
    this.roomLight.color.set(cave ? caveLight(p) : 0xffeddb)
    this.roomLight.distance = cave ? 10 : 5.6
    if (cave) {
      this.roomLight.position.copy(cam)
      this.roomLight.intensity = 8
    }
    if (this.rain) {
      this.rain.visible = !!this.cfg.particles && !cave && !this.inside(cam.x, cam.z, cam.y)
      if (this.rain.visible) {
        this.rain.position.copy(cam)
        this.rain.geometry.setDrawRange(0, bad ? 1100 : p === 4 || p === 2 ? 175 : 65)
        const material = this.rain.material as T.PointsMaterial
        material.opacity = bad ? 0.68 : 0.49
        material.color.set(
          bad ? (p === 4 ? orange : white) : [0xffed9a, 0xffc07f, 0x9effbf, white, orange, blue][p],
        )
        const a = this.rain.geometry.attributes.position
        const drift = bad ? (p === 3 ? 3 : 14) : p === 4 ? -1.6 : p === 3 ? 0.89 : -0.29
        for (let i = 0; i < this.rain.geometry.drawRange.count; i++) {
          a.setY(i, ((a.getY(i) + 54 - dt * drift) % 36) - 18)
          a.setX(i, ((a.getX(i) + 54 + dt * (p === 1 ? 2.1 : 0.38) * Math.cos(t * 0.7 + i)) % 36) - 18)
        }
        a.needsUpdate = true
      }
    }
    for (const q of this.points) {
      if (q.kind === 'client' || q.mesh.userData.captive) {
        if (q.kind === 'client')
          q.mesh.getObjectByName('offer')!.visible =
            !paid(s, contracts[q.index]) && q.pos.distanceToSquared(cam) > 16
        if (q.mesh.visible && q.pos.distanceToSquared(cam) < 50 ** 2) {
          q.mesh.rotation.y = Math.atan2(cam.x - q.pos.x, cam.z - q.pos.z)
          pose(q.mesh, t + q.index, 0)
        }
      }
      if (q.kind === 'contact') {
        const { until, after } = q.mesh.userData
        q.mesh.visible = (!until || !completed(s, until)) && (!after || completed(s, after))
        if (q.id === 'nima') {
          const z = completed(s, 'table') ? -35 : -60
          const move = Math.min(1, (dt * 2) / Math.max(0.01, Math.abs(q.pos.z - z)))
          q.pos.z += (z - q.pos.z) * (dt === 0 ? 1 : move)
          q.pos.y = this.ground(q.pos.x, q.pos.z)
        }
        if (q.id === 'sarun' && completed(s, 'freight')) q.mesh.visible = false
        if (q.mesh.visible && q.pos.distanceToSquared(cam) < 60 ** 2) {
          q.mesh.rotation.y = Math.atan2(cam.x - q.pos.x, cam.z - q.pos.z)
          workerPose(q.mesh, t, q.index, false, true, false)
        }
      }
      if (q.kind === 'ore')
        q.mesh.visible =
          !(s.taken[q.id] > t) &&
          (!q.cave || q.cave === cave?.id) &&
          q.pos.distanceToSquared(cam) < this.cfg.range ** 2 * 0.15
    }
  }
}
