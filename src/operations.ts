import { citadelDistance } from './citadel.ts'
import type { Game } from './state.ts'
import { completed, story } from './story.ts'

export const objective = (s: Game) => story[s.step]
export function missingTrace(s: Game) {
  const m = objective(s)
  const index = m.traces?.findIndex((_, i) => !s.evidence.includes(m.id + i)) ?? -1
  return index < 0 ? '' : 'trace' + m.id + index
}
export function forces(s: Game) {
  const team = ['Aegis']
  if (completed(s, 'watch') && s.decisions.inquiry !== 2) team.push('Talwacht')
  if (completed(s, 'sarun') && s.decisions.sarun === 1) team.push('Sarun')
  if (completed(s, 'lyr')) team.push('Lyr')
  if (completed(s, 'recruit')) team.push('Schmiedebund')
  if (s.decisions.liv === 1 && completed(s, 'betrayal')) team.push('Liv')
  return team
}
export function escortReady(s: Game) {
  const m = objective(s)
  if (!m.escort || !m.at) return false
  const lead = s.trail[0] ?? { x: m.escort[0], z: m.escort[1] }
  return Math.hypot(lead.x - m.at[0], lead.z - m.at[1]) < 7 && s.trail.length < 4
}
// Sample the player's actual path. A group stops when its guide gets too far away.
export function follow(s: Game, dt: number) {
  const start = objective(s).escort!
  const path = s.trail
  if (!path.length) path.push({ x: start[0], z: start[1] })
  const tail = path[path.length - 1]
  const gap = Math.hypot(tail.x - s.x, tail.z - s.z)
  if (gap > 12) {
    if (Math.hypot(path[0].x - s.x, path[0].z - s.z) < 7) path.splice(1)
    return false
  }
  if (gap > 1.25 && path.length < 24) path.push({ x: s.x, z: s.z })
  const a = path[0],
    b = path[1]
  if (!b) return false
  if (Math.hypot(a.x - s.x, a.z - s.z) < 1.7) {
    path.splice(1)
    return false
  }
  const d = Math.hypot(b.x - a.x, b.z - a.z)
  const speed = dt * (start[2] === 'Konvoi' ? 5.6 : 4.8)
  if (d <= speed) path.shift()
  else {
    a.x += ((b.x - a.x) * speed) / d
    a.z += ((b.z - a.z) * speed) / d
  }
  return true
}

export function relief(s: Game): [string, number] {
  return [
    ['Platten', 2],
    ['Titan', 2],
    ['Heilkraut', 2],
    ['Eisgas', 2],
    ['Wolfram', 2],
    ['Legierung', 2],
  ][s.p] as [string, number]
}

const areas: Partial<Record<number, [number, number, number, number]>> = {
  0: [-110, -49, 30, 13],
  2: [-115, -36, 24, 12],
  4: [95, 6, 34, 38],
}
export function fieldDistance(p: number, x: number, z: number) {
  if (p === 5) return citadelDistance(x, z)
  const area = areas[p]
  if (!area) return Infinity
  const [a, b, w, h] = area
  return Math.max(Math.abs(x - a) - w, Math.abs(z - b) - h)
}
