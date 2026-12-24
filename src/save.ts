import { stockLimit } from './market.ts'
import { contracts } from './contracts.ts'
import { requests, validLook, validPart, partKey } from './promenade.ts'
import { fresh, type Game } from './state.ts'
import { access, stepOf, story, originalStory, type MissionId } from './story.ts'
import { buildings, weapons, ships } from './data.ts'
const db = new Promise<IDBDatabase>((resolve, reject) => {
  const req = indexedDB.open('erebus', 1)
  req.onupgradeneeded = () => req.result.createObjectStore('slots')
  req.onsuccess = () => resolve(req.result)
  req.onerror = () => reject(req.error)
}).catch(() => null)
export type Slot = { time: number; state: Game }
export async function slot(id: number, s?: Game): Promise<Slot | undefined> {
  const data = s ? { time: Date.now(), state: structuredClone(s) } : null
  const storage = await db
  if (!storage) {
    if (data) localStorage.setItem('erebus' + id, JSON.stringify(data))
    return JSON.parse(localStorage.getItem('erebus' + id) || 'null')
  }
  return new Promise((resolve, reject) => {
    const tx = storage.transaction('slots', data ? 'readwrite' : 'readonly'),
      store = tx.objectStore('slots')
    if (data) store.put(data, id)
    const read = store.get(id)
    tx.oncomplete = () => resolve(read.result)
    tx.onabort = () => reject(tx.error)
  })
}
// Version 1 stored eleven numeric stages. Keep completed chapters, gear and discoveries.
export function migrate(s: Game) {
  if (s.marketSales === undefined) s.marketSales = {}
  if (s.shipment === undefined) s.shipment = 0
  if (s.contracts === undefined) s.contracts = Array(contracts.length).fill(0)
  if (s.tour === undefined) s.tour = -1
  if (s.upper === undefined) s.upper = false
  if (s.errands === undefined) s.errands = requests.map(() => 0)
  if (s.look === undefined) s.look = [0, 0, 0, 0]
  if (s.collection === undefined) s.collection = []
  if (s.v === 5) return s
  if (s.v === 4) {
    if (!Number.isInteger(s.step) || !originalStory[s.step]) throw Error()
    s.step = stepOf(originalStory[s.step].id)
    s.v = 5
    return s
  }
  if (![1, 2, 3].includes(s.v)) throw Error()
  const original = s.v
  const previous3 =
    'mara,shelter,raider,liv,outage,power,bench,toma,juna,camp,enno,watch,seal,repair,signal,air,hunter,sefa,pit,miners,mine,prism,sarun,song,clinic,pollen,serum,lyr,freight,polar,frost,heater,array,radar,ice,heat,siege,shift,foundry,reactor,relay,intercept,warden,keeper,thieves,scribe,copy,archive,free'.split(
      ',',
    )
  if (s.v === 3) {
    if (!Number.isInteger(s.step) || !previous3[s.step]) throw Error()
    s.step = stepOf(previous3[s.step])
  }
  if (s.v === 2) {
    const previous: MissionId[] = [
      'mara',
      'shelter',
      'raider',
      'liv',
      'power',
      'bench',
      'toma',
      'juna',
      'camp',
      'enno',
      'watch',
      'repair',
      'signal',
      'air',
      'hunter',
      'sefa',
      'mine',
      'sarun',
      'song',
      'lyr',
      'freight',
      'polar',
      'frost',
      'radar',
      'ice',
      'heat',
      'siege',
      'reactor',
      'intercept',
      'warden',
      'archive',
      'free',
    ]
    if (!Number.isInteger(s.step) || !previous[s.step]) throw Error()
    s.step = stepOf(previous[s.step])
  }
  if (original === 1) {
    const stages: MissionId[] = [
      'mara',
      'mara',
      'mara',
      'signal',
      'hunter',
      'song',
      'frost',
      'siege',
      'warden',
      'archive',
      'free',
    ]
    if (!Number.isInteger(s.step) || !stages[s.step]) throw Error()
    s.pact = s.step >= 3 ? 1 : 0
    s.step = stepOf(stages[s.step])
  }
  Object.assign(s, {
    v: 5,
    seen: [],
    decisions: {},
    crafted: [],
    evidence: [],
    trail: [],
    battle: {},
    aid: [0, 0, 0, 0, 0, 0],
  })
  if (s.step > stepOf('sarun')) s.decisions.sarun = 1
  if (s.step > stepOf('watch') && !s.pact) s.pact = 1
  s.waypoint = ''
  if (s.step < access[s.p] || (s.step <= stepOf('air') && s.mode !== 'land')) {
    Object.assign(s, { p: 0, mode: 'land', x: 0, y: 0, z: 18, yaw: 0, pitch: 0, rover: false, oxygen: 100 })
  }
  return s
}
export function validate(s: Game) {
  migrate(s)
  const ok = (x: number, max: number) => Number.isInteger(x) && x >= 0 && x < max
  const template = fresh()
  for (const k of Object.keys(template) as (keyof Game)[]) {
    if (
      s[k] == null ||
      typeof s[k] !== typeof template[k] ||
      Array.isArray(s[k]) !== Array.isArray(template[k])
    )
      throw Error()
    if (typeof template[k] === 'number' && !Number.isFinite(s[k])) throw Error()
  }
  if (
    s.v !== 5 ||
    !Number.isSafeInteger(s.shipment) ||
    s.shipment < 0 ||
    Object.entries(s.marketSales).some(
      ([k, n]) => !Object.hasOwn(stockLimit, k) || !ok(n, stockLimit[k] + 1),
    ) ||
    ![s.decisions, s.battle].every((b) => typeof b === 'object' && !Array.isArray(b)) ||
    Object.entries(s.decisions).some(
      ([id, n]) => !story.slice(0, s.step).some((m) => m.id === id && m.options?.[n - 1]) || !ok(n - 1, 3),
    ) ||
    s.seen.concat(s.crafted, s.evidence).some((id) => typeof id !== 'string') ||
    s.trail.length > 24 ||
    s.trail.some((t) => !t || !Number.isFinite(t.x) || !Number.isFinite(t.z)) ||
    Object.values(s.battle).some((t) => !t || ![t.x, t.z, t.hp].every(Number.isFinite)) ||
    s.aid.length !== 6 ||
    s.aid.some((n) => !ok(n, 4)) ||
    !ok(s.pact, 3) ||
    !['land', 'space', 'cabin', 'station'].includes(s.mode) ||
    !ok(s.p, 6) ||
    !ok(s.gun, weapons.length) ||
    !ok(s.ship, ships.length) ||
    !ok(s.tour + 1, ships.length + 1) ||
    (s.tour !== -1 && s.mode !== 'station') ||
    (s.upper && (s.mode !== 'station' || s.tour !== -1)) ||
    s.errands.length !== requests.length ||
    requests.some((job, i) => !ok(s.errands[i], job.steps.length + 3)) ||
    !validLook(s.look) ||
    s.collection.some(
      (key) => !Number.isInteger(key) || key % 100 === 0 || !validPart(Math.floor(key / 100), key % 100),
    ) ||
    s.look.some((id, i) => id && !s.collection.includes(partKey(i, id))) ||
    !ok(s.step, story.length) ||
    s.step < access[s.p] ||
    (s.mode !== 'land' && s.step <= stepOf('air')) ||
    !ok(s.ending + 1, 4) ||
    s.base.length > 500 ||
    s.base.some(
      (b) => !ok(b.id, buildings.length) || !Number.isFinite(b.x) || !Number.isFinite(b.z) || !ok(b.turn, 4),
    ) ||
    [s.guns, s.scans, s.tech, s.rep, s.visited, s.mags, s.up, s.jobs, s.skill, s.staff, s.fleet].some((a) =>
      a.some((n) => !Number.isInteger(n)),
    ) ||
    s.guns.some((n) => !ok(n, 7)) ||
    s.scans.some((n) => !ok(n, 6)) ||
    s.mags.length !== 7 ||
    s.rep.length !== 6 ||
    s.jobs.length !== 6 ||
    s.contracts.length !== contracts.length ||
    contracts.some((c, i) => !ok(s.contracts[i], c.stages.length + 3)) ||
    s.skill.length !== 4 ||
    [s.inv, s.cargo, s.warehouse, s.taken].some((b) =>
      Object.entries(b).some(([k, v]) => !/^([\p{L}\d]+)$/u.test(k) || !Number.isFinite(v) || v < 0),
    )
  )
    throw Error()
  return s
}
