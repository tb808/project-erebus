import {
  contracts,
  localContracts,
  stageOf,
  actionId,
  remaining,
  phase,
  paid,
  returning,
} from '../src/contracts.ts'
import { waterLevel } from '../src/terrain.ts'
import { surfaceMap } from '../src/surface-map.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Vector3 } from 'three'
import { fresh, settings, advance, add } from '../src/state.ts'
import { Engine } from '../src/engine.ts'
import { World, dispose } from '../src/world.ts'
import { scriptFor } from '../src/dialogue.ts'
import { Instrument } from '../src/instruments.ts'
import { story, originalStory, stepOf, access, finalStep } from '../src/story.ts'
import { validate } from '../src/save.ts'
import { follow, forces, escortReady } from '../src/operations.ts'
import { Cinema, pendingFilm, filmIds, transcript } from '../src/cinema.ts'
import { taskTarget } from '../src/campaign.ts'
import { placeShip, planets } from '../src/system.ts'

function engine(s, world) {
  return Object.assign(Object.create(Engine.prototype), {
    s,
    world,
    cam: new PerspectiveCamera(),
    speed: new Vector3(),
    ui: { save() {} },
    sound: { play() {} },
    notify() {},
    refreshGun() {},
    beam() {},
  })
}
function respond(e, n) {
  for (let i = 0; i < 30 && e.encounter; i++) {
    const a = e.encounter.assembly
    const dial = e.encounter.instrument
    if (dial) {
      if (dial.kind === 'N') {
        for (let j = 0; j < 5; j++) if (dial.goal & (1 << j)) e.encounter.key('Digit' + (j + 1))
      } else {
        for (let j = 0; j < dial.goal % 6; j++) e.encounter.key('KeyD')
        for (let j = 0; j < Math.floor(dial.goal / 6); j++) e.encounter.key('KeyW')
      }
      assert.ok(dial.aligned)
      e.encounter.key('Space')
    } else if (a) {
      a.move(a.target.x - a.x, a.target.y - a.y)
      while (a.turn !== a.target.turn) e.encounter.key('KeyR')
      e.updateAssembly(1, new Set(['KeyE']))
    } else {
      if (n) e.encounter.key('Digit' + n)
      e.encounter.key('Space')
    }
  }
  assert.ok(!e.encounter)
}

test('Durchlauf aller Ziele mit echten Kontakten, Montagen, Bedingungen und Speicherwechseln', () => {
  const s = fresh(),
    e = engine(s)
  const worlds = new Map()
  const errors = []
  const films = []
  for (const [index, m] of story.entries()) {
    assert.equal(index, s.step, m.id)
    assert.ok(s.step >= access[m.planet])
    if (m.id === 'free') break
    s.p = m.planet
    s.mode = m.orbit ? 'space' : 'land'
    const key = s.mode + s.p
    if (!worlds.has(key)) worlds.set(key, new World(s, { ...settings, density: 15 }))
    e.world = worlds.get(key)
    const w = e.world
    if (m.orbit) placeShip(s, planets[s.p])
    w.update(e.cam.position, 0)
    const id = pendingFilm(s)
    if (id) {
      const c = new Cinema(w, id)
      films.push(id)
      for (const [, , , , , , actor] of c.shots)
        if (actor) {
          const model = w.points.find((q) => q.id === actor)?.mesh ?? w.scene.getObjectByName(actor)
          assert.ok(model?.visible, id + ' needs ' + actor)
        }
      for (let shot = 0; shot < c.shots.length; shot++) {
        if (shot) c.key('Enter')
        assert.equal(c.tick(0.35, e.cam, e.sound, {}), false)
        assert.equal(c.index, shot)
        assert.ok(e.cam.position.toArray().every(Number.isFinite))
      }
      c.key('KeyP')
      const frozen = c.time
      c.tick(1, e.cam, e.sound, {})
      assert.equal(c.time, frozen)
      c.key('ArrowLeft')
      c.tick(0, e.cam, e.sound, {})
      assert.equal(c.index, c.shots.length - 2)
      if (id === 'mara') c.key('Space')
      assert.ok(c.tick(id === 'mara' ? 0 : 18, e.cam, e.sound, {}))
      assert.equal(pendingFilm(s), '')
      assert.equal(index, s.step)
    }
    assert.equal(e.checkObjective(), false, m.id)
    if (m.traces)
      for (const [x, z] of m.traces) {
        s.x = x
        s.z = z
        s.y = w.ground(x, z)
        e.pulse()
        assert.ok(e.encounter, m.id)
        respond(e, 0)
      }
    if (m.parley) {
      s.x = m.parley[0]
      s.z = m.parley[1]
      s.y = w.ground(s.x, s.z)
      e.holster = true
      e.interact()
      respond(e, 1)
      assert.equal(s.decisions.pit, 1)
      assert.equal(w.theatre.retiring.length, 5)
      const ira = w.theatre.retiring[0]
      w.theatre.tick(0.1, () => {})
      assert.ok(ira.pos.x < m.parley[0])
      assert.ok(w.theatre.retiring.every((q) => q.mesh.visible))
    } else if (m.defeat) {
      for (const id of m.defeat) {
        const enemy = w.enemies.find((q) => q.id === id)
        assert.ok(enemy, id)
        if (m.battle && w.solid(enemy.pos.x, enemy.pos.z, enemy.pos.y)) errors.push(id + ' spawn blocked')
        enemy.hp = 0
        enemy.mesh.visible = false
        s.dead.push(id)
      }
    } else if (m.build !== undefined)
      s.base.push({ id: m.build, x: 21 + s.step * 7, z: 15, on: true, turn: 0 })
    else if (m.craft) s.crafted.push(m.craft)
    else if (m.scan) s.scans.push(s.p)
    else if (m.collect) Object.assign(s.inv, m.collect)
    else if (m.prepare) {
      s.inv.Sauerstoff = 3
      if (m.prepare > 1) s.tech.push(m.prepare - 2)
    } else {
      const q = w.points.find((q) => q.id === m.target)
      assert.ok(q?.mesh.visible, m.id)
      if (m.escort) {
        const [x, z] = m.escort
        s.x = x
        s.z = z
        assert.equal(escortReady(s), false)
        for (let i = 0; i < 4000 && !escortReady(s); i++) {
          const dx = q.pos.x - s.x,
            dz = q.pos.z - s.z,
            d = Math.hypot(dx, dz)
          if (d > 0.2) {
            s.x += (0.2 * dx) / d
            s.z += (0.2 * dz) / d
          }
          follow(s, 0.05)
          if (i === 42) assert.deepEqual(validate(structuredClone(s)), s)
        }
        assert.ok(escortReady(s), m.id)
      }
      let found = false
      for (let r = 0; r <= 2.5 && !found; r += 0.5)
        for (let i = 0; i < 12; i++) {
          s.x = q.pos.x + Math.cos(i * 0.524) * r
          s.z = q.pos.z + Math.sin(i * 0.524) * r
          s.y = m.orbit ? q.pos.y : w.ground(s.x, s.z)
          if ((m.orbit || !w.solid(s.x, s.z, s.y)) && e.near()?.id === q.id) {
            found = true
            break
          }
        }
      assert.ok(found, m.id + ' unreachable')
      if (m.cost) for (const [k, n] of Object.entries(m.cost)) add(s.inv, k, n)
      assert.equal(taskTarget(s, w.points), q.id, m.id)
      e.interact()
      assert.ok(e.encounter, m.id)
      if (m.answer) {
        respond(e, m.answer === 1 ? 2 : 1)
        assert.equal(s.step, index)
        e.interact()
      }
      respond(e, m.answer ?? 1)
    }
    if (!m.target && !m.parley) assert.ok(e.checkObjective(), m.id)
    assert.equal(s.step, index + 1, m.id)
    assert.deepEqual(validate(JSON.parse(JSON.stringify(s))), s, m.id)
  }
  assert.deepEqual(errors, [])
  assert.equal(films.length, 30)
  assert.deepEqual(new Set(films), new Set(filmIds))
  assert.equal(finalStep, 480)
  assert.equal(s.ending, 0)
  assert.equal(s.step, finalStep)
  assert.equal(advance(s), 0)
  assert.ok(forces(s).includes('Sarun'))
  for (const w of worlds.values()) dispose(w.scene)
})
test('24 Spezialaufträge mit vier Kartenregionen, Wellen und einmaligen Prämien', () => {
  assert.equal(contracts.length, 24)
  assert.equal(new Set(contracts.map((c) => c.client)).size, 24)
  assert.equal(new Set(contracts.map((c) => c.title)).size, 24)
  const legacy = fresh()
  delete legacy.contracts
  assert.deepEqual(validate(legacy).contracts, Array(24).fill(0))
  const invalid = fresh()
  invalid.contracts[1] = 99
  assert.throws(() => validate(invalid))
  for (let p = 0; p < 6; p++) {
    const s = Object.assign(fresh(), { p, step: finalStep, ending: 1 })
    const w = new World(s, settings)
    const e = engine(s, w)
    const visit = (q) => {
      const { x, y, z } = q.pos
      assert.ok(y > waterLevel[p] && !w.solid(x, z, y), q.id + ' blocked')
      Object.assign(s, { x, y, z })
      e.cam.position.set(x, y + 1.7, z)
      w.update(e.cam.position, 0)
      assert.equal(e.near()?.id, q.id, q.id)
    }
    const people = w.points.filter((q) => q.kind === 'client')
    assert.equal(people.length, 4)
    assert.equal(new Set(people.map((q) => [Math.sign(q.pos.x), Math.sign(q.pos.z)].join())).size, 4)
    assert.ok(people.every((q) => Math.min(Math.abs(q.pos.x), Math.abs(q.pos.z)) > 400))
    const map = surfaceMap({
      e,
      btn: (label, cb, disabled, css) => '<button class="' + css + '">' + label + '</button>',
    })
    assert.equal(map.match(/map-marker special/g)?.length, 4)
    for (const c of localContracts(p)) {
      assert.ok(c.reward >= 500 && c.reward <= 1000)
      assert.ok(c.enemies >= 9)
      const client = people.find((q) => q.id === c.id)
      visit(client)
      const cash = s.credits
      e.interact()
      respond(e, 2)
      assert.equal(phase(s, c), 0)
      e.interact()
      respond(e, 1)
      assert.equal(phase(s, c), 1)
      assert.equal(s.waypoint, c.id)
      const killed = []
      for (const wave of c.stages) {
        assert.equal(stageOf(s, c), wave)
        const spot = w.points.find((q) => q.id === actionId(s, c))
        visit(spot)
        e.interact()
        assert.equal(stageOf(s, c), wave)
        assert.equal(remaining(s, c).length, wave.guards.length)
        for (const id of wave.guards) {
          assert.equal(taskTarget(s, w.points), id)
          const enemy = w.enemies.find((q) => q.id === id)
          const { x, z } = enemy.pos
          assert.ok(!w.solid(x, z, w.ground(x, z)) && w.ground(x, z) > waterLevel[p], id)
          assert.ok(enemy.hp > 0)
          s.dead.push(id)
          killed.push(id)
          enemy.hp = 0
          enemy.mesh.visible = false
        }
        assert.equal(taskTarget(s, w.points), spot.id)
        if (wave.action === 'scan') e.pulse()
        else {
          e.interact()
          if (wave.fit) {
            assert.ok(e.encounter?.assembly)
            e.closeEncounter()
            assert.equal(stageOf(s, c), wave)
            e.interact()
          }
          respond(e, 0)
        }
        assert.ok(!spot.mesh.visible)
        assert.equal(s.credits, cash)
        assert.equal(s.step, finalStep)
      }
      assert.equal(killed.length, c.enemies)
      assert.ok(returning(s, c))
      assert.equal(taskTarget(s, w.points), c.id)
      visit(client)
      e.interact()
      e.closeEncounter()
      assert.equal(s.credits, cash)
      e.interact()
      respond(e, 0)
      assert.ok(paid(s, c))
      e.interact()
      respond(e, 0)
      assert.equal(s.credits, cash + c.reward)
      assert.ok(paid(validate(structuredClone(s)), c))
    }
    dispose(w.scene)
  }
})

test('Einsatz nach Laden fortsetzen, Hauptziel und andere Aufträge unabhängig verfolgen', () => {
  const s = Object.assign(fresh(), { step: stepOf('shelter') })
  const [c, d] = localContracts(0)
  s.contracts[c.index] = 2
  s.contracts[d.index] = 1
  s.waypoint = c.id
  const ids = stageOf(s, c).guards
  s.dead.push(...c.stages[0].guards, ids[0])
  const restored = validate(JSON.parse(JSON.stringify(s)))
  const w = new World(restored, { ...settings, density: 0 })
  assert.equal(taskTarget(restored, w.points), ids[1])
  assert.ok(!w.enemies.some((q) => s.dead.includes(q.id)))
  assert.ok(w.points.some((q) => q.id === actionId(s, c)))
  restored.waypoint = d.id
  assert.equal(taskTarget(restored, w.points), d.stages[0].guards[0])
  restored.waypoint = ''
  assert.ok(!taskTarget(restored, w.points).startsWith('contract'))
  assert.deepEqual(restored.contracts, s.contracts)
  // Engage a restored guard with the same hit detection and AI as in live play.
  const e = engine(restored, w)
  const guard = w.enemies.find((q) => q.id === ids[1])
  guard.pos.set(c.area.x, w.ground(c.area.x, c.area.z + 9) + (guard.kind === 'drone' ? 2 : 0), c.area.z + 9)
  e.cam.position.set(guard.pos.x, w.ground(guard.pos.x, guard.pos.z) + 1.7, guard.pos.z + 3)
  let fire = 0
  e.beam = () => fire++
  guard.cool = 0
  e.ai(guard, 0.05)
  assert.equal(fire, 1)
  e.cam.lookAt(guard.pos.clone().add(new Vector3(0, guard.kind === 'pirate' ? 1.15 : 0, 0)))
  e.build = -1
  e.aim = true
  guard.hp = 1
  const before = restored.credits
  e.shoot()
  assert.equal(restored.credits, before + 45)
  assert.ok(restored.dead.includes(guard.id))
  assert.equal(phase(restored, c), 2)
  assert.equal(restored.step, stepOf('shelter'))
  dispose(w.scene)
})

test('Drei Tore, vier Schlachten und begehbare Hallen auf Erebus', () => {
  const s = Object.assign(fresh(), { p: 5, step: stepOf('gate') })
  const w = new World(s, { ...settings, density: 0 })
  const battle = engine(s, w)
  for (const [id, count, open] of [
    ['yard', 40, 1],
    ['flank', 40, 1],
    ['inner', 44, 2],
    ['last', 48, 3],
  ]) {
    s.step = stepOf(id)
    s.battle = {}
    const [x, z] = story[s.step].battle
    s.x = x
    s.z = z + 17
    battle.cam.position.set(x, 1.7, z + 17)
    w.theatre.sync()
    const a = w.theatre.assault
    assert.ok(a.allies.length > 30)
    assert.equal(a.foes.length, count)
    assert.equal(w.enemies.filter((e) => e.mesh.userData.platoon).length, count)
    const actors = [...a.foes, ...a.allies]
    assert.equal(new Set(actors.map((q) => q.pos.toArray().join(','))).size, actors.length)
    assert.ok(actors.every((q) => !w.solid(q.pos.x, q.pos.z, 0) && w.ground(q.pos.x, q.pos.z) === 0))
    for (const [i, [gx, gz]] of [
      [-192, 34],
      [-222, -68],
      [-222, -150],
    ].entries()) {
      assert.equal(w.solid(gx, gz, 0), i >= open)
      assert.equal(w.clear(new Vector3(gx, 1.5, gz - 6), new Vector3(gx, 1.5, gz + 6)), i < open)
      assert.ok(w.solid(gx + 10, gz, 0))
    }
    const alliesFired = new Set()
    let hostile = 0
    const shot = new Set()
    battle.beam = () => hostile++
    for (let i = 0; i < 62; i++) {
      s.clock += 0.05
      w.theatre.tick(0.05, (from) => {
        const shooter = a.allies.find((q) => q.pos.x === from.x && q.pos.z === from.z)
        alliesFired.add(shooter.id)
      })
      for (const e of a.foes) {
        const prev = hostile
        battle.ai(e, 0.05)
        if (prev !== hostile) shot.add(e.id)
      }
    }
    assert.ok(alliesFired.size > 30 && shot.size > 30, id + ' fired ' + alliesFired.size + ' / ' + shot.size)
    assert.ok(a.foes.some((e) => e.hp < e.max))
    assert.ok(a.allies.some((q) => q.mesh.userData.hp < 100))
  }
  for (const id of ['supply', 'guns', 'copy', 'codes', 'archive']) {
    const [x, z] = story[stepOf(id)].at
    for (let j = 0; j < 17; j++) assert.ok(!w.solid(x, z + j, 0), id + ' entrance ' + j)
  }
  dispose(w.scene)
})

test('Sicherung, Kampf, Gebietskontrolle und Allianzen am letzten Tor', () => {
  const s = Object.assign(fresh(), {
    p: 5,
    step: stepOf('gate'),
    x: -192,
    z: 37,
    decisions: { liv: 1, inquiry: 1, sarun: 1, recruit: 2 },
  })
  let w = new World(s, { ...settings, density: 0 })
  assert.ok(w.solid(-192, 34, 0))
  const e = engine(s, w)
  e.interact()
  respond(e, 0)
  assert.equal(s.step, stepOf('yard'))
  assert.ok(!w.solid(-192, 34, 0))
  s.z = 30
  const team = w.theatre.guards
  const first = team[0].pos.clone()
  assert.ok(team.some((q) => q.name === 'Sarun') && team.some((q) => q.name === 'Liv'))
  let shots = 0
  for (let i = 0; i < 22; i++) w.theatre.tick(0.05, () => shots++)
  assert.ok(shots > 0)
  assert.ok(team[0].pos.distanceTo(first) > 0)
  const save = validate(structuredClone(s))
  const damaged = w.enemies.find((q) => q.id.startsWith('yardunit') && q.hp > 0 && q.hp < q.max)
  assert.ok(damaged)
  dispose(w.scene)
  w = new World(save, { ...settings, density: 0 })
  assert.equal(w.enemies.find((q) => q.id === damaged.id).hp, damaged.hp)
  assert.ok(!w.solid(-192, 34, 0))
  assert.ok(w.solid(-222, -68, 0))
  assert.ok(w.solid(-222, -150, 0))
  assert.ok(!w.solid(-244, -12, 0))
  assert.ok(w.solid(-244, -22, 0))
  // Combat after a reload uses the original firing, hit and AI methods.
  const battle = engine(save, w)
  battle.cam.position.set(-192, 1.7, 30)
  battle.build = -1
  battle.aim = true
  const front = w.enemies.find((a) => a.id === 'yardunit2')
  battle.cam.lookAt(front.pos.clone().add(new Vector3(0, 1.15, 0)))
  const hp = front.hp
  battle.shoot()
  assert.ok(front.hp < hp)
  assert.equal(save.mags[0], 11)
  let incoming = 0
  battle.beam = () => {
    incoming++
  }
  front.cool = 0
  battle.ai(front, 0.05)
  assert.ok(incoming > 0)
  assert.equal(save.step, stepOf('yard'))
  s.decisions = { sarun: 2, inquiry: 2, liv: 2 }
  assert.ok(!forces(s).some((n) => ['Sarun', 'Talwacht', 'Liv'].includes(n)))
  dispose(w.scene)
})
test('Version 3 behält Fortschritt, Ausrüstung, Credits und Entscheidungen ohne zweite Belohnung', () => {
  for (const [index, target] of [
    [0, 'mara'],
    [13, 'repair'],
    [22, 'sarun'],
    [27, 'lyr'],
    [35, 'heat'],
    [48, 'free'],
  ]) {
    const old = Object.assign(fresh(), { step: index, v: 3, pact: 2, credits: 234, ship: 1, fleet: [0, 1] })
    for (const key of ['decisions', 'seen', 'trail', 'crafted', 'battle', 'aid']) delete old[key]
    const s = validate(old)
    assert.equal(story[s.step].id, target)
    assert.equal(s.pact, 2)
    assert.equal(s.credits, 234)
    assert.equal(s.ship, 1)
    assert.deepEqual(validate(structuredClone(s)), s)
  }
})

test('Montageabbruch, dauerhafte Reparaturen, Schadensstufen und Wiederaufbau', () => {
  const s = fresh()
  s.step = stepOf('regulator')
  s.inv.Elektronik = 1
  const w = new World(s, { ...settings, density: 0 })
  const e = engine(s, w)
  const visible = (name) => w.scene.getObjectByName(name).visible
  s.x = -14.6
  s.z = 5
  w.update(e.cam.position, 0)
  assert.ok(visible('regulatorOffline') && !visible('regulatorOnline'))
  e.interact()
  while (e.encounter && !e.encounter.assembly) e.encounter.key('Space')
  assert.ok(e.encounter.assembly)
  e.closeEncounter()
  assert.equal(s.inv.Elektronik, 1)
  assert.equal(s.step, stepOf('regulator'))
  e.interact()
  respond(e, 0)
  assert.ok(!s.inv.Elektronik && visible('regulatorOnline'))
  assert.ok(visible('driveOffline') && visible('repairOffline'))
  s.step = stepOf('breach')
  w.theatre.sync()
  assert.ok(visible('driveOnline') && visible('repairOffline'))
  assert.ok(visible('damageroof') && visible('damagewater'))
  s.step = stepOf('roof')
  w.theatre.sync()
  assert.ok(visible('damageroof') && !visible('damagewater'))
  s.step = stepOf('air')
  w.theatre.sync()
  assert.ok(!visible('damageroof') && visible('Talwacht') && visible('repairOnline'))
  dispose(w.scene)
  s.step = finalStep
  s.ending = 1
  const reloaded = validate(structuredClone(s))
  const restored = new World(reloaded, { ...settings, density: 0 })
  assert.ok(!restored.scene.getObjectByName('damageroof').visible)
  assert.ok(restored.scene.getObjectByName('repairOnline').visible)
  assert.ok(restored.scene.getObjectByName('Talwacht').visible)
  reloaded.x = 4
  reloaded.z = 10
  reloaded.inv.Platten = 6
  const home = engine(reloaded, restored)
  const credits = reloaded.credits
  for (let i = 0; i < 4; i++) home.interact()
  assert.equal(reloaded.aid[0], 3)
  assert.equal(reloaded.credits, credits + 1440)
  dispose(restored.scene)
})
test('Eskorte wartet bei Trennung und bleibt nach erneuter Annäherung erreichbar', () => {
  const s = fresh()
  s.step = stepOf('convoy')
  s.x = 170
  s.z = -150
  assert.equal(follow(s, 1), false)
  assert.equal(taskTarget(s, []), 'escort0')
  assert.ok(!escortReady(s))
  const restored = validate(structuredClone(s))
  restored.x = 38
  restored.z = 5
  assert.ok(follow(restored, 0.25))
  assert.ok(restored.trail[0].x > 34)
  assert.throws(() => validate({ ...restored, decisions: { sarun: 1 } }))
  assert.throws(() => validate({ ...restored, trail: [{ x: Infinity, z: 0 }] }))
})

test('Alle Schlussentscheidungen bleiben nach der Rückkehr einmalig', () => {
  for (const j of [0, 1, 2]) {
    const s = Object.assign(fresh(), { p: 5, step: stepOf('archive') })
    const e = engine(s, {})
    const cash = s.credits
    e.finish(j)
    assert.equal(story[s.step].id, 'home')
    assert.equal(s.ending, j)
    assert.equal(s.guns.includes(6), j === 2)
    assert.equal(s.credits, cash + story[stepOf('archive')].credits + (j === 1 ? 3000 : 0))
    const saved = validate(structuredClone(s))
    e.finish(j)
    assert.deepEqual(s, saved)
  }
})

test('Version 4 bleibt bei jedem bisherigen Auftrag und zahlt keine Prämien doppelt', () => {
  for (const [step, m] of originalStory.entries()) {
    const old = {
      ...fresh(),
      v: 4,
      step,
      mode: 'land',
      credits: 1234,
      seen: step ? ['mara'] : [],
      dead: ['guard0'],
      decisions: step > originalStory.findIndex((m) => m.id === 'liv') ? { liv: 2 } : {},
    }
    const next = validate(structuredClone(old))
    assert.equal(story[next.step].id, m.id)
    assert.deepEqual(next, { ...old, v: 5, step: stepOf(m.id) })
    assert.deepEqual(validate(structuredClone(next)), next)
  }
  assert.throws(() => validate({ ...fresh(), v: 4, step: originalStory.length }))
})

test('Neue Entscheidungen haben eine spätere Antwort und beide Dialogvarianten sind lesbar', () => {
  const s = fresh()
  const choices = story.filter((m) => m.field && m.options && !m.answer)
  assert.equal(choices.length, 29)
  const read = (m) => [
    ...scriptFor(s, 'Bordlog', m).lines,
    ...(filmIds.includes(m.id) ? transcript(s, m.id) : []),
  ]
  for (const m of choices) {
    const changed = story.slice(stepOf(m.id) + 1).some((next) => {
      s.decisions[m.id] = 1
      const first = read(next)
      s.decisions[m.id] = 2
      return JSON.stringify(first) !== JSON.stringify(read(next))
    })
    assert.ok(changed, m.id)
  }
  for (const option of [1, 2]) {
    for (const m of choices) s.decisions[m.id] = option
    for (const m of story)
      for (const l of read(m)) {
        assert.ok(l.speaker && l.text && !/[~§>]/.test(l.text), m.id + JSON.stringify(l))
      }
  }
})

test('Alle Funk- und Leitungsrätsel starten ungelöst und bleiben lösbar', () => {
  for (const m of story) {
    const script = scriptFor(fresh(), 'Bordlog', m)
    if (!script.instrument) continue
    const dial = new Instrument(script.instrument, script.seed)
    assert.ok(!dial.aligned, m.id)
    if (dial.kind === 'N') {
      for (const n of [3, 2, 1, 5, 2, 4]) dial.key('Digit' + n)
      for (let i = 0; !dial.aligned && i < 5; i++) dial.key('Digit' + (32 - Math.clz32(dial.remaining)))
    } else {
      for (let i = 0; i < dial.goal % 6; i++) dial.key('KeyD')
      for (let i = 0; i < Math.floor(dial.goal / 6); i++) dial.key('KeyW')
    }
    assert.ok(dial.key('Space'), m.id)
  }
})

test('Liv kommt zu Fuss an und der Stoffwal erscheint erst nach der Übergabe', () => {
  const s = fresh(),
    w = new World(s, { ...settings, density: 15 }),
    camera = new Vector3()
  const pilot = (id) => w.points.find((q) => q.id === id)
  const toy = w.scene.getObjectByName('Stoffwal')
  w.update(camera, 0)
  assert.ok(!toy.visible && !pilot('liv').mesh.visible)
  s.step = stepOf('carry')
  w.update(camera, 0)
  const home = pilot('livHome')
  assert.ok(!home.mesh.visible && !pilot('liv').mesh.visible)
  const handoff = new Vector3(-2, w.ground(-2, 14), 14)
  w.theatre.crew[0].pos.copy(handoff)
  advance(s)
  w.update(camera, 0)
  assert.ok(home.mesh.visible && home.pos.equals(handoff))
  w.theatre.tick(0.2, () => {})
  assert.ok(home.pos.x > handoff.x && home.pos.distanceTo(handoff) < 1)
  assert.ok(!toy.visible)
  s.step = stepOf('carry_4')
  w.update(camera, 0)
  assert.ok(toy.visible && home.mesh.visible)
  dispose(w.scene)
})
