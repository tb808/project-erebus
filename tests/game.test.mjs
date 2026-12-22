import test from 'node:test'
import assert from 'node:assert/strict'
import {
  fresh,
  grid,
  pay,
  add,
  tickBase,
  advance,
  mag,
  unlock,
  limit,
  settings,
  maxHull,
  maxShield,
} from '../src/state.ts'
import { buildings, worlds, ships, weapons, prices } from '../src/data.ts'
import { caves, centerAt, insideCave, caveOnly, surfaceOres, regrowth, oreYield } from '../src/geology.ts'
import { stores } from '../src/meridian.ts'
import { outdoor, pod } from '../src/buildings.ts'
import { shuttle, weaponModel } from '../src/models.ts'
import { KitMenu } from '../src/kit-menu.ts'
import { World, dispose } from '../src/world.ts'
import { validate } from '../src/save.ts'
import { Engine } from '../src/engine.ts'
import { finalStep, guards, story, stepOf } from '../src/story.ts'
import { environment, taskTarget } from '../src/campaign.ts'
import { Box3, PerspectiveCamera, Vector3 } from 'three'

test('Alle Waffen zeigen Visier, Magazin und Griff einzeln und kombiniert', () => {
  for (const [id, [name]] of weapons.entries()) {
    const vertices = (mods) => {
      const model = weaponModel(id, mods)
      const count = model.children.reduce((n, mesh) => n + mesh.geometry.attributes.position.count, 0)
      const box = new Box3().setFromObject(model)
      assert.ok([...box.min.toArray(), ...box.max.toArray()].every(Number.isFinite))
      dispose(model)
      return count
    }
    const base = vertices([])
    const keys = ['s', 'm', 'g'].map((code) => id + code)
    const parts = keys.map((key) => vertices([key]))
    assert.ok(
      parts.every((n) => n > base),
      name,
    )
    assert.ok(vertices(keys) > Math.max(...parts), name)
    assert.equal(vertices([id + 1 + 'g']), base)
  }
})

test('Aufsätze lassen sich ohne Kauf, Waffenwechsel oder Änderung des Spielstands vergleichen', () => {
  const s = fresh()
  unlock(s, 2)
  s.mods.push('0s')
  const before = structuredClone(s)
  const menu = new KitMenu()
  const actions = new Map()
  const button = (label, fn, disabled, css, aria) => {
    if (!disabled) actions.set(aria || label, fn)
    return ''
  }
  const render = () => {
    actions.clear()
    return menu.equipment({ s }, button, () => '', render, false)
  }
  menu.openWeapon(0)
  assert.match(render(), /Montiert · 1 \/ 3/)
  actions.get('Erweitertes Magazin Vorschau')()
  actions.get('Stabiler Griff Vorschau')()
  assert.match(render(), /Vorschau · 3 \/ 3/)
  assert.match(render(), /<b>18<\/b>/)
  actions.get('Grundmodell')()
  assert.match(render(), /Grundmodell · 0 \/ 3/)
  actions.get('Zurück')()
  actions.get('Reflexvisier Vorschau')()
  assert.match(render(), /Vorschau · 2 \/ 3/)
  actions.get('Vorschau beenden')()
  assert.match(render(), /Montiert · 1 \/ 3/)
  actions.get('Nächste Waffe')()
  assert.match(render(), /Serie · 0 \/ 3/)
  assert.deepEqual(s, before)
})

test('Module und Schiffe haben gültige Geometrie und freie Eingänge', () => {
  const bounds = (model, name) => {
    assert.equal(model.name, name)
    const box = new Box3().setFromObject(model)
    assert.ok(!box.isEmpty())
    assert.ok([...box.min.toArray(), ...box.max.toArray()].every(Number.isFinite))
    return box
  }
  // Isolate the building footprints from environmental obstacles.
  const world = new World({ ...fresh(), mode: 'cabin' }, settings)
  for (const [id, [name]] of buildings.entries()) {
    const model = pod(id)
    const box = bounds(model, name)
    if (id === 7) assert.ok(model.getObjectByName('rotor'))
    assert.ok(Math.max(box.max.x, -box.min.x, box.max.z, -box.min.z) <= 3.001, name)
    for (let turn = 0; turn < 4; turn++) {
      world.blocks.length = 0
      world.room(0, 0, id, turn)
      if (outdoor(id)) assert.ok(world.solid(0, 0, 0.21), name)
      else {
        assert.ok(world.solid(turn % 2 ? 0 : 2.5, turn % 2 ? 2.5 : 0, 0.21), name)
        for (let d = -3; d <= 3; d += 0.25)
          assert.ok(!world.solid(turn % 2 ? d : 0, turn % 2 ? 0 : d, 0.21), name)
      }
    }
    dispose(model)
  }
  dispose(world.scene)
  const lengths = ships.map(([name], id) => {
    const model = shuttle(id)
    const box = bounds(model, name)
    dispose(model)
    return box.min.z
  })
  assert.equal(new Set(lengths).size, ships.length)
})
import { expeditions, landLimit, mapPercent } from '../src/expeditions.ts'
import { communities, cultures } from '../src/settlements.ts'
import { residentName } from '../src/cities.ts'
import { height, waterLevel } from '../src/terrain.ts'
import { dayLength, localHour, localTime } from '../src/state.ts'
import { storey, threshold, liftX, liftZ, furnishings } from '../src/interiors.ts'

function checkHouseholds(world, e) {
  const s = world.s
  const initial = localHour(s)
  const atHour = (hour) => {
    s.clock = (dayLength(s.p) * ((hour + 24 - initial) % 24)) / 24
    world.updateResidents()
  }
  assert.equal(world.houses.length, 24 + 14 + 18 + 3 * 7)
  assert.equal(world.residents.length, world.houses.length)
  for (const house of world.houses) {
    const { x, y, z, facing, floors } = house
    assert.equal(house.rooms.length, floors)
    for (let dz = -4; dz <= 4; dz += 0.25) {
      assert.ok(!world.solid(x, z + dz, y + threshold))
    }
    assert.ok(world.solid(x + 3.3, z, y + threshold))
    for (let i = 0; i < floors; i++) {
      const base = y + i * storey + threshold
      assert.ok(Math.abs(world.floor(x, z, base) - base) < 1e-6)
      assert.ok(!world.solid(x, z, base))
      assert.equal(world.inside(x, z, base).floor, i)
      if (i) assert.ok(world.solid(x, z + 3.35, base))
      for (const f of furnishings) assert.ok(world.solid(x + f.x * facing, z + f.z * facing, base))
      if (floors === 1) continue
      Object.assign(s, { x: x + liftX * facing, y: base, z: z + liftZ * facing })
      assert.ok(!world.solid(s.x, s.z, s.y))
      assert.equal(e.near()?.kind, 'lift')
      e.interact()
      assert.equal(world.inside(s.x, s.z, s.y).floor, (i + 1) % floors)
    }
  }
  atHour(1.01)
  assert.equal(localTime(s), '01:00')
  for (const { q, plan, x, z } of world.residents) {
    assert.equal(q.activity, 'Schlafen')
    assert.ok(world.inside(q.pos.x, q.pos.z, q.pos.y))
    assert.equal(q.pos.x, x + plan.home.x - 2.28 * plan.home.facing)
    assert.equal(q.pos.z, z + plan.home.z - 0.53 * plan.home.facing)
    const activities = new Set()
    let previous
    for (let m = 0; m < 1440; m++) {
      const pos = plan.at(m / 60)
      activities.add(pos.activity)
      if (previous) assert.ok(Math.hypot(pos.x - previous.x, pos.z - previous.z) < 2.7, q.id)
      previous = pos
      if (m % 5 === 0 && pos.moving) {
        const a = x + pos.x,
          b = z + pos.z
        assert.ok(!world.solid(a, b, world.ground(a, b) + threshold), q.id + ' · ' + m)
      }
    }
    for (const activity of ['Arbeitsweg', plan.task, 'Heimweg', 'Schlafen'])
      assert.ok(activities.has(activity))
  }
  atHour(12)
  const saved = world.residents.map(({ q }) => q.pos.clone())
  atHour(18)
  atHour(12)
  world.residents.forEach(({ q }, i) => assert.deepEqual(q.pos, saved[i]))
  return atHour
}

test('Drei eigene Stadtgemeinschaften pro Planet mit Platz für die bisherigen Siedlungen', () => {
  assert.equal(new Set(cultures.map((c) => c.people)).size, worlds.length)
  const cities = communities.flat().filter((t) => t.kind === 'city')
  assert.equal(new Set(cities.map((t) => t.name)).size, 18)
  assert.equal(new Set(cities.map((t) => t.culture.people)).size, 18)
  const names = new Set()
  for (const [p, list] of communities.entries()) {
    for (const town of list.filter((t) => t.kind === 'city')) {
      const count = town.city ? (town.city.layout === 'court' ? 14 : 18) : 24
      for (let i = 0; i < count; i++) {
        const name = residentName(p, town, i, '').split(' · ')[0]
        assert.ok(name && name !== 'undefined' && !names.has(name), town.name + ' · ' + name)
        names.add(name)
      }
    }
    for (const city of list.filter((t) => t.city)) {
      for (const other of list) {
        if (city !== other)
          assert.ok(Math.hypot(city.x - other.x, city.z - other.z) > city.radius + other.radius + 44)
      }
    }
  }
})

test('Jede Welt hat eigenes Relief, Tiefen und Hochflächen bis zum Kartenrand', () => {
  for (const [p, w] of worlds.entries()) {
    const outer = []
    for (let x = -640; x <= 640; x += 10)
      for (let z = -640; z <= 640; z += 10) {
        if (Math.max(Math.abs(x), Math.abs(z)) >= 480) outer.push(height(x, z, p))
      }
    assert.ok(Math.min(...outer) < -4, w.name)
    assert.ok(Math.max(...outer) > 8, w.name)
    assert.equal(height(-10, 4, p), 0)
    assert.equal(height(0, -71, p), 0)
  }
})

test('Treffer, Sichtlinie, Munitionsverbrauch und Bossbelohnung', () => {
  const s = fresh()
  s.step = stepOf('warden')
  s.p = 5
  const world = new World(s, { ...settings, density: 0 })
  const boss = world.enemies.find((q) => q.id === 'warden')
  boss.pos.set(0, 3, -64)
  const cam = new PerspectiveCamera()
  cam.position.set(0, 1.7, -59)
  cam.lookAt(boss.pos)
  const e = Object.create(Engine.prototype)
  Object.assign(e, {
    s,
    cam,
    world,
    ui: { save() {} },
    sound: { play() {} },
    notify() {},
    beam() {},
    build: -1,
    aim: true,
  })
  const mid = new Vector3(0, 2, -62)
  world.block(mid.x, mid.z, 2, 1, 5)
  e.shoot()
  assert.equal(boss.hp, boss.max)
  assert.equal(s.mags[0], 11)
  world.blocks.pop()
  e.cool = 0
  e.shoot()
  assert.ok(boss.hp < boss.max)
  boss.hp = 1
  e.cool = 0
  e.shoot()
  assert.equal(s.step, stepOf('keeper'))
  assert.ok(s.dead.includes('warden'))
  assert.equal(boss.mesh.visible, false)
  dispose(world.scene)
})
const moduleAt = (id, x = 0, z = 0) => ({ id, x, z, on: true, turn: 0 })

test('Kosten sind atomar und das Startpaket reicht für ein Wohnmodul', () => {
  const s = fresh()
  assert.equal(pay(s.inv, { Eisen: 2, Kupfer: 3 }), false)
  assert.equal(s.inv.Eisen, 4)
  assert.ok(pay(s.inv, buildings[0][1]))
  assert.equal(s.inv.Eisen, undefined)
  assert.ok(!pay(s.inv, buildings[0][1]))
})
test('Strompriorität, Nacht, Batterie und Produktion', () => {
  const s = fresh()
  s.base = [1, 2, 3, 4, 6, 12].map((i) => moduleAt(i))
  assert.equal(grid(s).supply, 15)
  assert.equal(grid(s).online(6), false)
  s.base[4].on = false
  tickBase(s, 1)
  assert.equal(s.battery, 2)
  s.clock = 340
  assert.equal(grid(s).supply, 0)
  tickBase(s, 1)
  assert.equal(grid(s).online(3), false)
  s.base.push(moduleAt(7))
  s.base[4].on = true
  s.clock = 360
  tickBase(s, 1)
  assert.equal(s.warehouse.Eisen, 1)
  for (let i = 1; i <= 6; i++) {
    s.clock = 360 + i * 30
    tickBase(s, 1)
  }
  assert.equal(s.warehouse.Silizium, undefined)
})
test('Knappe Belohnungen und keine Höhlenmineralien im Handel oder in Expeditionsfunden', () => {
  assert.equal(fresh().credits, 40)
  assert.equal(
    story.reduce((sum, m) => sum + m.credits, 0),
    2916,
  )
  assert.equal(oreYield(false, 0), 1)
  assert.equal(oreYield(true, 0), 2)
  assert.ok(!Object.keys(prices).some(caveOnly))
  assert.ok(!stores.flatMap((store) => store.items).some(caveOnly))
  assert.ok(!surfaceOres.flat().some(caveOnly))
  for (const site of expeditions.flat()) if (site) assert.ok(!caveOnly(site.resource))
  for (const m of story) assert.ok(!Object.keys(m.gift ?? {}).some(caveOnly))
})
test('Ausrüstung, Modifikationen und Fortschritt bleiben beim Speichern erhalten', () => {
  const s = fresh()
  unlock(s, 2)
  s.mods.push('2m')
  s.tech.push(0)
  assert.equal(mag(s), 45)
  assert.equal(limit(s), 85)
  for (let i = 0; i < finalStep; i++) advance(s)
  assert.equal(advance(s), 0)
  s.ending = 0
  s.base.push(moduleAt(3))
  assert.deepEqual(validate(JSON.parse(JSON.stringify(s))), s)
  assert.throws(() => validate({ ...s, p: 6 }))
  assert.throws(() => validate({ ...s, inv: { Eisen: -1 } }))
})
test('Landegebiete, begehbare Module, Ressourcen und Ziele', () => {
  for (const [p, w] of worlds.entries()) {
    const s = fresh()
    s.p = p
    s.step = finalStep
    const world = new World(s, { ...settings, density: 0 })
    for (const q of world.points.filter((q) => q.kind === 'contact')) {
      assert.ok(!world.solid(q.pos.x, q.pos.z, q.pos.y), q.id)
      assert.ok(q.pos.y > waterLevel[p], q.name)
    }
    assert.equal(world.points.find((q) => q.id === 'site').name, w.site)
    assert.ok(!world.solid(0, -69, world.ground(0, -69)))
    assert.ok(world.points.some((q) => q.name === w.ore[0]))
    const sites = world.points.filter((q) => q.kind === 'survey')
    assert.equal(sites.length, 24)
    assert.equal(new Set(sites.map((q) => q.id)).size, 24)
    assert.equal(new Set(sites.map((q) => expeditions[p][q.index].type)).size, 8)
    const e = Object.assign(Object.create(Engine.prototype), {
      s,
      world,
      cam: new PerspectiveCamera(),
      vy: 0,
      ui: { save() {} },
      sound: { play() {} },
      notify() {},
    })
    for (const [step, m] of story.entries()) {
      if (m.planet !== p || !m.target) continue
      s.step = step
      const point = world.points.find((q) => q.id === m.target)
      assert.ok(point, m.id)
      world.update(point.pos, 0)
      assert.ok(point.mesh.visible, m.id)
      for (const k of Object.keys(m.cost ?? {})) {
        if (w.ore.includes(k))
          assert.ok(
            world.points.some((q) => q.kind === 'ore' && q.name === k),
            m.id,
          )
      }
    }
    s.step = finalStep
    assert.ok(world.herd.length > 120 && world.herd.some((a) => a.q.id === 'animal0'))
    const atHour = checkHouseholds(world, e)
    assert.deepEqual(
      communities[p].map((c) => c.kind),
      ['city', 'village', 'village', 'village', 'camp', 'camp', 'camp', 'city', 'city'],
    )
    assert.equal(world.transit.length, 6)
    const citizens = world.residents.filter(({ x, z }) =>
      communities[p].some((t) => t.kind === 'city' && t.x === x && t.z === z),
    )
    assert.equal(new Set(citizens.map(({ q }) => q.name.split(' · ')[0])).size, 56)
    for (const town of communities[p]) {
      const { x, z, id, kind } = town
      const y = world.ground(x, z)
      assert.ok(y > waterLevel[p])
      assert.equal(world.ground(x, z + 15), y)
      assert.equal(world.solid(x, z + 5, y), false, town.name)
      if (kind === 'camp') {
        const guards = world.enemies.filter((q) => q.id.startsWith(id + 'guard'))
        assert.equal(guards.length, 4)
        for (const q of guards) assert.ok(!world.solid(q.pos.x, q.pos.z, q.pos.y))
      } else {
        atHour(8.5)
        const residents = world.points.filter((q) => q.kind === 'resident' && q.id.startsWith(id))
        assert.ok(residents.length >= 6)
        if (kind === 'city') {
          const city = world.districts.find((q) => q.id === id)
          const locals = citizens.filter(({ q }) => q.id.startsWith(id))
          assert.equal(city.population, locals.length)
          assert.ok(locals.every(({ q }) => q.name.includes(city.culture.people)))
          if (town.city) assert.ok(locals.some(({ plan }) => plan.task === town.city.specialty.task))
          for (let dz = 32; dz <= 45; dz++) assert.ok(!world.solid(x, z + dz, y), town.name)
        }
        world.update(new Vector3(x, y + 1.7, z), 0.1)
        const person = residents[0],
          before = person.pos.clone()
        s.clock += 0.2
        world.update(new Vector3(x, y + 1.7, z), 0.2)
        assert.ok(before.distanceTo(person.pos) > 0.1)
        Object.assign(s, { x: person.pos.x, y: person.pos.y, z: person.pos.z })
        assert.equal(e.near()?.id, person.id)
        e.interact()
        const subtitle = e.encounter.html()
        assert.ok(subtitle.includes(town.culture.people))
        assert.ok(subtitle.includes(town.culture.hint))
        e.encounter.key('Space')
        assert.equal(e.encounter, undefined)
        const vendor = world.points.find((q) => q.id === id + 'market')
        Object.assign(s, { x: vendor.pos.x, z: vendor.pos.z })
        assert.ok(e.canTrade())
        assert.ok(!world.solid(s.x, s.z, y))
      }
    }
    const [x, z] = [
      [87, -55],
      [-235, 82],
      [-99, 0],
      [-123, 0],
      [96, 0],
      [-129, 0],
    ][p]
    assert.ok(world.ground(x, z) < waterLevel[p], w.name)
    Object.assign(s, { x, y: waterLevel[p] - 6, z })
    e.move(0)
    assert.equal(s.y, p === 3 ? waterLevel[p] : waterLevel[p] - 1.21)
    if (!p) assert.ok(!world.canBuild(x, z))
    world.update(new Vector3(0, 1.7, 18), 0.1)
    for (const q of sites) {
      const { x, y, z } = q.pos
      assert.ok(Math.max(Math.abs(x), Math.abs(z)) < landLimit - 20)
      assert.ok(Math.hypot(x, z) > 190)
      assert.equal(world.ground(x, z + 2), y)
      assert.ok(!world.solid(x, z + 2, y), q.name)
      const localOre = world.points.filter((a) => a.kind === 'ore' && a.pos.distanceTo(q.pos) < 20)
      assert.equal(localOre.length, ['Kristallhain', 'Bohrfeld'].includes(q.name) ? 1 : 0)
      Object.assign(s, { x, y, z: z + 2, waypoint: q.id, oxygen: 10 })
      assert.equal(e.near()?.id, q.id)
      e.interact()
      assert.equal(s.waypoint, '')
      assert.equal(s.oxygen, 100)
      assert.ok(s.logs.includes(q.id))
      const before = structuredClone(s)
      e.interact()
      assert.deepEqual(s, before)
    }
    assert.equal(validate(JSON.parse(JSON.stringify(s))).logs.length, 24)
    Object.assign(s, { x: landLimit + 1, z: -landLimit - 1, y: 100 })
    e.move(0)
    assert.equal(s.x, landLimit)
    assert.equal(s.z, -landLimit)
    assert.equal(mapPercent(s.z), 0)
    assert.equal(mapPercent(s.x), 100)
    if (!p) {
      assert.ok(world.canBuild(sites[0].pos.x - 10, sites[0].pos.z + 13))
      assert.ok(!world.canBuild(landLimit, 0))
      assert.ok(world.canBuild(0, 6))
      assert.ok(!world.canBuild(-12, 6))
      world.room(0, 6, 0, 0, 0)
      assert.ok(!world.canBuild(0, 6))
      assert.ok(!world.solid(0, 8.7, 0))
      assert.ok(world.solid(2.5, 6, 0))
    }
    dispose(world.scene)
  }
})
test('Alle zwölf Höhlen sind begehbar, abgeschirmt und enthalten exklusive Rohstoffe', () => {
  for (const [p, sites] of caves.entries()) {
    const s = Object.assign(fresh(), { p, step: finalStep })
    const world = new World(s, settings)
    const e = Object.assign(Object.create(Engine.prototype), {
      s,
      world,
      tool: true,
      sound: { play() {} },
      notify() {},
      ui: { save() {} },
    })
    const ore = world.points.filter((q) => q.kind === 'ore')
    const surface = ore.filter((q) => !q.cave)
    assert.ok(surface.length < 120 && surface.length > 40, worlds[p].name)
    assert.ok(surface.every((q) => !caveOnly(q.name)))
    assert.equal(sites.length, 2)
    assert.equal(world.points.filter((q) => q.kind === 'cave').length, 2)
    if (p === 0) {
      const start = fresh()
      const nearby = surface.filter((q) => q.pos.length() < 80)
      for (const name of ['Eisen', 'Kupfer']) assert.ok(nearby.filter((q) => q.name === name).length >= 4)
      for (const id of ['power', 'polar']) {
        start.step = stepOf(id)
        start.x = 0
        start.z = 18
        const entrance = sites[0]
        assert.equal(taskTarget(start, world.points), entrance.id)
        start.x = entrance.x
        start.z = entrance.z + 1
        assert.equal(taskTarget(start, world.points), entrance.id + 'ore0')
        start.inv.Silizium = 3
        assert.equal(taskTarget(start, world.points), entrance.id)
        delete start.inv.Silizium
      }
    }
    for (const c of sites) {
      const deposits = ore.filter((q) => q.cave === c.id)
      assert.ok(deposits.length >= 2)
      assert.deepEqual(new Set(deposits.map((q) => q.name)), new Set(c.minerals))
      for (let d = -3; d <= c.length - 1; d += 0.5) {
        const x = centerAt(c, d),
          z = c.z + c.direction * d,
          y = world.ground(x, z)
        assert.ok(y > waterLevel[p], c.name)
        assert.ok(!world.solid(x, z, y), c.name + ' bei ' + d)
        if (d >= 0) {
          assert.equal(insideCave(p, x, z), c)
          assert.ok(world.solid(x + 9, z, y), c.name)
          assert.ok(!world.canBuild(x, z))
        }
      }
      assert.ok(world.solid(c.x, c.z + c.direction * (c.length + 1), c.y))
      world.update(new Vector3(c.x, c.y + 1.7, c.z - c.direction * 6), 0)
      assert.ok(deposits.every((q) => !q.mesh.visible))
      for (const q of deposits) {
        assert.ok(caveOnly(q.name))
        const { x, y, z } = q.pos
        assert.ok(!world.solid(x, z, y))
        assert.equal(insideCave(p, x, z), c)
        const cam = new Vector3(x, y + 1.7, z)
        Object.assign(s, { x, y, z })
        world.update(cam, 0)
        assert.equal(world.rain.visible, false)
        assert.equal(e.near()?.id, q.id)
        const before = s.inv[q.name] ?? 0
        e.interact()
        assert.equal(s.inv[q.name], before + 2)
        assert.equal(q.mesh.visible, false)
        const until = s.clock + regrowth(q.name)
        assert.equal(validate(structuredClone(s)).taken[q.id], until)
        s.clock = until - 1
        world.update(cam, 0)
        assert.ok(!q.mesh.visible)
        s.clock++
        world.update(cam, 0)
        assert.ok(q.mesh.visible)
      }
    }
    dispose(world.scene)
  }
})
test('Kampagne von der Notlandung über alle sechs Welten bis zur Entscheidung', () => {
  const s = fresh()
  const e = Object.create(Engine.prototype)
  let panel = -1
  Object.assign(e, {
    s,
    ui: {
      save() {},
      close() {},
      open(i) {
        panel = i
      },
    },
    sound: { play() {} },
    notify() {},
    refreshGun() {},
    world: { room() {} },
    cancelBuild() {},
    build: 0,
    turn: 0,
    tool: false,
    valid: true,
    ghost: { position: { x: 0, z: 6 } },
  })
  const stage = (id) => assert.equal(story[s.step].id, id)
  const interact = (id, kind = 'contact', name = '', index = 0) => {
    panel = -1
    e.near = () => ({ kind, id, name, index, mesh: { visible: true } })
    e.interact()
  }
  const talk = (id, choice = 0, kind = 'contact') => {
    const before = s.step
    s.waypoint = 'other'
    interact(id, kind)
    assert.ok(e.encounter, story[s.step].id)
    assert.equal(panel, -1, id)
    assert.equal(s.step, before)
    assert.ok(e.encounter.script.lines.length >= 3)
    while (!e.encounter.last) e.encounter.key('Space')
    if (choice) {
      e.encounter.key('Space')
      assert.equal(s.step, before)
      e.encounter.key('Digit' + choice)
    }
    e.encounter.key('Space')
    if (id === 'site' && story[s.step].id === 'radar' && choice === 2)
      while (e.encounter) e.encounter.key('Space')
    while (e.encounter?.assembly) {
      const a = e.encounter.assembly
      assert.equal(s.step, before)
      const index = a.index
      a.move(a.target.x - a.x, a.target.y - a.y)
      e.updateAssembly(1, new Set(['KeyE']))
      assert.equal(a.index, index)
      while (!a.ready) e.encounter.key('KeyR')
      e.updateAssembly(0.45, new Set(['KeyE']))
      assert.equal(s.step, before)
      e.updateAssembly(0.45, new Set(['KeyE']))
    }
    if (id === 'site' && choice === 1 && story[s.step].id === 'radar') return
    assert.equal(s.step, before + 1)
    assert.equal(s.waypoint, '')
    assert.equal(panel, -1)
  }
  const kill = (...ids) => {
    s.dead.push(...ids)
    e.checkObjective()
  }
  const travel = (p, mode = 'land') => {
    s.p = p
    s.mode = mode
  }
  stage('mara')
  interact('ship', 'ship')
  stage('mara')
  talk('mara')
  e.place()
  stage('raider')
  kill('0b')
  stage('liv')
  delete s.inv.Medikit
  interact('liv')
  assert.ok(e.encounter.html().includes('Medikit'))
  e.encounter.key('Space')
  assert.equal(panel, -1)
  add(s.inv, 'Medikit', 1)
  talk('liv')
  assert.ok(!s.inv.Medikit)
  talk('toma')
  stage('power')
  for (const id of [1, 3]) {
    for (const [k, n] of Object.entries(buildings[id][1])) add(s.inv, k, n)
    e.build = id
    e.place()
  }
  stage('toma')
  interact('toma')
  e.encounter.key('Space')
  stage('toma')
  add(s.inv, 'Elektronik', 1)
  interact('toma')
  while (!e.encounter.assembly) e.encounter.key('Space')
  e.closeEncounter()
  assert.equal(s.inv.Elektronik, 1)
  stage('toma')
  talk('toma')
  assert.ok(!s.inv.Elektronik)
  talk('juna')
  const camp = guards('0town4')
  kill(...camp.slice(0, 3))
  stage('camp')
  assert.equal(taskTarget(s, []), camp[3])
  interact('enno')
  e.encounter.key('Space')
  stage('camp')
  kill(camp[3])
  talk('enno')
  talk('juna', 2)
  assert.equal(maxHull(s), 140)
  assert.equal(maxShield(s), 35)
  add(s.inv, 'Kupfer', 1)
  talk('elio')
  stage('repair')
  assert.equal(story.slice(0, s.step).filter((m) => m.part).length, 3)
  talk('ship', 0, 'ship')
  stage('signal')
  talk('site', 0, 'site')
  stage('air')
  s.inv.Sauerstoff = 1
  assert.equal(e.checkObjective(), false)
  add(s.inv, 'Sauerstoff', 1)
  assert.ok(e.checkObjective())
  stage('hunter')
  travel(1)
  kill('1a')
  talk('sefa')
  assert.equal(s.inv.Sauerstoff, 1)
  kill(...guards('1town4'))
  talk('hadi')
  talk('site', 0, 'site')
  add(s.inv, 'Quarz', 1)
  talk('salia')
  talk('sarun')
  assert.equal(s.inv.Filter, 1)
  stage('song')
  travel(2)
  s.scans.push(2)
  e.checkObjective()
  talk('nima')
  add(s.inv, 'Leuchtkristall', 1)
  talk('yli')
  talk('site', 0, 'site')
  add(s.inv, 'Heilkraut', 2)
  talk('nima')
  stage('freight')
  travel(2, 'station')
  talk('exchange')
  assert.equal(s.inv.Titan, 2)
  assert.equal(s.inv.Fasern, 2)
  travel(0)
  stage('polar')
  assert.equal(e.checkObjective(), false)
  s.tech.push(1)
  e.checkObjective()
  travel(3)
  talk('edda')
  add(s.inv, 'Eisgas', 1)
  talk('edda')
  add(s.inv, 'Silizium', 1)
  talk('yrsa')
  stage('radar')
  talk('site', 1, 'site')
  stage('radar')
  talk('site', 2)
  stage('ice')
  assert.equal(e.checkObjective(), false)
  add(s.inv, 'Kryokristall', 2)
  assert.ok(e.checkObjective())
  travel(0)
  stage('heat')
  assert.equal(e.checkObjective(), false)
  s.tech.push(2)
  e.checkObjective()
  travel(4)
  kill(...guards('4town4'))
  talk('vika')
  add(s.inv, 'Wolfram', 2)
  talk('kord')
  interact('site', 'site')
  stage('reactor')
  add(s.inv, 'Thermalkristall', 1)
  talk('site', 0, 'site')
  assert.ok(!s.inv.Thermalkristall)
  talk('relay')
  stage('intercept')
  travel(5, 'space')
  kill('5space')
  travel(5)
  stage('warden')
  kill('warden')
  talk('liael')
  kill(...guards('5town4'))
  talk('orin')
  add(s.inv, 'Energiekern', 1)
  talk('nevi')
  talk('site', 3, 'site')
  stage('free')
  assert.equal(s.gun, 6)
  assert.ok(s.rep[2] > s.rep[1])
  assert.deepEqual(validate(structuredClone(s)), s)
})

test('Alte numerische Ziele bleiben trotz längerer Kapitel erhalten', () => {
  for (const [step, id] of [
    [0, 'mara'],
    [5, 'bench'],
    [11, 'repair'],
    [18, 'song'],
    [23, 'radar'],
    [27, 'reactor'],
    [29, 'warden'],
    [31, 'free'],
  ]) {
    const state = validate({ ...fresh(), step, v: 2, waypoint: 'old' })
    assert.equal(story[state.step].id, id)
    assert.equal(state.waypoint, '')
    assert.equal(state.v, 3)
    assert.deepEqual(validate(structuredClone(state)), state)
  }
})

test('Ausrüstung im Rucksack, Atmosphären und Spielstände der ersten Kampagne', () => {
  const s = fresh()
  for (const p of [1, 3, 4, 5]) assert.ok(environment(s, p).air)
  for (const p of [0, 2]) assert.ok(!environment(s, p).air)
  assert.ok(!environment(s, 2).ready)
  assert.ok(!environment(s, 3).ready)
  assert.ok(!environment(s, 4).ready)
  s.tech.push(1, 2)
  assert.ok(environment(s, 3).ready)
  delete s.inv.Sauerstoff
  s.cargo.Sauerstoff = 10
  assert.ok(!environment(s, 3).ready)
  for (let step = 0; step <= 10; step++) {
    const old = { ...fresh(), v: 1, step, p: step < 8 ? 4 : 5, mode: 'space' }
    delete old.pact
    const next = validate(old)
    assert.equal(next.v, 3)
    if (step < 7) assert.equal(next.p, 0)
    if (step === 10) assert.equal(next.step, finalStep)
    assert.deepEqual(validate(structuredClone(next)), next)
  }
})
