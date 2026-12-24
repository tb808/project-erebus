import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3 } from 'three'
import { ships, worlds } from '../src/data.ts'
import { Engine } from '../src/engine.ts'
import { apron, landing, onApron, deckLevel } from '../src/landing.ts'
import { parkShip } from '../src/landing-field.ts'
import { fresh, settings } from '../src/state.ts'
import { finalStep } from '../src/story.ts'
import { waterLevel } from '../src/terrain.ts'
import { World, dispose } from '../src/world.ts'

function checkAccess(world) {
  const s = world.s,
    { spawn, x, door } = landing(s)
  const e = Object.assign(Object.create(Engine.prototype), { world, s })
  Object.assign(s, spawn)
  assert.equal(e.near()?.id, 'ship')
  for (let i = 0; i <= 10; i++) {
    const px = spawn.x + ((x - spawn.x) * i) / 10,
      pz = spawn.z + ((door - spawn.z) * i) / 10
    assert.ok(!world.solid(px, pz, 0), 'Zugang ' + px + ' / ' + pz)
  }
}
test('Die ausgefahrenen Grossschiffe passen einschliesslich Heckrampe aufs Feld', () => {
  for (let ship = 4; ship < ships.length; ship++) {
    const s = Object.assign(fresh(), { ship, step: finalStep })
    const world = new World(s, settings, true)
    parkShip(world)
    const model = world.scene.getObjectByName(ships[ship][0])
    const bounds = new Box3().setFromObject(model, true)
    for (const point of [bounds.min, bounds.max]) assert.ok(onApron(point.x, point.z, -3), model.name)
    assert.ok(bounds.min.y > -0.1 && bounds.min.y < deckLevel + 0.03)
    checkAccess(world)
    dispose(world.scene)
  }
})
test('Alle sechs Planeten haben eine ebene, freie Landefläche und einen begehbaren Rundweg um die Leviathan', () => {
  for (const [p, { name }] of worlds.entries()) {
    const s = Object.assign(fresh(), { ship: 8, p, step: finalStep, fleet: [0, 8] })
    const world = new World(s, settings)
    checkAccess(world)
    assert.ok(!landing(s).lift)
    const { x, z, w, d } = apron
    const points = world.points.filter((q) => q.id !== 'ship' && onApron(q.pos.x, q.pos.z))
    assert.deepEqual(
      points.map((q) => q.id),
      [],
      name,
    )
    for (const b of world.terrainBlocks.values()) {
      assert.ok(!b.some((o) => Math.abs(o.x - x) <= w / 2 + o.w && Math.abs(o.z - z) <= d / 2 + o.d), name)
    }
    for (let i = -w / 2; i <= w / 2; i++)
      for (let j = -d / 2; j <= d / 2; j++) {
        const h = world.ground(x + i, z + j)
        assert.ok(h === 0 && h > waterLevel[p], name + ' ' + i + ' / ' + j)
        if (Math.abs(i) >= w / 2 - 2 || Math.abs(j) >= d / 2 - 2)
          assert.ok(!world.solid(x + i, z + j, deckLevel), name + ' Rundweg ' + i + ' / ' + j)
      }
    assert.equal(world.points.filter((q) => q.kind === 'ore' && /^\dfield\d+$/.test(q.id)).length, 36, name)
    dispose(world.scene)
  }
})
test('Das Feld bleibt schon für die Startfähre reserviert und alte Kolonien behalten den Lift', () => {
  const s = fresh()
  const world = new World(s, settings, true)
  parkShip(world)
  for (const [x, z] of [
    [0, 60],
    [-12, 18],
    [-30, 72],
    [12, 36],
    [-6, 90],
  ])
    assert.ok(!world.canBuild(x, z))
  assert.ok(world.canBuild(0, 6))
  dispose(world.scene)
  Object.assign(s, { ship: 7, step: finalStep, base: [{ x: -12, z: 54, id: 7, turn: 0, on: true }] })
  const old = new World(s, settings, true)
  parkShip(old)
  old.room(-12, 54, 7, 0, 0)
  assert.ok(landing(s).lift)
  assert.ok(old.scene.getObjectByName(ships[7][0]).position.y > 11)
  assert.ok(old.points.some((q) => q.id === 'base0'))
  checkAccess(old)
  dispose(old.scene)
})
