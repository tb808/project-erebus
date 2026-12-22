import { worlds, buildings, ships, prices, factions, recipes, research, type Stock } from './data.ts'
import { story, chapters, endings, jobs, completed, finalStep, stationId } from './story.ts'
import { destinationName, environment, taskTitle } from './campaign.ts'
import {
  settings,
  fresh,
  grid,
  storage,
  weight,
  limit,
  add,
  count,
  pay,
  has,
  unlock,
  maxHull,
  type Game,
} from './state.ts'
import { slot, validate, type Slot } from './save.ts'
import type { Engine } from './engine.ts'
import { KitMenu } from './kit-menu.ts'
import { StarMenu } from './star-menu.ts'
import { hall, stores } from './meridian.ts'
import { currentOrbit, locked } from './system.ts'
import { surfaceMap, mountSurfaceMap } from './surface-map.ts'
import { expeditions } from './expeditions.ts'
import { surfaceOres } from './geology.ts'
export const el = (id: string) => document.getElementById(id)!
function locationName(s: Game) {
  if (s.mode === 'station') return 'Station Meridian'
  if (s.mode === 'space') {
    const orbit = currentOrbit(s)
    return orbit < 0 ? 'Erebus-System' : worlds[orbit].name + ' · Orbit'
  }
  return worlds[s.p].name + (s.mode === 'cabin' ? ' · Borddeck' : '')
}
const paths = {
  play: 'M6 3L20 12L6 21Z',
  save: 'M3 6h7l2 2h9v12H3zM3 6V4h7l2 2h7v2',
  settings: 'M3 6h6m4 0h8M3 12h11m4 0h3M3 18h4m4 0h10M9 4v4h4V4zM14 10v4h4v-4zM7 16v4h4v-4z',
  keys: 'M2 5h20v14H2zM5 9h1m3 0h1m3 0h1m3 0h1M5 12h1m3 0h1m3 0h1m3 0h1M8 16h8',
  sound: 'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
  mute: 'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6',
  plus: 'M12 4v16M4 12h16',
}
const icon = (id: keyof typeof paths) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.6" aria-hidden="true"><path d="' +
  paths[id] +
  '"/></svg>'
const logo =
  '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor"><circle cx="32" cy="32" r="24" stroke-width="1.6"/><ellipse cx="32" cy="32" rx="34" ry="9" transform="rotate(-35 32 32)" stroke-width="2"/><path d="M17 46L32 12L46 46L32 34Z" fill="currentColor" stroke="none"/><circle cx="53" cy="17" r="3" fill="#90eaff"/></svg>'
const card = (title: string, body: string, btn = '') =>
  '<div class="card"><h3>' + title + '</h3>' + body + btn + '</div>'
const row = (a: string, b: string) => '<div class="row"><div>' + a + '</div>' + b + '</div>'
const price = (c: Stock) =>
  Object.entries(c)
    .map(([k, v]) => v + ' ' + k)
    .join(' · ')
const labels = [
  'Pause',
  'Inventar',
  'Ausrüstung',
  'Journal',
  'Karte',
  'Sternenkarte',
  'Basis',
  'Forschung',
  'Schiff',
  'Lexikon',
  'Handel',
  'Baumodus',
  'Einstellungen',
  'Steuerung',
  'Spielstände',
  'Die Entscheidung',
  'Signal verloren',
  'Neues Spiel',
  'Neustart',
  'Frachtraum',
  'Lagerhalle',
  'Werkstatt',
  'Archiv',
  'Einsatz',
]
export class Interface {
  panel = -1
  callbacks: (() => void)[] = []
  slots: (Slot | undefined)[] = []
  kit = new KitMenu()
  starMenu = new StarMenu()
  unmountSurfaceMap?: () => void
  e: Engine
  constructor(e: Engine) {
    this.e = e
    el('menu').onclick = (ev) => {
      const b = (ev.target as HTMLElement).closest('button')
      if (!b?.hasAttribute('data-i')) return
      e.sound.start(e.cfg.volume)
      e.sound.play(610, 930, 0.07)
      this.callbacks[Number(b.dataset.i)]?.()
    }
    const imp = el('import') as HTMLInputElement
    imp.onchange = async () => {
      try {
        const file = imp.files?.[0]
        if (!file) return
        if (file.size > 2000000) throw Error()
        const data = validate(JSON.parse(await file.text()))
        await this.save(3, data)
        this.open(14)
        e.notify('Import in Spielstand 3')
      } catch {
        e.notify('Ungültige Spielstanddatei')
      }
      imp.value = ''
    }
  }
  async init() {
    try {
      this.slots = await Promise.all([0, 1, 2, 3].map((i) => slot(i)))
    } catch {
      this.e.notify('Browser blockiert den Speicher')
    }
    this.home()
  }
  async save(i = 0, s = this.e.s) {
    try {
      this.slots[i] = await slot(i, s)
      if (i) this.e.notify('Spielstand gesichert')
    } catch {
      this.e.notify('Speichern fehlgeschlagen')
    }
  }
  home() {
    this.unmountSurfaceMap?.()
    this.unmountSurfaceMap = undefined
    this.kit.preview.unmount()
    this.starMenu.unmount()
    const e = this.e
    e.pause()
    e.playing = false
    this.panel = -1
    this.callbacks = []
    const b = this.btn.bind(this),
      a = this.slots[0]
    el('menu').className = 'home'
    el('menu').innerHTML =
      '<div class="brand"><div class="insignia">' +
      logo +
      ' EREBUS &nbsp; / &nbsp; SYSTEM 01</div><div class="sound">' +
      b(
        icon(e.cfg.volume ? 'sound' : 'mute'),
        () => {
          e.cfg.volume = e.cfg.volume ? 0 : 35
          e.storeCfg()
          this.home()
        },
        false,
        '',
        'Ton umschalten',
      ) +
      '</div></div>' +
      '<div class="hero"><div class="over">PROJECT</div><h1>EREBUS</h1><div class="actions">' +
      (a ? b(icon('play') + 'Fortsetzen', () => e.load(structuredClone(a.state))) : '') +
      b(icon(a ? 'plus' : 'play') + 'Neues Spiel', () => (a ? this.open(18) : e.load(fresh()))) +
      b(icon('save') + 'Spielstände', () => this.open(14)) +
      b(icon('settings') + 'Einstellungen', () => this.open(12)) +
      b(icon('keys') + 'Steuerung', () => this.open(13)) +
      '</div></div><div class="foot"><span>SYSTEM ONLINE</span><span>ALPHA &nbsp; 0.8.0</span></div>'
  }
  btn(label: string, cb: () => void, disabled = false, css = '', aria = '') {
    return (
      '<button data-i="' +
      (this.callbacks.push(cb) - 1) +
      '" class="' +
      css +
      '" ' +
      (disabled ? 'disabled' : '') +
      (aria ? ' aria-label="' + aria + '"' : '') +
      (css.includes('selectable') ? ' aria-pressed="' + css.includes('active') + '"' : '') +
      '>' +
      label +
      '</button>'
    )
  }
  close() {
    this.unmountSurfaceMap?.()
    this.unmountSurfaceMap = undefined
    this.kit.preview.unmount()
    this.starMenu.unmount()
    if (!this.e.playing) this.home()
    else if (this.e.s.hp <= 0) this.open(16)
    else this.e.resume()
  }
  open(i: number, keep = false): void {
    this.unmountSurfaceMap?.()
    this.unmountSurfaceMap = undefined
    const e = this.e,
      s = e.s,
      b = this.btn.bind(this),
      go = (k: number) => () => this.open(k)
    if (s.mode === 'space' && i === 4) i = 5
    const scroll = keep ? document.querySelector('article')?.scrollTop || 0 : 0
    const focused =
      keep && document.activeElement instanceof HTMLButtonElement ? document.activeElement : null
    this.kit.preview.unmount()
    this.starMenu.unmount()
    this.panel = i
    this.callbacks = []
    e.pause()
    const update = () => this.open(i, true)
    const buy = (n: number, fn: () => void, label = n + ' CR', blocked = false) =>
      b(
        label,
        () => {
          s.credits -= n
          fn()
          update()
        },
        blocked || s.credits < n,
      )
    const net = grid(s),
      online = (id: number) => s.p === 0 && s.mode === 'land' && net.online(id)
    const w = worlds[s.p],
      mission = story[s.step],
      near = e.near(),
      trade = e.canTrade()
    const inv = s.inv
    let html = '',
      nav = '',
      back = true
    const gain = (k: string, n: number) =>
      weight(inv) + n * (['Munition', 'Zellen'].includes(k) ? 0.02 : 0.5) <= limit(s)
    if (i === 0) {
      html =
        card(
          chapters[mission.chapter],
          '<p>' + taskTitle(s) + '</p>',
          b('Weiterspielen', () => this.close(), false, 'primary'),
        ) +
        '<div class="flex">' +
        [14, 12, 13].map((k) => b(labels[k], go(k))).join('') +
        b(s.mode === 'station' ? 'Zum Hangar zurückkehren' : 'Zur Fähre zurückkehren', () =>
          e.rescue(false),
        ) +
        b('Speichern & Hauptmenü', async () => {
          await this.save()
          this.home()
        }) +
        '</div>'
    }
    if (i === 1 || i === 19 || i === 20) html = this.kit.inventory(e, b, update, i, go(21))
    if (i === 21) {
      html =
        '<p>Basisrezepte stehen immer zur Verfügung. Für komplexe Teile muss die Werkstatt auf Aether Strom haben.</p>'
      recipes.forEach(([name, n, c, id]) => {
        html += row(
          name + ' × ' + n + '<small>' + price(c) + '</small>',
          b(
            id >= 0 && !online(id) ? 'Werkstatt benötigt' : 'Herstellen',
            () => {
              pay(inv, c)
              add(inv, name, n)
              e.checkObjective()
              update()
            },
            !has(inv, c) || (id >= 0 && !online(id)) || !gain(name, n),
          ),
        )
      })
    }
    if (!keep && (i === 2 || i === 10)) this.kit.selectGun(s.gun)
    if (i === 2) html = this.kit.equipment(e, b, buy, update, !!trade || online(5))
    if (i === 3) {
      const target = mission.prepare ?? mission.planet
      const prep = target > 0 && target !== stationId ? environment(s, target) : undefined
      const parts = story.filter((m) => m.part)
      const allies = story.slice(0, s.step).filter((m) => m.alliance)
      const last = story[s.step - 1]
      html = `<div class="journal-layout"><section class="journal-lead">
        <small>${chapters[mission.chapter]}${s.step < finalStep ? ' · ' + destinationName(mission.planet) : ''}</small>
        <h3>${mission.title}</h3><p>${mission.detail}</p>
        ${s.step < finalStep ? '<small>' + mission.credits + ' CR · 150 XP</small>' : '<p>' + (endings[s.ending]?.[1] ?? '') + '</p>'}
        ${last?.gift ? '<b>Erhalten · ' + price(last.gift) + '</b>' : ''}
        ${
          prep
            ? `<div class="briefing"><strong>${worlds[target].name} · ${worlds[target].temp} °C</strong>
          <p>${prep.hint}</p><b class="${prep.ready ? 'ready' : 'missing'}">${prep.checks.join(' · ')}</b>
          ${prep.air && !prep.ready ? '<p>Sauerstoff kaufen oder unter I aus 1 Silizium herstellen.</p>' : ''}</div>`
            : ''
        }
        ${!completed(s, 'repair') ? '<div class="briefing"><strong>Reparatur der Fähre</strong><p>' + parts.map((m) => (completed(s, m.id) ? '✓ ' : '○ ') + m.part).join(' · ') + '</p></div>' : ''}
        ${allies.length ? '<p>Bündnisse · ' + allies.map((m) => m.alliance + (m.id === 'watch' ? (s.pact === 2 ? ' (+40 Hülle)' : ' (+20 Schild)') : m.id === 'sarun' ? ' (weniger O₂-Verbrauch)' : ' (Medizin und Fasern)')).join(' · ') + '</p>' : ''}
        ${b(
          'Hauptziel verfolgen',
          () => {
            s.waypoint = ''
            this.close()
          },
          false,
          'primary',
        )}
      </section>`
      html +=
        '<section class="journal-quests"><h3>Nebenmissionen</h3><div class="grid">' +
        jobs
          .map(([title, p, desc, cr, f], j) => {
            if (locked(s, p)) return ''
            const c: Stock = j === 3 ? { Kryokristall: 2 } : { Thermalkristall: 3 }
            const done = [
              s.logs.includes('0wreck'),
              expeditions[1].some(
                (site) =>
                  site?.type === 'Frachtwrack' &&
                  s.logs.includes(site.id) &&
                  s.dead.includes(site.id + 'guard'),
              ),
              net.online(2) && net.online(8) && count(s.warehouse, 'Heilkraut') >= 2,
              trade && s.mode === 'land' && s.p === 0 && has(inv, c),
              has(inv, c),
              near?.id === 'livHome' && count(s.cargo, 'Energiekern') >= 1,
            ][j]
            return card(
              title,
              '<small>' + worlds[p].name + ' · ' + cr + ' CR</small><p>' + desc + '</p>',
              s.jobs[j] === 2
                ? '<b>Abgeschlossen</b>'
                : !s.jobs[j]
                  ? b('Annehmen', () => {
                      s.jobs[j] = 1
                      update()
                    })
                  : b(
                      'Belohnung einlösen',
                      () => {
                        if (j === 3 || j === 4) pay(inv, c)
                        if (j === 5) add(s.cargo, 'Energiekern', -1)
                        s.jobs[j] = 2
                        s.credits += cr
                        s.rep[f] += 12
                        s.xp += 180
                        update()
                      },
                      !done,
                    ),
            )
          })
          .join('') +
        '</div></section>' +
        (s.step
          ? '<details class="journal-archive"><summary>Abgeschlossene Ziele · ' +
            s.step +
            '</summary>' +
            story
              .slice(0, s.step)
              .map((a) =>
                row(
                  '<details><summary>' + a.title + '</summary><p>' + a.detail + '</p></details>',
                  '<b>✓</b>',
                ),
              )
              .join('') +
            '</details>'
          : '') +
        '</div>'
    }
    if (i === 4 && s.mode === 'land') html = surfaceMap(this)
    if (i === 4 && s.mode === 'station') {
      const coords = (x: number, z: number) =>
        `left:${50 + (100 * x) / hall.width}%;top:${50 + (100 * z) / hall.length}%`
      const points = e.world.points.filter((q) => q.kind === 'shop' || q.kind === 'launch')
      html = `<section class="station-plan"><div class="deck">
        <span class="atrium">◉</span>
        ${points
          .map(
            (q) =>
              `<div style="${coords(q.pos.x, q.pos.z)}">${b(
                q.name,
                () => {
                  s.waypoint = q.id
                  this.close()
                },
                false,
                s.waypoint === q.id ? 'primary' : '',
              )}</div>`,
          )
          .join('')}
        <i style="${coords(s.x, s.z)};transform:translate(-50%,-50%) rotate(${-s.yaw}rad)">▲</i>
      </div><div><small>Meridian / Deck 01</small><h3>Stationsplan</h3>
      <p>Wähle einen Stand, um ihn im Basar zu markieren. Das Dreieck zeigt deine Position und Blickrichtung.</p>
      <p>Im Freihandel kannst du Waren aus allen sechs Welten kaufen und verkaufen. In der Werft wechselst du dein Schiff.</p>
      <p>Geh zum Schiff in Hangar 01 und drücke E, um abzudocken.</p>
      ${
        s.waypoint
          ? b('Markierung entfernen', () => {
              s.waypoint = ''
              update()
            })
          : ''
      }
      </div></section>`
    }
    if (i === 4 && s.mode === 'cabin') {
      const pts =
        e.world?.points.filter((q) => ['pilot', 'exit', 'cargo', 'planet', 'dock'].includes(q.kind)) || []
      html =
        '<div class="grid"><div class="map">' +
        '<span style="left:50%;top:50%">' +
        'Borddeck' +
        '</span>' +
        '</div><div><small>Navigationsziel</small>' +
        [
          b('Hauptmission', () => {
            s.waypoint = ''
            this.close()
          }),
          ...pts.map((q) =>
            b(q.name, () => {
              s.waypoint = q.id
              this.close()
            }),
          ),
          b('Sternenkarte', go(5)),
        ].join(' ') +
        '</div></div>'
    }
    if (i === 5) html = this.starMenu.render(e)
    if (i === 6) {
      html =
        '<div class="flex"><b>' +
        net.supply +
        ' kW Ertrag</b> / ' +
        net.demand +
        ' kW Bedarf · ' +
        Math.round(s.battery) +
        ' kJ Puffer ' +
        b('Baumodus', go(11), s.p !== 0 || s.mode !== 'land') +
        b('Lager', go(20), !online(2)) +
        b('Werkstatt', go(21)) +
        '</div><p>Die Reihenfolge bestimmt die Strompriorität. Automatische Produktion alle 30 Sekunden bei freiem Lagerplatz.</p>'
      s.base.forEach((x, j) => {
        html += row(
          buildings[x.id][0] +
            ' · ' +
            buildings[x.id][2] +
            ' kW <small>' +
            (net.active[j] ? 'Aktiv' : x.on ? 'Kein Strom' : 'Aus') +
            '</small>',
          b(
            '↑',
            () => {
              s.base.splice(j, 1)
              s.base.unshift(x)
              e.rebuild()
              update()
            },
            !j,
          ) +
            b(x.on ? 'Aus' : 'Ein', () => {
              x.on = !x.on
              update()
            }) +
            b(
              'Abbauen',
              () => {
                s.base.splice(j, 1)
                for (const [k, n] of Object.entries(buildings[x.id][1])) add(inv, k, n)
                e.rebuild()
                update()
              },
              s.mode !== 'land' || s.p !== 0 || (x.id === 2 && weight(s.warehouse) > storage(s) - 80),
            ),
        )
      })
      html += '<h3>Personal</h3>'
      ;['Techniker · doppelte Ernte', 'Händlerin · verkauft Platten'].forEach(
        (k, j) =>
          (html += row(
            k,
            s.staff.includes(j)
              ? '<b>Im Dienst</b>'
              : buy(850, () => s.staff.push(j), '850 CR', !online(0) || !online(j ? 10 : 6)),
          )),
      )
    }
    if (i === 7) {
      html =
        '<p>Voraussetzung ist eine aktive Forschungsstation auf Aether. Entdeckte Technologien werden automatisch ausgerüstet.</p><div class="grid">' +
        research
          .map(([name, c, desc], j) =>
            card(
              name,
              '<p>' + desc + '</p><small>' + price(c) + '</small>',
              s.tech.includes(j)
                ? '<b>Erforscht</b>'
                : b(
                    'Erforschen',
                    () => {
                      pay(inv, c)
                      s.tech.push(j)
                      e.checkObjective()
                      if (j === 6) {
                        unlock(s, 6)
                        e.refreshGun()
                      }
                      update()
                    },
                    !online(4) || !has(inv, c),
                  ),
            ),
          )
          .join('') +
        '</div>'
    }
    if (i === 8) {
      const access = trade || s.mode === 'cabin' || near?.id === 'ship' || near?.kind === 'launch'
      html =
        '<p>Flottenverwaltung an der Fähre oder am Handelsposten. Hülle ' +
        Math.ceil(s.hull) +
        ' / ' +
        maxHull(s) +
        '</p>'
      ships.forEach(
        ([name, speed, cap, hull, cost], j) =>
          (html += row(
            name + '<small>' + speed + '× Schub · ' + cap + ' kg · ' + hull + ' Hülle</small>',
            s.fleet.includes(j)
              ? b(
                  j === s.ship ? 'Aktiv' : 'Wechseln',
                  () => {
                    s.ship = j
                    s.hull = maxHull(s)
                    e.rebuild()
                    update()
                  },
                  !access || j === s.ship || weight(s.cargo) > cap,
                )
              : buy(cost, () => s.fleet.push(j), undefined, !trade),
          )),
      )
      ;['Hauptantrieb +40 %', 'Panzerung +70', 'Doppellaser'].forEach(
        (k, j) =>
          (html += row(
            k,
            s.up.includes(j)
              ? '<b>Installiert</b>'
              : buy(
                  1100,
                  () => {
                    s.up.push(j)
                    if (j === 1) s.hull += 70
                  },
                  undefined,
                  !access,
                ),
          )),
      )
      html += row(
        'Reparatur',
        buy(100, () => (s.hull = maxHull(s)), undefined, !access || s.hull === maxHull(s)),
      )
      if (access) html += b('Frachtraum', go(19))
    }
    if (i === 9) {
      html =
        '<h3>Forschungslexikon</h3>' +
        worlds
          .map((q, j) =>
            row(
              q.name,
              s.scans.includes(j)
                ? '<b>' + q.fauna + ' · ' + q.kind + '</b>'
                : 'Mit Q in der Nähe eines Tiers scannen',
            ),
          )
          .join('') +
        '<h3>Fraktionsruf</h3>' +
        factions.map((f, j) => row(f, String(s.rep[j]))).join('')
    }
    if (i === 10) {
      if (!trade) {
        this.open(4)
        return
      }
      const discount = Math.min(0.25, (s.rep[5] + s.rep[0]) / 300)
      html =
        '<div class="flex">' +
        b('Modifikationen', () => {
          this.kit.openWeapon(s.gun)
          this.open(2)
        }) +
        b('Flotte', go(8)) +
        '<small>Rufrabatt ' +
        Math.round(discount * 100) +
        ' %</small></div>'
      const store = s.mode === 'station' && near ? stores[near.index] : undefined
      if (store) {
        html = '<h3>' + store.name + '</h3><small>Rufrabatt ' + Math.round(discount * 100) + ' %</small>'
        if (store.id === 'clinic')
          html += row(
            'Behandlung · Gesundheit auffüllen',
            buy(
              35,
              () => {
                s.hp = 100
              },
              undefined,
              s.hp >= 100,
            ),
          )
        if (store.id === 'yard') html += b('Flotte verwalten', go(8))
        if (store.id === 'workshop' || store.id === 'arsenal')
          html += b('Modifikationen', () => {
            this.kit.openWeapon(s.gun)
            this.open(2)
          })
      }
      if (!store || store.id === 'arsenal') html += this.kit.tradeWeapons(e, b, buy, update, discount)
      const ores = store ? surfaceOres.flat() : surfaceOres[s.p]
      const goods =
        !store || store.id === 'exchange'
          ? [...Object.keys(prices), ...ores, ...Object.keys(inv)]
          : store.id === 'minerals'
            ? [...store.items, ...ores]
            : store.items
      for (const k of new Set(goods)) {
        let n = k === 'Munition' || k === 'Zellen' ? 30 : 1,
          cr = (prices[k] || 110) * n,
          sale = Math.floor(cr * 0.18)
        html += row(
          k + ' × ' + n + ' <small>Im Besitz ' + count(inv, k) + '</small>',
          (prices[k] || ores.includes(k)
            ? buy(
                Math.ceil(cr * (1 - discount)),
                () => {
                  add(inv, k, n)
                  e.checkObjective()
                },
                'Kauf ' + Math.ceil(cr * (1 - discount)),
                !gain(k, n),
              )
            : '') +
            b(
              'Verkauf ' + sale,
              () => {
                add(inv, k, -n)
                s.credits += sale
                update()
              },
              count(inv, k) < n,
            ),
        )
      }
    }
    if (i === 11) {
      html =
        '<p>Wähle ein Modul. Drehe es mit R und platziere es mit Linksklick auf freiem Boden. Rechtsklick bricht ab.</p><div class="grid">' +
        buildings
          .map(([name, c, watts, desc], j) =>
            card(
              name + ' &nbsp; <b>' + watts + ' kW</b>',
              '<p>' + desc + '</p><small>' + price(c) + '</small>',
              b(
                j === 11 && !s.tech.includes(5) ? 'Fusion erforschen' : 'Platzieren',
                () => {
                  e.build = j
                  this.close()
                },
                s.mode !== 'land' || s.p !== 0 || !has(inv, c) || (j === 11 && !s.tech.includes(5)),
              ),
            ),
          )
          .join('') +
        '</div>'
    }
    if (i === 12) {
      const options: [keyof typeof settings, string, number, number, number][] = [
        ['volume', 'Lautstärke', 0, 100, 5],
        ['sense', 'Mausempfindlichkeit', 20, 200, 5],
        ['fov', 'Sichtfeld', 55, 100, 1],
        ['quality', 'Auflösung (%)', 50, 120, 5],
        ['shadow', 'Schatten (0–2)', 0, 2, 1],
        ['density', 'Vegetationsdichte', 0, 100, 10],
        ['range', 'Sichtweite', 140, 400, 10],
        ['particles', 'Wetterpartikel', 0, 1, 1],
        ['fps', 'FPS-Limit (0 = frei)', 0, 120, 30],
      ]
      html = options
        .map(([k, n, l, h, d]) =>
          row(
            n,
            '<input aria-label="' +
              n +
              '" type="range" data-opt="' +
              k +
              '" min="' +
              l +
              '" max="' +
              h +
              '" step="' +
              d +
              '" value="' +
              e.cfg[k] +
              '"><b>' +
              e.cfg[k] +
              '</b>',
          ),
        )
        .join('')
    }
    if (i === 13)
      html = [
        ['Bewegen / Blick', 'W A S D · Maus'],
        ['Sprinten / Ducken / Springen', 'Shift · Strg · Leertaste'],
        ['Feuern / Zielen / Nachladen', 'Linksklick · Rechtsklick · R'],
        ['Interagieren / Licht / Scannen', 'E · F · Q'],
        ['Waffe / Multitool / Waffenwechsel', '1 · 2 · 3 oder Mausrad'],
        ['Medikit / Sauerstoff / Holster', '4 · 5 · H'],
        ['Inventar / Journal / Karte / Bauen', 'I · J · M · B'],
        ['Rover rufen / absteigen', 'V · aktive Garage'],
        ['Schub / Seitwärts / Boost', 'W S · A D · Shift'],
        ['Meridian anfliegen / Landen oder andocken / Stationsplan', 'G · E in Reichweite · M'],
        ['Pause / Freigabe der Maus', 'Esc · P'],
      ]
        .map(([k, a]) => row(k, '<kbd>' + a + '</kbd>'))
        .join('')
    if (i === 14) {
      for (let j = 0; j < 4; j++) {
        const a = this.slots[j]
        html += row(
          (j ? 'Spielstand ' + j : 'Automatisch') +
            '<small>' +
            (a ? locationName(a.state) + ' · ' + new Date(a.time).toLocaleString('de-CH') : 'Leer') +
            '</small>',
          (j && e.playing
            ? b('Speichern', async () => {
                await this.save(j)
                update()
              })
            : '') +
            (a
              ? b('Laden', () => e.load(structuredClone(a.state))) +
                b('Export', () => {
                  const link = document.createElement('a')
                  link.href = URL.createObjectURL(
                    new Blob([JSON.stringify(a.state)], { type: 'application/json' }),
                  )
                  link.download = 'Erebus-' + a.time + '.json'
                  link.click()
                  setTimeout(() => URL.revokeObjectURL(link.href), 5000)
                })
              : ''),
        )
      }
      html += b('JSON importieren → Platz 3', () => el('import').click())
    }
    if (i === 15)
      html =
        '<p>Wer erhält die Erinnerungen?</p><div class="grid">' +
        endings
          .map(([name, txt], j) =>
            card(
              name,
              '<p>' + txt + '</p>',
              b('Schlüssel übergeben', () => e.finish(j)),
            ),
          )
          .join('') +
        '</div>'
    if (i === 16) {
      html = card(
        'Rettungskapsel aktiv',
        '<p>Die Bergung kostet bis zu 100 CR. Deine Ausrüstung bleibt erhalten.</p>',
        b('An der Fähre erwachen', () => e.rescue(true)),
      )
      back = false
    }
    if (i === 18)
      html = card(
        'Neue Reise beginnen?',
        '<p>Der automatische Spielstand wird ersetzt. Manuelle Spielstände bleiben erhalten.</p>',
        b('Neues Spiel', () => e.load(fresh())),
      )
    if (i === 22)
      html = card(
        'Das Ende des Signals',
        '<p>' + endings[s.ending][1] + '</p>',
        b('Weiter erkunden', () => this.close()),
      )
    if (i === 23 && near) {
      const answer = (text: string, choice = 0) => b(text, () => e.resolveDialogue(choice), false, 'primary')
      const radar = mission.id === 'radar'
      const options = radar
        ? answer('42 MHz', 1) + answer('86 MHz', 2) + answer('128 MHz', 3)
        : mission.id === 'watch'
          ? answer('Anzug · +20 Schild', 1) + answer('Schiff · +40 Hülle', 2)
          : answer(mission.action ?? 'Bestätigen')
      html = card(
        near.name,
        '<p>' +
          (radar ? mission.detail : mission.speech) +
          '</p>' +
          (mission.cost ? '<small>Abgeben · ' + price(mission.cost) + '</small>' : '') +
          (mission.part ? '<p>Schiffsteil · ' + mission.part + '</p>' : ''),
        '<div class="flex">' + options + '</div>',
      )
    }
    const inGame = e.playing && ![15, 16, 22, 23].includes(i)
    if (inGame) {
      const active = ({ 19: 8, 20: 6, 11: 6, 21: 1 } as Record<number, number>)[i] ?? i
      const key: Record<number, string> = { 1: 'I', 3: 'J', [s.mode === 'space' ? 5 : 4]: 'M', 0: 'Esc' }
      const navItem = (j: number, mark: string) =>
        b(
          `<span class="nav-mark" aria-hidden="true">${mark}</span>${labels[j]}${key[j] ? '<kbd>' + key[j] + '</kbd>' : ''}`,
          go(j),
          false,
          'selectable' + (j === active ? ' active' : ''),
          labels[j],
        )
      nav = `<aside class="console-sidebar">
        <div class="console-brand">${logo}<strong>EREBUS</strong></div>
        <nav aria-label="Spielmenü">
          <div class="nav-group"><small>Expedition</small>
            ${navItem(1, '▦')}${navItem(2, '⬡')}${navItem(3, '≡')}${navItem(9, '◫')}
          </div>
          <div class="nav-group"><small>Navigation</small>
            ${s.mode === 'space' ? '' : navItem(4, '⌖')}${navItem(5, '✧')}${navItem(8, '△')}
          </div>
          <div class="nav-group"><small>Verwaltung</small>
            ${navItem(6, '▤')}${navItem(7, '◈')}${trade ? navItem(10, '◇') : ''}${navItem(0, 'Ⅱ')}
          </div>
        </nav>
      </aside>`
    }
    const menu = el('menu')
    menu.className = 'overlay' + (inGame ? ' console' : e.playing ? '' : ' title')
    const close = back
      ? b(
          e.playing ? '<kbd>Esc</kbd> Schliessen' : '‹ &nbsp; Zurück',
          () => this.close(),
          false,
          'close-menu',
          e.playing ? 'Schliessen' : 'Zurück',
        )
      : ''
    menu.innerHTML = inGame
      ? `<section class="panel console-panel">${nav}<div class="console-page">
          <header>
            <div class="console-heading"><small>${locationName(s)}</small><h2>${i === 4 && s.mode === 'station' ? 'Basar' : labels[i]}</h2></div>
            <div class="console-balance"><small>Guthaben</small><b>${s.credits.toLocaleString('de-CH')} CR</b></div>
            ${close}
          </header>
          <article class="console-content">${html}</article>
        </div></section>`
      : `<section class="panel"><header><div><small>Project Erebus${e.playing ? ' / ' + w.name : ''}</small>
          <h2>${labels[i]}</h2></div>${close}</header><article>${html}</article></section>`
    menu.querySelector('article')!.scrollTop = scroll
    if (i === 4 && s.mode === 'land') this.unmountSurfaceMap = mountSurfaceMap(menu, e.world)
    const navigation = menu.querySelector<HTMLElement>('.console-sidebar nav')
    const currentPage = navigation?.querySelector<HTMLElement>('button.active')
    if (navigation && currentPage && navigation.scrollWidth > navigation.clientWidth) {
      navigation.scrollLeft +=
        currentPage.getBoundingClientRect().left -
        navigation.getBoundingClientRect().left -
        navigation.clientWidth / 3
    }
    this.kit.attach(menu, e)
    this.starMenu.attach(menu, e)
    if (focused) {
      const name = focused.getAttribute('aria-label') ?? focused.textContent
      Array.from(menu.querySelectorAll<HTMLButtonElement>('button'))
        .find(
          (button) => !button.disabled && (button.getAttribute('aria-label') ?? button.textContent) === name,
        )
        ?.focus({ preventScroll: true })
    }
    menu.querySelectorAll<HTMLInputElement>('input[data-opt]').forEach((inp) => {
      inp.oninput = () => {
        const key = inp.dataset.opt as keyof typeof settings
        e.cfg[key] = +inp.value
        inp.nextElementSibling!.textContent = inp.value
        e.storeCfg()
      }
      inp.onchange = () => {
        if (e.playing) e.rebuild()
      }
    })
  }
}
