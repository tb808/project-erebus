import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, grid, pay, add, tickBase, advance, mag, unlock, limit, settings } from '../src/state.ts'
import { buildings, worlds } from '../src/data.ts'
import { World, dispose } from '../src/world.ts'
import { validate } from '../src/save.ts'
import { Engine } from '../src/engine.ts'
import { PerspectiveCamera, Vector3 } from 'three'

test('Treffer, Sichtlinie, Munitionsverbrauch und Bossbelohnung', () => {
  const s = fresh()
  s.step = 8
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
  assert.equal(s.step, 9)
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
  assert.equal(s.warehouse.Eisen, 2)
})
test('Ausrüstung, Modifikationen und Fortschritt bleiben beim Speichern erhalten', () => {
  const s = fresh()
  unlock(s, 2)
  s.mods.push('2m')
  s.tech.push(0)
  assert.equal(mag(s), 45)
  assert.equal(limit(s), 85)
  for (let i = 0; i < 10; i++) advance(s)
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
    const world = new World(s, { ...settings, density: 0 })
    assert.equal(world.points.find((q) => q.id === 'site').name, w.site)
    assert.ok(!world.solid(0, -69, world.ground(0, -69)))
    assert.ok(world.points.some((q) => q.name === w.ore[0]))
    if (!p) {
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
test('Kampagne von der Notlandung über alle sechs Welten bis zur Entscheidung', () => {
  const s = fresh()
  const e = Object.create(Engine.prototype)
  let panel = -1
  Object.assign(e, {
    s,
    ui: {
      save() {},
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
    tool: false,
    valid: true,
    ghost: { position: { x: 0, z: 6 } },
  })
  const interact = (kind, name = '', index = 0) => {
    e.near = () => ({ kind, id: kind, name, index, mesh: { visible: true } })
    e.interact()
  }
  e.place()
  assert.equal(s.step, 1)
  interact('ore', 'Eisen')
  interact('ore', 'Kupfer', 1)
  assert.equal(s.step, 2)
  interact('ship')
  assert.equal(s.step, 3)
  interact('site')
  s.p = 1
  interact('site')
  assert.equal(s.step, 4)
  s.dead.push('1a')
  interact('site')
  s.p = 2
  interact('site')
  assert.equal(s.step, 5)
  s.scans.push(2)
  interact('site')
  s.p = 3
  interact('site')
  s.p = 4
  interact('site')
  assert.equal(s.step, 7)
  add(s.inv, 'Thermalkristall', 1)
  interact('site')
  assert.equal(s.step, 8)
  s.p = 5
  s.dead.push('warden')
  e.next()
  interact('site')
  assert.equal(panel, 15)
  e.finish(2)
  assert.equal(s.step, 10)
  assert.equal(s.gun, 6)
  assert.ok(s.rep[2] > s.rep[1])
})
