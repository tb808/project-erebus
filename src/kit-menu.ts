import { ships, weapons } from './data.ts'
import { count, add, weight, limit, storage, mag, ammo, maxShield } from './state.ts'
import { Inspection, itemKind, itemTint } from './inspection.ts'
import type { Engine } from './engine.ts'

type Button = (label: string, action: () => void, disabled?: boolean, css?: string, aria?: string) => string
type Buy = (cost: number, action: () => void, label?: string, disabled?: boolean) => string
const types = ['Alle', 'Rohstoff', 'Vorrat', 'Munition', 'Anzug', 'Bauteil']
const categories: Record<string, string> = {
  Rohstoff: 'Rohstoffe',
  Vorrat: 'Versorgung',
  Anzug: 'Anzugteile',
  Bauteil: 'Bauteile',
}
const symbols: Record<string, string> = {
  Rohstoff: '◇',
  Vorrat: '+',
  Munition: 'Ⅲ',
  Anzug: '⬡',
  Bauteil: '▦',
}
const itemNotes: Record<string, string> = {
  Medikit: 'Stellt bis zu 55 Gesundheit wieder her. Im Spiel auch mit der Taste 4 nutzbar.',
  Sauerstoff:
    'Füllt den Sauerstoffvorrat des Anzugs um bis zu 85 % auf. Im Spiel auch mit der Taste 5 nutzbar.',
  Munition: 'Reserve für Pistolen und Gewehre. Lade im Spiel mit R nach.',
  Zellen: 'Energiereserve für ARC Ion und Echo ∞.',
  Eisen: 'Grundmaterial für Gebäude, Munition und die Reparatur der Fähre.',
  Kupfer: 'Leitfähiges Erz für Elektronik, Energieanlagen und Schiffsreparaturen.',
  Silizium: 'Grundstoff für Forschung, Solarenergie und Elektronik.',
  Panzerung: 'Verringert eingehenden Schaden um 36 %, solange sie ausgerüstet ist.',
  Filter: 'Schützt auf Nyxis vor Gift. Der Gasfilter wirkt, solange er sich im Rucksack befindet.',
}
const weaponClasses = [
  'Pistole',
  'Maschinenpistole',
  'Sturmgewehr',
  'Schrotflinte',
  'Präzisionsgewehr',
  'Energiegewehr',
  'Archivwaffe',
]
const fmt = (n: number) => new Intl.NumberFormat('de-CH', { maximumFractionDigits: 2 }).format(n)
const meter = (value: number, capacity: number) =>
  '<span class="kit-meter" aria-hidden="true"><i style="width:' +
  Math.min(100, (value / (capacity || 1)) * 100) +
  '%"></i></span>'
const datum = (name: string, value: string) => '<div><dt>' + name + '</dt><dd>' + value + '</dd></div>'

export class KitMenu {
  preview = new Inspection()
  private filter = 'Alle'
  private selected = ''
  private tab = 'Anzug'

  attach(menu: HTMLElement, e: Engine) {
    const stage = menu.querySelector<HTMLElement>('.inspection-stage')
    if (!stage) return
    const item = stage.dataset.item
    this.preview.mount(stage, e.s, item)
    if (item === undefined) {
      // Reuse the preview across equipment tabs and after equipment changes.
      menu.querySelector('[data-rotate="left"]')?.addEventListener('click', () => this.preview.rotate(-0.48))
      menu.querySelector('[data-rotate="right"]')?.addEventListener('click', () => this.preview.rotate(0.48))
    } else {
      this.preview.addThumbnails(menu.querySelectorAll<HTMLElement>('[data-thumbnail]'))
    }
  }

  inventory(e: Engine, b: Button, update: () => void, view: number, craft: () => void) {
    const s = e.s
    const inv = s.inv
    const linked = view !== 1
    const bag = view === 19 ? s.cargo : s.warehouse
    const capacity = view === 19 ? ships[s.ship][2] : storage(s)
    const bagName = view === 19 ? 'Frachtraum' : 'Lagerhalle'
    const names = [...new Set([...Object.keys(inv), ...(linked ? Object.keys(bag) : [])])]
      .filter((name) => count(inv, name) > 0 || (linked && count(bag, name) > 0))
      .sort((a, b) => a.localeCompare(b, 'de'))
    const filtered = names.filter((name) => this.filter === 'Alle' || itemKind(name) === this.filter)
    const active = filtered.includes(this.selected) ? this.selected : filtered[0]
    const tally = (type: string) =>
      type === 'Alle' ? names.length : names.filter((name) => itemKind(name) === type).length
    const transfer = (name: string, from: typeof inv, to: typeof inv) => {
      add(from, name, -1)
      add(to, name, 1)
      update()
    }
    const cards = filtered
      .map((name) => {
        const kind = itemKind(name)
        const preview = `<span class="item-symbol" data-thumbnail="${name}" style="--item-color:${itemTint(name)}" aria-hidden="true">${symbols[kind]}</span>`
        const amount = count(inv, name)
        return b(
          `<span class="item-amount">${linked ? amount + ' / ' + count(bag, name) : '×' + amount}</span>${preview}<strong>${name}</strong>`,
          () => {
            this.selected = name
            update()
          },
          false,
          'item-tile selectable' + (name === active ? ' active' : ''),
          name + ', ' + amount + ' im Rucksack' + (linked ? ', ' + count(bag, name) + ' im Lager' : ''),
        )
      })
      .join('')
    const contents =
      cards ||
      '<p class="kit-empty">' +
        (names.length ? 'In dieser Kategorie ist nichts eingelagert.' : 'Dein Rucksack ist leer.') +
        '</p>'
    let detail = '<div class="kit-empty"><h3>Gegenstand auswählen</h3></div>'
    if (active) {
      const kind = itemKind(active)
      const inPack = count(inv, active)
      const inStorage = count(bag, active)
      const condition = active === 'Medikit' ? s.hp < 100 : s.oxygen < 100
      detail = `
        <div class="inspection-stage item-stage" data-item="${active}" tabindex="0" aria-label="3D-Vorschau. Mit den Pfeiltasten drehen.">
          <span class="stage-ring"></span>
        </div>
        <div class="item-description">
          <small>${categories[kind] ?? kind}</small><h3>${active}</h3>
          <p>${itemNotes[active] ?? (kind === 'Rohstoff' ? 'Kann gehandelt oder für passende Rezepte verwendet werden.' : 'Kann für passende Projekte an der Basis eingesetzt werden.')}</p>
          <dl class="kit-data">
            ${datum('Rucksack', '×' + inPack)}
            ${linked ? datum(bagName, '×' + inStorage) : ''}
            ${datum('Pro Stück', fmt(weight({ [active]: 1 })) + ' kg')}
          </dl>
          <div class="kit-actions">
            ${
              kind === 'Vorrat' && inPack
                ? b(
                    condition ? 'Benutzen' : active === 'Medikit' ? 'Gesundheit voll' : 'Sauerstoff voll',
                    () => {
                      e.use(active)
                      update()
                    },
                    !condition,
                    'primary',
                  )
                : ''
            }
            ${
              linked
                ? b(
                    'Einlagern',
                    () => transfer(active, inv, bag),
                    !inPack || weight(bag) + weight({ [active]: 1 }) > capacity,
                  ) +
                  b(
                    'Entnehmen',
                    () => transfer(active, bag, inv),
                    !inStorage || weight(inv) + weight({ [active]: 1 }) > limit(s),
                  )
                : b(
                    '1 Stück ablegen',
                    () => {
                      add(inv, active, -1)
                      update()
                    },
                    !inPack,
                    'quiet',
                  )
            }
          </div>
        </div>`
    }
    return `
      <div class="inventory-layout">
        <section class="kit-block inventory-main" aria-label="Bestand">
          <div class="inventory-summary">
            <div class="carry">
              <small>Traglast</small>
              <strong>${fmt(weight(inv))} <span>/ ${limit(s)} kg</span></strong>
              ${meter(weight(inv), limit(s))}
            </div>
            ${linked ? `<div class="carry"><small>${bagName}</small><strong>${fmt(weight(bag))} <span>/ ${capacity} kg</span></strong>${meter(weight(bag), capacity)}</div>` : ''}
            ${b('Herstellen <span aria-hidden="true">↗</span>', craft, false, 'kit-craft')}
          </div>
          <div class="kit-tabs" role="group" aria-label="Kategorie">
            ${types
              .map((type) =>
                b(
                  (categories[type] ?? type) + ' <small>' + tally(type) + '</small>',
                  () => {
                    this.filter = type
                    update()
                  },
                  false,
                  'selectable' + (this.filter === type ? ' active' : ''),
                ),
              )
              .join('')}
          </div>
          <div class="item-grid">${contents}</div>
        </section>
        <section class="kit-block item-detail" aria-label="Gegenstand">${detail}</section>
      </div>`
  }

  equipment(e: Engine, b: Button, buy: Buy, update: () => void, workshop: boolean) {
    const s = e.s
    const armored = !!s.inv.Panzerung && s.armor
    const protection = armored ? 'Gepanzerter Raumanzug' : 'Standard-Raumanzug'
    const current = weapons[s.gun]
    const available = Math.floor(s.xp / 300) - s.skill.reduce((total, n) => total + n, 0)
    const weaponRow = (id: number) => {
      const equipped = id === s.gun
      return `<div class="kit-row"><div><small>${weaponClasses[id]}</small><strong>${weapons[id][0]}</strong></div>${
        equipped
          ? '<span class="status-tag">Aktiv</span>'
          : b(
              'Ausrüsten',
              () => {
                s.gun = id
                e.tool = false
                e.refreshGun()
                update()
              },
              false,
              'quiet',
              weapons[id][0] + ' ausrüsten',
            )
      }</div>`
    }
    const installed = [
      s.inv.Filter && 'Gasfilter',
      s.tech.includes(0) && 'Exoskelett',
      s.tech.includes(1) && 'Polaranzug',
      s.tech.includes(2) && 'Hitzeschild',
      s.tech.includes(4) && 'Regenerativschild',
    ]
      .filter(Boolean)
      .join(' · ')
    const loadout = `
      <div class="kit-row suit-line">
        <div><small>Schutz</small><strong>${protection}</strong></div>
        ${
          s.inv.Panzerung
            ? b(
                armored ? 'Ablegen' : 'Anlegen',
                () => {
                  s.armor = !s.armor
                  update()
                },
                false,
                'quiet',
                'Panzerung ' + (armored ? 'ablegen' : 'anlegen'),
              )
            : ''
        }
      </div>
      ${installed ? '<p class="kit-note">' + installed + '</p>' : ''}
      <h3 class="kit-subhead">Waffen</h3>
      ${s.guns.map(weaponRow).join('')}
      <dl class="kit-data weapon-data">
        ${datum('Schaden', String(current[1]))}
        ${datum('Magazin', s.mags[s.gun] + ' / ' + mag(s))}
        ${datum('Reserve', count(s.inv, ammo(s)) + ' ' + ammo(s))}
      </dl>`
    const mods = `
      <div class="kit-row"><div><small>${weaponClasses[s.gun]}</small><strong>${current[0]}</strong></div></div>
      <p class="kit-note">${workshop ? 'Kauf und Einbau verfügbar.' : 'Kauf am Handelsposten oder in einer aktiven Waffenwerkstatt.'}</p>
      ${[
        ['Reflexvisier', 'Klareres Zielen', 's', 450],
        ['Erweitertes Magazin', '50 % mehr Kapazität', 'm', 600],
        ['Stabiler Griff', 'Geringerer Rückstoss', 'g', 300],
      ]
        .map(([label, info, code, cost]) => {
          const key = `${s.gun}${code}`
          return `<div class="kit-row"><div><strong>${label}</strong><small>${info}</small></div>${
            s.mods.includes(key)
              ? '<span class="status-tag">Montiert</span>'
              : buy(
                  Number(cost),
                  () => {
                    s.mods.push(key)
                    e.refreshGun()
                  },
                  cost + ' CR',
                  !workshop,
                )
          }</div>`
        })
        .join('')}`
    const skills = `
      <dl class="kit-data skill-data">${datum('Erfahrung', s.xp + ' XP')}${datum('Verfügbare Punkte', String(available))}</dl>
      <p class="kit-note">Alle 300 XP erhältst du einen Fähigkeitspunkt.</p>
      ${[
        ['Kampf', 'Schneller nachladen'],
        ['Technik', 'Mehr Rohstoffe abbauen'],
        ['Raumfahrt', 'Schneller fliegen'],
        ['Erkundung', 'Weiter scannen'],
      ]
        .map(
          ([label, info], index) => `
        <div class="kit-row">
          <div><strong>${label}</strong><small>${info}</small><span class="skill-pips">${Array.from({ length: 5 }, (_, tier) => '<i class="' + (tier < s.skill[index] ? 'filled' : '') + '"></i>').join('')}</span></div>
          ${b(
            s.skill[index] + ' / 5 <span aria-hidden="true">+</span>',
            () => {
              s.skill[index]++
              update()
            },
            available <= 0 || s.skill[index] >= 5,
            'quiet',
            label + ' verbessern',
          )}
        </div>`,
        )
        .join('')}`
    return `
      <div class="equipment-layout">
        <section class="kit-block pilot-block" aria-label="Spielfigur">
          <div class="inspection-stage pilot-stage" tabindex="0" aria-label="Drehbares 3D-Modell deiner Spielfigur. Mit den Pfeiltasten drehen.">
            <span class="stage-ring"></span>
            <div class="stage-controls">
              <button type="button" data-rotate="left" aria-label="Nach links drehen">←</button>
              <small>Ziehen zum Drehen</small>
              <button type="button" data-rotate="right" aria-label="Nach rechts drehen">→</button>
            </div>
          </div>
          <dl class="kit-data suit-data">
            ${datum('Gesundheit', Math.ceil(s.hp) + ' / 100')}
            ${datum('Schild', Math.ceil(s.shield) + ' / ' + maxShield(s))}
            ${datum('Sauerstoff', Math.ceil(s.oxygen) + ' %')}
          </dl>
        </section>
        <section class="kit-block equipment-detail" aria-label="Ausrüstung verwalten">
          <div class="kit-tabs" role="group" aria-label="Ausrüstungsansicht">
            ${['Anzug', 'Modifikationen', 'Fähigkeiten']
              .map((tab) =>
                b(
                  tab,
                  () => {
                    this.tab = tab
                    update()
                  },
                  false,
                  'selectable' + (this.tab === tab ? ' active' : ''),
                ),
              )
              .join('')}
          </div>
          <div class="equipment-details">${this.tab === 'Anzug' ? loadout : this.tab === 'Modifikationen' ? mods : skills}</div>
        </section>
      </div>`
  }
}
