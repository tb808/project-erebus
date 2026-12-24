import { trackedRequest } from './promenade.ts'
import { trackedContract, contractTarget } from './contracts.ts'
import { buildings, research, worlds, recipes, type Stock } from './data.ts'
import { missingTrace } from './operations.ts'
import { count, has, type Game } from './state.ts'
import { completed, finalStep, stationId, story, type MissionId } from './story.ts'
import type { Point } from './world.ts'
import { caves, insideCave } from './geology.ts'

export function environment(s: Game, p: number) {
  const air = p !== 0 && p !== 2
  const tech = p === 3 ? 1 : p === 4 ? 2 : undefined
  const protection = tech !== undefined ? research[tech][0] : p === 2 ? 'Filter' : ''
  const protectedSuit = tech !== undefined ? s.tech.includes(tech) : p !== 2 || !!s.inv.Filter
  const reserve = p === 1 && !completed(s, 'sefa') ? 2 : 1
  const checks = []
  if (protection) checks.push((protectedSuit ? '✓ ' : 'Fehlt · ') + protection)
  if (air)
    checks.push(
      (count(s.inv, 'Sauerstoff') >= reserve ? '✓ ' : 'Fehlt · ') +
        'O₂-Vorrat ' +
        Math.min(reserve, count(s.inv, 'Sauerstoff')) +
        '/' +
        reserve,
    )
  const hint = [
    'Atemluft vorhanden. Baue und forsche hier.',
    'Hitze, kein Atemsauerstoff. Mit 5 nachfüllen, im Schutz auftanken.',
    'Atemluft vorhanden. Der Filter schützt im Sumpf und bei Giftwolken.',
    'Extreme Kälte, keine Atemluft. Polaranzug auf Aether erforschen.',
    'Extreme Hitze, keine Atemluft. Hitzeschild auf Aether erforschen. Lava meiden.',
    'Keine Atemluft. O₂ mit 5 nachfüllen. Munition und Medikits mitnehmen.',
  ][p]
  return {
    air,
    tech,
    protectedSuit,
    reserve,
    hint,
    checks,
    ready: protectedSuit && (!air || count(s.inv, 'Sauerstoff') >= reserve),
  }
}

export function atMission(s: Game) {
  const m = story[s.step]
  if (m.planet === stationId) return s.mode === 'station'
  if (m.prepare && m.prepare > 1 && environment(s, m.prepare).ready)
    return s.mode === 'land' || s.mode === 'cabin'
  return s.p === m.planet && s.mode === (m.orbit ? 'space' : 'land')
}

// Use persistent facts so that building, scanning or clearing a camp early still counts.
export function objectiveMet(s: Game) {
  const m = story[s.step]
  if (!atMission(s)) return false
  if (m.craft) return s.crafted.includes(m.craft)
  if (m.build !== undefined) return s.base.some((b) => b.id === m.build)
  if (m.defeat) return m.defeat.every((id) => s.dead.includes(id))
  if (m.scan) return s.scans.includes(m.planet)
  if (m.collect) return has(s.inv, m.collect) || (m.id === 'ice' && s.tech.includes(2))
  if (m.prepare !== undefined) return environment(s, m.prepare).ready
  return false
}

export function needs(s: Game): Stock {
  const m = story[s.step]
  if (m.craft) return recipes.find((r) => r[0] === m.craft)![2]
  if (m.build !== undefined) return buildings[m.build][1]
  if (m.prepare !== undefined) {
    const gear = environment(s, m.prepare)
    if (!gear.protectedSuit && gear.tech !== undefined && !s.base.some((b) => b.id === 4))
      return buildings[4][1]
    return {
      ...(!gear.protectedSuit && gear.tech !== undefined ? research[gear.tech][1] : {}),
      Sauerstoff: gear.reserve,
    }
  }
  return m.cost ?? m.collect ?? {}
}

export const destinationName = (p: number) => (p === stationId ? 'Meridian' : worlds[p].name)

export function taskTitle(s: Game) {
  const m = story[s.step]
  if (s.step === finalStep) return m.title
  if (!atMission(s)) {
    const goal = destinationName(m.planet)
    if (s.mode === 'station') return 'E · Abdocken nach ' + goal
    if (s.mode === 'cabin') return 'E · Am Cockpit starten nach ' + goal
    if (s.mode === 'space') {
      if (m.planet === stationId) return 'G · Meridian anfliegen und mit E andocken'
      if (m.orbit && m.planet === 2) return 'M · In den Orbit von Nyxis fliegen'
      if (m.id === 'intercept') return 'M · Fliege zum Abfangjäger bei Erebus-6'
      return 'M · ' + goal + ' anfliegen und mit E landen'
    }
    return (m.orbit ? 'Zum Orbit von ' : 'Reise nach ') + goal + ' · E am Heck'
  }
  const trace = missingTrace(s)
  if (trace) return 'Untersuche die Spur · ' + m.traces![Number(trace.at(-1))][2]
  const cost = needs(s)
  const missing = Object.keys(cost).filter((k) => count(s.inv, k) < cost[k])
  if (missing.length)
    return m.title + ' · ' + missing.map((k) => k + ' ' + count(s.inv, k) + '/' + cost[k]).join(' · ')
  return m.title
}

const tips: Record<string, string> = {
  mara: 'WASD gehen · E sprechen',
  shelter: 'B → Wohnmodul · R drehen · Linksklick platzieren',
  power: 'M Höhlen suchen · F Licht · 2 Multitool · B bauen',
  bench: '2 Multitool · Linksklick abbauen · B bauen',
  song: 'Q innerhalb von 25 m',
  air: 'I · Sauerstoff herstellen oder am Markt kaufen',
  ice: 'M Eishöhle suchen · F Licht · 2 Multitool',
  intercept: 'Linksklick halten · WASD ausweichen',
}
export function taskHint(s: Game) {
  const m = story[s.step]
  if (s.step === finalStep) return s.mode === 'land' ? 'J · Aufbauhilfe und Nebenmissionen' : ''
  if (!atMission(s)) {
    if (s.mode === 'cabin') return 'E am Frachtraum zum Umladen'
    if (m.planet !== stationId && m.planet > 0) {
      const gear = environment(s, m.planet)
      return worlds[m.planet].temp + ' °C · ' + gear.checks.join(' · ')
    }
    return ''
  }
  if (missingTrace(s)) return 'Q · Spur aus höchstens sechs Metern scannen'
  if (m.escort) {
    const lead = s.trail[0] ?? { x: m.escort[0], z: m.escort[1] }
    const gap = Math.round(Math.hypot(s.x - lead.x, s.z - lead.z))
    return (
      m.escort[2] +
      ' · ' +
      gap +
      ' m · ' +
      (gap > 10 ? 'Zur Gruppe zurückkehren' : 'Am Ziel gemeinsam E drücken')
    )
  }
  if (m.hint) return m.hint
  if (m.orbit && m.target) return 'WASD · 22 m Abstand · unter 10 m/s · E koppeln'
  if (m.defeat && !m.orbit) return '1 Waffe · Rechts zielen · Links feuern · R nachladen'
  if (m.prepare && m.prepare !== 1) {
    if (!environment(s, m.prepare).protectedSuit) {
      if (!s.base.some((b) => b.id === 4)) return 'B → Forschung bauen · 3 Silizium und 3 Eisen'
      return 'Forschung öffnen · Bei Strommangel Basis prüfen'
    }
    return 'I → Sauerstoff herstellen oder am Markt kaufen'
  }
  return tips[m.id] ?? (m.target ? 'Folge der Markierung · E am Ziel' : '')
}

export function taskTarget(s: Game, points: Point[]) {
  if(s.upper)return trackedRequest(s)?.target ?? s.waypoint
  const contract = trackedContract(s)
  if (contract) return contractTarget(s, contract)
  if (s.waypoint) return s.waypoint
  if (s.tour >= 0) return 'return'
  const cave = s.mode === 'land' ? insideCave(s.p, s.x, s.z) : undefined
  if (cave) {
    const cost = atMission(s) ? needs(s) : {}
    const ore = points.find(
      (q) => q.cave === cave.id && cost[q.name] > count(s.inv, q.name) && !(s.taken[q.id] > s.clock),
    )
    return ore?.id ?? cave.id
  }
  if (s.step === finalStep) return ''
  const m = story[s.step]
  if (!atMission(s)) {
    if (s.mode === 'station') return 'launch'
    if (s.mode === 'cabin') return 'pilot'
    if (s.mode === 'space') return m.planet === stationId ? 'dock' : 'planet' + m.planet
    return 'ship'
  }
  if (m.escort) {
    const a = s.trail.at(-1) ?? { x: m.escort[0], z: m.escort[1] }
    if (Math.hypot(s.x - a.x, s.z - a.z) > 9) return 'escort0'
  }
  if (missingTrace(s)) return missingTrace(s)
  if (m.parley && !s.dead.some((id) => m.defeat!.includes(id))) return 'parley'
  if (m.defeat) return m.defeat.find((id) => !s.dead.includes(id)) ?? ''
  if (m.scan) return 'animal0'
  const cost = needs(s)
  if (!has(s.inv, cost)) {
    let closest = Infinity,
      target = ''
    for (const q of points) {
      if (q.kind !== 'ore' || s.taken[q.id] > s.clock || !(cost[q.name] > count(s.inv, q.name))) continue
      const goal = q.cave ? caves[s.p].find((c) => c.id === q.cave)! : q.pos
      const d = Math.hypot(goal.x - s.x, goal.z - s.z)
      if (d < closest) {
        closest = d
        target = q.cave ?? q.id
      }
    }
    if (target) return target
    // If both caves are exhausted, lead to the first deposit that will recover.
    const recovering = points
      .filter((q) => q.cave && cost[q.name] > count(s.inv, q.name))
      .sort((a, b) => s.taken[a.id] - s.taken[b.id])[0]
    if (recovering?.cave) return recovering.cave
    if (
      Object.keys(cost).some(
        (k) => count(s.inv, k) < cost[k] && ['Platten', 'Medikit', 'Sauerstoff', 'Elektronik'].includes(k),
      )
    )
      return 'shop'
  }
  if (m.craft || (m.prepare && m.prepare > 1 && s.base.some((b) => b.id === 4))) return 'backup'
  return m.target ?? ''
}
