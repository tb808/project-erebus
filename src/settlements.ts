import * as T from 'three'
import { Parts, black, dark, gray, orange, red, nameplate } from './models.ts'
import { worlds } from './data.ts'
import { newCities, cityRoof, monument, type Culture } from './cities.ts'
import { rng } from './expeditions.ts'
import { furnishings, storey, threshold, trades, type House, type Rect } from './interiors.ts'

// Settlements occupy the gaps between the original survey sectors.
const layouts = [
  [
    [-110, -104],
    [124, 115],
    [402, -390],
    [-395, 380],
    [-390, -116],
    [142, 412],
    [385, 135],
  ],
  [
    [116, -119],
    [-145, 127],
    [375, 402],
    [-392, -393],
    [389, -106],
    [-121, -419],
    [-417, 352],
  ],
  [
    [-115, -90],
    [145, -365],
    [-383, 143],
    [390, 380],
    [132, 133],
    [-369, -402],
    [-130, 406],
  ],
  [
    [108, -126],
    [-125, 135],
    [-402, -402],
    [134, 384],
    [411, 141],
    [406, -380],
    [-397, 392],
  ],
  [
    [-125, -113],
    [-141, 126],
    [398, -385],
    [365, 390],
    [128, -122],
    [-390, -389],
    [-388, 392],
  ],
  [
    [122, -112],
    [138, 122],
    [-385, -392],
    [-398, 391],
    [-132, -134],
    [380, 404],
    [385, -395],
  ],
]
const names = [
  ['Lindenhafen', 'Farnau', 'Quellfels', 'Moosgrund'],
  ['Qas Alur', 'Saffra', 'Namar', 'Tirad'],
  ['Luma', 'Vio', 'Myzel', 'Saia'],
  ['Kaldvik', 'Isfjord', 'Runa', 'Skeld'],
  ['Schlackentor', 'Esse', 'Rotgrat', 'Tiegel'],
  ['Nexus', 'Echo', 'Prisma', 'Relais Null'],
]
export const cultures = [
  {
    people: 'Talwacht',
    wall: 0xd6d0b3,
    roof: 0x397970,
    trim: 0xffbd69,
    hint: 'Am Fluss findest du sandige Ufer. Für eine Basis brauchst du trockenen, ebenen Boden.',
  },
  {
    people: 'Sarun',
    wall: 0xd18756,
    roof: 0x268898,
    trim: 0xffdc79,
    hint: 'Der Canyon zieht sich quer durch die Dünen. In der Oase wächst selbst hier noch etwas.',
  },
  {
    people: 'Lyr',
    wall: 0x29766a,
    roof: 0xb753a8,
    trim: 0x83ffba,
    hint: 'Nachtsegler fliegen über den Sümpfen. Scanne sie mit Q, bevor sie aufsteigen.',
  },
  {
    people: 'Eiswanderer',
    wall: 0xaccce5,
    roof: 0x3961a2,
    trim: 0xffae48,
    hint: 'Das Eis in den Fjorden trägt dich. An den Leuchtsignalen kannst du dich aufwärmen.',
  },
  {
    people: 'Schmiedebund',
    wall: 0x655553,
    roof: 0xbb4527,
    trim: 0xffcb54,
    hint: 'Die Lava brennt auch durch einen Hitzeschutz. Bleib auf dem Basalt.',
  },
  {
    people: 'Resonanz',
    wall: 0x555184,
    roof: 0x272142,
    trim: 0x77ffdf,
    hint: 'Folge den Kanälen. Die Lichter unserer Häuser erkennst du am türkisfarbenen Schimmer.',
  },
]
export type Community = {
  id: string
  x: number
  z: number
  name: string
  kind: 'city' | 'village' | 'camp'
  radius: number
  culture: Culture
  city?: (typeof newCities)[number][number]
}
// Keep the original indices for mission contacts, defeated guards and map markers.
export const communities = layouts.map((layout, p) => {
  const towns = layout.map<Community>(([x, z], i) => ({
    id: p + 'town' + i,
    x,
    z,
    culture: cultures[p],
    kind: i === 0 ? 'city' : i < 4 ? 'village' : 'camp',
    name:
      i < 4
        ? (i === 0 ? 'Stadt ' : 'Dorf ') + names[p][i]
        : 'Banditenlager ' + ['Kralle', 'Viper', 'Skorpion'][i - 4],
    radius: i === 0 ? 51 : i < 4 ? 29 : 23,
  }))
  for (const city of newCities[p])
    towns.push({
      id: p + 'town' + towns.length,
      x: city.x,
      z: city.z,
      name: 'Stadt ' + city.name,
      kind: 'city',
      radius: 49,
      culture: city,
      city,
    })
  return towns
})
export function inTown(x: number, z: number, p: number, margin = 0) {
  return communities[p].some((t) => (x - t.x) ** 2 + (z - t.z) ** 2 < (t.radius + margin) ** 2)
}
type Footprint = (x: number, z: number, w: number, d: number, h: number, base: number) => void
export const houseWidth = 7.35
export function* district(t: Community, p: number, register: Footprint) {
  const houses: House[] = [],
    obstacles: Rect[] = []
  function block(x: number, z: number, w: number, d: number, h: number, base = 0) {
    register(x, z, w, d, h, base)
    if (base < 1.9 && base + h > 0.39) obstacles.push({ x, z, w, d })
  }
  const city = t.kind === 'city',
    camp = t.kind === 'camp'
  const roadLength = city ? 90 : 50
  const roads = camp
    ? []
    : [
        { x: 0, z: 0, w: 8, d: roadLength },
        { x: 0, z: 0, w: roadLength, d: 5 },
      ]
  const tents: Rect[] = []
  const { wall, roof, trim } = t.culture,
    light = camp ? red : trim
  const random = rng(71 + t.x * 1031 + t.z)
  const group = new T.Group()
  let m = new Parts()
  const b = (...args: Parameters<Parts['box']>) => m.box(...args)
  function* house(x: number, z: number, floors: number) {
    const h = floors * storey
    const facing = (houses.length + p) % 2 ? 1 : -1
    houses.push({ x, z, floors, facing, trade: (houses.length + trades.length - 1) % trades.length })
    const paint = random() < 0.65 ? wall : roof
    // Ground-level entrances face both streets. Window bands above the
    // entrances are closed on upper floors, with a shared slab at each level.
    for (const s of [-1, 1]) {
      b(paint, x + s * 3.38, h / 2, z, 0.28, h, 7)
      block(x + s * 3.38, z, 0.28, 7, h)
      if (floors > 1) block(x, z + s * 3.39, 7, 0.26, h - storey, storey)
      for (const side of [-1, 1]) {
        b(paint, x + side * 2.25, 1.65, z + s * 3.39, 2.5, 3.3, 0.26)
        block(x + side * 2.25, z + s * 3.39, 2.5, 0.26, storey)
        b(dark, x + side * 1.08, 1.37, z + s * 3.46, 0.16, 2.74, 0.32)
        m.glow(light, x + side * 1.08, 1.49, z + s * 3.63, 0.055, 2.19, 0.03)
      }
      b(roof, x, 2.94, z + s * 3.39, 2, 0.72, 0.26)
      block(x, z + s * 3.39, 2, 0.26, 0.72, 2.58)
    }
    for (let i = 0; i <= floors; i++) {
      b(dark, x, i * storey + threshold / 2, z, houseWidth, threshold, houseWidth)
      block(x, z, houseWidth, houseWidth, threshold, i * storey)
    }
    for (let i = 0; i < floors; i++) {
      const y = 1.85 + i * storey
      for (const f of furnishings)
        block(x + f.x * facing, z + f.z * facing, f.w, f.d, f.h, i * storey + threshold)
      if (floors === 1) block(x + 2.64 * facing, z + 1.78 * facing, 0.78, 0.78, 1.26, threshold)
      b(roof, x, y + 1.19, z, 7.55, 0.35, 7.55)
      for (const s of [-1, 1]) {
        if (i) {
          b(paint, x, y - 1.26, z + s * 3.39, 6.65, 1.18, 0.26)
          b(paint, x, y + 1.07, z + s * 3.39, 6.65, 0.8, 0.26)
          m.pane(x, y, z + s * 3.44, 6.68, 1.36)
          for (const dx of [-3.2, -1.05, 1.05, 3.2]) b(dark, x + dx, y, z + s * 3.44, 0.16, 1.44, 0.28)
          m.glow(light, x, y + 0.61, z + 3.59 * s, 6.55, 0.036, 0.04)
        }
        b(black, x + 3.54 * s, y, z, 0.1, 1, 6)
        for (const offset of [-2, 0, 2]) {
          const color = random() < 0.32 ? 0x345164 : light
          if (!i && offset) m.glow(color, x + offset, y, z + 3.56 * s, 1.5, 0.61, 0.04)
          m.glow(color, x + 3.6 * s, y, z + offset, 0.04, 0.61, 1.5)
        }
      }
    }
    for (const s of [-1, 1]) {
      b(roof, x, 3.12, z + s * 3.93, 2.65, 0.19, 1.35)
      m.glow(light, x, 2.57, z + s * 3.58, 2, 0.05, 0.04)
    }
    const y = h + 0.5
    if (t.city) {
      cityRoof(m, t.city, x, y, z)
      for (const s of [-1, 1]) {
        b(roof, x + s * 3.55, h / 2, z + 3.56, 0.37, h, 0.38)
        m.glow(trim, x + s * 3.55, h / 2, z + 3.76, 0.09, h, 0.04)
      }
    } else if (p === 0 || p === 3) {
      const steep = p === 3
      for (const s of [-1, 1])
        b(
          steep ? 0xeaf8ff : roof,
          x + 2 * s,
          y + (steep ? 2.2 : 1),
          z,
          steep ? 6.4 : 4.8,
          0.38,
          8.2,
          0,
          0,
          -s * (steep ? 0.82 : 0.45),
        )
      m.tube(dark, x + 2, y + 1.8, z - 2, 0.39, 4)
    } else if (p === 1) {
      m.put(
        new T.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(3.35, 2.45, 3.35),
        roof,
        x,
        y - 0.25,
        z,
      )
      m.tube(trim, x, y + 2.85, z, 0.14, 1.5, 0, 0, 0.01)
    } else if (p === 2) {
      for (let j = 0; j < 3; j++) {
        m.tube(j === 1 ? wall : roof, x, y + j * 1.1, z, 5 - j, 1.65, 0, 0, 2.2 - j * 0.7, 9)
        m.tube(light, x, y + j * 1.1 - 0.82, z, 5 - j, 0.09, 0, 0, 5 - j, 9, true)
      }
    } else if (p === 4) {
      for (const s of [-1, 1]) {
        m.tube(dark, x + 2 * s, y + 1.5, z, 0.93, 3.5, 0, 0, 0.66)
        m.tube(orange, x + 2 * s, y + 2.9, z, 0.76, 0.4, 0, 0, 0.76, 10, true)
      }
    } else {
      b(roof, x, y + 1.8, z, 4.8, 4, 4.8)
      m.put(new T.OctahedronGeometry(1.8).scale(1, 2, 1), light, x, y + 6, z, 0, 0, 0, true)
      for (const s of [-1, 1]) m.glow(light, x + 3.55 * s, h / 2, z + 3.55, 0.13, h, 0.13)
    }
    yield
    if (houses.length % 3 === 0) {
      group.add(m.done())
      m = new Parts()
      yield
    }
  }
  if (camp) {
    for (const s of [-1, 1]) {
      for (const z of [-9, 6]) {
        const x = 11 * s
        tents.push({ x, z, w: 5.6, d: 6.8 })
        for (const a of [-1, 1]) b(0x985232, x + a * 1.35, 1.55, z, 4.4, 0.2, 7, 0, 0, -a * 0.82)
        b(dark, x, 1.4, z - 3, 2.6, 2.8, 0.2)
        b(black, x, 0.2, z, 5.6, 0.46, 6.8)
        block(x, z, 5.6, 6.8, 3)
        for (const j of [-1, 1]) {
          b(gray, x + j * 1.4, 0.66, z + 4.3, 1.27, 1.32, 1.28)
          b(orange, x + j * 1.4, 0.75, z + 4.3, 1.31, 0.15, 1.32)
          block(x + j * 1.4, z + 4.3, 1.3, 1.3, 1.3)
        }
      }
      for (const z of [-15, 15]) {
        b(dark, s * 8, 1, z, 9, 2, 0.45)
        m.glow(red, s * 8, 1.7, z, 9, 0.16, 0.49)
        block(s * 8, z, 9, 0.45, 2)
      }
    }
    for (let i = 0; i < 12; i++)
      m.put(new T.DodecahedronGeometry(0.35), gray, Math.sin(i * 0.524), 0.15, Math.cos(i * 0.524))
    m.tube(orange, 0, 0.6, 0, 0.8, 1.3, 0, 0, 0.1, 7, true)
    block(0, 0, 1.8, 1.8, 1)
  } else {
    for (const s of [-1, 1]) {
      if (t.city?.layout === 'court') {
        // A low crescent on either side of a broad courtyard.
        yield* house(s * 29, 0, 3)
        for (const d of [-1, 1]) {
          yield* house(s * 26, d * 11, 2)
          yield* house(s * 19, d * 21, 1)
          yield* house(s * 8, d * 27, 2)
          roads.push({ x: 11 * s, z: d * 15, w: 22, d: 3 })
          const postX = s * 14,
            postZ = d * 17.35
          m.tube(dark, postX, 3.5, postZ, 0.21, 7)
          block(postX, postZ, 0.42, 0.42, 7)
          b(dark, postX, 6.9, postZ, 0.38, 0.3, 4.2)
          m.tube(light, postX, 7.26, postZ, 0.27, 0.65, 0, 0, 0.15, 8, true)
          for (let j = 0; j < 3; j++) {
            const z = d * (16 + j * 1.35)
            b(j === 1 ? wall : roof, s * 7.9, 5.7, z, 16.3, 0.16, 1.32, 0, 0, s * 0.22)
            m.beam(light, [0, 3.84, z], [s * 15.85, 7.38, z], 0.045, true)
          }
        }
      } else if (t.city) {
        // Two parallel side streets, with taller buildings at both ends.
        roads.push({ x: s * 22, z: 0, w: 4, d: 52 })
        for (const z of [-21, -7, 7, 21]) yield* house(s * 15, z, Math.abs(z) === 7 ? 2 : 4)
        for (const z of [-13, 0, 13]) yield* house(s * 29, z, 3 + Math.floor(random() * 3))
        for (const d of [-1, 1]) {
          yield* house(s * 11, d * 34, 5)
          b(roof, s * 8, 8.2, d * 21, 16.6, 0.65, 2, 0, 0, s * -0.21)
          m.beam(trim, [0, 9.9, d * 21 + 1.05], [16 * s, 6.5, d * 21 + 1.05], 0.1, true)
        }
      } else {
        const row = p === 1 || p === 2 ? [-13, 0, 13] : [-12, 0, 12]
        for (const z of row) {
          const offset = (p === 2 || p === 3) && z ? -2 : random() * 1.2
          yield* house((16 + offset) * s, z, city ? 1 + Math.floor(random() * (p === 1 ? 2 : 5)) : 1)
        }
        if (city) {
          for (const z of [-24, -12, 0, 12, 24])
            yield* house((29 + random() * 4) * s, z, 3 + Math.floor(random() * (p === 5 ? 10 : 6)))
          for (const sign of [-1, 1]) {
            yield* house((14 + random() * 3) * s, 26 * sign, 2 + Math.floor(random() * 3))
            yield* house((8 + random() * 7) * s, 39 * sign, 4 + Math.floor(random() * 5))
          }
          if (s === 1 && (p === 4 || p === 5))
            for (const z of [-26, 26]) {
              b(dark, 0, 6.1, z, 28, 1.2, 2.3)
              m.glow(light, 0, 5.9, z + 1.16, 28, 0.12, 0.05)
              m.glow(light, 0, 5.9, z - 1.16, 28, 0.12, 0.05)
            }
        }
      }
      // Textile market awnings, counters and crates.
      const x = s * 10
      for (const z of [-2, 2]) m.tube(dark, x, 1.6, z, 0.09, 3.2)
      for (let j = -2; j <= 2; j++) b(j % 2 ? 0xf7dcab : roof, x, 3, j, 3.6, 0.12, 1, 0, 0, s * 0.18)
      b(wall, x, 0.59, 0, 1.85, 1.18, 4.3)
      block(x, 0, 1.85, 4.3, 1.18)
      for (let j = -2; j <= 2; j++)
        m.put(new T.DodecahedronGeometry(0.32), j % 2 ? orange : worlds[p].accent, x, 1.38, j * 0.79)
    }
    if (!city) yield* house(0, -20, 1)
    m.tube(dark, 0, 0.17, 0, 3, 0.38, 0, 0, 2.8, 12)
    m.tube(roof, 0, 1, 0, 1.5, 1.5, 0, 0, 0.8, 8)
    if (t.city) {
      monument(m, t.city)
    } else if (p === 0 || p === 2) {
      m.tube(0x554033, 0, 3.9, 0, 0.55, 5, 0, 0, 0.32)
      for (let i = 0; i < 9; i++) {
        const x = 2.1 * Math.sin(i * 2.4),
          z = 2.1 * Math.cos(i * 2.4),
          y = 5 + 0.4 * i
        m.beam(0x554033, [0, y - 2.5, 0], [x, y, z], 0.17)
        m.put(
          new T.IcosahedronGeometry(1.96, 1).scale(1, 0.7, 1),
          p === 2 ? (i % 2 ? 0x7e2f8c : 0xbc5395) : i % 2 ? 0x497435 : 0x618743,
          x,
          y,
          z,
        )
        m.ball(trim, x, y - 1.67, z, 0.13, 0.27, 0.13, true)
      }
    } else if (p === 1) {
      for (let i = 0; i < 3; i++) {
        m.tube(roof, 0, 1.7 + i * 0.78, 0, 1.42 - i * 0.42, 0.81, 0, 0, 0.51, 10)
        m.tube(0x6fffee, 0, 1.9 + i * 0.78, 0, 1.32 - i * 0.4, 0.12, 0, 0, 1.32 - i * 0.4, 10, true)
      }
      for (const z of [-11, 11])
        for (let j = -3; j <= 3; j++) {
          b(j % 2 ? roof : wall, j * 3, 6.5 + Math.abs(j) * 0.45, z, 3.1, 0.09, 5, 0, 0, Math.sign(j) * 0.15)
        }
    } else if (p === 3) {
      for (let i = -2; i <= 2; i++)
        m.put(
          new T.OctahedronGeometry(1).scale(0.59, 3.9 - Math.abs(i), 0.82),
          i % 2 ? 0x69b8f0 : 0x9bf5ff,
          i * 0.55,
          3,
          0,
          0,
          0,
          -i * 0.26,
        )
    } else if (p === 4) {
      m.tube(dark, 0, 3.6, 0, 1, 5, 0, 0, 0.68, 8)
      for (let i = 0; i < 7; i++)
        m.tube(orange, 0, 2 + i * 0.64, 0, 1.1 - i * 0.044, 0.15, 0, 0, 1.1 - i * 0.044, 8, true)
    } else {
      m.ring(trim, 0, 3.55, 0, 1.65, 0.1, 0, true)
      m.put(new T.OctahedronGeometry(0.98).scale(1, 1.5, 1), worlds[p].accent, 0, 3.5, 0, 0, 0, 0, true)
    }
    block(0, 0, 3, 3, 5)
    block(0, 0, 5.7, 5.7, 0.4)
    for (const { x, z, w, d } of roads) b(dark, x, 0.03, z, w, 0.08, d)
    for (const s of [-1, 1]) {
      b(roof, s * 4, 0.06, 0, 0.32, 0.08, city ? 90 : 50)
      for (let z = city ? -40 : -20; z <= (city ? 40 : 20); z += 5)
        m.glow(light, s * 4, 0.11, z, 0.08, 0.02, 1.32)
      for (const z of [-8, 8]) {
        b(dark, s * 9, 0.32, z, 1.25, 0.64, 3.6)
        b(roof, s * 9, 0.69, z, 1.44, 0.12, 3.75)
        b(wall, s * 9.58, 1, z, 0.18, 0.68, 3.6)
        block(s * 9, z, 1.44, 3.75, 1.3)
      }
    }
    for (const s of [-1, 1])
      for (const dir of [-1, 1]) {
        const x = 10 * s,
          z = 12 * dir
        m.tube(dark, x, 2.3, z, 0.13, 4.6)
        m.tube(light, x, 4.4, z, 0.31, 0.78, 0, 0, 0.23, 8, true)
        block(x, z, 0.27, 0.27, 4.6)
        b(roof, x + 0.77, 3, z, 1.45, 1.95, 0.085)
        m.glow(light, x + 0.77, 3, z, 0.16, 1.55, 0.09)
      }
  }
  const gate = camp ? 15 : city ? 33 : 19
  for (const s of [-1, 1]) {
    b(dark, 3 * s, 2.25, gate, 0.39, 4.5, 0.47)
    m.glow(light, 3 * s, 2.45, gate + 0.25, 0.1, 3.4, 0.08)
    block(3 * s, gate, 0.4, 0.47, 4.5)
  }
  b(black, 0, 4.6, gate, 6.6, 1.24, 0.5)
  group.add(m.done())
  const sign = new T.Group()
  sign.position.z = gate
  nameplate(sign, t.name, light, 6.4, 1.08, 4.6, 0.26)
  group.add(sign)
  if (city) {
    const ferry = new Parts()
    ferry.box(roof, 0, 0, 0, 2.7, 1.4, 5.3, 0, 0, 0, 0.55)
    ferry.box(black, 0, 0.48, 1.12, 2.36, 0.94, 2.95, 0, 0, 0, 0.42)
    for (const s of [-1, 1]) {
      ferry.box(wall, s * 1.68, 0, -0.69, 1.32, 0.56, 3, -0.13, 0, s * 0.19)
      ferry.tube(dark, 2 * s, 0, -0.84, 0.47, 3.3, Math.PI / 2)
      ferry.tube(light, 2 * s, 0, -2.5, 0.35, 0.15, Math.PI / 2, 0, 0.35, 8, true)
      ferry.glow(trim, s * 1.28, 0.1, 1.26, 0.21, 0.13, 2.18)
    }
    const craft = ferry.done()
    craft.name = 'transit'
    group.add(craft)
    group.add(craft.clone())
  }
  if (camp) {
    const fire = new Parts()
    for (let i = 0; i < 5; i++)
      fire.tube(
        i % 2 ? 0xffd95a : orange,
        0.4 * Math.cos(i * 2.4),
        0.84,
        0.4 * Math.sin(i * 2.4),
        0.32,
        1.5 + random(),
        0.19,
        0.16,
        0.01,
        5,
        true,
      )
    const flame = fire.done()
    flame.name = 'fire'
    group.add(flame)
  }
  return { group, houses, obstacles, roads, tents }
}
