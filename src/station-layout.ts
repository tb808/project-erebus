import { promenade } from './promenade.ts'
export const hall = { width: 30, north: -40, south: 40, entry: 19, launch: 23 }
export const gallery = {
  north: -312,
  annex: -190,
  west: -204,
  east: 26,
  split: -98,
  width: 64,
  extension: 148,
  door: 9,
}
export const wings = { edge: 89, north: hall.north, south: 16, passage: -34, halfDoor: 4 }
export const upper = { y: 23, z: -8 }
export const center = { x: -56, y: 12, z: -130 }
export const stationRadius = 250
export const galleryWidth = (z: number) =>
  z < gallery.annex ? -2 * gallery.west : z < gallery.split ? gallery.extension : gallery.width

export const deckWidth = (z: number) =>
  z < hall.north ? galleryWidth(z) : z < wings.south ? 2 * wings.edge : hall.width
export const wingAt = (x: number, z: number) =>
  z >= wings.north && z <= wings.south && Math.abs(x) > hall.width / 2 ? Math.sign(x) : 0

// Direct the player through the openings instead of marking a counter behind a wall.
export function marketRoute(x: number, z: number, goal: { id: string; pos: { x: number; z: number } }) {
  const here = wingAt(x, z)
  const there = wingAt(goal.pos.x, goal.pos.z)
  if (!here && !there) return goal.id
  if (here !== there && Math.hypot(Math.abs(x) - hall.width / 2, z - wings.passage) > 2) {
    return (here || there) < 0 ? 'westGate' : 'eastGate'
  }
  if ((goal.id === 'foundry' || goal.id === 'freightDesk') && z < -17 && Math.abs(x) < 40)
    return goal.id + 'Aisle'
  return goal.id
}

// In metres relative to the bazaar. The orbital shell and the walkable rooms
// use the same boundaries, including the asymmetrical flagship hall.
export function sections() {
  const bay = (west: number, east: number, north: number, south: number, height: number, base = 0) => ({
    x: (west + east) / 2,
    z: (north + south) / 2,
    w: east - west,
    d: south - north,
    height,
    base,
  })
  return [
    bay(-hall.width / 2, hall.width / 2, hall.north, hall.south, 14),
    bay(-wings.edge, -hall.width / 2, wings.north, wings.south, 14),
    bay(hall.width / 2, wings.edge, wings.north, wings.south, 14),
    bay(-gallery.width / 2, gallery.width / 2, gallery.split, hall.north, 16),
    bay(-gallery.extension / 2, gallery.extension / 2, gallery.annex, gallery.split, 22),
    bay(gallery.west, gallery.east, gallery.north, gallery.annex, 46),
    bay(
      -promenade.width / 2,
      promenade.width / 2,
      upper.z - promenade.depth / 2,
      upper.z + promenade.depth / 2,
      13,
      upper.y,
    ),
  ]
}
