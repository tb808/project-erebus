import { buildings, research, worlds, type Stock } from './data.ts'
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
  return s.p === m.planet && s.mode === (m.id === 'intercept' ? 'space' : 'land')
}

// Use persistent facts so that building, scanning or clearing a camp early still counts.
export function objectiveMet(s: Game) {
  const m = story[s.step]
  if (!atMission(s)) return false
  if (m.build !== undefined) return s.base.some((b) => b.id === m.build)
  if (m.defeat) return m.defeat.every((id) => s.dead.includes(id))
  if (m.scan) return s.scans.includes(m.planet)
  if (m.collect) return has(s.inv, m.collect) || (m.id === 'ice' && s.tech.includes(2))
  if (m.prepare !== undefined) return environment(s, m.prepare).ready
  return false
}

export function needs(s: Game): Stock {
  const m = story[s.step]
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
      if (m.id === 'intercept') return 'M · Fliege zum Abfangjäger bei Erebus-6'
      return 'M · ' + goal + ' anfliegen und mit E landen'
    }
    return (m.id === 'intercept' ? 'Zum Orbit von ' : 'Reise nach ') + goal + ' · E am Heck'
  }
  if (m.defeat && m.defeat.length > 1)
    return m.title + ' · ' + m.defeat.filter((id) => s.dead.includes(id)).length + '/' + m.defeat.length
  const cost = needs(s)
  const missing = Object.keys(cost).filter((k) => count(s.inv, k) < cost[k])
  if (missing.length)
    return m.title + ' · ' + missing.map((k) => k + ' ' + count(s.inv, k) + '/' + cost[k]).join(' · ')
  return m.title
}

const tips: Partial<Record<MissionId, string>> = {
  mara: 'WASD gehen · E sprechen',
  shelter: 'B → Wohnmodul · R drehen · Linksklick platzieren',
  raider: '1 Waffe · Rechts zielen · Links feuern · R nachladen',
  liv: 'E helfen · 4 selbst heilen',
  power: 'M Höhlen suchen · F Licht · 2 Multitool · B bauen',
  bench: '2 Multitool · Linksklick abbauen · B bauen',
  toma: 'I → Herstellen · Alternativ beim Händler kaufen',
  juna: 'M Karte · Shift sprinten · Strg ducken',
  camp: 'Ausrüstung → Fähigkeiten · I Munition herstellen',
  enno: 'H Waffe wegstecken · E befreien',
  repair: 'E am Heck · Teile bewegen, drehen und verriegeln',
  signal: 'E am Terminal · Achte auf die Sicherheitsdrohne',
  pit: 'Häuser und Leuchtsignale füllen O₂ auf · 5 Reserve',
  prism: 'Quarz nur in Höhlen · F Licht · 2 Multitool',
  pollen: 'Leuchtkristalle nur in Höhlen · 2 Multitool',
  serum: 'E am Laborterminal · Linse einsetzen',
  array: 'Silizium nur im Eisstollen · F Licht',
  radar: 'E am Terminal · Zwischen Eis und Wind',
  copy: 'Energiekern in der Höhle · F Licht · 2 Multitool',
  air: 'I → Herstellen · 1 Silizium pro Flasche',
  hunter: '5 O₂ nachfüllen · Schutz in Häusern',
  song: 'Q innerhalb von 25 m · Lexikon öffnen',
  freight: 'M Stationsplan · E am Marktstand',
  frost: 'V Rover mit aktiver Garage · E aussteigen',
  ice: 'M Eishöhle suchen · F Licht · 2 Multitool',
  reactor: 'Thermalkristall in der Lavahöhle abbauen',
  siege: '3 Waffenwechsel · Auf Basalt bleiben',
  intercept: 'Linksklick halten · WASD ausweichen',
  warden: 'Seitlich ausweichen · 4 Medikit',
}
export function taskHint(s: Game) {
  const m = story[s.step]
  if (s.step === finalStep) return ''
  if (!atMission(s)) {
    if (s.mode === 'cabin') return 'E am Frachtraum zum Umladen'
    if (m.planet !== stationId && m.planet > 0) {
      const gear = environment(s, m.planet)
      return worlds[m.planet].temp + ' °C · ' + gear.checks.join(' · ')
    }
    return ''
  }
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
  if (s.waypoint) return s.waypoint
  if(s.tour>=0)return 'return'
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
  return m.target ?? ''
}
