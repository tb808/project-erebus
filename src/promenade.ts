import type { Game } from './state.ts'
import { payout } from './economy.ts'

export const promenade = { width: 80, depth: 112 }
export const elevators = [
  { id: 'liftS', x: -7.5, z: 4, upperZ: 51, name: 'Süd' },
  { id: 'liftN', x: 7.5, z: -20, upperZ: -51, name: 'Nord' },
]

export const venues = [
  {
    id: 'kebab',
    name: 'Orbit Döner',
    x: -23,
    z: 18,
    color: 0xff7341,
    menu: [
      ['Linsensuppe', 20, 8],
      ['Döner im Fladenbrot', 50, 18],
      ['Dönerteller mit Reis', 85, 29],
    ],
  },
  {
    id: 'noodle',
    name: 'Komet Ramen',
    x: 23,
    z: -18,
    color: 0xff527b,
    menu: [
      ['Gyoza', 25, 10],
      ['Miso Ramen', 55, 20],
      ['Feuer-Ramen mit Ei', 90, 30],
    ],
  },
  {
    id: 'garden',
    name: 'Gartenküche',
    x: -23,
    z: -18,
    color: 0x75f8ae,
    menu: [
      ['Sternfruchtsaft', 15, 6],
      ['Kräuter-Bowl', 40, 15],
      ['Erntemenü', 100, 34],
    ],
  },
  { id: 'atelier', name: 'Nova Atelier', x: 23, z: 18, color: 0xc699ff, menu: [] },
] as const

export const galley = {
  id: 'galley',
  name: 'Bordkantine · Koch Nilo',
  color: 0xffbf6b,
  menu: [
    ['Kürbissuppe mit Bordkräutern', 25, 0],
    ['Reispfanne mit Pilzen', 60, 0],
    ['Kapitänsmenü mit Sternfruchttarte', 100, 0],
  ],
} as const
export const eateries = [...venues, galley] as const
export function eat(s: Game, venue: number, dish: number) {
  const meal = eateries[venue]?.menu[dish]
  if (!meal || s.hp >= 100 || s.hp <= 0 || s.credits < meal[2]) return 0
  const heal = Math.min(100 - s.hp, meal[1])
  s.hp += heal
  s.credits -= meal[2]
  return heal
}

export const equipmentSlots = ['Helm', 'Anzug', 'Rucksack', 'Lackierung']
export const styles = [
  ['Expedition', 'Rundvisier', 'Druckanzug', 'Lebenserhaltung', 0],
  ['Atlas', 'Schutzbügel', 'Schwere Platten', 'Doppeltanks', 35],
  ['Falke', 'Flügelhelm', 'Pfeilharnisch', 'Gleitflügel', 55],
  ['Helios', 'Lichtkranz', 'Sonnenkern', 'Orbitalring', 65],
  ['Ronin', 'Sichelhelm', 'Lamellenpanzer', 'Zwillingsklingen', 70],
  ['Polar', 'Thermohaube', 'Pelzkragen', 'Frachtkoffer', 45],
  ['Nachtfalter', 'Dreifachoptik', 'Spektralmantel', 'Kristallfächer', 80],
] as const
export const finishes = [
  ['Original', 0xd7d2bf, 0xe89349, 0x9eeaff],
  ['Tiefsee', 0x154385, 0x28dedd, 0x64ffff],
  ['Magma', 0xac2121, 0xff8b27, 0xffca41],
  ['Obsidian', 0x211f34, 0x9153db, 0xff58ed],
  ['Königsgold', 0xe5a839, 0x4b2422, 0xfff6bf],
  ['Gletscher', 0xf6ffff, 0x699abf, 0x50dfff],
  ['Jade', 0x167956, 0xadf468, 0x83ff9f],
  ['Kirschblüte', 0xfa83a2, 0xffebce, 0xff72ca],
] as const
export const validPart = (slot: number, id: number) =>
  Number.isInteger(slot) &&
  slot >= 0 &&
  slot < equipmentSlots.length &&
  Number.isInteger(id) &&
  id >= 0 &&
  id < (slot === 3 ? finishes : styles).length
export function validLook(look: number[]) {
  return (
    Array.isArray(look) &&
    look.length === equipmentSlots.length &&
    equipmentSlots.every((_, i) => validPart(i, look[i]))
  )
}
export const partKey = (slot: number, id: number) => slot * 100 + id
export const partPrice = (slot: number, id: number) => (id === 0 ? 0 : slot === 3 ? 25 : styles[id][4])
export function lookPrice(s: Game, look: number[]) {
  return look.reduce(
    (total, id, slot) => total + (s.collection.includes(partKey(slot, id)) ? 0 : partPrice(slot, id)),
    0,
  )
}
export function wear(s: Game, look: number[]) {
  if (!validLook(look)) return false
  const price = lookPrice(s, look)
  if (s.credits < price) return false
  s.credits -= price
  look.forEach((id, slot) => {
    const key = partKey(slot, id)
    if (id && !s.collection.includes(key)) s.collection.push(key)
  })
  s.look = look.slice()
  return true
}

export const stations = [
  { id: 'relay', name: 'Funkmast', x: 27, z: -43 },
  { id: 'nursery', name: 'Saatbank', x: -27, z: -43 },
  { id: 'locker', name: 'Schliessfach', x: -27, z: 43 },
  { id: 'cooler', name: 'Kühlwerk', x: 27, z: 43 },
]
export const requests = [
  {
    id: 'ika',
    name: 'Ika',
    x: -10,
    z: 29,
    title: 'Nachtschicht',
    reward: payout(40),
    brief:
      'Meine Crew sitzt seit Stunden im Kühlwerk fest. Hol die vorbestellten Döner beim Orbit Döner und bring sie rüber. Ich habe schon bezahlt.',
    steps: ['kebab', 'cooler'],
    actions: ['Crew-Bestellung abholen', 'Essen an die Schicht übergeben'],
    thanks: 'Die ganze Schicht lässt dich grüssen. Sogar der Fladen war noch knusprig.',
  },
  {
    id: 'noor',
    name: 'Noor',
    x: 10,
    z: 29,
    title: 'Verlorene Fracht',
    reward: payout(30),
    brief:
      'Meine Schneiderscheren sind im Schliessfach im Südwesten gelandet. Hier ist der Code. Bring mir den gelben Koffer zurück.',
    steps: ['locker'],
    actions: ['Werkzeugkoffer holen'],
    thanks: 'Endlich kann ich die Anzüge für die nächste Expedition fertig nähen.',
  },
  {
    id: 'sora',
    name: 'Sora',
    x: -10,
    z: -29,
    title: 'Ein Stück Heimat',
    reward: payout(45),
    brief:
      'In der Saatbank sind die ersten Kräuter von Aether gekeimt. Hol die Schale und gib sie in der Gartenküche ab, bevor die Wurzeln austrocknen.',
    steps: ['nursery', 'garden'],
    actions: ['Keimlinge holen', 'Kräuter in der Gartenküche abgeben'],
    thanks: 'Die Gärtner haben sie schon umgetopft. Nächste Woche gibt es frische Minze!',
  },
  {
    id: 'remy',
    name: 'Remy',
    x: 10,
    z: -29,
    title: 'Funkstille',
    reward: payout(55),
    brief:
      'Der Funkmast überhitzt. Schalte im Südosten die Kühlung ein und richte danach die Antenne im Nordosten neu aus.',
    steps: ['cooler', 'relay'],
    actions: ['Kühlpumpe einbauen', 'Funkmast ausrichten'],
    thanks: 'Ich höre die Piloten wieder. Der nächste Frachter hat gerade bestätigt.',
  },
]
// 0 = offered, 1..n = current errand, n+1 = report back, n+2 = paid.
export function requestInfo(s: Game, i: number) {
  const job = requests[i],
    phase = s.errands[i]
  const target = job.steps[phase - 1] ?? job.id
  const ready = phase === job.steps.length + 1,
    paid = phase === job.steps.length + 2
  const hint = paid
    ? 'Abgeschlossen'
    : ready
      ? 'Zurück zu ' + job.name
      : phase
        ? job.actions[phase - 1]
        : 'Mit ' + job.name + ' sprechen'
  return { job, phase, target, ready, paid, hint, index: i }
}
export function advanceRequest(s: Game, i: number, point: string) {
  const { job, target, paid, ready } = requestInfo(s, i)
  if (paid || point !== target) return false
  if (ready) {
    s.credits += job.reward
    s.xp += 75
  }
  s.errands[i]++
  s.waypoint = ready ? '' : job.id
  return true
}

export function trackedRequest(s: Game) {
  if (!s.upper) return
  const i = requests.findIndex((job) => job.id === s.waypoint)
  if (i >= 0) return requestInfo(s, i)
}

// Two jobs use the cooling plant. Prefer the one the player is tracking.
export function errandAt(s: Game, id: string) {
  const tracked = trackedRequest(s)
  if (tracked?.target === id) return tracked
  for (let i = 0; i < requests.length; i++) {
    const r = requestInfo(s, i)
    if (r.target === id) return r
  }
}
