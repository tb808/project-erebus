import { decks } from './decks.ts'
import * as T from 'three'
import { Parts, blue, dark, gray, white, black, orange, nameplate, shuttle, weaponModel } from './models.ts'
import { person, pose } from './characters.ts'
import { planetMaterial } from './orbit.ts'
import type { World } from './world.ts'
import { showroom } from './showroom.ts'
import { lifts, upperDeck } from './upper-deck.ts'
import { elevators } from './promenade.ts'

const gold = 0xffbf62,
  mint = 0x57ffd1,
  rose = 0xff5081,
  violet = 0xbc99ff
const half = Math.PI / 2
const sides = [-1, 1]

export function stationHull() {
  const m = new Parts()
  for (const y of [-17, 17]) {
    m.ring(dark, 0, y, 0, 137, 12, half)
    m.ring(white, 0, y, 0, 141, 8, half)
    m.ring(y > 0 ? blue : gold, 0, y, 0, 149, 1.4, half, true)
    m.ring(gray, 0, y * 2.1, 0, 95, 4, half)
  }
  for (let i = 0; i < 32; i++) {
    const angle = (i * Math.PI) / 16,
      x = Math.sin(angle),
      z = Math.cos(angle)
    m.box(i % 4 ? gray : orange, x * 139, 0, z * 139, 12, 55, 25, 0, angle)
    for (const y of [-16, 16]) m.box(gold, x * 152, y, z * 152, 9, 2, 1, 0, angle, 0, 0, true)
    if (i % 4) continue
    m.box(white, x * 90, 0, z * 90, 16, 15, 111, 0, angle)
    for (const j of sides) {
      m.beam(gray, [0, 84 * j, 0], [x * 137, 20 * j, z * 137], 3.4)
      m.beam(blue, [x * 34, j * 8, z * 34], [x * 128, j * 8, z * 128], 1, true)
    }
    m.box(black, x * 152, 0, z * 152, 27, 21, 12, 0, angle)
    m.box(blue, x * 157, 0, z * 157, 21, 15, 3, 0, angle, 0, 0, true)
    m.box(dark, x * 159, 0, z * 159, 19, 13, 2, 0, angle)
  }
  m.tube(white, 0, 0, 0, 36, 158, 0, 0, 36, 32)
  for (const j of sides) {
    m.tube(gray, 0, j * 83, 0, 29, 55)
    for (let i = 0; i < 4; i++) {
      m.tube(dark, 0, j * (39 + 12 * i), 0, 46 - i * 3, 8, 0, 0, 46 - i * 3, 32)
      m.ring(i === 0 ? gold : blue, 0, j * (39 + 12 * i), 0, 46 - i * 3, 1.3, half, true)
    }
    m.tube(orange, 0, j * 116, 0, 19, 13)
    for (const k of sides) {
      m.tube(white, 12 * k, j * 130, 0, 2, 38)
      m.ball(rose, 12 * k, j * 149, 0, 2, 2, 2, true)
    }
  }
  m.ball(blue, 0, 115, 0, 16, 16, 16, true)
  const hub = m.done()
  nameplate(hub, 'Meridian', gold, 74, 12, 41, 150)
  return hub
}

export const stores = [
  { id: 'supply', name: 'Proviant', color: gold, items: ['Sauerstoff', 'Medikit', 'Biomasse'] },
  { id: 'arsenal', name: 'Arsenal', color: rose, items: ['Munition', 'Zellen'] },
  { id: 'minerals', name: 'Erzbörse', color: violet, items: ['Eisen', 'Kupfer'] },
  { id: 'yard', name: 'Werft', color: blue, items: [] },
  { id: 'clinic', name: 'Medizin', color: mint, items: ['Medikit', 'Sauerstoff'] },
  { id: 'workshop', name: 'Waffenmods', color: orange, items: [] },
  { id: 'parts', name: 'Technik', color: blue, items: ['Platten', 'Elektronik', 'Zellen'] },
  { id: 'exchange', name: 'Freihandel', color: gold, items: [] },
]

function kiosk(index: number) {
  const { id, name, color } = stores[index]
  const m = new Parts()
  m.box(dark, 0, 2, -2.45, 8, 4, 0.4)
  m.box(black, 0, 0.5, 1.84, 6.8, 1, 1)
  m.box(white, 0, 1, 1.84, 7, 0.13, 1.15)
  m.glow(color, 0, 0.74, 2.35, 6.7, 0.085, 0.04)
  for (const j of sides) {
    m.box(gray, j * 3.66, 2.05, 0, 0.22, 4.1, 5)
    m.glow(color, 3.66 * j, 1.55, 2.54, 0.1, 3, 0.09)
    m.glow(gold, j * 3.22, 2.86, 2.45, 0.18, 0.55, 0.18)
    m.box(dark, j * 3.22, 3.3, 2.45, 0.06, 0.48, 0.06)
  }
  for (let k = -5; k <= 5; k++) {
    const c = k % 2 ? color : 0xf6e4c0
    m.box(c, k * 0.72, 3.94, 0.17, 0.721, 0.15, 5.94, 0.18)
    m.box(c, k * 0.72, 3.28, 3.04, 0.72, 0.37, 0.15)
  }
  for (let y = 0.7; y < 3; y += 0.83) {
    m.box(gray, 0, y, -1.81, 7, 0.11, 0.78)
    m.glow(color, 0, y, -1.41, 6.96, 0.045, 0.026)
    for (let i = -5; i <= 5; i++) m.box(i % 3 ? color : white, i * 0.6, y + 0.31, -1.87, 0.45, 0.49, 0.43)
  }
  for (const j of sides) {
    for (let i = 0; i < 3; i++) {
      const x = j * (1.25 + 0.54 * i)
      if (id === 'minerals') {
        m.tube(
          i % 2 ? mint : violet,
          x,
          1.31 + i * 0.09,
          1.81,
          0.24,
          0.55 + i * 0.18,
          0,
          0.22 * j,
          0.08,
          5,
          true,
        )
      } else if (id === 'clinic') {
        m.box(white, x, 1.29, 1.89, 0.48, 0.41, 0.32)
        m.glow(0xff3452, x, 1.29, 2.06, 0.23, 0.075, 0.02)
        m.glow(0xff3452, x, 1.29, 2.06, 0.075, 0.23, 0.02)
      } else if (id === 'supply') {
        m.tube(i === 1 ? rose : gold, x, 1.32, 1.88, 0.17, 0.5)
        m.tube(gray, x, 1.62, 1.88, 0.11, 0.12)
        m.tube(white, x, 1.39, 1.88, 0.18, 0.13)
      } else if (id === 'exchange' || id === 'parts') {
        m.box(gray, x, 1.28, 1.85, 0.49, 0.42, 0.54)
        m.glow(color, x, 1.37, 2.13, 0.28, 0.07, 0.03)
        m.glow(gold, x - 0.09, 1.22, 2.13, 0.05, 0.05, 0.03)
      }
    }
  }
  const obj = m.done()
  nameplate(obj, name, color, 5.66, 0.83, 3.82, 3.22, false)
  const clerk = person(0, 0, false, color)
  clerk.position.z = 0.7
  obj.add(clerk)
  for (const j of sides) {
    if (id === 'yard') {
      const model = shuttle(j < 0 ? 1 : 3, 'flight')
      model.scale.setScalar(0.13)
      model.position.set(j * 2, 1.32, 1.89)
      model.rotation.y = 2.4
      obj.add(model)
    }
    if (id === 'arsenal' || id === 'workshop') {
      const model = weaponModel(j < 0 ? 4 : 2, id === 'workshop' ? ['4s', '2m'] : [])
      model.scale.setScalar(1.7)
      model.position.set(j * 1.5, 1.56, 1.95)
      model.rotation.y = -half * j
      obj.add(model)
    }
  }
  return obj
}

export const hall = { width: 30, north: -40, south: 40, entry: 19, launch: 23 }
export function bazaar(world: World) {
  if (world.s.upper) return upperDeck(world)
  lifts(world)
  const m = new Parts()
  const scene = world.scene
  const c = 0x344257
  scene.background = new T.Color(0x040919)
  world.hemi.intensity = 1.4
  world.sun.intensity = 1.95
  world.sun.castShadow = !!world.cfg.shadow
  world.sun.shadow.mapSize.setScalar(world.cfg.shadow === 2 ? 2048 : 1024)
  world.sun.position.set(-12, 56, -9)
  world.sun.target.position.z = -30
  Object.assign(world.sun.shadow.camera, { left: -66, right: 66, top: 84, bottom: -84, near: 1, far: 155 })
  world.sun.shadow.camera.updateProjectionMatrix()
  world.sun.shadow.normalBias = 0.03
  world.sun.shadow.bias = -0.0002
  for (const z of [-25, -8, 10, 29]) {
    const light = new T.PointLight(z === -8 || z === 29 ? blue : gold, 65, 15)
    light.position.set(0, 4.6, z)
    scene.add(light)
  }
  // Open promenade under a ribbed observation canopy.
  m.box(black, 0, -0.21, 0, 30, 0.4, 80)
  for (let x = -14; x <= 14; x += 2)
    for (let z = -39; z <= 39; z += 2)
      m.box(Math.abs(x) > 6 ? c : x % 4 ? 0x495465 : 0x414e5f, x, -0.051, z, 1.978, 0.102, 1.978)
  for (const j of sides) {
    m.box(dark, 14.86 * j, 2.5, 0, 0.28, 5, 80)
    m.pane(14.82 * j, 7, 0, 80, 4, half)
    if (j > 0) {
      m.box(dark, 0, 1, 39.92, 30, 2, 0.25)
      m.pane(0, 8, 39.77, 30, 12)
    }
    for (const x of [3.1, 6.35]) {
      m.glow(x > 4 ? gold : blue, j * x, 0.009, 0, 0.07, 0.014, 79)
      m.box(black, j * (x + 0.13), 0.008, 0, 0.12, 0.012, 79)
    }
    for (const x of [5, 10, 14]) m.box(gray, j * x, 8, 39.63, 0.26, 14, 0.44)
    m.box(dark, 10 * j, 10.46, 0, 12, 0.24, 80, 0, 0, -0.54 * j)
    m.glow(gold, 5 * j, 13.26, 0, 0.27, 0.09, 80)
  }
  m.pane(0, 13.5, 0, 10, 80, 0, 0, half)
  for (let z = -40; z <= 40; z += 8) {
    for (const j of sides) {
      m.box(gray, 14 * j, 4, z, 1.24, 8, 0.65)
      m.beam(white, [14 * j, 7.6, z], [4.85 * j, 13.1, z], 0.38)
      m.beam(blue, [14 * j, 7.2, z], [4.85 * j, 12.7, z], 0.055, true)
      for (let n = 0; n < 3; n++) {
        const x = (6 + n * 0.76) * j,
          y = 6.7 + Math.cos(z + n * 4)
        m.tube(black, x, (11 + y) / 2, z, 0.035, 11 - y)
        m.ball(n === 1 ? rose : gold, x, y, z, 0.37, 0.64, 0.37, true)
        for (const k of sides) m.tube(dark, x, y + k * 0.54, z, 0.24, 0.12)
      }
    }
    m.box(gray, 0, 13.15, z, 10, 0.34, 0.5)
  }
  // Landing pad and transfer gate
  const external = world.s.ship >= 4
  const ship = shuttle(world.s.ship, external ? 'flight' : 'land')
  world.playerShip = ship
  ship.rotation.y = Math.PI
  ship.position.set(
    0,
    external ? -1 : 0.06,
    external ? Math.max(72, 48 + Math.hypot(decks[world.s.ship].bow, decks[world.s.ship].wing)) : 30,
  )
  scene.add(ship)
  if (external) {
    ship.rotation.y = Math.PI * 0.77
    m.tube(dark, 0, 0.12, 27, 3.5, 0.24, 0, 0, 3.5, 32)
    m.ring(blue, 0, 0.25, 27, 3.2, 0.09, half, true)
    for (const side of sides) {
      m.box(gray, 2.4 * side, 2, 26, 0.45, 4, 0.9)
      m.glow(gold, 2.4 * side, 2, 25.52, 0.1, 3.9, 0.08)
      world.block(2.4 * side, 26, 0.45, 0.9, 4)
    }
    const plate = new T.Group()
    nameplate(plate, 'Aussendock  /  ' + ship.name, gold, 5.8, 0.83, 4.08, 0, false)
    plate.position.z = 25.5
    plate.rotation.y = Math.PI
    scene.add(plate)
  } else {
    world.block(0, 30, 6, 11, 4)
    world.block(0, 30, 16, 6, 3)
  }
  m.ring(gold, 0, 0.025, 30, 9, 0.09, half, true)
  m.box(dark, 0, 6.2, 18, 30, 1.8, 1)
  const sign = new T.Group()
  nameplate(
    sign,
    '↖  Lift Süd   /   Deck 02   •   Essen   •   Atelier   •   Aufträge',
    mint,
    15,
    0.91,
    4.81,
    18.52,
    false,
  )
  scene.add(sign)
  nameplate(sign, 'Meridian  /  Basar', gold, 11, 1.46, 6.2, 18.52, false)
  for (const j of sides) {
    m.box(white, j * 6, 2.75, 18, 0.68, 5.5, 1.2)
    m.glow(blue, 5.64 * j, 2.66, 18, 0.08, 5.3, 1.18)
    world.block(6 * j, 18, 0.68, 1.2, 5.5)
    for (let i = 0; i < 4; i++) {
      const x = j * 12,
        z = 25 + i * 3,
        h = i % 2 ? 2.65 : 1.74
      m.box(i % 2 ? gray : orange, x, h / 2, z, 3, h, 2.6)
      for (const k of sides) m.box(black, x + k * 0.9, h / 2, z, 0.2, h + 0.03, 2.7)
      world.block(x, z, 3, 2.7, h)
    }
  }
  world.point('launch', 'Hangar 01', 0, hall.launch, new T.Group())
  const back = new T.Group()
  back.rotation.y = Math.PI
  back.position.z = 18
  nameplate(back, 'Hangar 01', blue, 9, 1.44, 6.2, 0.52, false)
  scene.add(back)
  for (const [i, shop] of stores.entries()) {
    const side = i % 2 ? 1 : -1,
      z = 10 - 12 * Math.floor(i / 2)
    const stall = kiosk(i)
    stall.rotation.y = -side * half
    stall.position.set(10 * side, 0, z)
    scene.add(stall)
    world.block(side * 11.1, z, 7.1, 7.6, 4.45)
    world.point(shop.id, shop.name, 7.38 * side, z, new T.Group(), 'shop', i)
    // Tall fabric pennants with a luminous diamond above each counter
    m.box(shop.color, side * 9, 7.23, z, 0.12, 5.3, 2.6)
    m.box(black, side * 8.91, 7.1, z, 0.12, 1.54, 1.54, Math.PI / 4)
    m.box(shop.color, side * 8.82, 7.1, z, 0.12, 0.92, 0.92, Math.PI / 4, 0, 0, 0, true)
  }
  // Holographic orrery and benches in the middle of the arcade.
  m.tube(dark, 0, 0.35, -8, 2.45, 0.7, 0, 0, 2.25, 32)
  for (const r of [1.2, 2.18]) m.ring(blue, 0, 0.71, -8, r, 0.055, half, true)
  world.block(0, -8, 4.65, 4.65, 0.75)
  const globe = new T.Mesh(new T.SphereGeometry(1.55, 48, 32), planetMaterial(0, true))
  globe.position.set(0, 3.36, -8)
  scene.add(globe)
  m.ring(gold, 0, 3.36, -8, 2.22, 0.034, 1.12, true)
  for (const j of sides)
    for (const z of [4, -20, -34]) {
      if (elevators.some((l) => l.z === z && Math.sign(l.x) === j)) continue
      const x = 9.2 * j
      m.box(white, x, 0.29, z, 4, 0.58, 1.53)
      m.box(dark, x, 0.61, z, 4, 0.12, 1.58)
      world.block(x, z, 4, 1.58, 0.68)
      for (let i = 0; i < 8; i++) {
        const a = i * 2.4
        m.beam(
          i % 2 ? 0x4cb892 : 0x86d879,
          [x, 0.6, z],
          [x + Math.sin(a), 1.6 + i * 0.15, z + Math.cos(a) * 0.8],
          0.16,
        )
      }
    }
  const tour = showroom(world, m)
  const hallMesh = m.done()
  // Keep the canopy from blocking the station's overhead lighting.
  hallMesh.traverse((mesh) => (mesh.castShadow = false))
  scene.add(hallMesh)
  const guests = Array.from({ length: 10 }, (_, i) => {
    const guest = person(i % 6, i, false, stores[i % stores.length].color)
    guest.scale.setScalar(0.85 + 0.05 * (i % 4))
    scene.add(guest)
    return guest
  })
  return (time: number) => {
    tour(time)
    globe.rotation.y = time * 0.17
    for (const [i, guest] of guests.entries()) {
      const a = time * 0.06 + (i * Math.PI) / 5
      const stride = Math.sin(time * 5 + i) * (0.09 + 0.25 * Math.abs(Math.cos(a)))
      pose(guest, time + i, stride)
      guest.position.set(4.55 * Math.cos(a), -stride * stride * 0.3, -9 + 24 * Math.sin(a))
      guest.rotation.y = Math.atan2(-4.55 * Math.sin(a), 24 * Math.cos(a))
    }
  }
}
