import { dayLength } from './state.ts'
import { trades, type House, type Rect } from './interiors.ts'
import type { Community } from './settlements.ts'

type Spot = { x: number; z: number }
type Step = Spot & { distance: number }
type Route = { path: Step[]; length: number }
// Routes are planned once from the same walls, counters and street furniture
// used for collision. A half-metre grid keeps both doorways traversable.
function streets(radius: number, blocks: Rect[]) {
  const n = 4 * radius + 1,
    mid = 2 * radius
  const free = new Uint8Array(n * n).fill(1)
  for (const b of blocks) {
    const left = Math.max(0, Math.ceil(mid + 2 * b.x - b.w - 1)),
      right = Math.min(n - 1, Math.floor(mid + 2 * b.x + b.w + 1))
    for (
      let j = Math.max(0, Math.ceil(mid + 2 * b.z - b.d - 1));
      j <= Math.min(n - 1, mid + 2 * b.z + b.d + 1);
      j++
    ) {
      free.fill(0, j * n + left, j * n + right + 1)
    }
  }
  const queue = new Int32Array(n * n),
    prev = new Int32Array(n * n)
  const cell = (point: Spot) => Math.round(mid + point.z * 2) * n + Math.round(mid + point.x * 2)
  const toSpot = (k: number) => ({ x: ((k % n) - mid) / 2, z: (Math.floor(k / n) - mid) / 2 })
  const dirs = [1, -1, n, -n, n + 1, n - 1, 1 - n, -n - 1]
  return (from: Spot, to: Spot): Route => {
    const start = cell(from),
      end = cell(to)
    prev.fill(-1)
    queue[0] = start
    prev[start] = start
    let count = 1
    for (let j = 0; j < count && prev[end] < 0; j++) {
      const here = queue[j]
      for (const d of dirs) {
        const next = here + d
        if (!free[next] || prev[next] >= 0 || Math.abs((next % n) - (here % n)) > 1) continue
        const side = (next % n) - (here % n)
        if (side && Math.abs(d) > 1 && (!free[here + side] || !free[next - side])) continue
        queue[count++] = next
        prev[next] = here
      }
    }
    if (!free[start] || prev[end] < 0) throw Error('Kein Fussweg ' + JSON.stringify({ from, to }))
    const corners = [toSpot(end)]
    let direction = 0
    for (let k = end; k !== start; k = prev[k]) {
      if (direction && direction !== k - prev[k]) corners.push(toSpot(k))
      direction = k - prev[k]
    }
    corners.push(toSpot(start))
    let length = 0
    const path = corners.reverse().map((a, i) => {
      if (i) length += Math.hypot(a.x - corners[i - 1].x, a.z - corners[i - 1].z)
      return { ...a, distance: length }
    })
    return { path, length }
  }
}

function along(route: Route, amount: number) {
  const d = route.length * amount
  const { path } = route
  let i = 1
  while (i < path.length - 1 && path[i].distance < d) i++
  const a = path[i - 1],
    b = path[i],
    part = (d - a.distance) / (b.distance - a.distance || 1)
  return { x: a.x + (b.x - a.x) * part, z: a.z + (b.z - a.z) * part, angle: Math.atan2(b.x - a.x, b.z - a.z) }
}
export function* plans(p: number, houses: House[], obstacles: Rect[], town: Community) {
  const walk = streets(town.radius, obstacles),
    seconds = dayLength(p) / 24
  const specialty = town.city?.specialty
  for (const [i, home] of houses.entries()) {
    const workplace = houses[(i + 1) % houses.length]
    const job = workplace.trade,
      vendor = i === houses.length - 1
    const profession = specialty?.job === job ? specialty : trades[job]
    const warehouse = job === 6 && !vendor
    const title = warehouse ? 'Lagerist' : profession.title
    const task = warehouse ? 'Lieferungen prüfen' : profession.task
    const bed = { x: home.x - 0.76 * home.facing, z: home.z - 1.5 * home.facing }
    const desk = vendor
      ? { x: 9.5, z: 3 }
      : { x: workplace.x + 1.15 * workplace.facing, z: workplace.z - 1.5 * workplace.facing }
    const a = (i * 2.4) % (2 * Math.PI)
    const meeting = { x: Math.sin(a) * 6, z: Math.cos(a) * 6 }
    const morning = walk(bed, desk)
    const midday = walk(desk, meeting)
    const evening = walk(meeting, bed)
    // Outside duties bring staff out of the workshops between shifts.
    const errands = [
      { x: -8, z: -2, label: 'Pakete abholen' },
      { x: 3.5, z: 1, label: 'Platz begrünen' },
      { x: 9, z: 12, label: 'Leuchten warten' },
      { x: -7, z: 8, label: 'Visite' },
      { x: -8, z: 1, label: 'Essen ausgeben' },
      { x: 7, z: -7, label: 'Proben abholen' },
      { x: 8, z: -1, label: 'Markt beliefern' },
    ]
    const errand = errands[job]
    const duty = walk(desk, errand)
    const duration = (route: Route) => route.length / (seconds * 1.43)
    const start = vendor ? 6.2 : job === 0 ? 8.42 : 6.1 + (i % 5) * 0.31
    const finish = vendor ? 19 : 16.1 + (i % 6) * 0.37
    const lunch = 11.35 + (i % 4) * 0.29
    const workEnd = finish + Math.min(1.65, duration(midday))
    const returnAt = Math.max(workEnd + 0.19, 19.18 + (i % 4) * 0.21)
    const arrive = returnAt + Math.min(2.25, duration(evening))
    const wake = start - 0.36
    const rest = Math.max(arrive + 0.3, 21.56 + (i % 4) * 0.31)
    const commute = Math.min(2.06, duration(morning))
    const dutyStart = Math.max(start + commute + 0.12, 8.89 + (i % 6) * 0.3)
    // Sample absolute local time. Entering a distant town or reloading a
    // save yields the same resident position without replaying the day.
    function at(hour: number) {
      const homePose = { ...morning.path[0], angle: (-home.facing * Math.PI) / 2 }
      const stay = (route: Route, activity: string, angle: number) => ({
        ...route.path[route.path.length - 1],
        activity,
        angle,
        moving: false,
      })
      const travel = (route: Route, amount: number, activity: string, back = false) => {
        const pos = along(route, back ? 1 - amount : amount)
        return { ...pos, angle: pos.angle + (back ? Math.PI : 0), activity, moving: true }
      }
      if (hour < wake || hour >= rest) return { ...homePose, activity: 'Schlafen', moving: false }
      if (hour < start || hour >= arrive)
        return { ...homePose, activity: hour < start ? 'Frühstück' : 'Zu Hause', moving: false }
      if (hour < start + commute) return travel(morning, (hour - start) / commute, 'Arbeitsweg')
      if (!vendor) {
        const early = hour < lunch
        const begin = early ? dutyStart : lunch + 3.14
        const end = Math.min(early ? lunch - 0.19 : finish - 0.14, begin + 2 * duration(duty) + 0.39)
        const trip = Math.min(duration(duty), (end - begin) * 0.44)
        if (end - begin > duration(duty) * 1.32 && hour >= begin && hour < end) {
          if (hour < begin + trip) return travel(duty, (hour - begin) / trip, errand.label)
          if (hour > end - trip) return travel(duty, 1 - (end - hour) / trip, 'Rückweg', true)
          return stay(duty, errand.label, (Math.sign(errand.x) * Math.PI) / 2)
        }
      }
      if (!vendor && hour >= lunch && hour < lunch + 2.95) {
        const pause = hour - lunch,
          trip = Math.min(1.26, duration(midday))
        if (pause < trip) return travel(midday, pause / trip, job === 0 ? 'Post austragen' : 'Zum Platz')
        if (pause > 2.95 - trip) return travel(midday, 1 - (2.95 - pause) / trip, 'Rückweg', true)
        return stay(midday, 'Mittagspause', a + Math.PI)
      }
      if (hour < finish)
        return stay(morning, task, vendor ? -Math.PI * 0.25 : workplace.facing * Math.PI * 0.5)
      if (hour < workEnd) return travel(midday, (hour - finish) / (workEnd - finish), 'Feierabend')
      if (hour < returnAt) return stay(midday, 'Am Platz', a + Math.PI)
      if (hour < arrive) return travel(evening, (hour - returnAt) / (arrive - returnAt), 'Heimweg')
      return { ...homePose, activity: 'Zu Hause', moving: false }
    }
    yield { at, title, task, home, job, vendor }
  }
}
export type Plan = ReturnType<typeof plans> extends Generator<infer Plan> ? Plan : never
