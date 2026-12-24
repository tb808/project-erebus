import { stationHull } from './station-hull.ts'
import * as T from 'three'
import { Parts, black, dark, gray, white, blue, nameplate } from './models.ts'
import { person, pose } from './characters.ts'
import { pilot } from './inspection.ts'
import { elevators, promenade, requests, venues, stations } from './promenade.ts'
import type { World } from './world.ts'

const half = Math.PI / 2,
  gold = 0xffc36a,
  mint = 0x65ffca,
  wood = 0x965538
const sides = [-1, 1]

export function lifts(world: World) {
  const up = world.s.upper
  for (const [i, lift] of elevators.entries()) {
    const x = up ? 0 : lift.x,
      z = up ? lift.upperZ : lift.z
    const m = new Parts()
    m.box(black, 0, 3, -1.8, 4.7, 6, 3.5)
    for (const j of sides) {
      m.box(gray, j * 0.82, 1.65, 0, 1.61, 3.3, 0.15)
      m.box(dark, j * 1.92, 2.1, 0, 0.55, 4.2, 0.52)
      m.glow(mint, j * 1.7, 1.65, 0.28, 0.09, 3.3, 0.06)
      for (const y of [1.2, 1.83])
        m.beam(mint, [0.66 * j, y, 0.1], [0, y + (up ? -0.49 : 0.49), 0.1], 0.065, true)
    }
    m.glow(mint, 0, 3.34, 0.12, 3.4, 0.07, 0.09)
    m.box(black, 0, 4.05, 0, 4.8, 1.1, 0.5)
    const obj = m.done()
    nameplate(obj, up ? '01  /  Basar' : '02  /  Promenade', mint, 4.7, 0.91, 4.04, 0.27, false)
    obj.position.set(x, 0, z)
    obj.rotation.y = up ? (z < 0 ? 0 : Math.PI) : -Math.sign(x) * half
    world.scene.add(obj)
    if (up) world.block(x, z + Math.sign(z) * 1.64, 4.7, 3.8, 6)
    else world.block(x + Math.sign(x) * 1.64, z, 3.8, 4.7, 6)
    world.point(lift.id, 'Lift ' + lift.name + ' · Deck 0' + (up ? 1 : 2), x, z, new T.Group(), 'deckLift', i)
  }
}

function pavilion(world: World, index: number) {
  const { x, z, name, color, id } = venues[index]
  const side = Math.sign(x)
  const m = new Parts()
  // Local +Z faces the aisle. Walk through the colonnade up to the bar.
  m.box(black, 0, 2.7, -5, 17, 5.4, 0.55)
  m.box(dark, 0, 0.52, -0.82, 13, 1.04, 1.54)
  m.box(wood, 0, 1.03, -0.82, 13.3, 0.14, 1.72)
  for (let k = -20; k <= 20; k++) m.box(wood, k * 0.31, 0.5, -0.035, 0.12, 0.95, 0.06)
  m.glow(color, 0, 0.87, 0.01, 13, 0.08, 0.04)
  m.box(black, 0, 5, 0.2, 17.8, 0.58, 11.5)
  for (let k = -10; k <= 10; k++) m.box(wood, k * 0.84, 4.67, 0.2, 0.24, 0.28, 11.45)
  for (const j of sides) {
    m.box(dark, j * 8.2, 2.44, 0.16, 0.5, 4.88, 10.5)
    m.glow(color, j * 8.2, 2.4, 5.44, 0.18, 4.8, 0.08)
    world.block(x - 0.16 * side, z + j * 8.2, 10.5, 0.5, 5)
    for (let k = 0; k < 3; k++) {
      const a = j * (2 + k * 1.69)
      m.tube(black, a, 4, 2.3, 0.024, 1.5)
      m.ball(color, a, 3.19, 2.3, 0.32, 0.49, 0.32, true)
      m.tube(gold, a, 2.76, 2.3, 0.22, 0.08)
      m.box(wood, a, 1.72, -4.41, 1.72, 0.11, 0.72)
      for (let t = -1; t <= 1; t++)
        m.tube(t === 0 ? color : white, a + t * 0.42, 2.09, -4.48, 0.132, 0.65, 0, 0, 0.09)
    }
  }
  for (let i = -5; i <= 5; i++) m.glow(color, i * 1.6, 4.62, 5.93, 1.46, 0.084, 0.05)
  m.box(dark, 0, 5.8, 5.78, 14, 2, 0.52)
  m.glow(color, 0, 6.82, 5.78, 14, 0.07, 0.54)
  if (id === 'kebab') {
    for (const j of sides) {
      m.box(gray, 3 * j, 2.08, -1.39, 1.6, 2, 0.15)
      for (let k = -2; k <= 2; k++) m.glow(0xff5727, 3 * j + k * 0.29, 2.07, -1.28, 0.106, 1.65, 0.074)
      m.tube(gray, 3 * j, 2.18, -0.62, 0.044, 2.14)
      m.tube(gray, 3 * j, 1.15, -0.62, 0.58, 0.092)
      for (let k = 0; k < 19; k++)
        m.tube(
          [0x893d1e, 0xc5622b, 0xe79048][k % 3],
          3 * j,
          1.35 + k * 0.081,
          -0.62,
          0.24 + 0.013 * k,
          0.089,
          0,
          Math.sin(k) * 0.035,
        )
      m.ball(0xfb3a23, 3 * j, 2.94, -0.62, 0.143)
    }
  } else if (id === 'atelier') {
    for (const j of sides) {
      const form = pilot({ ...world.s, look: j === 1 ? [2, 2, 2, 1] : [4, 4, 4, 2] }, true)
      form.position.set(x - 0.85 * side, 1.21, z + j * side * 3.8)
      form.rotation.y = -side * half + j * 0.31
      form.scale.setScalar(1.44)
      world.scene.add(form)
      m.tube(black, j * 3.8, 1.154, -0.85, 1, 0.108)
      m.ring(color, j * 3.8, 1.22, -0.85, 0.94, 0.034, half, true)
    }
  } else
    for (const j of sides)
      for (let k = 0; k < 4; k++) {
        const a = j * (1.38 + k * 1.26)
        m.tube(white, a, 1.25, -0.52, 0.19, 0.3, 0, 0, 0.39, 24)
        m.tube(wood, a, 1.4, -0.52, 0.363, 0.017)
        for (let t = 0; t < 6; t++)
          m.ball(
            [0x55ac52, 0xf34426, 0xffcf68][t % 3],
            a + Math.sin(t) * 0.18,
            1.424,
            -0.52 + Math.cos(t) * 0.18,
            0.084,
          )
        if (id === 'noodle')
          for (const tilt of [0.26, 0.46]) m.tube(gold, a + 0.19, 1.63, -0.52, 0.018, 0.74, 0, -tilt)
        else
          for (let t = 0; t < 5; t++)
            m.ball(mint, a + Math.cos(t) * 0.21, 1.46, -0.52 + Math.sin(t) * 0.21, 0.095, 0.151, 0.077)
      }
  const shop = m.done()
  shop.traverse((o) => (o.castShadow = false))
  nameplate(shop, name, color, 13.84, 1.81, 5.8, 6.08, false)
  nameplate(
    shop,
    id === 'atelier' ? 'Ausrüstung  /  Kosmetik' : venues[index].menu.map((d) => d[0]).join('   •   '),
    color,
    7.5,
    0.55,
    3.51,
    -4.68,
    false,
  )
  const clerk = person(0, index, false, color)
  clerk.position.z = -2
  shop.add(clerk)
  shop.rotation.y = -side * half
  shop.position.set(x, 0, z)
  world.scene.add(shop)
  world.block(x + side * 2.64, z, 5.43, 16.4, 5)
  world.point(id, name, x, z, new T.Group(), id === 'atelier' ? 'atelier' : 'diner', index)
  const lamp = new T.PointLight(color, 52, 12)
  lamp.position.set(x - 3 * side, 3.9, z)
  world.scene.add(lamp)
  return clerk
}

function tree(m: Parts, x: number, z: number, size: number) {
  const bark = 0x643b37
  m.tube(bark, x, 2 * size, z, 0.56 * size, 4 * size, 0, 0, 0.28 * size)
  for (let k = 0; k < 13; k++) {
    const a = k * 2.4,
      r = (1.55 + (k % 3) * 0.62) * size
    const u = x + r * Math.cos(a),
      v = z + r * Math.sin(a),
      h = (4.2 + (k % 4) * 0.51) * size
    m.beam(bark, [x, 2.55 * size, z], [u, h, v], 0.15 * size)
    m.put(
      new T.IcosahedronGeometry(size, 1).scale(1.62, 0.83, 1.5),
      [0xcd5074, 0xfc8b95, 0xffc1aa][k % 3],
      u,
      h,
      v,
    )
    if (k % 2) {
      m.tube(wood, u, h - size, v, 0.018, 2 * size)
      m.ball(gold, u, h - 2 * size, v, 0.108 * size, 0.22 * size, 0.108 * size, true)
    }
  }
}

export function upperDeck(world: World) {
  world.scene.add(stationHull('promenade'))
  const m = new Parts(),
    { scene } = world
  const { width, depth } = promenade
  world.sun.position.set(-23, 56, 17)
  world.sun.intensity = 2.1
  world.hemi.intensity = 1.75
  world.sun.castShadow = !!world.cfg.shadow
  Object.assign(world.sun.shadow.camera, { left: -72, right: 72, bottom: -72, top: 72, near: 1, far: 150 })
  world.sun.shadow.camera.updateProjectionMatrix()
  world.sun.shadow.normalBias = 0.045
  m.box(black, 0, -0.21, 0, width, 0.36, depth)
  for (let x = -38; x < 40; x += 4)
    for (let z = -54; z < 56; z += 4) {
      const lane = Math.abs(x) < 8 || Math.abs(z) < 8
      m.box(lane ? 0x354454 : Math.abs(x) > 28 ? 0x67504b : 0x596573, x, -0.044, z, 3.966, 0.088, 3.966)
    }
  // A panoramic gallery with a clear roof over the central cherry tree.
  for (const j of sides) {
    m.box(dark, j * 39.88, 0.56, 0, 0.24, 1.12, depth)
    m.box(dark, 0, 0.56, j * 55.88, width, 1.12, 0.24)
    m.pane(j * 39.87, 7, 0, depth, 12, half)
    m.pane(0, 7, j * 55.87, width, 12)
    m.glow(mint, j * 39.83, 1.15, 0, 0.26, 0.055, depth)
    m.glow(mint, 0, 1.15, j * 55.83, width, 0.055, 0.26)
    m.box(dark, j * 27, 13, 0, 26, 0.51, depth)
    m.glow(gold, j * 14, 12.73, 0, 0.18, 0.095, depth)
    for (let z = -56; z <= 56; z += 8) {
      m.box(gray, j * 39.68, 6.5, z, 0.56, 13, 0.54)
      m.beam(white, [j * 39.5, 7, z], [j * 31, 12.7, z], 0.34)
      m.beam(gray, [j * 14, 13, z], [0, 17, z], 0.23)
      m.beam(blue, [j * 14, 12.72, z], [0, 16.72, z], 0.044, true)
    }
    for (const k of sides) {
      m.glow(gold, j * 5, 0.012, k * 29, 0.09, 0.018, 48)
      m.glow(gold, j * 22, 0.012, k * 5, 34, 0.018, 0.09)
      m.glow(mint, j * 13, 0.012, k * 18, 8, 0.018, 0.085)
      const x = j * 15,
        z = k * 37
      m.tube(dark, x, 0.36, z, 2.6, 0.72)
      m.ring(gold, x, 0.72, z, 2.57, 0.064, half, true)
      world.block(x, z, 5, 5, 0.74)
      tree(m, x, z, 1)
      // Window tables and curved stools, plus smaller tables facing each shop.
      for (const [a, b] of [
        [34, 11],
        [34, 19],
        [34, 27],
        [13, 12],
        [13, 23],
        [22, 32],
      ]) {
        const u = j * a,
          v = k * b
        m.tube(dark, u, 0.49, v, 0.15, 0.98)
        m.tube(wood, u, 0.98, v, 1.1, 0.124, 0, 0, 1.1, 24)
        m.ring(gold, u, 0.94, v, 1.08, 0.025, half, true)
        m.ball(mint, u, 1.17, v, 0.143, 0.19, 0.143, true)
        for (const dir of sides) {
          m.tube(black, u, 0.31, v + dir * 1.48, 0.25, 0.62)
          m.tube(0xd36a45, u, 0.623, v + dir * 1.48, 0.43, 0.16)
        }
        world.block(u, v, 2.08, 3.78, 1.04)
      }
    }
    const wayfinding = new T.Group()
    wayfinding.position.z = j * 34
    wayfinding.rotation.y = j > 0 ? 0 : Math.PI
    nameplate(
      wayfinding,
      j > 0 ? '← Orbit Döner     •     Nova Atelier →' : '← Komet Ramen     •     Gartenküche →',
      gold,
      17,
      1.4,
      5.6,
      0,
      false,
    )
    const reverse = new T.Group()
    reverse.position.z = j * 34
    reverse.rotation.y = j > 0 ? Math.PI : 0
    nameplate(
      reverse,
      'Lift ' + (j > 0 ? 'Süd' : 'Nord') + '  /  Deck 01  •  Basar',
      mint,
      17,
      1.4,
      5.6,
      0.04,
      false,
    )
    scene.add(wayfinding, reverse)
    for (const k of sides) m.tube(gray, k * 7, 10.5, j * 34, 0.053, 9.3)
  }
  m.tube(dark, 0, 0.52, 0, 5, 1.04, 0, 0, 5, 48)
  m.tube(wood, 0, 1, 0, 4.75, 0.14, 0, 0, 4.75, 48)
  for (const h of [0.24, 0.83]) m.ring(mint, 0, h, 0, 5, 0.047, half, true)
  world.block(0, 0, 9.7, 9.7, 1.08)
  tree(m, 0, 0, 1.94)
  for (const r of [6.3, 7.6, 9]) m.ring(gold, 0, 13.6 - (r - 6) * 0.7, 0, r, 0.071, half, true)
  lifts(world)
  const clerks = venues.map((_, i) => pavilion(world, i))
  const hosts = requests.map(({ id, name, x, z }, i) => {
    const npc = person([4, 0, 2, 5][i], i, false, gold)
    npc.rotation.y = -Math.sign(x) * half
    world.point(id, name, x, z, npc, 'host', i)
    m.ring(gold, x, 0.026, z, 1.15, 0.057, half, true)
    const badge = new T.Mesh(new T.OctahedronGeometry(0.24), new T.MeshBasicMaterial({ color: gold }))
    badge.position.set(x, 2.78, z)
    badge.scale.y = 1.52
    scene.add(badge)
    return { npc, badge }
  })
  for (const [i, p] of stations.entries()) {
    const { x, z } = p
    const terminal = new Parts()
    terminal.box(black, 0, 0.56, 0, 2.6, 1.12, 1.44)
    terminal.glow(mint, 0, 0.87, 0.73, 2.59, 0.075, 0.03)
    if (i === 0) {
      terminal.tube(gray, 0, 2.3, 0, 0.14, 2.6)
      for (const y of [2, 2.5, 3]) terminal.ring(blue, 0, y, 0, y * 0.39, 0.061, half, true)
    } else if (i === 1) {
      for (let n = -2; n <= 2; n++) {
        terminal.tube(wood, n * 0.46, 1.3, 0, 0.18, 0.36)
        terminal.ball(0x6ac85d, n * 0.46, 1.79, 0, 0.218, 0.58, 0.23)
      }
    } else if (i === 2) {
      terminal.box(gold, 0, 1.6, 0, 1.6, 0.94, 0.61, 0, 0, 0, 0.096)
      for (const j of sides) terminal.box(black, 0.54 * j, 1.6, 0, 0.094, 0.95, 0.63)
    } else
      for (const j of sides) {
        terminal.tube(gray, 0.6 * j, 2, 0, 0.48, 1.8)
        for (const h of [1.4, 2.6]) terminal.tube(blue, 0.6 * j, h, 0, 0.5, 0.1, 0, 0, 0.5, 12, true)
      }
    for (const j of sides) terminal.tube(gray, 1.2 * j, 2.43, -0.56, 0.038, 2.88)
    const obj = terminal.done()
    nameplate(obj, p.name, mint, 4, 0.72, 3.98, -0.56, false)
    obj.rotation.y = z < 0 ? 0 : Math.PI
    world.point(p.id, p.name, x, z, obj, 'errand', i)
    world.block(x, z, 2.6, 1.44, 3)
  }
  const shell = m.done()
  shell.traverse((o) => (o.castShadow = false))
  scene.add(shell)
  const guests = Array.from({ length: 16 }, (_, i) => {
    const npc = person(i % 6, i)
    scene.add(npc)
    return npc
  })
  return (time: number) => {
    hosts.forEach(({ npc, badge }, i) => {
      pose(npc, time + i, 0)
      badge.rotation.y = time
      badge.position.y = 2.76 + 0.084 * Math.sin(time * 2 + i)
      badge.visible = world.s.errands[i] !== requests[i].steps.length + 2
      if (Math.hypot(world.s.x - npc.position.x, world.s.z - npc.position.z) < 6)
        npc.rotation.y = Math.atan2(world.s.x - npc.position.x, world.s.z - npc.position.z)
    })
    clerks.forEach((npc, i) => pose(npc, time + i, 0))
    guests.forEach((npc, i) => {
      const a = time * 0.048 + (i * Math.PI) / 8
      const x = 7.6 * Math.cos(a),
        z = 39 * Math.sin(a)
      npc.position.set(x, 0, z)
      npc.rotation.y = Math.atan2(-7.6 * Math.sin(a), 39 * Math.cos(a))
      pose(npc, time + i, Math.sin(time * 5 + i) * (0.1 + 0.27 * Math.abs(Math.cos(a))))
    })
  }
}
