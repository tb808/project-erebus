import { stationRadius } from './station-layout.ts'
import { Vector3 } from 'three'
import { worlds } from './data.ts'
import type { Game } from './state.ts'
import { access } from './story.ts'

// Chart units map to 1.1 km. Vertical offsets keep the planets off a single plane.
export const orbits = [
  { id: 4, distance: 1.7, angle: -1.35, size: 0.37 },
  { id: 1, distance: 2.6, angle: 0.44, size: 0.49 },
  { id: 0, distance: 3.52, angle: 2.79, size: 0.66 },
  { id: 2, distance: 4.53, angle: -0.72, size: 0.56 },
  { id: 3, distance: 5.67, angle: 0.92, size: 0.53 },
  { id: 5, distance: 6.8, angle: -2.13, size: 0.47 },
] as const
export const scale = 1100
export const planets = worlds.map(({ name }, index) => {
  const { angle, distance, size } = orbits.find((o) => o.id === index)!
  const radius = Math.round(size * 820)
  return {
    id: 'planet' + index,
    name,
    index,
    radius,
    range: 2.35 * radius,
    center: new Vector3(
      Math.cos(angle) * distance * scale,
      [0, 310, -420, 650, -300, 120][index],
      Math.sin(angle) * distance * scale,
    ),
  }
})
export const meridian = {
  id: 'dock',
  name: 'Station Meridian',
  index: -1,
  radius: stationRadius,
  range: 560,
  center: new Vector3(-1550, 220, -1200),
}
export const destinations = [...planets, meridian]
export type Destination = typeof meridian
export const starRadius = 420
const obstacles = [...destinations, { center: new Vector3(), radius: starRadius }]
// Keep the chase camera in front of solid bodies, even when backing up to a planet.
export function cameraClearance(origin: Vector3, offset: Vector3) {
  let distance = offset.length()
  const direction = offset.clone().normalize()
  for (const body of obstacles) {
    const center = body.center.clone().sub(origin)
    const projection = center.dot(direction)
    if (projection <= 0) continue
    const square = (body.radius + 3) ** 2 - center.lengthSq() + projection ** 2
    if (square > 0) distance = Math.min(distance, Math.max(1, projection - Math.sqrt(square)))
  }
  return distance
}
export function obscured(pos: Vector3, target: Vector3) {
  const dir = target.clone().sub(pos)
  const distance = dir.length()
  dir.normalize()
  return obstacles.some((body) => {
    const offset = body.center.clone().sub(pos)
    const d = offset.dot(dir)
    return d > 0 && d < distance - body.radius && offset.lengthSq() - d * d < body.radius ** 2
  })
}
export const locked = (s: Game, index: number) =>
  index >= 0 && index < access.length && s.step < access[index]
function exclusionRadius(body: { radius: number; index?: number; range?: number }, s?: Game) {
  return s && body.index !== undefined && locked(s, body.index) ? body.range! : body.radius
}
export const distanceLabel = (d: number) =>
  d >= 1000 ? (d / 1000).toFixed(1).replace('.', ',') + ' km' : Math.round(d) + ' m'
export const position = (s: Game) => new Vector3(s.x, s.y, s.z)
export const arrival = (body: Destination) =>
  body.center
    .clone()
    .add(body === meridian ? new Vector3(167, 206, 348) : new Vector3(0, body.radius * 0.32, body.radius * 2))
export function placeShip(s: Game, body: Destination) {
  const p = arrival(body)
  const { x, y, z } = p.clone().sub(body.center)
  Object.assign(s, {
    x: p.x,
    y: p.y,
    z: p.z,
    yaw: Math.atan2(x, z),
    pitch: -Math.atan2(y, Math.hypot(x, z)) - (body === meridian ? 0.065 : 0),
  })
}
export function currentOrbit(s: Game) {
  if (s.mode === 'station') return -1
  if (s.mode !== 'space') return s.p
  const here = position(s)
  return planets.findIndex((p) => !locked(s, p.index) && here.distanceTo(p.center) < p.range)
}

// Steer along the tangent to the nearest obstructing sphere, then turn back on course.
export function course(pos: Vector3, target: Destination, s?: Game) {
  const direction = target.center.clone().sub(pos).normalize()
  let nearest = pos.distanceTo(target.center)
  let heading = direction
  for (const body of obstacles) {
    if (body === target) continue
    const offset = body.center.clone().sub(pos)
    const ahead = direction.dot(offset)
    if (ahead <= 0 || ahead >= nearest) continue
    const side = direction.clone().multiplyScalar(ahead).sub(offset)
    const margin = exclusionRadius(body, s) + 95
    if (side.lengthSq() >= margin * margin) continue
    nearest = ahead
    const axis = offset.normalize()
    if (side.lengthSq() < 1e-6) side.set(0, Math.abs(axis.y) > 0.9 ? 0 : 1, Math.abs(axis.y) > 0.9 ? 1 : 0)
    side.addScaledVector(axis, -side.dot(axis)).normalize()
    const sin = Math.min(1, margin / pos.distanceTo(body.center))
    heading = axis.multiplyScalar(Math.sqrt(1 - sin * sin)).addScaledVector(side, sin)
  }
  return heading
}
export function constrainFlight(pos: Vector3, s?: Game) {
  pos.clampLength(0, 14500)
  for (const body of obstacles) {
    const radius = exclusionRadius(body, s) + 25
    if (pos.distanceToSquared(body.center) < radius ** 2) {
      pos.sub(body.center)
      if (!pos.lengthSq()) pos.z = 1
      pos.setLength(radius).add(body.center)
    }
  }
}
