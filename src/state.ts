import { rewards } from './economy.ts'
import { requests } from './promenade.ts'
import { buildings, weapons, ships, type Stock } from './data.ts'
import { story } from './story.ts'
export type Base = { id: number; x: number; z: number; turn: number; on: boolean }
export const settings = {
  quality: 90,
  shadow: 1,
  fov: 74,
  volume: 35,
  sense: 100,
  range: 275,
  density: 80,
  fps: 60,
  particles: 1,
  outside: 0,
}
export function fresh() {
  return {
    v: 5,
    decisions: {} as Record<string, number>,
    seen: [] as string[],
    trail: [] as { x: number; z: number }[],
    crafted: [] as string[],
    evidence: [] as string[],
    battle: {} as Record<string, { x: number; z: number; hp: number }>,
    aid: [0, 0, 0, 0, 0, 0],
    pact: 0,
    mode: 'land' as 'land' | 'space' | 'cabin' | 'station',
    x: -10,
    z: 18,
    y: 0,
    yaw: 0,
    pitch: 0,
    p: 0,
    hp: 100,
    stamina: 100,
    oxygen: 100,
    shield: 35,
    clock: 0,
    credits: rewards.start,
    shipment: 0,
    marketSales: {} as Stock,
    inv: { Eisen: 4, Kupfer: 2, Munition: 72, Medikit: 3, Sauerstoff: 1 } as Stock,
    warehouse: {} as Stock,
    cargo: {} as Stock,
    gun: 0,
    guns: [0],
    mags: weapons.map((w) => Number(w[3])),
    mods: [] as string[],
    armor: true,
    ship: 0,
    tour: -1,
    upper: false,
    errands: requests.map(() => 0),
    look: [0, 0, 0, 0],
    collection: [] as number[],
    fleet: [0],
    hull: 100,
    up: [] as number[],
    tech: [] as number[],
    base: [] as Base[],
    battery: 0,
    staff: [] as number[],
    xp: 0,
    skill: [0, 0, 0, 0],
    step: 0,
    ending: -1,
    jobs: [0, 0, 0, 0, 0, 0],
    contracts: Array<number>(24).fill(0),
    rep: [0, 0, 0, 0, 0, 0],
    scans: [] as number[],
    visited: [0],
    taken: {} as Stock,
    dead: [] as string[],
    logs: [] as string[],
    rover: false,
    waypoint: '',
  }
}
export type Game = ReturnType<typeof fresh>
export const count = (b: Stock, k: string) => b[k] || 0
export const add = (b: Stock, k: string, n: number) => {
  b[k] = count(b, k) + n
  if (!b[k]) delete b[k]
}
export const has = (b: Stock, c: Stock) => Object.keys(c).every((k) => count(b, k) >= c[k])
export function pay(b: Stock, c: Stock) {
  if (!has(b, c)) return false
  for (const k in c) add(b, k, -c[k])
  return true
}
export const weight = (b: Stock) =>
  Object.entries(b).reduce((a, [k, n]) => a + n * (['Munition', 'Zellen'].includes(k) ? 0.02 : 0.5), 0)
export const limit = (s: Game) => 45 + (s.tech.includes(0) ? 40 : 0) + (s.rover ? 45 : 0)
export const storage = (s: Game) => s.base.filter((b) => b.id === 2).length * 80
export const maxHull = (s: Game) => ships[s.ship][3] + (s.up.includes(1) ? 70 : 0) + (s.pact === 2 ? 40 : 0)
export function buyShip(s: Game, id: number) {
  if (!ships[id] || s.fleet.includes(id) || s.credits < ships[id][4]) return false
  s.credits -= ships[id][4]
  s.fleet.push(id)
  return true
}
export function selectShip(s: Game, id: number) {
  if (!ships[id] || !s.fleet.includes(id) || s.ship === id || weight(s.cargo) > ships[id][2]) return false
  s.ship = id
  s.hull = maxHull(s)
  return true
}
export const maxShield = (s: Game) => 35 + (s.tech.includes(4) ? 60 : 0) + (s.pact === 1 ? 20 : 0)
export const magazineSize = (id: number, mods: readonly string[]) =>
  Math.floor(weapons[id][3] * (mods.includes(id + 'm') ? 1.5 : 1))
export const mag = (s: Game) => magazineSize(s.gun, s.mods)
export const ammo = (s: Game) => (s.gun >= 5 ? 'Zellen' : 'Munition')
export function advance(s: Game) {
  if (s.step >= story.length - 1) return 0
  const { credits: reward, gift, alliance, id } = story[s.step++]
  s.trail = []
  s.battle = {}
  if (id === 'upgrade' && !s.up.includes(1)) {
    s.up.push(1)
    s.hull = maxHull(s)
  }
  if (id === 'sarun' && s.decisions.sarun === 1) {
    add(s.inv, 'Titan', 3)
    add(s.inv, 'Platten', 3)
  }
  if (gift) for (const [k, n] of Object.entries(gift)) add(s.inv, k, n)
  if (alliance && (id !== 'sarun' || s.decisions.sarun === 1)) s.rep[5] += 10
  s.credits += reward
  s.xp += 150
  s.rep[0] += 2
  return reward
}
export function unlock(s: Game, i: number) {
  if (!s.guns.includes(i)) {
    s.guns.push(i)
    add(s.inv, i >= 5 ? 'Zellen' : 'Munition', 60)
  }
  s.gun = i
}
export const dayLength = (p: number) => 2 * Math.PI * (85 + 8 * p)
const sunAngle = (s: Game, p: number) => s.clock / (85 + 8 * p) + 0.7
export const daylight = (s: Game, p = s.p) => Math.sin(sunAngle(s, p))
export const localHour = (s: Game) => (6 + (sunAngle(s, s.p) * 12) / Math.PI) % 24
export function localTime(s: Game) {
  const minutes = Math.floor(localHour(s) * 60)
  return [Math.floor(minutes / 60), minutes % 60].map((n) => String(n).padStart(2, '0')).join(':')
}
export const storm = (s: Game, p = s.p) => (s.clock + p * 17) % 175 > 139
export function grid(s: Game) {
  let supply = 0,
    demand = 0
  for (const b of s.base)
    if (b.on) {
      const w = buildings[b.id][2]
      if (w > 0)
        supply +=
          b.id === 1
            ? Math.ceil(w * Math.min(1, Math.max(0, daylight(s, 0) * 1.7)) * (storm(s, 0) ? 0.45 : 1))
            : w
      else demand -= w
    }
  let left = supply + (s.battery > 0 ? demand : 0)
  const active = s.base.map((b) => {
    const use = Math.max(0, -buildings[b.id][2])
    if (!b.on || use > left) return false
    left -= use
    return true
  })
  return { supply, demand, active, online: (i: number) => s.base.some((b, j) => b.id === i && active[j]) }
}
export function tickBase(s: Game, dt: number) {
  const net = grid(s)
  s.battery = Math.max(
    0,
    Math.min(
      s.base.filter((b) => b.on && b.id === 12).length * 120,
      s.battery + (net.supply - net.demand) * dt,
    ),
  )
  if (Math.floor(s.clock / 30) === Math.floor((s.clock - dt) / 30)) return
  const w = s.warehouse
  for (const [i, b] of s.base.entries())
    if (net.active[i]) {
      const n = s.staff.includes(0) ? 2 : 1
      if (b.id === 14 && pay(w, { Eisen: 3 })) add(w, 'Platten', 2)
      if (weight(w) + n > storage(s)) continue
      if (b.id === 6) add(w, ['Eisen', 'Kupfer'][Math.floor(s.clock / 30) % 2], n)
      if (b.id === 8) add(w, 'Heilkraut', n)
      if (b.id === 13) add(w, 'Medikit', n)
      if (b.id === 10 && s.staff.includes(1) && pay(w, { Platten: 1 })) s.credits += rewards.plate
    }
}
