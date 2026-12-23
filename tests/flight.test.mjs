import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { ships, worlds } from '../src/data.ts'
import { Engine } from '../src/engine.ts'
import { FlightView } from '../src/flight.ts'
import { parkShip } from '../src/landing-field.ts'
import { PadShot } from '../src/manoeuvre.ts'
import { fresh, settings } from '../src/state.ts'
import { starRadius } from '../src/system.ts'
import { height } from '../src/terrain.ts'
import { World, dispose } from '../src/world.ts'

const silent = { play() {} }

test('Start, Anflug und Überspringen lassen alle acht Schiffe unbeschädigt am Liegeplatz zurück', () => {
  for (const [ship, [name]] of ships.entries()) {
    const world = new World(Object.assign(fresh(), { ship }), settings, true)
    parkShip(world)
    const model = world.playerShip
    const pos = model.position.clone(),
      rotation = model.quaternion.clone()
    const gear = model.getObjectByName('gear'),
      ramp = model.getObjectByName('ramp')
    const parts = model.children.length,
      objects = world.scene.children.length
    for (const departing of [true, false]) {
      const shot = new PadShot(world)
      let height = -1
      for (const t of [0, 0.2, 0.45, 0.7, 1]) {
        shot.pose(t, 16 / 9, false, departing, silent)
        const y = model.position.y - pos.y
        if (height >= 0) assert.ok(departing ? y > height : y < height, name)
        height = y
        if (t === 0 || t === 1) {
          const grounded = departing ? t === 0 : t === 1
          assert.equal(model.position.equals(pos), grounded, name)
          assert.equal(gear.visible, grounded)
          assert.equal(ramp.visible, grounded)
        }
      }
      shot.pose(0.49, 16 / 9, true, departing, silent)
      shot.close()
      assert.ok(model.position.equals(pos) && model.quaternion.equals(rotation))
      assert.ok(gear.visible && ramp.visible && gear.position.y === 0 && ramp.rotation.x === 0)
      assert.equal(model.children.length, parts)
      assert.equal(world.scene.children.length, objects)
    }
    dispose(world.scene)
  }
})

test('Die Start- und Landekamera bleibt auf allen sechs Planeten über dem Gelände', () => {
  for (const [ship, [name]] of ships.entries()) {
    const world = new World(Object.assign(fresh(), { ship }), settings, true)
    parkShip(world)
    const shot = new PadShot(world)
    for (const aspect of [16 / 9, 1, 9 / 16])
      for (const departing of [true, false])
        for (let i = 0; i <= 20; i++) {
          shot.pose(i / 20, aspect, false, departing, silent)
          for (const [p, planet] of worlds.entries()) {
            const pos = shot.camera.position
            assert.ok(pos.y > height(pos.x, pos.z, p), planet.name + ' / ' + name)
          }
        }
    shot.close()
    dispose(world.scene)
  }
})

test('Die Aussenkamera zeigt jeden Rumpf unter dem Fadenkreuz und verändert den Flugkurs nicht', () => {
  const pilot = new T.PerspectiveCamera(74, 16 / 9, 0.35, 32000)
  pilot.position.set(200, 200, 10000)
  pilot.rotation.set(0.34, 0.55, 0, 'YXZ')
  const pos = pilot.position.clone(),
    rotation = pilot.quaternion.clone()
  for (const [id, [name]] of ships.entries()) {
    const view = new FlightView(id)
    for (const [aspect, fov] of [
      [16 / 9, 74],
      [4 / 3, 100],
      [9 / 16, 41],
    ]) {
      pilot.fov = fov
      pilot.aspect = aspect
      view.update(pilot, new T.Vector3(), 1, 0.016, true)
      view.body.updateMatrixWorld()
      assert.ok(view.body.visible && view.body.position.equals(pos))
      const bounds = new T.Box3(),
        point = new T.Vector3()
      view.body.traverseVisible((o) => {
        if (!o.isMesh || o.material.isShaderMaterial) return
        const vertices = o.geometry.attributes.position
        for (let i = 0; i < vertices.count; i++)
          bounds.expandByPoint(
            point.fromBufferAttribute(vertices, i).applyMatrix4(o.matrixWorld).project(view.camera),
          )
      })
      assert.ok(
        !bounds.isEmpty() &&
          bounds.min.x > -0.95 &&
          bounds.max.x < 0.95 &&
          bounds.min.y > -0.91 &&
          bounds.max.y < 0,
        name,
      )
    }
    view.update(pilot, new T.Vector3(), 1, 0.016, false)
    assert.ok(!view.body.visible && pilot.position.equals(pos) && pilot.quaternion.equals(rotation))
    dispose(view.body)
  }
})

test('Auch mit dem Heck zum Stern bleibt die Verfolgerkamera ausserhalb der Oberfläche', () => {
  const pilot = new T.PerspectiveCamera(74, 16 / 9, 0.35, 32000)
  pilot.position.z = -starRadius - 25
  const view = new FlightView(7)
  view.update(pilot, new T.Vector3(), 1, 0.016, true)
  assert.ok(view.camera.position.z > pilot.position.z && view.camera.position.length() > starRadius + 2)
  assert.ok(view.body.scale.x > 0 && view.body.scale.x < 1)
  dispose(view.body)
})

test('Bordwaffen treffen im Fadenkreuz der Aussenansicht und feuern vom Schiff aus', () => {
  const cam = new T.PerspectiveCamera(74, 16 / 9, 0.35, 32000)
  cam.position.z = 10000
  const flightView = new FlightView(7)
  flightView.update(cam, new T.Vector3(), 1, 0.016, true)
  const sight = flightView.camera
  const pos = sight.getWorldDirection(new T.Vector3()).multiplyScalar(180).add(sight.position)
  const target = { kind: 'fighter', pos, hp: 100 }
  let beam
  const e = Object.assign(Object.create(Engine.prototype), {
    s: Object.assign(fresh(), { mode: 'space', ship: 7 }),
    cam,
    flightView,
    sound: silent,
    build: -1,
    world: { enemies: [target], clear: () => true },
    beam: (a, b) => {
      beam = [a, b]
    },
  })
  e.shoot()
  assert.ok(target.hp < 100)
  assert.ok(beam[0].equals(flightView.muzzle()) && beam[1].equals(pos))
  dispose(flightView.body)
})
