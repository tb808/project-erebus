import { decks } from './decks.ts'
import type { Game } from './state.ts'

// North is the established shuttle berth. Heavy ships face south with their
// stern towards the settlement. Reserve the biggest hull even when it is empty.
const halfWidth = Math.max(...decks.map((d) => d.wing)) + 5
const depth = 2 * Math.max(...decks.map((d) => d.bow)) + 16
const north = 20
const shuttleX = -10
export const apron = { x: 0, z: north + depth / 2, w: 2 * halfWidth, d: depth }
export const deckLevel = 0.12
export const stern = north + 6
export function onApron(x: number, z: number, margin = 0) {
  return Math.abs(x - apron.x) <= halfWidth + margin && Math.abs(z - apron.z) <= depth / 2 + margin
}
export function reservedForLanding(x: number, z: number, margin = 0) {
  return (
    onApron(x, z, margin) || (Math.abs(x - shuttleX) <= 5 + margin && z >= -4 - margin && z <= north + margin)
  )
}
export function landing(s: Pick<Game, 'ship' | 'base' | 'p'>) {
  const heavy = s.ship >= 4
  // Older saves could have a colony on the new strip. Keep those buildings
  // accessible and use the original lift, with the hull above the cleared strip.
  const occupied = s.p === 0 && s.base.some((b) => onApron(b.x, b.z, 4))
  const lift = heavy && occupied
  const ramp = heavy && !lift
  const { bow } = decks[s.ship]
  const x = ramp ? apron.x : shuttleX
  return {
    heavy,
    lift,
    ramp,
    x,
    occupied,
    z: heavy ? stern + bow : 4,
    y: lift ? 16 : heavy ? deckLevel : 0,
    door: ramp ? stern - 4 : 10,
    spawn: ramp
      ? { x: x + 1.8, z: stern - 6.5, yaw: Math.PI - 0.44, pitch: 0.1 }
      : { x: x + 2.7, z: 12.8, yaw: -0.52, pitch: 0 },
  }
}
