import { worlds } from './data.ts'

// Classify by material, not by ore slot. Some minerals occur on more than one world.
const underground = new Set([
  'Silizium',
  'Quarz',
  'Leuchtkristall',
  'Kryokristall',
  'Thermalkristall',
  'Energiekern',
])
export const caveOnly = (material: string) => underground.has(material)
export const surfaceOres = worlds.map((w) => w.ore.filter((name) => !caveOnly(name)))

export type Cave = {
  id: string
  name: string
  p: number
  x: number
  z: number
  y: number
  direction: number
  length: number
  bend: number
  minerals: string[]
}

// Mouth coordinates, elevation above datum, length and lateral winding of the gallery.
const layouts: [string, number, number, number, number, number][][] = [
  [
    ['Moosgrotte', -92, 28, -1, 44, 4],
    ['Wurzelklamm', -114, -262, 8, 56, -6],
  ],
  [
    ['Ockergewölbe', 92, 42, 0, 46, -5],
    ['Salzdom', 264, -134, 1, 52, 3],
  ],
  [
    ['Sporengrotte', 92, 16, 3, 50, 5],
    ['Pilzkathedrale', 360, 224, 35, 58, -4],
  ],
  [
    ['Blauer Schlund', 92, 36, 9, 52, -4],
    ['Reifgalerie', 262, -134, -5, 46, 6],
  ],
  [
    ['Glutröhre', -92, 12, 17, 48, 5],
    ['Basaltschlund', 360, 224, 10, 58, -5],
  ],
  [
    ['Echokrypta', 92, 10, 12, 44, -3],
    ['Tiefenspeicher', -330, -271, 0, 54, 4],
  ],
]
export const caves: Cave[][] = layouts.map((sites, p) =>
  sites.map(([name, x, z, y, length, bend], i) => ({
    id: p + 'cave' + i,
    name,
    p,
    x,
    z,
    y,
    length,
    bend,
    direction: i ? -1 : 1,
    minerals: worlds[p].ore.filter(caveOnly),
  })),
)

export const depthAt = (c: Cave, z: number) => (z - c.z) * c.direction
export const centerAt = (c: Cave, d: number) =>
  c.x + c.bend * Math.sin((2 * Math.PI * d) / c.length) * Math.sin((Math.PI * d) / c.length)
export const widthAt = (c: Cave, d: number) =>
  3.1 + 0.55 * Math.cos(d * 0.37 + c.p) + 3.5 * Math.exp(-(((d / c.length - 0.79) * 9) ** 2))
export const floorAt = (c: Cave, d: number) =>
  c.y - 5 * Math.sin(Math.PI * 0.5 * Math.max(0, Math.min(1, d / c.length))) ** 2
export function nearCave(p: number, x: number, z: number, margin = 0) {
  return caves[p].find((c) => {
    const d = depthAt(c, z)
    return Math.abs(x - c.x) <= 16 + margin && d >= -margin && d <= c.length + 6 + margin
  })
}
export function insideCave(p: number, x: number, z: number) {
  const c = nearCave(p, x, z)
  if (!c) return
  const d = depthAt(c, z)
  if (d <= c.length && Math.abs(x - centerAt(c, d)) <= widthAt(c, d)) return c
}
export function caveWall(p: number, x: number, z: number, r: number) {
  const c = nearCave(p, x, z, r)
  if (!c) return false
  const d = depthAt(c, z)
  return d > c.length - r || Math.abs(x - centerAt(c, d)) > widthAt(c, d) - r
}
export function clearApproach(p: number, x: number, z: number) {
  return nearCave(p, x, z, 5) || caves[p].some((c) => Math.abs(c.x - x) < 8 && Math.abs(c.z - z) < 23)
}
export const oreYield = (tool: boolean, skill: number) => 1 + Number(tool) + Number(Math.random() < skill / 5)
export const regrowth = (name: string) => (caveOnly(name) ? 480 : 360)
