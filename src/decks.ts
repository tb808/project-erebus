// All measurements in metres. x = starboard, negative z = towards the bridge.
// Room positions are shared by the actual consoles, deck plan and navigation.
export const equipment = {
  hold: ['Frachtraum', 19, 0xffbc62],
  shop: ['Werkstatt', 21, 0xff944f],
  lab: ['Forschung', 7, 0x59f6eb],
  arms: ['Waffenwerkstatt', 2, 0xff6470],
  med: ['Krankenstation', 25, 0x87ffad],
  chart: ['Navigation', 5, 0x81baff],
} as const
export type Facility = keyof typeof equipment
type Deck = {
  w: number
  d: number
  height: number
  accent: number
  // External half length, half span
  bow: number
  wing: number
  rooms: [Facility, number, number][]
  // Bulkheads as [x, z, width, depth]
  walls: [number, number, number, number][]
}
const gate = (w: number, z: number, gap = 1.35): Deck['walls'] =>
  [-1, 1].map((s) => [(s * (w + gap)) / 2, z, w - gap, 0.21])
export const leviathan = 8
export const upperFloor = 4.5
export const deckLevelAt = (y:number) => y>=upperFloor/2 ? upperFloor : 0
export const stairs = { x: 4.5, width: 3, run: 9, centers: [56, 0, -48] }
export const decks: Deck[] = [
  {
    w: 2.44,
    d: 5.4,
    height: 3.2,
    accent: 0xf78028,
    bow: 6.5,
    wing: 7,
    rooms: [['hold', 1.73, 0]],
    walls: [],
  },
  {
    w: 2.65,
    d: 6,
    height: 3.4,
    accent: 0xffbc54,
    bow: 7.67,
    wing: 7,
    rooms: [
      ['chart', -1.65, -1.4],
      ['hold', 1.73, 3],
    ],
    walls: [],
  },
  {
    w: 4.45,
    d: 5.3,
    height: 3.85,
    accent: 0x6dd9e9,
    bow: 6,
    wing: 7,
    rooms: [['hold', 3.45, 2]],
    walls: gate(4.45, -2.1),
  },
  {
    w: 2.85,
    d: 5.55,
    height: 3,
    accent: 0xff5963,
    bow: 7,
    wing: 7,
    rooms: [
      ['arms', -1.85, 2.8],
      ['hold', 1.95, 1.25],
    ],
    walls: [...gate(2.85, -0.45, 1), [-2.25, -3, 1.2, 4.9], [2.25, -3, 1.2, 4.9]],
  },
  {
    w: 4.2,
    d: 8.5,
    height: 4,
    accent: 0xffac39,
    bow: 11,
    wing: 8.5,
    rooms: [
      ['shop', -3, -1],
      ['hold', 3, 5],
    ],
    walls: [...gate(4.2, -5), [2.6, 3, 3.2, 0.22]],
  },
  {
    w: 7.8,
    d: 9.5,
    height: 4.6,
    accent: 0x4effdb,
    bow: 14,
    wing: 14,
    rooms: [
      ['lab', -6.3, 0],
      ['med', 6.35, 0],
      ['hold', 3.7, 7],
    ],
    walls: [
      ...gate(7.8, -5, 2.6),
      ...gate(7.8, 5, 2.6),
      ...[-1, 1].flatMap((s) => [-1, 1].map((t) => [s * 3, t * 3.3, 0.22, 3.4] as Deck['walls'][number])),
    ],
  },
  {
    w: 7,
    d: 17,
    height: 4.4,
    accent: 0xff5c47,
    bow: 21,
    wing: 15,
    rooms: [
      ['arms', -5.5, -6],
      ['shop', 5.5, -6],
      ['hold', -5.5, 8],
      ['med', 5.5, 8],
    ],
    walls: [
      ...gate(7, -11),
      ...gate(7, 1),
      ...gate(7, 13),
      ...[-1, 1].flatMap((s) =>
        [-9.4, -0.2, 3.4, 11.8].map((z) => [s * 2, z, 0.25, 3.25] as Deck['walls'][number]),
      ),
    ],
  },
  {
    w: 10,
    d: 24,
    height: 5.6,
    accent: 0x9bd664,
    bow: 28,
    wing: 17,
    rooms: [
      ['lab', -8, -13],
      ['med', 8, -13],
      ['chart', -8, 0],
      ['arms', 8, 0],
      ['shop', -8, 13],
      ['hold', 8, 13],
    ],
    walls: [
      ...gate(10, -19, 2.35),
      ...gate(10, -6, 2.35),
      ...gate(10, 6, 2.35),
      ...gate(10, 19, 2.35),
      ...[-1, 1].flatMap((s) =>
        [-16.6, -8.4, -3.95, 3.95, 8.4, 16.6].map((z) => [s * 2.35, z, 0.22, 4.4] as Deck['walls'][number]),
      ),
    ],
  },
  {
    w: 12,
    d: 72,
    height: 9,
    accent: 0xffbe60,
    bow: 88,
    wing: 53,
    rooms: [
      ['hold', -8, 56],
      ['shop', -8, 32],
      ['arms', 8, 32],
      ['lab', -8, -16],
      ['med', 8, -16],
      ['chart', -8, -48],
    ],
    walls: [-60, -36, -8, 16, 44, 64].flatMap((z) => gate(12, z, 2.4)),
  },
]
export function boardingZ(id: number) {
  return decks[id].d - 2.1
}
