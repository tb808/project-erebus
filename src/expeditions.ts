import { apron } from './landing.ts'
import { payout } from './economy.ts'
import { ships, worlds } from './data.ts'
import { surfaceOres } from './geology.ts'
import { add, weight, type Game } from './state.ts'

export const landLimit = 648
export const mapPercent = (value: number) => 50 + (value * 50) / landLimit
export const rng = (seed: number) => () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296

const locations = [
  'Funkrelais',
  'Schutzhütte',
  'Frachtwrack',
  'Bohrfeld',
  'Steintor',
  'Kristallhain',
  'Solarpark',
  'Aussenstation',
] as const

// One site per sector except C3, which contains the original landing area.
// Keep IDs tied to coordinates so rebuilding a world preserves discoveries.
const stride = (2 * landLimit) / 5
export const expeditions = worlds.map((_, p) => {
  const random = rng(3017 + p * 7919)
  const types = Array.from({ length: 24 }, (_, i) => locations[i % locations.length])
  return Array.from({ length: 25 }, (_, i) => {
    const col = i % 5,
      row = Math.floor(i / 5)
    if (i === 12) return null
    const sector = 'ABCDE'[col] + (row + 1)
    const offset = (n: number) => Math.round((n - 2) * stride + (random() - 0.5) * 124)
    const type = types.splice(Math.floor(random() * types.length), 1)[0]
    return {
      id: p + 'survey' + sector,
      sector,
      type,
      name: type,
      x: offset(col),
      z: row === 3 && col === 2 ? Math.max(apron.z + apron.d / 2 + 40, offset(row)) : offset(row),
      remote: col === 0 || col === 4 || row === 0 || row === 4,
      resource: surfaceOres[p][Math.floor(random() * surfaceOres[p].length)],
    }
  })
})
export type Site = NonNullable<(typeof expeditions)[number][number]>

export function nearbySite(x: number, z: number, p: number) {
  const col = Math.round(x / stride),
    row = Math.round(z / stride)
  if (Math.abs(col) > 2 || Math.abs(row) > 2) return null
  return expeditions[p][12 + 5 * row + col]
}

export function survey(s: Game, site: Site) {
  s.oxygen = 100
  if (s.logs.includes(site.id)) return 'Station bereits erfasst · O₂ aufgefüllt'
  s.logs.push(site.id)
  const xp = site.remote ? 75 : 40
  s.xp += xp
  let reward = ''
  if (site.type === 'Schutzhütte') {
    s.hp = 100
    add(s.inv, 'Medikit', 1)
    reward = 'Geheilt · +1 Medikit'
  } else if (site.type === 'Frachtwrack') {
    add(s.inv, 'Munition', 36)
    reward = '+36 Schuss'
  } else if (
    (site.type === 'Kristallhain' || site.type === 'Bohrfeld') &&
    weight(s.cargo) + 1 <= ships[s.ship][2]
  ) {
    add(s.cargo, site.resource, 2)
    reward = '+2 ' + site.resource + ' im Frachtraum'
  } else {
    const credits = payout(site.remote ? 25 : 12)
    s.credits += credits
    reward = '+' + credits + ' CR'
  }
  return site.name + ' · +' + xp + ' XP · ' + reward
}
