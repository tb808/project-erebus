import { Arrivals, traveller, onDuty, admiral, nursery } from './cast.ts'
import { fieldwork } from './fieldwork.ts'
import { district, streetLights } from './districts.ts'
import { paving } from './paving.ts'
import { Assault } from './assault.ts'
import { fortress } from './fortress.ts'
import { patina, clad, workshop } from './surfaces.ts'
import * as T from 'three'
import { blue, red, orange, white, gray, black, dark, Parts, nameplate, shuttle } from './models.ts'
import { person, pose } from './characters.ts'
import { forces, objective, follow } from './operations.ts'
import { completed, story, finalStep, stepOf } from './story.ts'
import { arrival, planets } from './system.ts'
import { dispose, type World, type Point, type Enemy } from './world.ts'
import type { Game } from './state.ts'
import { atMission } from './campaign.ts'

export function apparatus(kind = 'console', color = blue) {
  const b = new Parts()
  if (kind === 'person') return person(0, 3, false, color)
  if (kind === 'crate') {
    b.box(gray, 0, 0.42, 0, 1.5, 0.84, 1)
    for (const i of [-1, 1]) b.box(orange, i * 0.51, 0.44, 0, 0.14, 0.9, 1.05)
  } else if (kind === 'flag') {
    b.tube(white, 0, 3, 0, 0.07, 6)
    b.ball(gray, 0, 6.04, 0, 0.14)
    for (let i = 0; i < 22; i++) {
      const x = 0.055 + i * 0.11,
        z = Math.sin(x * 4) * 0.13
      b.box(
        i === 5 || i === 6 ? white : color,
        x,
        5 - 0.14 * x,
        z,
        0.135,
        1.45,
        0.044,
        0,
        -Math.cos(x * 4) * 0.48,
        -0.135,
      )
    }
  } else if (kind === 'pad') {
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        b.box(dark, i * 2, 0.5, j * 2, 0.3, 1, 0.3)
        b.glow(color, i * 2, 1, j * 2, 0.35, 0.2, 0.35)
      }
  } else {
    b.box(dark, 0, 0.63, 0, 0.38, 1.3, 0.38)
    b.box(black, 0, 1.36, 0, 1, 0.75, 0.24, -0.25)
    for (let j = 0; j < 4; j++)
      b.glow(j ? color : white, -0.07, 1.17 + j * 0.11, 0.18, 0.67 - j * 0.08, 0.048, 0.06)
  }
  return b.done()
}

export function hauler() {
  const b = new Parts()
  b.box(dark, 0, 0.7, 0, 2, 0.55, 4)
  b.box(orange, 0, 1.4, 1.25, 1.9, 1.4, 1.4)
  b.box(black, 0, 1.7, 1.96, 1.75, 0.56, 0.06)
  b.tube(white, 0, 1.5, -0.73, 0.83, 2.55, Math.PI / 2)
  for (const j of [-1, 1]) {
    b.glow(blue, j * 0.7, 1.06, 2, 0.42, 0.16, 0.1)
    for (const i of [-1.35, 0, 1.35]) b.tube(black, j, 0.48, i, 0.49, 0.36, 0, Math.PI / 2)
  }
  return b.done()
}

export class Theatre {
  world: World
  assault?: Assault
  phase = -1
  aid = -1
  arrivals?: Arrivals
  visuals: ((s: Game) => void)[] = []
  group = new T.Group()
  finish = patina()
  actors: Point[] = []
  retiring: Point[] = []
  crew: Point[] = []
  guards: Point[] = []
  routines: ((time: number) => void)[] = []
  constructor(w: World) {
    this.world = w
    const { s } = w
    w.scene.add(this.group)
    if (s.mode === 'space') {
      const a = arrival(planets[2])
      w.point('argo', 'Argo · Frachter', a.x + 45, a.z - 118, shuttle(2, 'wreck'), 'salvage', 0, a.y - 12)
      w.point('lifeboat', 'Kapsel', a.x - 37, a.z - 169, shuttle(0, 'flight'), 'salvage', 0, a.y + 14)
    } else if (s.mode === 'land') {
      for (const m of story) {
        if (s.p !== m.planet) continue
        if (m.parley) {
          const [x, z, name] = m.parley
          const q = w.point('parley', name, x, z, person(1, 2, false, orange), 'parley')
          this.visuals.push((s) => (q.mesh.visible = objective(s) === m || this.retiring.includes(q)))
        }
        m.traces?.forEach(([x, z, label], i) => {
          const b = new Parts()
          b.box(gray, 0, 0.14, 0, 0.81, 0.28, 0.57)
          b.ring(orange, 0, 0.31, 0, 0.43, 0.04, Math.PI / 2, true)
          const q = w.point('trace' + m.id + i, label, x, z, b.done(), 'trace', i)
          this.visuals.push((s) => (q.mesh.visible = objective(s) === m && !s.evidence.includes(m.id + i)))
        })
        if (m.id === 'vossFinal' && completed(s, 'archive')) continue
        if (!m.at || m.id === 'watch' || m.id === 'treaty') continue
        const [x, z, label, kind] = m.at
        const prop =
          m.id === 'guest'
            ? traveller(1, 'walk', 0)
            : m.id === 'triage'
              ? traveller(0, 'evac', 0)
              : label === 'Admiral Voss'
                ? admiral()
                : kind === 'person'
                  ? person(s.p, 2, false, orange)
                  : apparatus(kind, orange)
        const q = w.point(m.target!, label, x, z, prop, 'operation')
        prop.userData.storyPerson = kind === 'person'
        if (kind === 'person')
          this.routines.push((t) => {
            if (prop.visible) {
              prop.rotation.y = Math.atan2(w.s.x - x, w.s.z - z)
              pose(prop, t, 0)
            }
          })
        this.visuals.push((s) => (q.mesh.visible = kind === 'person' ? onDuty(s, m.id) : objective(s) === m))
      }
      if (s.p === 0) {
        const hadi = w.point('hadiHome', 'Hadi · Schichtleiter', 4, 12, traveller(1, 'refuge', 0), 'contact')
        hadi.mesh.userData.after = 'archive'
        const lio = w.point('lio', 'Lio', -118.15, -47, traveller(0, 'evac', 1), 'arrival')
        this.visuals.push((s) => (lio.mesh.visible = onDuty(s, 'triage')))
      }
      this.build()
      if (!s.p) {
        const update = nursery(w)
        this.routines.push(update)
        this.visuals.push((s) => update(s.clock))
      }
      this.arrivals = new Arrivals(w, hauler)
      const fields = fieldwork(w)
      this.visuals.push((s) => fields(s.step))
    }
    this.sync()
  }
  show(o: T.Object3D, x: number, z: number, when: (s: Game) => boolean = () => true, y = 0) {
    o.position.set(x, this.world.ground(x, z) + y, z)
    this.group.add(o)
    this.visuals.push((s) => (o.visible = when(s)))
    return o
  }
  // The same predicates govern the drawn walls and their collision volumes.
  structure(label: string, x: number, z: number, after = '', width = 9, depth = 8, h = 4, accent = blue) {
    const w = this.world,
      b = new Parts(),
      live = (s: Game) => !after || completed(s, after)
    const wall = (dx: number, dz: number, dxSize: number, dzSize: number) => {
      b.box(dark, dx, h / 2 - 0.3, dz, dxSize, h + 0.6, dzSize)
      w.block(x + dx, z + dz, dxSize, dzSize, h, w.ground(x, z))
      const block = w.blocks.at(-1)!
      if (after) this.visuals.push((s) => (block.h = live(s) ? h : -100))
    }
    for (const j of [-1, 1]) {
      wall((j * width) / 2, 0, 0.52, depth)
      wall((j * (width + 3)) / 4, depth / 2, (width - 3) / 2, 0.55)
      for (let k = 0; k < 3; k++)
        b.box(gray, j * (width * 0.37), 1.6 + k * 0.56, depth / 2 + 0.29, width * 0.19, 0.38, 0.08)
      b.glow(accent, j * 1.55, 1.6, depth / 2, 0.18, 3.2, 0.69)
      b.box(gray, j * (width / 2 - 0.45), 0.6, -depth * 0.25, 0.8, 1.2, depth * 0.4)
      b.glow(accent, j * (width / 2 - 0.45), 1.25, -depth * 0.25, 0.6, 0.1, depth * 0.35)
    }
    wall(0, -depth / 2, width, 0.5)
    b.box(black, 0, h, 0, width + 0.85, 0.65, depth + 0.8)
    b.box(gray, 0, h - 0.55, depth / 2, width, 0.95, 0.58)
    for (const j of [-1, 1]) {
      b.glow(accent, 0, h + 0.29, (j * depth) / 2, width + 0.9, 0.14, 0.22)
      b.glow(accent, (j * width) / 2, h + 0.29, 0, 0.22, 0.14, depth + 0.8)
      for (let i = 0; i < 4; i++) {
        b.box(gray, j * width * 0.26, h + 0.54, (i - 1.5) * depth * 0.19, width * 0.24, 0.6, depth * 0.14)
        b.box(black, j * width * 0.26, h + 0.86, (i - 1.5) * depth * 0.19, width * 0.21, 0.05, depth * 0.105)
      }
    }
    b.glow(white, 0, h - 0.36, 0, 0.3, 0.08, depth * 0.8)
    workshop(b, width, depth, h, accent)
    const o = clad(b.done(), this.finish)
    o.name = label
    nameplate(
      o,
      label,
      accent,
      Math.min(width - 1, h > 7 ? 13 : 9),
      h > 7 ? 1.38 : 0.81,
      h > 7 ? h - 1.66 : h - 0.56,
      depth / 2 + 0.86,
      false,
    )
    this.show(o, x, z, live)
  }
  flag(x: number, z: number, id: string) {
    for (const captured of [false, true]) {
      const flag = this.show(
        apparatus('flag', captured ? blue : red),
        x,
        z,
        (s) => completed(s, id) === captured,
      )
      this.routines.push((time) => {
        if (flag.visible)
          flag.rotation.y = 0.44 + 0.26 * Math.sin(1.6 * time + x) + 0.07 * Math.cos(time * 4.6)
      })
    }
    this.show(person(this.world.s.p, 2, true, blue), x - 1.6, z, (s) => completed(s, id))
  }
  service(id: string, label: string, x: number, z: number, when: (s: Game) => boolean) {
    const q = this.world.point(id, label, x, z, apparatus(), 'service')
    this.visuals.push((s) => (q.mesh.visible = when(s)))
  }
  build() {
    const w = this.world,
      p = w.s.p,
      done = (id: string) => (s: Game) => completed(s, id)
    district(this)
    if (!p) {
      const b = new Parts()
      for (const j of [-1, 1])
        for (const z of [-10, 0, 10]) {
          b.box(gray, j * 8, 4, z, 0.6, 8, 0.7)
          b.box(dark, j * 6, 7, z, 5, 0.62, 0.88, 0, 0, j * -0.4)
          b.glow(orange, j * 7.65, 3, z, 0.18, 4, 0.19)
        }
      for (const j of [-1, 1]) {
        b.box(dark, j * 6, 8, 0, 5, 0.5, 22)
        b.glow(white, j * 5, 7.71, 0, 0.23, 0.12, 21)
      }
      b.box(gray, 0, 8, 10, 16, 0.92, 0.8)
      for (const j of [-1, 1]) {
        b.box(gray, j * 6, 0.025, 0, 4, 0.05, 21)
        b.box(black, j * 7.9, 1, 0, 0.2, 2, 20)
        b.box(dark, j * 7.9, 6, 0, 0.2, 4, 20)
        for (let i = -4; i <= 4; i++) b.glow(orange, j * 5, 0.06, i * 2, 0.21, 0.04, 1.5)
      }
      b.box(dark, 0, 0.025, 0, 8, 0.05, 21)
      const hangar = b.done()
      nameplate(hangar, 'AEGIS   /   01', orange, 6, 0.83, 8, 10.45, false)
      this.show(hangar, -10, 4)
      const voss = this.show(
        admiral(),
        -2,
        -69,
        (s) => objective(s).id === 'betrayal' && !s.seen.includes('betrayal'),
      )
      voss.name = 'escapeVoss'
      this.routines.push(() => {
        if (w.s.seen.includes('betrayal')) voss.visible = false
      })
      this.show(person(0, 1, false, orange), -113, -70, (s) => s.ending >= 0)
      this.show(person(0, 3, false, blue), -107, -70, (s) => s.ending >= 0)
      this.show(hauler(), -121, -43, done('roof'))
      this.show(hauler(), 34, 7.6, (s) => !completed(s, 'dispatch'))
      if (!w.s.ship) {
        const caps = new Parts()
        for (const j of [-1, 1]) {
          caps.tube(black, j * 2.61, 2.33, 4.46, 0.89, 0.14, Math.PI / 2)
          caps.ring(orange, j * 2.61, 2.33, 4.55, 0.84, 0.06)
          for (let i = -2; i <= 2; i++) caps.box(gray, j * 2.61, 2.33 + i * 0.26, 4.56, 1.35, 0.1, 0.14, 0.3)
        }
        const cover = caps.done()
        w.playerShip!.add(cover)
        this.visuals.push((s) => (cover.visible = !completed(s, 'drive')))
        for (const [i, id] of ['regulator', 'drive', 'repair'].entries()) {
          for (const ready of [false, true]) {
            const part = new Parts(),
              c = ready ? blue : red
            part.box(ready ? white : black, 0, 0, 0, 1.5, 1.25, 1.65, ready ? 0 : 0.33)
            for (let j = -1; j <= 1; j++) {
              part.glow(c, j * 0.37, 0, 0.9, 0.16, 1, 0.12)
              part.glow(c, j * 0.37, 0, -0.9, 0.16, 1, 0.12)
              if (!ready) part.beam(orange, [j * 0.3, 0, 0.73], [j * 0.52, -1.25, 1.3], 0.05)
            }
            const o = part.done()
            o.name = id + (ready ? 'Online' : 'Offline')
            o.position.set(i === 2 ? 0 : i ? 3.75 : -3.75, 1.57, i === 2 ? -6 : 2.75)
            w.playerShip!.add(o)
            this.visuals.push((s) => (o.visible = completed(s, id) === ready))
          }
        }
      }
      this.service('backup', 'Notstrom · Werkstatt und Forschung', 30, 1, done('bench'))
      this.structure('Netz Süd', 31, -9, '', 7, 7, 4, gray)
      const grid = new Parts()
      for (let j = -2; j <= 2; j++) grid.glow(0xffe294, j * 1.22, 2.5, 0, 0.88, 0.7, 0.1)
      this.show(grid.done(), 31, -5.12, done('toma'))
      for (const [x, id, label] of [
        [-122, 'roof', 'Busstation'],
        [-98, 'water', 'Pumpenhaus'],
      ] as const) {
        this.structure(label, x, -54, '', 9, 9, 4, gray)
        const damage = new Parts()
        for (let j = -3; j <= 3; j++) {
          damage.box(black, j, 1.5, -0.2, 0.93, 3 + (j % 2), 1, 0, 0, j * 0.21)
          damage.glow(j % 2 ? orange : red, j, 1.2, 0.4, 0.4, 1.8, 0.32)
        }
        const burn = this.show(damage.done(), x, -49, (s) => s.step >= stepOf('breach') && !completed(s, id))
        burn.name = 'damage' + id
        const lights = new Parts()
        lights.glow(blue, 0, 3, 0, 8, 0.4, 0.25)
        this.show(lights.done(), x, -49, (s) => s.step < stepOf('breach') || completed(s, id))
      }
      this.structure('Talwacht', -102, -38, 'tower', 6, 5, 9)
      const radar = new Parts()
      radar.tube(white, 0, 0.5, 0, 0.12, 2)
      radar.box(gray, 0, 1.5, 0, 3, 1, 0.23)
      radar.glow(blue, 0, 1.5, 0.15, 2.7, 0.4, 0.1)
      const antenna = this.show(radar.done(), -102, -38, done('tower'), 9)
      this.routines.push((t) => (antenna.rotation.y = t * 0.7))
      this.show(person(0, 2, true, blue), -106, -37, done('tower'))
      this.structure('Depot 09', -224, -61, '', 11, 8, 5, red)
      this.flag(-217, -55, 'assault')
      this.flag(-386, -112, 'camp')
      this.structure('Lazarett', -132, -42, 'fall')
    } else if (p === 1) {
      this.structure('Kestrel', -16, -74, '', 7, 7, 4, gray)
      const lamp = new Parts()
      for (let j = 0; j < 5; j++) lamp.glow(0xffd168, j * 1.3, 2, 0, 0.74, 1, 0.14)
      this.show(lamp.done(), -19, -70, done('minePower'))
      this.show(hauler(), 313, -53, done('miners'))
      this.show(apparatus('flag', orange), 123, -80)
      this.show(apparatus('flag'), 110, -80, (s) => s.decisions.sarun === 1)
      this.show(person(1, 1, false, orange), 120, -82, (s) => s.decisions.pit === 1)
    } else if (p === 2) {
      const desk = new Parts()
      desk.box(gray, 0, 0.55, 0, 6, 1, 1.7)
      for (const j of [-1, 1]) desk.box(0x29766a, j * 3.2, 1.5, 0, 0.26, 3, 3)
      this.show(
        desk.done(),
        -115,
        -38,
        (s) => completed(s, 'table') && (s.step < stepOf('summit') || completed(s, 'lyr')),
      )
      for (let j = -3; j <= 3; j++)
        this.show(
          apparatus('crate'),
          -115 + j,
          -38 + (j % 2),
          (s) => s.step >= stepOf('summit') && !completed(s, 'lyr'),
        ).rotation.z = j * 0.25
      this.show(apparatus('flag', 0x67ffad), -110, -39)
      this.show(apparatus('flag'), -122, -39, done('lyr'))
      this.service('embassy', 'Depot der Lyr', -120, -37, done('lyr'))
    } else if (p === 3) {
      this.structure('Boreas', -17, -76, '', 8, 8, 5, red)
    } else if (p === 4) {
      this.show(apparatus('flag'), 92, 19, done('staking'))
      this.structure('Geothermie', 75, 6, 'reactor')
      this.structure('Materiallager', 115, 6, 'stores')
      this.structure('Kaserne', 75, -10, 'bunks')
      this.structure('Walzwerk', 115, -10, 'forge')
      this.structure('Gegenfeld', 95, -23, 'lab')
      this.service('barracks', 'Lazarett', 74, -5, done('bunks'))
      this.service('arsenal', 'Munitionsausgabe', 114, 11, done('tooling'))
      const truck = this.show(hauler(), 105, 17, done('stores'))
      this.routines.push((t) => {
        truck.position.z = 6 + Math.sin(t * 0.21) * 12
        truck.rotation.y = Math.cos(t * 0.21) > 0 ? 0 : Math.PI
      })
      for (let j = 0; j < 4; j++) {
        this.show(apparatus('crate'), 108 + j * 2, 16, done('stores'))
        this.show(person(4, j, true, orange), 86 + j * 2, 0, done('arm'))
        const worker = this.show(
          person(1, j, false, 0x41dfdc),
          109 + j * 2,
          -3,
          (s) => s.decisions.sarun === 1 && completed(s, 'forge'),
        )
        this.routines.push((t) => {
          worker.position.z = -2 + Math.sin(t * 0.57 + j) * 2
          worker.rotation.y = Math.cos(t * 0.57 + j) > 0 ? 0 : Math.PI
          pose(worker, t, Math.sin(t * 6 + j) * 0.31)
        })
      }
      const stack = new Parts()
      for (const j of [-1, 1]) {
        stack.tube(gray, j * 2, 5, 0, 1, 10)
        stack.glow(orange, j * 2, 10, 0, 2, 0.4, 2)
      }
      this.show(stack.done(), 115, -10, done('tooling'))
      this.show(apparatus('flag'), 100, -18, done('relay'))
      streetLights(
        this,
        [
          [88, 10],
          [102, 10],
          [88, -11],
          [102, -11],
          [88, 23],
          [102, 23],
        ],
        'staking',
      )
      const square = paving(this, 95, 1, 58, 58, [
        [95, 5, 46],
        [94, 16, 51, Math.PI / 2],
      ])
      if (square) this.visuals.push((s) => (square.visible = completed(s, 'staking')))
      const dish = new Parts()
      for (let i = 1; i < 5; i++) dish.ring(blue, 0, i * 0.38, 0, i * 0.53, 0.08, Math.PI / 2, true)
      dish.tube(gray, 0, 1, 0, 0.16, 3)
      const array = this.show(dish.done(), 95, -23, done('lab'), 5)
      this.routines.push((t) => {
        array.rotation.z = 0.52
        array.rotation.y = t * 0.3
      })
    } else this.fortress()
    this.service('relief', 'Wiederaufbau', 4, 10, (s) => s.step === finalStep)
    for (let j = 0; j < 3; j++) {
      this.show(apparatus('crate'), 6 + j * 2, 10, (s) => s.aid[p] > j)
      this.show(person(p, j), 6 + j * 2, 12, (s) => s.aid[p] > j)
    }
  }
  fortress() {
    const w = this.world
    this.structure('Brückenkopf', -202, 51, 'forward')
    this.service('infirmary', 'Feldlazarett', -202, 56, (s) => completed(s, 'forward'))
    fortress(this)
    const map = new Parts()
    map.tube(dark, 0, 0.6, 0, 2, 1.2)
    for (let j = 0; j < 6; j++) {
      const a = (j * Math.PI) / 3
      map.ball(j === 5 ? orange : blue, Math.cos(a) * 1.6, 1.8, Math.sin(a) * 1.6, 0.16, 0.16, 0.16, true)
      map.beam(blue, [0, 2.35, 0], [Math.cos(a) * 1.6, 1.8, Math.sin(a) * 1.6], 0.028, true)
    }
    const routes = this.show(map.done(), -214, -203, (s) => s.ending !== 0)
    this.routines.push((t) => (routes.rotation.y = t * 0.25))
    w.block(-214, -203, 3.6, 3.6, 1.2)
    const table = w.blocks.at(-1)!
    this.visuals.push((s) => (table.h = s.ending === 0 ? -100 : 1.2))
    for (const x of [-272, -191]) {
      const mast = new Parts()
      mast.tube(dark, 0, 16, 0, 6, 32)
      for (let i = 0; i < 7; i++) mast.ring(red, 0, 10 + i * 4, 0, 6.2, 0.28, Math.PI / 2, true)
      for (let j = 0; j < 12; j++) {
        const a = (j * Math.PI) / 6
        mast.tube(gray, Math.sin(a) * 5.97, 16, Math.cos(a) * 5.97, 0.19, 32)
      }
      for (const y of [1, 7, 31]) mast.tube(gray, 0, y, 0, 6.28, 0.65, 0, 0, 6.28, 24)
      mast.tube(black, 0, 32.4, 0, 5.48, 1)
      this.show(clad(mast.done(), this.finish), x, -206, (s) => s.ending < 0)
      for (let j = 0; j < 3; j++) {
        const node = new Parts()
        node.tube(dark, 0, 10, 0, 6, 20)
        if (j > 0)
          for (let k = 0; k < 6; k++)
            node.ring(j === 1 ? orange : blue, 0, 12 + k * 3, 0, 6.2, 0.25, Math.PI / 2, true)
        this.show(node.done(), x, -206, (s) => s.ending === j)
      }
      w.block(x, -206, 12, 12, 34)
    }
  }
  sync() {
    const w = this.world,
      s = w.s,
      m = objective(s)
    if (this.phase === s.step && this.aid === s.aid[s.p]) return
    this.arrivals?.sync(this.crew, this.phase)
    this.phase = s.step
    this.aid = s.aid[s.p]
    for (const update of this.visuals) update(s)
    for (const q of w.points) if (q.kind === 'salvage') q.mesh.visible = m.target === q.id
    // Keep the same field team and their current positions between tasks.
    if (this.guards.length && !this.crew.length && !m.defeat && !m.escort && s.ending < 0 && atMission(s)) {
      if (this.assault) {
        for (const ally of this.assault.allies) ally.mesh.userData.walk = false
        this.assault.draw(s.clock)
      }
      return
    }
    if (this.assault) {
      dispose(this.assault.group)
      w.enemies = w.enemies.filter((e) => !e.mesh.userData.platoon)
      this.actors.push(...this.assault.foes)
      this.assault = undefined
    }
    for (const q of this.actors) dispose(q.mesh)
    w.points = w.points.filter((q) => !q.mesh.userData.platoon && !this.actors.includes(q))
    this.actors = []
    this.crew = []
    this.guards = []
    if (!atMission(s) || s.mode !== 'land') return
    const actor = (id: string, label: string, x: number, z: number, o: T.Group) => {
      const q = w.point(id, label, x, z, o, 'companion')
      this.actors.push(q)
      return q
    }
    if (m.escort) {
      const [x, z, label, n] = m.escort
      const a = s.trail[0] ?? { x, z }
      for (let i = 0; i < n; i++) {
        const van = label === 'Konvoi'
        const sefa =
          m.id === 'minersHome' && i === 3 && !s.trail.length
            ? w.points.find((q) => q.id === 'sefa')?.pos
            : undefined
        this.crew.push(
          actor(
            'escort' + i,
            label,
            sefa?.x ?? a.x + (i === 1 ? 1.85 : i === 2 ? -1.85 : 0),
            sefa?.z ?? a.z - (i === 3 ? 3 : 0),
            van && !i ? hauler() : traveller(s.p, m.id, i),
          ),
        )
      }
    }
    if (m.chapter === 6 && m.battle && m.battle[2] > 30) {
      this.assault = new Assault(w)
      this.guards = this.assault.allies
      this.actors.push(...this.guards)
      return
    }
    if (m.battle) {
      const [x, z, n] = m.battle
      for (let i = 0; i < n; i++) {
        const id = m.defeat![i],
          saved = s.battle[id]
        if (w.enemies.some((e) => e.id === id)) continue
        const angle = (i * 2 * Math.PI) / n
        let a = saved?.x ?? x + Math.cos(angle) * 8,
          b = saved?.z ?? z + Math.sin(angle) * 5
        if (w.solid(a, b, w.ground(a, b))) {
          a = x
          b = z
        }
        w.enemy(
          id,
          i % 4 === 3 ? 'drone' : 'pirate',
          a,
          b,
          saved?.hp ?? 72 + s.p * 11,
          m.chapter === 1 ? 'Sturmtrupp · Kralle' : 'Obsidian · Garde',
        )
      }
    }
    if (
      (m.defeat && m.chapter >= 1 && !m.parley) ||
      (m.chapter === 6 && s.step >= stepOf('gate') && s.ending < 0)
    ) {
      const names = forces(s)
      if (m.id === 'breach') names.push('Talwacht', 'Aegis')
      if (m.id === 'joint') names.push('Lyr')
      if (s.decisions.recruit === 2) names.push('Schmiedebund')
      names.forEach((name, i) => {
        const saved = s.battle['ally' + i]
        const color =
          (
            {
              Talwacht: 0x548cff,
              Sarun: 0xffca56,
              Lyr: 0x67ffad,
              Schmiedebund: orange,
              Liv: white,
            } as Record<string, number>
          )[name] ?? blue
        const q = actor(
          'ally' + i,
          name,
          saved?.x ?? s.x + (i % 3) - 1,
          saved?.z ?? s.z + 2,
          person(s.p, i, true, color),
        )
        q.mesh.userData.cool = i * 0.2
        q.mesh.userData.hp = saved?.hp ?? 100
        q.mesh.userData.hit = 0
        this.guards.push(q)
      })
    }
  }
  // The militia is no longer hostile, but the actors remain on the road until the map unloads.
  withdraw(leader: Point, ids: string[]) {
    this.retiring = [leader, ...this.world.enemies.filter((e) => ids.includes(e.id))]
    leader.kind = 'arrival'
  }
  private marchWest(dt: number) {
    const w = this.world
    this.retiring.forEach(({ mesh, pos }, i) => {
      const dx = 322 + Math.floor(i / 2) * 2 - pos.x,
        dz = -100 + (i % 2 ? 1 : -1) * 1.5 - pos.z
      const yaw = Math.atan2(dx, dz),
        step = Math.min(2.9 * dt, Math.hypot(dx, dz))
      let moving = false
      if (step > 0.0001)
        for (const offset of [0, 0.72, -0.72, 1.35, -1.35]) {
          const x = pos.x + Math.sin(yaw + offset) * step,
            z = pos.z + Math.cos(yaw + offset) * step
          if (w.solid(x, z, pos.y)) continue
          pos.set(x, w.ground(x, z), z)
          mesh.rotation.y = yaw + offset
          moving = true
          break
        }
      pose(mesh, w.s.clock, moving ? 0.34 * Math.sin(9 * w.s.clock + i) : 0)
    })
  }
  targetFor(enemy: Enemy, player: T.Vector3) {
    if (!this.guards.length || !objective(this.world.s).defeat?.includes(enemy.id)) return
    let best = enemy.pos.distanceToSquared(player),
      target: Point | undefined
    for (const ally of this.guards) {
      const d = enemy.pos.distanceToSquared(ally.pos)
      if (d < best && ally.mesh.userData.hp > 0) {
        const at = ally.pos.clone()
        at.y += 1.25
        const source = enemy.pos.clone()
        source.y += 1
        if (this.world.clear(source, at)) {
          best = d
          target = ally
        }
      }
    }
    return target
  }
  tick(dt: number, beam: (a: T.Vector3, b: T.Vector3, c: number) => void) {
    const w = this.world,
      s = w.s
    this.arrivals?.tick(dt)
    if (this.retiring.length) this.marchWest(dt)
    for (const fn of this.routines) fn(s.clock)
    if (this.crew.length) {
      const moving = follow(s, dt),
        a = s.trail[0],
        b = s.trail[1] ?? s
      const yaw = Math.atan2(b.x - a.x, b.z - a.z)
      this.crew.forEach(({ mesh }, i) => {
        const side = i ? (i % 2 ? 1.85 : -1.85) : 0
        const x = a.x + Math.cos(yaw) * side,
          z = a.z - Math.sin(yaw) * side
        if (i === 3) {
          // Sefa walks over from the mine and takes the rear of the group.
          const p = mesh.position,
            dx = a.x - Math.sin(yaw) * 3 - p.x,
            dz = a.z - Math.cos(yaw) * 3 - p.z
          const d = Math.hypot(dx, dz),
            k = Math.min(1, (dt * 6) / Math.max(0.001, d))
          p.x += dx * k
          p.z += dz * k
          p.y = w.ground(p.x, p.z)
          mesh.rotation.y = d > 0.15 ? Math.atan2(dx, dz) : yaw
          pose(mesh, s.clock, d > 0.15 ? Math.sin(s.clock * 10) * 0.4 : 0)
          return
        }
        if (i && w.solid(x, z, w.ground(x, z))) {
          const behind = i * 1.15
          const bx = a.x - Math.sin(yaw) * behind,
            bz = a.z - Math.cos(yaw) * behind
          mesh.position.set(bx, w.ground(bx, bz), bz)
        } else mesh.position.set(x, w.ground(x, z), z)
        mesh.rotation.y = yaw
        if (!(i === 0 && objective(s).escort![2] === 'Konvoi'))
          pose(mesh, s.clock, moving ? Math.sin(s.clock * 10 + i) * 0.45 : 0)
      })
    }
    if (this.assault) {
      if (objective(s).battle) this.assault.tick(dt, beam)
      return
    }
    if (!objective(s).defeat && objective(s).chapter < 6) {
      for (const q of this.guards) pose(q.mesh, s.clock, 0)
      return
    }
    for (const [i, q] of this.guards.entries()) {
      const pos = q.pos,
        u = q.mesh.userData
      u.cool -= dt
      u.hit = Math.max(0, u.hit - dt * 2)
      u.hp = Math.min(100, Math.max(-20, u.hp) + dt * (u.hp < 0 ? 3 : 1))
      s.battle[q.id] = { x: pos.x, z: pos.z, hp: u.hp }
      q.mesh.visible = true
      q.mesh.rotation.x = u.hp <= 0 ? -1.2 : u.hit * 0.25
      if (u.hp <= 0) continue
      let enemy,
        range = 32
      const muzzle = pos.clone()
      muzzle.y += 1.35
      for (const e of w.enemies) {
        if (e.hp <= 0 || !objective(s).defeat?.includes(e.id)) continue
        const d = e.pos.distanceTo(pos)
        if (d >= range) continue
        const aim = e.pos.clone()
        if (e.kind === 'pirate') aim.y += 1.2
        if (!w.clear(muzzle, aim)) continue
        range = d
        enemy = e
      }
      const turn = (2 * Math.PI * i) / this.guards.length
      const angle =
        enemy && range > 19 && Math.hypot(pos.x - s.x, pos.z - s.z) < 6
          ? Math.atan2(enemy.pos.x - pos.x, enemy.pos.z - pos.z)
          : Math.atan2(s.x + Math.sin(turn) * 3 - pos.x, s.z + Math.cos(turn) * 3 - pos.z)
      const distance = Math.hypot(pos.x - s.x, pos.z - s.z)
      const moving = distance > 6 || (!enemy && distance < 2) || (!!enemy && range > 19 && distance < 6)
      if (moving)
        for (const offset of [0, 1, -1]) {
          const x = pos.x + Math.sin(angle + offset) * dt * 5,
            z = pos.z + Math.cos(angle + offset) * dt * 5
          if (!w.solid(x, z, pos.y)) {
            pos.set(x, w.ground(x, z), z)
            break
          }
        }
      q.mesh.rotation.y = enemy ? Math.atan2(enemy.pos.x - pos.x, enemy.pos.z - pos.z) : angle
      pose(q.mesh, s.clock, moving ? Math.sin(s.clock * 9 + i) * 0.35 : 0)
      s.battle[q.id].x = pos.x
      s.battle[q.id].z = pos.z
      if (enemy && u.cool <= 0) {
        u.cool = q.name === 'Lyr' && s.decisions.treaty === 1 ? 0.85 : 1.45
        const to = enemy.pos.clone()
        if (enemy.kind === 'pirate') to.y++
        beam(muzzle, to, blue)
        enemy.alert = 5
        enemy.hp -= 12
        if (enemy.hp <= 0) {
          enemy.mesh.visible = false
          s.dead.push(enemy.id)
          delete s.battle[enemy.id]
        }
      }
    }
    if (this.guards.length && s.decisions.recruit === 1) s.hp = Math.min(100, s.hp + dt * 1.8)
    if (objective(s).battle && atMission(s))
      for (const e of w.enemies)
        if (e.hp > 0 && objective(s).defeat!.includes(e.id))
          s.battle[e.id] = { x: e.pos.x, z: e.pos.z, hp: e.hp }
  }
}
