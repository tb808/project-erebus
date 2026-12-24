import * as T from 'three'
import { Parts, blue, dark, gray, white, black, nameplate, shuttle } from './models.ts'
import { person, pose } from './characters.ts'
import { ships } from './data.ts'
import { decks, leviathan } from './decks.ts'
import type { World } from './world.ts'

const gold = 0xffc46b,
  mint = 0x5fffd0,
  half = Math.PI / 2
export const gallery = { north: -312, annex: -190, east: 26, split: -98, width: 64, extension: 148, door: 9 }
export const galleryWidth = (z: number) =>
  z < gallery.annex ? 408 : z < gallery.split ? gallery.extension : gallery.width
export const berths = ships.map(([name], id) => {
  const side = id % 2 ? 1 : -1
  const center = id < 4 ? 16 : id < 6 ? 27 : id === leviathan ? 102 : 40
  return {
    id,
    name,
    side,
    x: side * center,
    z: [-55, -81, -119, -165, -251][Math.floor(id / 2)],
    desk: side * 6.6,
    ramp: side * (id < 4 ? 23 : center + decks[id].bow + 3.6),
    color: [blue, gold, mint, 0xff6374][id] ?? decks[id].accent,
    role: [
      'Mehrzweckfähre',
      'Aufklärer',
      'Schwerfrachter',
      'Abfangjäger',
      'Bergungsschiff',
      'Forschungsschiff',
      'Fregatte',
      'Kolonieschiff',
      'Expeditionsflaggschiff',
    ][id],
    description: [
      'Die kompakte Allrounderin für den Kolonieaufbau. Mit Schlafkoje und Stauraum für kurze Expeditionen.',
      'Ein schneller Antrieb und eine eigene Navigationsstation für weite Erkundungsflüge.',
      'Seitliche Container und zusätzliche Ladungssicherung für den Transport grosser Rohstoffmengen.',
      'Abgeschottetes Cockpit und eigene Waffenwerkstatt. Die Vanguard richtet im Raumkampf 60 % mehr Schaden an.',
      'Der Lastkran sitzt an Steuerbord. In der offenen Montagehalle baust du aus deinen Funden Bauteile und Schutzkleidung.',
      'Unter der Kuppel verbinden sich das Forschungslabor und die Krankenstation über ein rundes Atrium.',
      'Gepanzerter Doppelbug und zwei Railguns (+60 % Schaden). Vier getrennte Räume mit Werkstatt, Waffenwerkstatt, Krankenstation und Frachtlager.',
      'Eine mobile Basis mit sechs Räumen. Zwischen Labor, Krankenstation, Navigation, beiden Werkstätten und Frachtlager verläuft ein begrünter Boulevard.',
      '176 m lang, 106 m Spannweite. Drei Treppen verbinden das Technikdeck mit der Brücke, den Quartieren, dem Bordgarten und der Kantine. Der Bordkoch serviert kostenlose Mahlzeiten.',
    ][id],
  }
})

function sign(
  world: World,
  text: string,
  color: number,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  yaw = 0,
) {
  const group = new T.Group()
  group.position.set(x, y, z)
  group.rotation.y = yaw
  nameplate(group, text, color, w, h, 0, 0.01, true)
  world.scene.add(group)
}

// The old promenade leads straight into the wider north hall. Only the centre of
// the shared wall is open. The hangar has enough clearance to walk behind every ramp.
export function showroom(world: World, m: Parts) {
  const { scene } = world
  const sides = [-1, 1]
  const length = -40 - gallery.split,
    mid = -40 - length / 2
  m.box(black, 0, -0.21, mid, gallery.width, 0.4, length)
  for (let x = -30; x < 32; x += 4)
    for (let z = -41; z > gallery.split; z -= 2)
      m.box(
        Math.abs(x) < 5 ? 0x425468 : Math.abs(x + z) % 4 === 1 ? 0x273644 : 0x2e3b4b,
        x,
        -0.052,
        z,
        3.97,
        0.104,
        1.975,
      )
  for (const s of sides) {
    const span = gallery.width / 2 - gallery.door
    m.box(dark, s * (gallery.door + span / 2), 6.5, -40, span, 13, 0.6)
    world.block(s * (gallery.door + span / 2), -40, span, 0.65, 13)
    m.box(white, s * 9.45, 4, -40, 0.85, 8, 1.35)
    m.glow(gold, s * 9, 3.9, -40, 0.12, 7.8, 1.4)
    m.box(dark, s * 31.85, 1, mid, 0.3, 2, length)
    m.pane(s * 31.7, 8, mid, length, 12, half)
    m.glow(blue, s * 31.67, 2, mid, 0.09, 0.12, length)
    for (let j = 0; j < 4; j++) {
      const x = s * (5.5 + 7.5 * j)
      m.box(gray, x, 7, -97.72, 0.5, 14, 0.44)
      m.glow(blue, x, 6, -97.47, 0.09, 10, 0.06)
    }
    for (const x of [3.1, 27.4]) {
      m.glow(x < 5 ? blue : gold, s * x, 0.01, mid, 0.088, 0.018, length)
      m.box(black, s * (x + 0.15), 0.009, mid, 0.16, 0.015, length)
    }
    m.box(dark, s * 25, 14, mid, 14, 0.36, length)
    m.glow(white, s * 18, 13.79, mid, 0.28, 0.1, length)
    for (let z = -46; z >= -94; z -= 8) {
      m.box(dark, s * 31, 7, z, 1, 14, 1)
      world.block(s * 31, z, 1, 1, 14)
      m.beam(gray, [s * 31, 8, z], [s * 20, 14, z], 0.44)
      m.beam(blue, [s * 31, 7.45, z], [s * 20, 13.45, z], 0.075, true)
      m.beam(gray, [s * 20, 14, z], [0, 16, z], 0.32)
      m.beam(white, [s * 20, 13.6, z], [0, 15.6, z], 0.055, true)
    }
    m.pane(s * 9, 15, mid, 18.15, length, 0, -s * 0.11, half)
    // Seating at the observation windows.
    for (const z of [-47, -68, -90]) {
      m.box(white, s * 29.3, 0.33, z, 1.2, 0.66, 5)
      m.box(dark, s * 29.3, 0.7, z, 1.24, 0.16, 5)
      m.box(gray, s * 29.82, 1.06, z, 0.22, 0.68, 5)
      world.block(s * 29.3, z, 1.25, 5, 1.38)
    }
  }
  m.box(dark, 0, 7.45, -40, 18.6, 2.25, 1.25)
  m.glow(gold, 0, 6.3, -40, 18.6, 0.1, 1.3)
  sign(world, 'Hangar 02   /   Schiffshandel', gold, 0, 7.45, -39.34, 16.4, 1.8)
  sign(world, 'Basar   /   Hangar 01', blue, 0, 7.45, -40.66, 15.9, 1.8, Math.PI)
  sign(world, '↑   Schiffshandel   ·   02', gold, 0, 5.7, -19.5, 10, 1.15)
  for (const x of [-4.8, 4.8]) m.tube(black, x, 9.6, -19.5, 0.04, 7.2)
  sign(world, '↑   Grossschiffe    /    05 – 09', gold, 0, 8.7, -97.3, 20, 2.3)
  const wide = gallery.extension / 2
  const depth = gallery.split - gallery.annex
  const middle = gallery.split - depth / 2
  m.box(0x242f40, 0, -0.2, middle, 2 * wide, 0.4, depth)
  // The flagship has a higher roof and a clear centre aisle into the north bay.
  const end = gallery.annex,
    midZ = (end + gallery.north) / 2,
    reach = galleryWidth(midZ) / 2
  const centerX = (gallery.east - reach) / 2
  m.box(dark, centerX, -0.2, midZ, reach + gallery.east, 0.4, end - gallery.north)
  m.pane(centerX, 23, gallery.north, reach + gallery.east, 46)
  world.block(gallery.east, midZ, 0.5, end - gallery.north, 46)
  sign(world, '↑   09   /   Leviathan IX', gold, 0, 8, end + 1, 19, 2)
  for (const s of sides) {
    const reach = s < 0 ? galleryWidth(midZ) / 2 : gallery.east
    m.box(black, (s * (reach + 8)) / 2, 3, end, reach - 8, 6, 0.4)
    world.block((s * (reach + 8)) / 2, end, reach - 8, 0.4, 6)
    if (s > 0) world.block((wide + reach) / 2, end, wide - reach, 0.4, 6)
    m.pane((s * (reach + 8)) / 2, 26, end, reach - 8, 40)
    m.pane(s * reach, 23, midZ, end - gallery.north, 46, half)
    m.pane((s * reach) / 2, 46, midZ, reach, end - gallery.north, 0, 0, half)
    m.glow(gold, s * 3.1, 0.03, midZ, 0.1, 0.025, end - gallery.north)
    for (let z = end; z >= gallery.north; z -= 20) {
      m.box(gray, s * reach, 23, z, 1, 46, 1)
      m.box(black, (s * reach) / 2, 46, z, reach, 1, 1)
      m.glow(blue, (s * reach) / 2, 45.4, z, reach, 0.14, 0.22)
    }
  }
  // A lit route follows the near flank all the way to the aft hatch.
  for (let x = -12; x >= -194; x -= 5) {
    m.glow(gold, x, 0.05, -194, 2, 0.06, 0.16)
    if (x % 40 === -12) sign(world, '←  Heckrampe  /  09', gold, x, 4, -194, 7, 1, half)
  }
  for (let z = -194; z >= -252; z -= 4) m.glow(gold, -194, 0.05, z, 0.16, 0.06, 2)
  sign(world, 'Leviathan IX  /  09', gold, -14, 13, midZ, 25, 3, half)

  for (const s of sides) {
    m.box(dark, (s * (wide + 5)) / 2, 7, gallery.split, wide - 5, 14, 0.25)
    world.block((s * (wide + 5)) / 2, gallery.split, wide - 5, 0.48, 14)
    m.glow(gold, s * 5, 3.9, gallery.split, 0.18, 7.8, 0.6)
    m.box(black, s * wide, 1, middle, 0.4, 2, depth)
    m.pane(s * wide, 12, middle, depth, 20, half)
    m.pane((s * wide) / 2, 22, middle, wide, depth, 0, 0, half)
    m.glow(gold, 3.1 * s, 0.03, middle, 0.1, 0.025, depth)
    for (let j = 0; j <= 8; j++) {
      const z = gallery.annex + (j * depth) / 8
      m.box(gray, s * (wide - 0.3), 11, z, 0.6, 22, 0.72)
      m.beam(gray, [s * wide, 14, z], [s * 57, 22, z], 0.45)
      m.box(dark, (s * wide) / 2, 22, z, wide, 1, 0.9)
      m.glow(blue, (s * wide) / 2, 21.46, z, wide, 0.1, 0.15)
      m.box(gray, (s * wide) / 2, 0.01, z, wide, 0.02, 0.13)
    }
  }
  for (let z = -76; z > -251; z -= 4)
    for (const s of sides) m.box(gold, 0.48 * s, 0.024, z, 1.1, 0.022, 0.18, 0, -s * 0.42, 0, 0, true)
  for (let z = -32; z >= -60; z -= 3)
    for (const s of sides) m.box(gold, 0.48 * s, 0.024, z, 1.1, 0.022, 0.18, 0, -s * 0.42, 0, 0, true)

  for (const { id, name, x, z, side, desk, ramp, color, role } of berths) {
    const model = shuttle(id)
    model.rotation.y = side * half
    model.position.set(x, 0.135, z)
    scene.add(model)
    if (id >= 4) {
      const { bow, wing } = decks[id]
      m.box(0x1a2431, x, 0.06, z, 2 * bow + 6, 0.12, 2 * wing + 4)
      for (const t of sides) {
        m.glow(color, x, 0.13, z + t * (wing + 1.9), 2 * bow + 6, 0.04, 0.11)
        m.glow(color, x + t * (bow + 3), 0.13, z, 0.11, 0.04, 2 * wing + 4)
        m.glow(color, ramp, 0.14, z + t * 1.8, 5, 0.04, 0.12)
        const roof = id === leviathan ? 46 : 22
        m.tube(gray, x + t * 8, (roof + 17.4) / 2, z + wing + 2, 0.065, roof - 17.4)
        for (let j = -bow; j <= bow; j += 2) m.box(gray, x + j, 0.14, z + t * (wing + 1.2), 0.72, 0.04, 0.34)
      }
      world.block(x, z, 2 * bow, 2 * wing, id === leviathan ? 35 : 12)
      world.block(x + side * (bow + 1.36), z, 2.8, 3, 0.85)
      sign(world, '0' + (id + 1) + '    /    ' + name, color, x, 16.2, z + wing + 2, 17.5, 2.25)
      sign(world, role, color, x, 14.48, z + wing + 2, 11, 1)
      sign(world, 'Heckrampe   ↓', color, ramp, 4.8, z + 2, 5, 0.73)
    } else {
      m.tube(0x18212f, x, 0.05, z, 9.2, 0.12, 0, 0, 9.2, 64)
      m.ring(color, x, 0.12, z, 9, 0.065, half, true)
      m.ring(gray, x, 0.12, z, 8.52, 0.06, half)
      for (let j = 0; j < 32; j++) {
        const a = (j * Math.PI) / 16
        m.box(
          j % 4 ? gray : color,
          x + 8.77 * Math.sin(a),
          0.12,
          z + 8.77 * Math.cos(a),
          0.55,
          0.03,
          0.16,
          0,
          a,
          0,
          0,
          j % 4 === 0,
        )
      }
      for (const s of sides) {
        m.box(black, x, 0.125, z + 2.56 * s, 10, 0.03, 1.3)
        m.glow(color, ramp - 0.1 * side, 0.14, z + 1.2 * s, 3, 0.035, 0.08)
        m.tube(gray, x + 5 * s, 10.9, z + 6.4, 0.045, 6.5)
      }
      // Fuselage, engines and nose. Keep the outer edge and both sides of the ramp free.
      world.block(x + side * 0.3, z, 8.65, 7.25, 4)
      world.block(x - side * 5.35, z, id === 1 ? 5.35 : 4, 3.3, 3)
      world.block(x + side * 5.3, z, 2, 2.12, 0.84)
      if (id === 2) world.block(x, z, 5.8, 10, 3.4)
      if (id === 3) for (const s of sides) world.block(x - side * 2.4, z + s * 4.32, 5.4, 0.63, 2.4)
      sign(world, '0' + (id + 1) + '    /    ' + name, color, x, 7.15, z + 6.4, 11, 1.48)
      sign(world, role, color, x, 6.05, z + 6.4, 6, 0.67)
      const light = new T.PointLight(color, 66, 12)
      light.position.set(x - side * 3, 6.5, z + 3)
      scene.add(light)
    }
    // Sales terminal on the aisle, separate boarding point on the stern ramp.
    const dz = z + 4.8
    m.box(dark, desk, 0.69, dz, 1.75, 1.38, 0.85)
    m.glow(color, desk, 1.31, dz, 1.83, 0.1, 0.9)
    m.box(black, desk, 1.72, dz, 2.14, 0.7, 0.28)
    sign(world, name, color, desk, 1.72, dz + 0.15, 2.08, 0.54)
    world.block(desk, dz, 1.85, 0.95, 2.05)
    world.point('display' + id, name, desk, dz, new T.Group(), 'display', id)
    world.point('ramp' + id, name, ramp, z, new T.Group(), 'ramp', id)
  }
  m.box(white, 0, 0.62, -68, 5.7, 1.24, 1.25)
  m.box(black, 0, 1.27, -68, 6.1, 0.14, 1.48)
  m.glow(gold, 0, 1.13, -67.35, 5.7, 0.11, 0.11)
  world.block(0, -68, 6, 1.5, 1.36)
  const clerk = person(0, 1, false, gold)
  clerk.position.z = -69.3
  scene.add(clerk)
  sign(world, 'Schiffsverkauf', gold, 0, 0.68, -67.34, 4.5, 0.61)
  world.point('broker', 'Schiffsverkauf', 0, -67.1, new T.Group())
  const holo = shuttle(1, 'flight')
  holo.scale.setScalar(0.39)
  holo.position.set(0, 3.5, -68)
  scene.add(holo)
  for (const r of [3.3, 3.6]) m.ring(gold, 0, 3.33, -68, r, 0.044, half, true)
  const guests = berths.map(({ id, color }) => {
    const npc = person((id + 1) % 6, id % 4, false, color)
    scene.add(npc)
    return npc
  })
  return (time: number) => {
    holo.rotation.y = time * 0.44
    holo.position.y = 3.52 + Math.sin(time * 1.6) * 0.14
    pose(clerk, time, 0)
    for (const [i, guest] of guests.entries()) {
      const a = time * 0.13 + i * 2,
        bay = berths[i]
      guest.position.set(bay.x + 8 * Math.sin(a), 0, bay.z - (i < 4 ? 10.5 : decks[i].wing + 3))
      guest.rotation.y = Math.atan2(Math.cos(a), 0.2)
      pose(guest, time + i, Math.cos(a) * Math.sin(time * 4) * 0.36)
    }
  }
}
