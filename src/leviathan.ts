import * as T from 'three'
import { Parts, black, dark, gray, white, blue, orange } from './models.ts'
import { worlds } from './data.ts'
import { planetMaterial } from './orbit.ts'
import { person, pose } from './characters.ts'
import { decks, equipment, leviathan, stairs, upperFloor as H } from './decks.ts'
import { galley, venues } from './promenade.ts'
import { freight, plaque, planter, station } from './outfitting.ts'
import type { World } from './world.ts'

const { w, d, accent: gold, walls, rooms } = decks[leviathan]
const sides = [-1, 1],
  half = Math.PI / 2
const wood = 0x9b5834,
  teal = 0x146167,
  ivory = 0xede4cb,
  navy = 0x243551

function staircase(world: World, m: Parts, z: number) {
  const { x, width, run } = stairs,
    front = z - run / 2,
    back = z + run / 2
  const count = 30
  for (let i = 0; i < count; i++) {
    const h = ((i + 1) * H) / count,
      row = back - ((i + 0.5) * run) / count
    m.box(navy, x, h / 2, row, width, h, run / count)
    m.box(gray, x, h - 0.025, row, width, 0.05, run / count)
    m.glow(i % 5 ? ivory : gold, x, h - 0.035, row + run / count / 2, width - 0.12, 0.042, 0.016)
  }
  // Guard both edges of the opening. The two ends are only open on their own level.
  world.block(x, front, width, 0.08, H - 0.5, 0)
  world.block(x, back, width, 0.1, 1.12, H)
  m.beam(gold, [x - width / 2, H + 1.1, back], [x + width / 2, H + 1.1, back], 0.06, true)
  m.pane(x, H + 0.55, back, width, 1.1)
  for (const s of sides) {
    const edge = x + (s * width) / 2
    world.block(edge, z, 0.13, run, H + 1.1, 0)
    for (let i = 0; i <= 6; i++) {
      const row = back - (run * i) / 6
      m.tube(gray, edge, H / 2 + 0.55, row, 0.055, H + 1.1)
    }
    m.beam(gold, [edge, 1, back], [edge, H + 1, front], 0.052, true)
    m.beam(gold, [edge, H + 1.1, back], [edge, H + 1.1, front], 0.055, true)
    m.pane(edge, H + 0.55, z, run, 1.1, half)
  }
  plaque(world, '↑  02   /   Kantine + Quartiere', gold, x, 3.38, back + 0.2, 3.8)
  plaque(world, '↓  01   /   Technik + Ausstieg', blue, x, H + 2.85, front - 0.45, 3.8, Math.PI)
  for (const y of [0, H]) {
    const row = y ? front - 0.7 : back + 0.7
    world.point(
      'stairs' + z + '-' + y,
      y ? 'Treppe ↓ 01' : 'Treppe ↑ 02',
      x,
      row,
      new T.Group(),
      'stairs',
      0,
      y,
    )
    for (let i = 0; i < 3; i++)
      for (const s of sides)
        m.box(
          gold,
          x + s * 0.24,
          y + 0.024,
          row + (y ? -1 : 1) * i * 0.48,
          0.62,
          0.025,
          0.09,
          0,
          -s * (y ? -1 : 1) * 0.56,
          0,
          0,
          true,
        )
  }
}

function decksAndLights(world: World, m: Parts, visiting: boolean) {
  const { x, width, run } = stairs
  m.box(dark, 0, -0.13, 0, 2 * w, 0.24, 2 * d)
  m.box(navy, 0, H * 2 + 0.1, 0, 2 * w, 0.2, 2 * d)
  // Cut the stairwells out of the common ceiling instead of hiding a floor on approach.
  for (const s of sides) {
    const edge = x + (s * width) / 2
    m.box(ivory, (edge + s * w) / 2, H - 0.12, 0, w - s * edge, 0.24, 2 * d)
  }
  let last = d
  for (const center of stairs.centers) {
    const end = center + run / 2
    m.box(ivory, x, H - 0.12, (end + last) / 2, width, 0.24, last - end)
    last = center - run / 2
    staircase(world, m, center)
  }
  m.box(ivory, x, H - 0.12, (last - d) / 2, width, 0.24, last + d)
  for (const y of [0, H]) {
    const color = y ? gold : blue
    for (let z = -d + 2; z < d; z += 4) {
      m.box(y ? wood : gray, 0, y + 0.002, z, 4.74, 0.025, 3.965)
      for (const s of sides) {
        m.glow(color, s * 2.27, y + 0.021, z, 0.064, 0.02, 3.89)
        m.box(y ? ivory : navy, s * w, y + H / 2, z, 0.24, H, 3.99)
        m.box(black, s * (w - 0.15), y + 2.16, z, 0.1, 1.9, 3.69)
        m.glow(y ? 0x234259 : 0x23445a, s * (w - 0.22), y + 2.16, z, 0.05, 1.65, 3.43)
        m.box(gray,s*(w-.26),y+1.28,z,.26,.12,3.64)
        m.glow(color,s*(w-.3),y+2.85,z,.045,.029,3.4)
        m.box(navy,s*(w-.28),y+2.16,z,.12,1.74,.085)
        for(const row of [-1,1])m.box(black,s*(w-.28),y+.68,z+row*.89,.11,.37,1.6)
        // Flush floor inlays border the wooden promenade and the service aisle.
        m.box(y?0x54322a:navy,s*1.98,y+.017,z,.093,.009,3.93)
        m.glow(color,s*1.84,y+.022,z-1.85,.09,.012,.16)
        if(s<0 || !stairs.centers.some(center=>Math.abs(z-center)<7))
          m.box(y?0xc8b79c:0x324154,s*6.94,y+.004,z,8.86,.012,3.94)
        for (const offset of [1.1, 9]) {
          const row = y + H - 0.35
          m.box(dark, s * offset, row, z, 0.46, 0.17, 3.99)
          m.glow(y ? 0xffe1ac : 0xc9f6ff, s * offset, row - 0.1, z, 0.27, 0.05, 3.64)
        }
        if ((z + 2) % 8 === 0) {
          m.box(gray, 11.72 * s, y + H / 2, z, 0.48, H, 0.24)
          m.beam(gray, [s * 11.65, y + 2.7, z], [s * 10.1, y + 4.2, z], 0.14)
          m.box(y ? wood : gray, s * 1.6, y + 4, z, 3.2, 0.26, 0.27)
        }
      }
    }
    for (const [px, z, width, depth] of walls) {
      if (y && (z === 44 || z === 64)) continue
      m.box(y ? teal : navy, px, y + 2.12, z, width, 4.24, depth)
      world.block(px, z, width, depth, 4.2, y)
      const post = Math.sign(px) * 2.4
      m.glow(color, post, y + 1.9, z, 0.088, 3.8, 0.35)
      m.box(y ? wood : gray, px, y + 1.05, z, width, 0.44, 0.33)
      m.glow(color, px, y + 1.28, z, width, 0.04, 0.36)
      if (px > 0) {
        m.box(black, 0, y + 3.71, z, 4.8, 0.98, 0.36)
        const label = y
          ? z === 16
            ? 'Bordgarten'
            : z === -8
              ? 'Sternwarte'
              : z === -36
                ? 'Offiziersmesse'
                : 'Brücke'
          : z === 64
            ? 'Fracht   /   Treppe rechts ↑'
            : z === 44
              ? 'Werkstätten'
              : z === 16
                ? 'Maschinenraum'
                : z === -8
                  ? 'Labor   /   Medizin'
                  : z === -36
                    ? 'Navigation'
                    : 'Cockpit'
        plaque(world, label, color, 0, y + 3.69, z + 0.2, 4.65)
        plaque(
          world,
          y ? 'Kantine   /   Treppe ↓' : 'Heckschleuse  ↑',
          color,
          0,
          y + 3.69,
          z - 0.2,
          4.58,
          Math.PI,
        )
      }
    }
    // Two flight stations, including an observation bridge on the upper deck.
    m.box(navy, 0, y + 2.25, -d, 2 * w, 4.5, 0.3)
    m.glow(0x071626, 0, y + 2.24, -d + 0.17, 19, 2.9, 0.05)
    // Planetary telemetry above the two helm consoles.
    const globe=new T.Mesh(new T.SphereGeometry(.53,36,24),planetMaterial(world.s.p,true))
    globe.position.set(0,y+2.06,-d+.79)
    world.globes.push(globe)
    world.scene.add(globe)
    m.ring(blue,0,y+2.06,-d+.8,.64,.009,0,true)
    m.ring(color,0,y+2.06,-d+.8,.77,.012,1.18,true)
    plaque(world,worlds[world.s.p].name,blue,0,y+1.32,-d+1.03,1.04)
    for(const side of sides){
      const x=side*1.48
      plaque(world,side<0?'LEVIATHAN  IX':'SCHUB  /  2.2 ×',color,x,y+2.69,-d+.33,1.4)
      for(let j=0;j<6;j++){
        const h=y+1.43+j*.187
        const len=.28+.82*Math.abs(Math.cos(j*1.26+side))
        m.glow(0x214357,x,h,-d+.25,1.23,.095,.02)
        m.glow(j%3?blue:gold,x-.615+len/2,h,-d+.28,len,.056,.015)
      }
      for(let j=0;j<13;j++)m.glow(blue,side*(.12+j*.142),y+2.95,-d+.28,.046,j%3?.047:.11,.025)
    }
    for (let i = -4; i <= 4; i++) {
      if(i)m.box(gray, 2 * i, y + 2, -d + 0.25, 0.16, 3.7, 0.17)
      m.box(black, i * 1.55, y + 0.49, -d + 1, 1.51, 0.98, 0.95)
      m.box(dark, i * 1.55, y + 1.05, -d + 1, 1.4, 0.1, 0.76, 0.35)
      m.glow(color,i*1.55,y+1.231,-d+.69,1.29,.03,.07)
      for (let j = -2; j <= 2; j++)
        m.box(j%2?blue:color, i * 1.55 + j * 0.23, y + 1.16, -d + 0.87, 0.16, 0.04, 0.12, 0.35,0,0,0,true)
    }
    plaque(world, y ? '02  /  Kommandobrücke' : '01  /  Cockpit', color, 0, y + 3.32, -d + 0.39, 5)
    const kind = visiting ? 'catalog' : 'pilot'
    world.point(
      y ? 'bridge' : kind,
      y ? 'Kommandobrücke' : visiting ? 'Bordcomputer' : 'Cockpit',
      0,
      -d + 1.6,
      new T.Group(),
      kind,
      leviathan,
      y,
    )
    m.box(navy, 0, y + 2.25, d, 2 * w, 4.5, 0.25)
  }
  for (const s of sides) {
    m.box(gray, s * 0.78, 1.52, d - 0.2, 1.53, 3, 0.24)
    m.box(black, s * 0.82, 1.75, d - 0.36, 0.93, 0.53, 0.08)
    m.glow(gold, s * 1.56, 1.5, d - 0.31, 0.09, 3, 0.1)
  }
  plaque(world, visiting ? 'Meridian   /   09' : 'Heckschleuse', gold, 0, 3.32, d - 0.4, 4.1, Math.PI)
  const exit = visiting ? 'return' : 'exit'
  world.point(
    exit,
    visiting ? 'Zurück in Hangar 02' : 'Ausstieg',
    0,
    d - 0.58,
    new T.Group(),
    exit,
    leviathan,
  )
}

function engineering(world: World, m: Parts, visiting: boolean) {
  for (const [key, x, z] of rooms) {
    station(world, m, key, x, z, visiting)
    const [name, , color] = equipment[key]
    const s = Math.sign(x)
    plaque(world, name, color, s * 3.82, 2.82, z + 3.2, 3.25)
    m.box(black, s * 3.82, 3.48, z + 3.2, 0.06, 1.4, 0.06)
    for (const t of sides) {
      const row = z + t * 4
      if (key === 'hold' || key === 'shop' || key === 'arms') {
        for (const dx of [5, 7, 9, 11]) freight(world, m, dx * s, row, true)
        m.box(orange, 8 * s, 3.4, row, 7.8, 0.27, 0.21)
      } else if (key === 'chart') planter(world, m, x, row)
      else {
        for (const dx of [6, 9]) {
          m.tube(white, s * dx, 1.65, row, 0.95, 3.3)
          m.tube(teal, s * dx, 1.6, row, 0.97, 2.3)
          for (const h of [0.45, 1.6, 2.76]) m.ring(color, s * dx, h, row, 0.99, 0.047, half, true)
          world.block(s * dx, row, 2, 2, 3.4)
        }
      }
    }
  }
  // Power cores, coolant manifolds and shielded cable runs.
  for (const s of sides) {
    for (const z of [68, 56, 42, 22, 12, 5, -3, -29, -40, -56, -64]) {
      if (s > 0 && z === 56) continue
      for (const x of [9.5, 10.9]) {
        m.tube(gray, s * x, 2, z, 0.58, 4)
        for (const h of [0.7, 3.35]) m.tube(gold, s * x, h, z, 0.61, 0.32)
        world.block(x * s, z, 1.22, 1.22, 4)
      }
    }
    for (const x of [7.5, 8.2]) m.tube(orange, s * x, 3.8, 3, 0.14, 22, half)
    for (const z of s > 0 ? [9] : [-3, 4, 11]) {
      const x = s * 7.6
      m.tube(black, x, 2, z, 1.75, 4)
      for (let i = 0; i < 8; i++) m.ring(i % 3 ? blue : gold, x, 0.61 + i * 0.4, z, 1.77, 0.085, half, true)
      for (const t of sides) m.box(gray, x + t * 1.78, 2, z, 0.21, 4, 0.65)
      world.block(x, z, 3.8, 3.8, 4)
    }
    for (const z of [-67, -26, 24, 39, 68]) {
      for (const x of [4, 6]) freight(world, m, s * x, z, true)
    }
  }
  plaque(world, 'FUSION  /  01', gold, -7.6, 3.48, 13, 3.8)
}

function diningBooth(world: World, m: Parts, x: number, z: number) {
  m.box(wood, x, H + 0.86, z, 3.38, 0.14, 1.24, 0, 0, 0, 0.06)
  world.block(x, z, 3.5, 3.8, 1.2, H)
  for (const s of sides) {
    m.box(navy, x + s * 1.25, H + 0.4, z, 0.19, 0.8, 0.9)
    m.box(teal, x, H + 0.38, z + s * 1.36, 3.46, 0.69, 0.89, 0, 0, 0, 0.14)
    m.box(teal, x, H + 0.83, z + s * 1.77, 3.46, 0.97, 0.22, 0, 0, 0, 0.09)
    m.box(wood, x, H + 0.69, z + s * 1.91, 3.5, 1.38, 0.11)
    m.tube(ivory, x + s * 0.82, H + 0.98, z, 0.25, 0.09, 0, 0, 0.32)
    m.tube(orange, x + s * 0.82, H + 1.03, z, 0.26, 0.025)
    m.tube(white, x + s * 1.28, H + 1.07, z + 0.19, 0.1, 0.27)
  }
  m.tube(dark, x, H + 3.62, z, 0.032, 1.32)
  m.tube(wood, x, H + 2.98, z, 0.56, 0.38, 0, 0, 0.26)
  m.tube(0xffe0a1, x, H + 2.77, z, 0.5, 0.052, 0, 0, 0.5, 16, true)
}

function galleyCounter(world: World, m: Parts, visiting: boolean) {
  const x = -6.5,
    z = 41
  m.box(teal, x, H + 0.52, z, 8, 1.04, 1.15)
  m.box(ivory, x, H + 1.07, z, 8.2, 0.12, 1.3, 0, 0, 0, 0.055)
  m.glow(gold, x, H + 0.87, z + 0.58, 7.85, 0.045, 0.03)
  world.block(x, z, 8.2, 1.3, 1.18, H)
  m.box(wood, x, H + 1.72, z - 3, 8, 3.44, 1)
  world.block(x, z - 3, 8, 1, 3.44, H)
  for (let i = -3; i <= 3; i++) {
    const px = x + i
    m.box(black, px, H + 1.92, z - 2.45, 0.89, 1.54, 0.18)
    m.glow(i % 2 ? gold : blue, px, H + 2.54, z - 2.34, 0.65, 0.046, 0.05)
    for (let j = 0; j < 3; j++) {
      m.box(gray, px, H + 1.22 + 0.41 * j, z - 2.28, 0.8, 0.05, 0.31)
      m.tube([ivory, orange, teal][j], px, H + 1.4 + 0.41 * j, z - 2.25, 0.13, 0.28)
    }
    if (i) {
      m.tube(gray, px, H + 1.24, z, 0.32, 0.23, 0, 0, 0.4)
      m.tube([orange, 0x68b655, 0xfcc559][Math.abs(i) - 1], px, H + 1.36, z, 0.36, 0.02)
      for (let j = -1; j <= 1; j++) m.ball(ivory, px + 0.16 * j, H + 1.39, z + 0.08 * j, 0.063)
    }
  }
  plaque(world, 'Kantine   /   Heute gratis', gold, x, H + 3.15, z + 0.11, 6.3)
  plaque(world, 'Koch Nilo', gold, x, H + 0.55, z + 0.59, 2.12)
  for (const i of [-1, 1]) m.tube(gray, x + i * 2.75, H + 3.96, z, 0.04, 0.86)
  const chef = person(0, 0, false, ivory)
  chef.name = 'Bordkoch Nilo'
  chef.position.set(x, H, z - 1)
  const hat = new Parts()
  hat.tube(ivory, 0, 0.32, 0, 0.24, 0.32, 0, 0, 0.28)
  for (let j = 0; j < 6; j++)
    hat.ball(white, 0.19 * Math.cos(j * 1.047), 0.49, 0.19 * Math.sin(j * 1.047), 0.155, 0.16, 0.155)
  chef.getObjectByName('head')!.add(hat.done())
  world.scene.add(chef)
  world.block(x, z - 1, 1, 0.8, 2.4, H)
  world.point(
    galley.id,
    galley.name,
    x,
    z + 0.72,
    new T.Group(),
    visiting ? 'exhibit' : 'diner',
    venues.length,
    H,
  )
  return chef
}

function habitation(world: World, m: Parts, visiting: boolean) {
  const chef = galleyCounter(world, m, visiting)
  for (const z of [46, 52, 58, 64, 69]) diningBooth(world, m, -7, z)
  for (const z of [42, 36, 66]) diningBooth(world, m, 7, z)
  for (const s of sides) {
    // Crew berths with independent reading lights, footlockers and privacy dividers.
    for (const z of [19, 23, 27, 31]) {
      const x = s * 8
      world.block(x, z, 4.1, 2, 3.3, H)
      for (const y of [H + 0.42, H + 1.96]) {
        m.box(navy, x, y, z, 4, 0.5, 1.86)
        m.box(ivory, x, y + 0.33, z, 3.87, 0.23, 1.71, 0, 0, 0, 0.11)
        m.box(teal, x - s * 0.38, y + 0.47, z, 2.95, 0.16, 1.7, 0, 0, 0, 0.07)
        m.box(white, x + s * 1.42, y + 0.54, z, 0.67, 0.32, 1.29, 0, 0, 0, 0.15)
        m.glow(gold, x + s * 1.85, y + 0.95, z, 0.045, 0.14, 0.94)
      }
      m.box(wood, x + s * 1.97, H + 1.61, z, 0.21, 3.22, 1.86)
      m.box(wood, x, H + 1.61, z - 0.91, 4.1, 3.22, 0.15)
      m.box(teal, x - s * 2.45, H + 1.34, z, 0.85, 2.68, 1.85)
      m.glow(blue, x - s * 2.89, H + 1.4, z, 0.05, 0.065, 0.45)
      world.block(x - s * 2.45, z, 0.88, 1.85, 2.68, H)
    }
    plaque(world, 'Quartiere', gold, s * 4, H + 2.83, 33, 3.2)
    // Hydroponic beds and overhead irrigation.
    for (const z of [-5, 1, 7, 13]) {
      const x = s * 9
      m.box(wood, x, H + 0.44, z, 3.5, 0.88, 4.3)
      m.box(0x362927, x, H + 0.92, z, 3.2, 0.08, 4.04)
      world.block(x, z, 3.5, 4.3, 1.6, H)
      m.glow(0xffddb6, x, H + 3.78, z, 1, 0.085, 3.7)
      for (let j = -1; j <= 1; j++)
        for (let k = -1; k <= 1; k++) {
          const height = 0.49 + 0.22 * Math.sin(z + j * 4 + k)
          m.put(
            new T.DodecahedronGeometry(1).scale(0.41, height, 0.47),
            j ? 0x41985b : 0x92c953,
            x + j,
            H + 1.24,
            z + k * 1.2,
            0,
            k,
            j * 0.36,
          )
          m.ball(k ? orange : 0xe85642, x + j + 0.2, H + 1.31, z + k * 1.2 + 0.36, 0.13)
        }
    }
    for (const z of [-12, -32, -40, -56, -65]) diningBooth(world, m, s * 7, z)
    for (const z of [-46, -50, 53, 59]) {
      const x = s * 10.4
      m.tube(wood, x, H + 0.52, z, 1.15, 1.04)
      m.tube(dark, x, H + 1.51, z, 0.16, 1.35)
      m.put(new T.IcosahedronGeometry(1.21, 1), 0x398562, x, H + 2.45, z)
      world.block(x, z, 2.3, 2.3, 3, H)
    }
  }
  world.point('bunk', 'Crewquartier', -4.9, 27, new T.Group(), visiting ? 'exhibit' : 'bunk', 0, H)
  // Rotating system model beside the upper star chart.
  const orrery = new Parts()
  orrery.ball(gold, 0, 0, 0, 0.64, 0.64, 0.64, true)
  for (let j = 0; j < 6; j++) {
    const r = 1.05 + j * 0.36,
      a = j * 2.4
    orrery.ring(blue, 0, 0, 0, r, 0.018, half, true)
    orrery.ball(
      [blue, orange, 0x6effaf, white, 0xff6444, 0xac7aff][j],
      r * Math.cos(a),
      0,
      r * Math.sin(a),
      0.16,
      0.16,
      0.16,
      true,
    )
  }
  const model = orrery.done()
  model.position.set(-6.7, H + 2.13, -22)
  world.scene.add(model)
  for (const s of sides) {
    const x = s * 6.7
    m.tube(navy, x, H + 0.54, -22, 3.35, 1.08, 0, 0, 3.5, 32)
    m.ring(gold, x, H + 1.09, -22, 3.44, 0.05, half, true)
    world.block(x, -22, 6.9, 6.9, 1.1, H)
    if (s > 0) {
      m.ball(teal, x, H + 2.3, -22, 1.62, 1.62, 1.62)
      for (let j = -2; j <= 2; j++) m.ring(blue, x, H + 2.3, -22, 1.67, 0.028, half + j * 0.51, true)
    }
  }
  plaque(world, 'Sternenkarte', gold, -6.7, H + 2.94, -18.65, 4.3)
  world.point(
    'observatory',
    'Sternwarte',
    -6.7,
    -18.3,
    new T.Group(),
    visiting ? 'exhibit' : 'facility',
    5,
    H,
  )
  const crew = [
    [-3.6, 51],
    [3.85, 24],
    [-5, 1],
    [3.7, -27],
    [-4.5, -67],
  ].map(([x, z], i) => {
    const npc = person(i % 3, i, false, i % 2 ? teal : gold)
    world.scene.add(npc)
    npc.position.set(x, H, z)
    return npc
  })
  world.animateMarket = (time) => {
    pose(chef, time, 0.17 * Math.sin(3 * time))
    chef.rotation.y = 0.32 * Math.sin(time * 1.3)
    model.rotation.y = time * 0.21
    for (const [i, npc] of crew.entries()) {
      const t = time * 0.34 + i * 1.6
      const walking = i === 0 || i === 2
      if (walking) npc.position.z = (i === 0 ? 55 : 2) + Math.sin(t) * 7
      npc.rotation.y = walking ? Math.atan2(-0.14, Math.cos(t)) : half * Math.sign(npc.position.x)
      pose(npc, time + i, walking ? 0.42 * Math.sin(time * 6) * Math.abs(Math.cos(t)) : 0)
    }
  }
}
export function* buildLeviathan(world: World, visiting: boolean) {
  for (const build of [decksAndLights, engineering, habitation]) {
    const m = new Parts()
    build(world, m, visiting)
    world.scene.add(m.done())
    yield
  }
}
