import test from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Vector3 } from 'three'
import { fresh, settings, buyShip, selectShip, maxHull } from '../src/state.ts'
import { ships } from '../src/data.ts'
import { berths, gallery } from '../src/showroom.ts'
import { decks, equipment, boardingZ } from '../src/decks.ts'
import { Engine } from '../src/engine.ts'
import { World, dispose } from '../src/world.ts'
import { validate } from '../src/save.ts'
import { access, finalStep, stepOf } from '../src/story.ts'
import { locked } from '../src/system.ts'
import { stores, hall } from '../src/meridian.ts'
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
