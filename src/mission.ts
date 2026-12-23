import { payout } from './economy.ts'
import type { Stock } from './data.ts'

export type Site = [number, number, string, ('person' | 'console' | 'crate' | 'flag' | 'pad')?]
export type Objective = {
  target?: string
  cost?: Stock
  gift?: Stock
  part?: string
  alliance?: string
  defeat?: string[]
  build?: number
  scan?: boolean
  prepare?: number
  collect?: Stock
  craft?: string
  traces?: [number, number, string, string][]
  parley?: Site
  at?: Site
  // Followers retrace the route walked by the player from the pickup point.
  escort?: [number, number, string, number]
  battle?: [number, number, number]
  options?: string[]
  answer?: number
  hint?: string
  speech?: string
  orbit?: boolean
  fit?: 'board' | 'pipe' | 'coil' | 'crystal' | 'pump' | 'valve' | 'lens'
}
export type Mission = Objective & {
  id: string
  chapter: number
  planet: number
  title: string
  detail: string
  credits: number
  chain: string
}
export const guards = (camp: string) => [0, 1, 2, 3].map((i) => camp + 'guard' + i)
export const stationId = 6

export function chain(chapter: number, planet: number, name: string) {
  return (
    id: string,
    title: string,
    detail: string,
    goal: Objective & { planet?: number },
    credits = 22,
  ): Mission => {
    const m = { id, chapter, planet, chain: name, title, detail, credits, ...goal }
    if (goal.alliance || goal.part) m.credits += 32
    if (id === 'home') m.credits += 52
    m.credits = payout(m.credits)
    if (m.at) m.target = 'op' + id
    if (m.battle) m.defeat = Array.from({ length: m.battle[2] }, (_, i) => id + 'unit' + i)
    return m
  }
}
