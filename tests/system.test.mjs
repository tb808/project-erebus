import test from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Vector3 } from 'three'
import { fresh, settings, buyShip, selectShip, maxHull, dayLength } from '../src/state.ts'
import { ships } from '../src/data.ts'
import { berths, gallery } from '../src/showroom.ts'
import { decks, equipment, boardingZ, leviathan, stairs, upperFloor } from '../src/decks.ts'
import { Engine } from '../src/engine.ts'
import { World, dispose } from '../src/world.ts'
import { validate } from '../src/save.ts'
import { access, finalStep, stepOf } from '../src/story.ts'
import { locked } from '../src/system.ts'
import { stationHull } from '../src/station-hull.ts'
import { wings } from '../src/station-layout.ts'
import { merchants, marketBuy, availableStock, stockLimit, shipmentInterval } from '../src/market.ts'
import { surfaceOres, caveOnly } from '../src/geology.ts'
import { stores, hall } from '../src/meridian.ts'
import { elevators, requests, venues, requestInfo, eat, wear, lookPrice } from '../src/promenade.ts'
import { taskTarget } from '../src/campaign.ts'
import { destinations, planets, meridian, placeShip, position, starRadius } from '../src/system.ts'

function pilot() {
  const s = Object.assign(fresh(), { step: finalStep, mode: 'space' })
  placeShip(s, planets[0])
  return Object.assign(Object.create(Engine.prototype), {
    s,
    world: new World(s, settings),
    cam: new PerspectiveCamera(),
    speed: new Vector3(),
    energy: 100,
    notify() {},
    sound: { play() {} },
    ui: {
      save() {},
      showShip(id) {
        this.selectedShip = id
      },
      open(id) {
        this.menu = id
      },
      kit: { openWeapon() {} },
    },
    rebuild() {
      dispose(this.world.scene)
      this.world = new World(this.s, settings)
      this.auto = false
    },
  })
}

test('Alle 42 Flugrouten sind im selben Raum ohne Sprung und ohne Kollision erreichbar', () => {
  const e = pilot()
  assert.equal(e.world.points.filter((q) => q.kind === 'planet').length, 6)
  assert.equal(e.world.enemies.length, 6)
  for (const body of destinations)
    for (const goal of destinations) {
      if (body === goal) continue
      assert.ok(body.center.distanceTo(goal.center) > body.range + goal.range)
      placeShip(e.s, body)
      assert.equal(e.near().id, body.id)
      e.setCourse(goal)
      for (let i = 0; i < 1000 && e.auto; i++) {
        e.move(0.062)
        const pos = position(e.s)
        assert.ok(pos.length() > starRadius)
        for (const q of destinations) assert.ok(pos.distanceTo(q.center) > q.radius + 25.01)
      }
      assert.equal(e.auto, false, body.name + ' → ' + goal.name)
      assert.equal(e.near()?.id, goal.id)
      if (goal !== meridian) assert.equal(e.s.p, goal.index)
    }
  dispose(e.world.scene)
})

test('Andocken, Stationsplan, alle Ladentheken und Rückflug', () => {
  const e = pilot()
  placeShip(e.s, meridian)
  assert.equal(e.canTrade(), false)
  e.interact()
  assert.equal(e.s.mode, 'station')
  assert.equal(validate(JSON.parse(JSON.stringify(e.s))).mode, 'station')
  assert.equal(e.world.enemies.length, 0)
  assert.equal(e.s.z, hall.entry)
  for (const shop of stores) {
    const point = e.world.points.find((q) => q.id === shop.id)
    const side = Math.sign(point.pos.x)
    for (let z = hall.entry; z > point.pos.z; z -= 0.2) assert.equal(e.world.solid(side * 4, z, 0), false)
    for (let x = 4; x <= 6.6; x += 0.2) assert.equal(e.world.solid(side * x, point.pos.z, 0), false)
    Object.assign(e.s, { x: side * 6.6, z: point.pos.z })
    assert.equal(e.canTrade(), true)
    e.interact()
    assert.equal(e.ui.menu, shop.id === 'workshop' ? 2 : shop.id === 'yard' ? 8 : 10)
    assert.equal(e.world.solid(side * 8, point.pos.z, 0), true)
  }
  e.rescue(false)
  assert.equal(e.s.mode, 'station')
  assert.equal(e.near()?.kind, 'launch')
  for (e.s.z = hall.entry; e.s.z < hall.launch; e.s.z += 0.25) assert.equal(e.world.solid(0, e.s.z, 0), false)
  e.interact()
  assert.equal(e.s.mode, 'space')
  assert.equal(e.near().id, 'dock')
  dispose(e.world.scene)
})

test('Meridian · Beide Aufzüge und alle Ziele auf Deck 02 sind zu Fuss erreichbar', () => {
  const e = pilot()
  placeShip(e.s, meridian)
  e.interact()
  const use = (id, x, z) => {
    assert.equal(e.world.solid(x, z, 0), false, id)
    Object.assign(e.s, { x, z })
    assert.equal(e.near()?.id, id)
    e.interact()
  }
  const [south, north] = elevators
  use(south.id, south.x + 2, south.z)
  assert.ok(e.s.upper)
  assert.equal(e.near().id, south.id)
  assert.ok(!e.world.solid(e.s.x, e.s.z, 0))
  const s = e.s
  const paths = new Set()
  const queue = [[0, 49]]
  const seen = new Set()
  for (const [x, z] of queue) {
    if (Math.abs(x) > 39 || Math.abs(z) > 55) continue
    const key = x + ':' + z
    if (seen.has(key)) continue
    seen.add(key)
    if (e.world.solid(x, z, 0)) continue
    for (const p of e.world.points) if (Math.hypot(x - p.pos.x, z - p.pos.z) < 2.5) paths.add(p.id)
    queue.push([x + 1, z], [x - 1, z], [x, z + 1], [x, z - 1])
  }
  for (const p of e.world.points) assert.ok(paths.has(p.id), p.name)
  for (const v of venues) {
    use(v.id, v.x - 2 * Math.sign(v.x), v.z)
    assert.equal(e.ui.menu, v.menu.length ? 26 : 27)
  }
  const press = (...keys) => keys.forEach((key) => e.encounter.key(key))
  for (const [i, job] of requests.entries()) {
    const speak = () => use(job.id, job.x - 2 * Math.sign(job.x), job.z)
    const { credits, xp, hp } = s
    speak()
    press('Space', 'Digit2', 'Space')
    assert.equal(s.errands[i], 0)
    speak()
    press('Space', 'Digit1', 'Space')
    for (const id of job.steps) {
      assert.equal(taskTarget(s, e.world.points), id)
      const p = e.world.points.find((q) => q.id === id)
      use(id, p.pos.x - 2 * Math.sign(p.pos.x), p.pos.z)
      if (job.id === 'remy' && id === 'cooler') {
        const assembly = e.encounter.assembly
        assert.equal(taskTarget(s, e.world.points), id)
        Object.assign(assembly, assembly.target)
        e.updateAssembly(1, new Set(['KeyE']))
      }
    }
    assert.ok(requestInfo(s, i).ready)
    assert.equal(taskTarget(s, e.world.points), job.id)
    assert.equal(s.credits, credits)
    assert.equal(s.hp, hp)
    speak()
    press('Space')
    assert.ok(requestInfo(s, i).paid)
    speak()
    press('Space')
    assert.equal(s.credits, credits + job.reward)
    assert.equal(s.xp, xp + 75)
    assert.deepEqual(validate(structuredClone(s)), s)
  }
  use(north.id, 0, north.upperZ + 2)
  assert.equal(e.s.upper, false)
  assert.equal(e.near().id, north.id)
  assert.ok(!e.world.solid(e.s.x, e.s.z, 0))
  assert.deepEqual(e.s.errands, s.errands)
  dispose(e.world.scene)
})

test('Alle Gerichte heilen sofort, maximal auf 100 und nur bei ausreichendem Guthaben', () => {
  for (const [i, venue] of venues.entries())
    for (const [j, [, hp, price]] of venue.menu.entries()) {
      const s = fresh()
      s.credits = price - 1
      s.hp = 1
      assert.equal(eat(s, i, j), 0)
      assert.equal(s.hp, 1)
      s.credits = price * 3
      assert.equal(eat(s, i, j), Math.min(99, hp))
      s.hp = 99.5
      assert.equal(eat(s, i, j), 0.5)
      assert.equal(s.hp, 100)
      assert.equal(eat(s, i, j), 0)
      assert.equal(s.credits, price)
    }
})

test('Atelier · gemischte Teile nur einmal kaufen, alte Spielstände übernehmen', () => {
  const s = fresh()
  const old = structuredClone(s)
  for (const key of ['upper', 'errands', 'look', 'collection']) delete old[key]
  assert.deepEqual(validate(old), s)
  const look = [4, 1, 6, 7]
  const price = lookPrice(s, look)
  s.credits = price - 1
  assert.equal(wear(s, look), false)
  assert.deepEqual(s.collection, [])
  s.credits = price
  assert.ok(wear(s, look))
  assert.equal(s.credits, 0)
  assert.ok(wear(s, [0, 0, 0, 0]))
  assert.equal(lookPrice(s, look), 0)
  assert.ok(wear(s, look))
  assert.deepEqual(validate(JSON.parse(JSON.stringify(s))).look, look)
  assert.throws(() => validate({ ...s, look: [7, 0, 0, 0] }))
  assert.throws(() => validate({ ...s, collection: [] }))
  assert.throws(() => validate({ ...s, upper: true }))
  assert.throws(() => validate({ ...s, errands: [5, 0, 0, 0] }))
})

test('Alle Ausstellungsschiffe lassen sich umrunden, besichtigen und ohne Start wieder verlassen', () => {
  const e = pilot()
  placeShip(e.s, meridian)
  e.interact()
  assert.equal(berths.length, ships.length)
  const clear = (x, z) => assert.ok(!e.world.solid(x, z, 0), x + ' / ' + z)
  for (let z = hall.entry; z > gallery.north + 2; z -= 0.25) clear(4, z)
  for (const { id, side, x, z, ramp, desk, name } of berths) {
    // Follow the outer aisle past the terminals, then behind the ramp.
    const { bow, wing, d } = decks[id]
    const across = id < 4 ? 11.5 : bow + 4
    const along = id < 4 ? 11.5 : wing + 3
    for (let i = -across; i <= across; i += 0.25) {
      clear(x + i, z - along)
      clear(x + i, z + along)
    }
    for (let i = -along; i <= along; i += 0.25) {
      clear(x - across, z + i)
      clear(x + across, z + i)
    }
    clear(ramp, z)
    assert.ok(e.world.solid(x, z, 0))
    Object.assign(e.s, { x: desk, z: z + 6.5 })
    assert.equal(e.near().kind, 'display')
    e.interact()
    assert.equal(e.ui.selectedShip, id)
    Object.assign(e.s, { x: ramp, z })
    assert.equal(e.near().name, name)
    assert.equal(e.near().kind, 'ramp')
    const before = structuredClone(e.s)
    e.interact()
    assert.equal(e.s.tour, id)
    assert.deepEqual(validate(structuredClone(e.s)), e.s)
    assert.ok(!e.world.points.some((p) => ['pilot', 'exit', 'launch', 'cargo'].includes(p.kind)))
    assert.equal(e.s.z, boardingZ(id))
    assert.ok(!e.world.points.some((q) => q.kind === 'facility'))
    for (let i = -d + 2.05; i <= d - 1; i += 0.25) clear(0, i)
    e.s.z = -d + 2.1
    e.interact()
    assert.equal(e.near().kind, 'catalog')
    assert.equal(e.ui.selectedShip, id)
    e.s.z = d - 1.14
    e.interact()
    assert.equal(e.s.tour, -1)
    assert.equal(e.s.z, z)
    assert.equal(e.s.x, ramp)
    assert.equal(e.s.yaw, (side * Math.PI) / 2)
    for (const k of ['step', 'p', 'credits', 'ship', 'hull', 'fleet', 'cargo', 'inv'])
      assert.deepEqual(e.s[k], before[k])
  }
  Object.assign(e.s, { x: 0, z: -65 })
  assert.equal(e.near().kind, 'broker')
  e.interact()
  assert.equal(e.ui.selectedShip, e.s.ship)
  dispose(e.world.scene)
})

test('Alle Bordgeräte sind auf fremden Planeten vom Mittelgang aus erreichbar', () => {
  const e = pilot()
  for (const [id, deck] of decks.entries()) {
    Object.assign(e.s, {
      p: 3,
      ship: id,
      mode: 'cabin',
      fleet: [0, id],
      x: 0,
      y: 0,
      z: boardingZ(id),
      waypoint: '',
    })
    e.rebuild()
    for (const [key, x, z] of deck.rooms) {
      const [label, menu] = equipment[key]
      const dest = Math.sign(x) * Math.max(0, Math.abs(x) - 1.65)
      for (let i = 0; i <= 32; i++)
        assert.ok(!e.world.solid((dest * i) / 32, z, 0), ships[id][0] + ' ' + label)
      e.s.x = dest
      e.s.z = z
      assert.equal(e.near()?.name, label, ships[id][0])
      e.interact()
      assert.equal(e.ui.menu, menu)
      assert.equal(validate(structuredClone(e.s)).ship, id)
    }
    Object.assign(e.s, { x: 0, z: -deck.d + 2.2 })
    assert.equal(e.near()?.kind, 'pilot')
    e.s.z = deck.d - 1.1
    assert.equal(e.near()?.kind, 'exit')
  }
  dispose(e.world.scene)
})

test('Schiffskauf und aktiver Wechsel sind getrennt und beachten Preis und Fracht', () => {
  const s = fresh()
  assert.ok(!buyShip(s, 2))
  assert.ok(!selectShip(s, 2))
  s.credits = ships[2][4] + 7
  assert.ok(buyShip(s, 2))
  assert.equal(s.credits, 7)
  assert.ok(!buyShip(s, 2))
  assert.equal(s.ship, 0)
  assert.ok(selectShip(s, 2))
  assert.equal(s.hull, maxHull(s))
  s.cargo.Eisen = 145
  assert.ok(!selectShip(s, 0))
  assert.equal(s.ship, 2)
  const old = { ...s }
  delete old.tour
  assert.equal(validate(old).tour, -1)
  assert.throws(() => validate({ ...s, tour: 0 }))
  assert.throws(() => validate({ ...s, mode: 'station', step: finalStep, tour: ships.length }))
})

test('Alle Routen öffnen stufenweise und gelten für Anflug, Sprung, Landung und freien Flug', () => {
  const e = pilot()
  for (const [i, body] of planets.entries()) {
    if (!i) continue
    e.s.step = access[i] - 1
    e.s.p = 0
    for (const other of planets) assert.equal(locked(e.s, other.index), other.index >= i)
    e.setCourse(body)
    assert.ok(!e.auto)
    e.travel('space', i)
    assert.equal(e.s.p, 0)
    placeShip(e.s, body)
    e.interact()
    assert.equal(e.s.mode, 'space')
    e.move(0.062)
    assert.ok(position(e.s).distanceTo(body.center) > body.range)
    assert.equal(e.s.p, 0)
    e.s.step++
    assert.ok(!locked(e.s, i))
  }
  dispose(e.world.scene)
})

test('Bei der Blockade bleibt die Landung gesperrt und die Rettung bringt dich nach Aether', () => {
  const e = pilot()
  e.s.step = stepOf('intercept')
  e.s.p = 5
  placeShip(e.s, planets[5])
  e.interact()
  assert.equal(e.s.mode, 'space')
  e.s.hp = e.s.hull = 0
  e.rescue(true)
  assert.equal(e.s.p, 0)
  assert.equal(e.s.mode, 'land')
  assert.equal(e.s.step, stepOf('intercept'))
  assert.equal(e.s.hull, 100)
  assert.equal(e.s.hp, 100)
  dispose(e.world.scene)
})

test('E landet nur im Zielorbit und wahrt die Archivsperre beim freien Flug', () => {
  const e = pilot()
  e.s.step = stepOf('song')
  e.s.y = 3300
  e.interact()
  assert.equal(e.s.mode, 'space')
  placeShip(e.s, planets[5])
  e.interact()
  assert.equal(e.s.mode, 'space')
  placeShip(e.s, planets[2])
  e.interact()
  assert.equal(e.s.mode, 'land')
  assert.equal(e.s.p, 2)
  assert.ok(e.s.visited.includes(2))
  dispose(e.world.scene)
})

test('Leviathan IX übertrifft die alte Flotte, die bisherigen Kaufpreise sind halbiert', () => {
  const flagship = ships[leviathan]
  const older = ships.slice(0, leviathan)
  assert.deepEqual(
    older.map((ship) => ship[4] * 2),
    [0, 3800, 5500, 8000, 6400, 8900, 12500, 16900],
  )
  for (const n of [1, 2, 3]) assert.ok(older.every((ship) => ship[n] < flagship[n]))
  for (const side of ['bow', 'wing', 'd'])
    assert.ok(decks.slice(0, leviathan).every((deck) => decks[leviathan][side] >= 3 * deck[side]))
  const s = fresh()
  s.credits = flagship[4]
  assert.ok(buyShip(s, leviathan))
  assert.ok(selectShip(s, leviathan))
  assert.equal(s.credits, 0)
  assert.equal(s.hull, flagship[3])
})

test('Drei Treppen, beide Decks und die kostenlose Kantine der Leviathan sind begehbar', () => {
  const e = pilot(),
    s = e.s
  Object.assign(s, {
    mode: 'cabin',
    ship: leviathan,
    fleet: [0, leviathan],
    credits: 0,
    hp: 4,
    y: 0,
    x: 0,
    z: boardingZ(leviathan),
  })
  e.rebuild()
  const walk = (x, z) => {
    assert.ok(!e.world.solid(x, z, s.y), [x, s.y, z].join(' / '))
    const floor = e.world.floor(x, z, s.y)
    assert.ok(Math.abs(floor - s.y) <= 0.26)
    Object.assign(s, { x, y: floor, z })
  }
  for (const z of stairs.centers) {
    for (const step of [0.1, 0.496]) {
      for (const direction of [-1, 1]) {
        const start = z - direction * (stairs.run / 2 + 1)
        for (let i = 0; i <= stairs.run + 2; i += step) walk(stairs.x, start + direction * i)
        assert.equal(s.y, direction === -1 ? upperFloor : 0)
        assert.equal(validate(structuredClone(s)).y, s.y)
        assert.ok(e.world.solid(stairs.x + stairs.width / 2, z, s.y))
      }
    }
  }
  s.y = upperFloor
  for (let z = -69; z <= 70; z += 0.25) walk(0, z)
  for (let x = 0; x >= -6.5; x -= 0.25) walk(x, 43.4)
  assert.ok(e.world.scene.getObjectByName('Bordkoch Nilo'))
  const counter = e.near()
  assert.equal(counter.id, 'galley')
  e.interact()
  assert.equal(e.ui.menu, 26)
  for (const [i, heal] of [25, 60, 100].entries()) {
    s.hp = 4
    assert.equal(eat(s, counter.index, i), Math.min(96, heal))
    assert.equal(s.credits, 0)
  }
  s.y = 0
  assert.notEqual(e.near()?.id, 'galley')
  s.y = upperFloor
  walk(-4, 27)
  const before = s.clock
  assert.equal(e.near().kind, 'bunk')
  e.interact()
  assert.equal(s.clock, before + dayLength(s.p) / 3)
  walk(-6.7, -17.6)
  assert.equal(e.near().id, 'observatory')
  walk(0, -69)
  assert.equal(e.near().id, 'bridge')
  dispose(e.world.scene)
})

test('Meridian · Alle Anbauten liegen innerhalb des Flugschutzbereichs', () => {
  const hull = stationHull()
  hull.updateMatrixWorld(true)
  const v = new Vector3()
  let farthest = 0
  hull.traverse((mesh) => {
    if (!mesh.isMesh) return
    const a = mesh.geometry.attributes.position
    for (let i = 0; i < a.count; i++)
      farthest = Math.max(farthest, v.fromBufferAttribute(a, i).applyMatrix4(mesh.matrixWorld).length())
  })
  assert.ok(farthest > meridian.radius * 0.86 && farthest < meridian.radius, String(farthest))
  dispose(hull)
})

test('Meridian · Vom Basar durch beide Marktgänge bis zu Händlern, Giesserei und Fracht', () => {
  const e = pilot()
  placeShip(e.s, meridian)
  e.interact()
  const walk = (x, z) => {
    const from = e.s
    const steps = Math.ceil(Math.hypot(x - from.x, z - from.z) * 5)
    for (let j = 1; j <= steps; j++) {
      const u = from.x + ((x - from.x) * j) / steps,
        v = from.z + ((z - from.z) * j) / steps
      assert.ok(!e.world.solid(u, v, 0), [u, v].join(', '))
    }
    Object.assign(from, { x, z })
  }
  const use = (id, menu) => {
    assert.equal(e.near()?.id, id)
    e.ui.menu = -1
    e.interact()
    assert.equal(e.ui.menu, menu)
  }
  walk(4, hall.entry)
  walk(4, wings.passage)
  for (const s of [-1, 1]) {
    assert.equal(e.world.solid(s * 14.86, 0, 0), true)
    for (const { id, x, z } of merchants.filter((m) => Math.sign(m.x) === s)) {
      walk(x, wings.passage)
      walk(x, z - 2.3)
      assert.equal(e.canTrade(), true)
      use(id, 10)
      walk(x, wings.passage)
    }
    walk(s * 41, wings.passage)
    walk(s * 41, -6)
    walk(s * 52, -6)
    walk(s * 52, -1.6)
    use(s < 0 ? 'foundry' : 'freightDesk', s < 0 ? 21 : 19)
    walk(s * 52, -6)
    walk(s * 41, -6)
    walk(s * 41, wings.passage)
  }
  dispose(e.world.scene)
})

test('Meridian · Begrenztes Lager, Import älterer Spielstände und Nachschub', () => {
  const s = Object.assign(fresh(), {
    mode: 'station',
    step: finalStep,
    credits: 10000,
    clock: shipmentInterval - 1,
  })
  delete s.marketSales
  delete s.shipment
  validate(s)
  for (const key of [...surfaceOres.flat(), ...[...merchants, ...stores].flatMap((m) => m.items)])
    assert.ok(availableStock(s, key) > 0, key)
  assert.ok(!Object.keys(stockLimit).some(caveOnly))
  assert.equal(marketBuy(s, 'Silizium'), false)
  for (let i = 0; i < stockLimit.Wolfram; i++) assert.equal(marketBuy(s, 'Wolfram'), true)
  const loaded = validate(JSON.parse(JSON.stringify(s)))
  assert.equal(availableStock(loaded, 'Wolfram'), 0)
  assert.equal(marketBuy(loaded, 'Wolfram'), false)
  assert.equal(loaded.credits, s.credits)
  assert.equal(loaded.inv.Wolfram, 3)
  loaded.clock++
  assert.equal(availableStock(loaded, 'Wolfram'), 3)
  assert.equal(marketBuy(loaded, 'Munition'), true)
  assert.equal(loaded.inv.Munition, s.inv.Munition + 30)
  assert.equal(availableStock(loaded, 'Munition'), stockLimit.Munition - 1)
  assert.equal(availableStock(loaded, 'Wolfram'), 3)
  assert.throws(() => validate({ ...loaded, marketSales: { Wolfram: 4 } }))
  for (const overrides of [{ credits: 0 }, { inv: { Eisen: 90 } }, { mode: 'land' }, { tour: 1 }]) {
    const copy = { ...structuredClone(loaded), ...overrides }
    const before = structuredClone(copy)
    assert.equal(marketBuy(copy, 'Kupfer'), false)
    assert.deepEqual(copy, before)
  }
})
