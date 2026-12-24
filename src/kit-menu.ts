import { ships, weapons } from './data.ts'
import { count, add, weight, limit, storage, mag, magazineSize, ammo, maxShield, unlock } from './state.ts'
import { Inspection, itemKind, itemTint, type WeaponView } from './inspection.ts'
import type { Engine } from './engine.ts'
import { finishes, styles } from './promenade.ts'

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
  Silizium:
    'Grundstoff für Forschung, Solarenergie und Elektronik. Nur in Höhlen auf Aether und Cryon zu finden.',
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
const modifications = [
  ['s', 'Reflexvisier', 'Leuchtpunkt und Zielrahmen', 450],
  ['m', 'Erweitertes Magazin', '50 % mehr Kapazität', 600],
  ['g', 'Stabiler Griff', '60 % weniger Rückstoss', 300],
] as const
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
  private selectedGun = -1
  // Store only differences from the installed configuration, never in the save.
  private trial = new Set<string>()
  private original = false
  private view?: WeaponView

  selectGun(id: number) {
    this.selectedGun = id
    this.trial.clear()
    this.original = false
  }

  openWeapon(id: number) {
    this.selectGun(id)
    this.tab = 'Modifikationen'
  }

  attach(menu: HTMLElement, e: Engine, look?: number[]) {
    const stage = menu.querySelector<HTMLElement>('.inspection-stage')
    if (!stage) return
    const item = stage.dataset.item
    this.preview.mount(
      stage,
      look ? { ...e.s, look } : e.s,
      item,
      stage.classList.contains('weapon-stage') ? this.view : undefined,
    )
    if (item === undefined) {
      // Reuse the preview across equipment tabs and after equipment changes.
      menu.querySelector('[data-rotate="left"]')?.addEventListener('click', () => this.preview.rotate(-0.48))
      menu.querySelector('[data-rotate="right"]')?.addEventListener('click', () => this.preview.rotate(0.48))
      menu.querySelector('[data-zoom="in"]')?.addEventListener('click', () => this.preview.magnify(0.2))
      menu.querySelector('[data-zoom="out"]')?.addEventListener('click', () => this.preview.magnify(-0.2))
      menu.querySelector('[data-reset]')?.addEventListener('click', () => this.preview.resetView())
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

  private weaponStage(e: Engine, id: number, b: Button, update: () => void) {
    const s = e.s
    const [name, damage, , , reload, range] = weapons[id]
    const keys = modifications.map(([code]) => id + code)
    const mounted = keys.filter((key) => s.mods.includes(key))
    const mods = this.original ? [] : keys.filter((key) => mounted.includes(key) !== this.trial.has(key))
    this.view = { id, mods }
    const comparing = mounted.length || this.trial.size
    const capacity = magazineSize(id, mods)
    const status = this.original
      ? 'Grundmodell'
      : this.trial.size
        ? 'Vorschau'
        : mounted.length
          ? 'Montiert'
          : 'Serie'
    return `<section class="kit-block weapon-view" aria-label="Waffenvorschau">
      <div class="weapon-heading">
        <div><small>${weaponClasses[id]}</small><h3>${name}</h3></div>
        ${
          comparing
            ? b(
                this.original ? 'Zurück' : 'Grundmodell',
                () => {
                  this.original = !this.original
                  update()
                },
                false,
                'quiet',
              )
            : ''
        }
      </div>
      <div class="inspection-stage weapon-stage" tabindex="0" aria-label="${name} in 3D. Mit der Maus oder Pfeiltasten drehen. Mit dem Mausrad zoomen.">
        <small class="weapon-status" aria-live="polite">${status} · ${mods.length} / 3</small>
        <small class="weapon-hint">Ziehen zum Drehen</small>
        <div class="stage-controls">
          <button type="button" data-rotate="left" aria-label="Nach links drehen">←</button>
          <button type="button" data-rotate="right" aria-label="Nach rechts drehen">→</button>
          <button type="button" data-zoom="out" aria-label="Verkleinern">−</button>
          <button type="button" data-zoom="in" aria-label="Vergrössern">+</button>
          <button type="button" data-reset aria-label="Ansicht zurücksetzen">↺</button>
        </div>
      </div>
      <dl class="kit-data suit-data">
        ${datum('Schaden', String(damage))}
        ${datum('Magazin', capacity === weapons[id][3] ? String(capacity) : '<b>' + capacity + '</b>')}
        ${datum('Reichweite', range + ' m')}
        ${datum('Ladezeit', fmt(reload / (1 + s.skill[0] * 0.14)) + ' s')}
      </dl>
    </section>`
  }

  tradeWeapons(e: Engine, b: Button, buy: Buy, update: () => void, discount: number) {
    const s = e.s
    const id = this.selectedGun >= 1 && this.selectedGun <= 5 ? this.selectedGun : 1
    const rows = weapons
      .slice(1, 6)
      .map(([name, , , , , , , cost], i) => {
        const n = i + 1
        const locked = n === 5 && !s.tech.includes(3)
        const price = Math.ceil(cost * (1 - discount))
        return `<div class="kit-row">
        ${b(
          '<span><small>' + weaponClasses[n] + '</small><strong>' + name + '</strong></span>',
          () => {
            this.selectGun(n)
            update()
          },
          false,
          'weapon-choice selectable' + (n === id ? ' active' : ''),
          name + ' ansehen',
        )}
        ${
          s.guns.includes(n)
            ? '<span class="status-tag">Im Besitz</span>'
            : buy(
                price,
                () => {
                  this.selectGun(n)
                  unlock(s, n)
                  e.tool = e.holster = false
                  e.refreshGun()
                },
                locked ? 'Plasmatechnik' : price + ' CR',
                locked,
              )
        }
      </div>`
      })
      .join('')
    return `<div class="equipment-layout arms-dealer">
      ${this.weaponStage(e, id, b, update)}
      <div class="kit-block equipment-details"><h3 class="kit-subhead">Waffen ansehen</h3>${rows}</div>
    </div>`
  }

  equipment(e: Engine, b: Button, buy: Buy, update: () => void, workshop: boolean) {
    const s = e.s
    const armored = !!s.inv.Panzerung && s.armor
    const protection = armored ? 'Gepanzerter Raumanzug' : 'Standard-Raumanzug'
    const current = weapons[s.gun]
    const available = Math.floor(s.xp / 300) - s.skill.reduce((total, n) => total + n, 0)
    const equip = (id: number) => {
      s.gun = id
      e.tool = e.holster = false
      e.refreshGun()
      this.openWeapon(id)
      update()
    }
    const weaponRow = (id: number) =>
      `<div class="kit-row">
        ${b(
          '<span><small>' +
            weaponClasses[id] +
            '</small><strong>' +
            weapons[id][0] +
            '</strong></span><span aria-hidden="true">↗</span>',
          () => {
            this.openWeapon(id)
            update()
          },
          false,
          'weapon-choice quiet',
          weapons[id][0] + ' ansehen',
        )}
        ${
          id === s.gun
            ? '<span class="status-tag">Aktiv</span>'
            : b('Ausrüsten', () => equip(id), false, 'quiet', weapons[id][0] + ' ausrüsten')
        }
      </div>`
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
      <p class="kit-note">Nova Atelier · ${s.look.map((id, i) => (i === 3 ? finishes[id][0] : styles[id][i + 1])).join(' · ')}</p>
      <h3 class="kit-subhead">Waffen</h3>
      ${s.guns.map(weaponRow).join('')}
      <dl class="kit-data weapon-data">
        ${datum('Schaden', String(current[1]))}
        ${datum('Magazin', s.mags[s.gun] + ' / ' + mag(s))}
        ${datum('Reserve', count(s.inv, ammo(s)) + ' ' + ammo(s))}
      </dl>`
    const bench = this.tab === 'Modifikationen'
    const id = s.guns.includes(this.selectedGun) ? this.selectedGun : s.gun
    const cycle = (step: number) => {
      this.selectGun(s.guns[(s.guns.indexOf(id) + step + s.guns.length) % s.guns.length])
      update()
    }
    const mods = bench
      ? `
      <div class="kit-row bench-selector">
        ${s.guns.length > 1 ? b('‹', () => cycle(-1), false, 'quiet', 'Vorherige Waffe') : ''}
        <strong>${weapons[id][0]}</strong>
        ${id === s.gun ? '<span class="status-tag">Aktiv</span>' : b('Ausrüsten', () => equip(id), false, 'quiet')}
        ${s.guns.length > 1 ? b('›', () => cycle(1), false, 'quiet', 'Nächste Waffe') : ''}
      </div>
      <p class="kit-note">Blende Aufsätze zur Vorschau ein oder aus. Ein Klick auf den Preis kauft und montiert den Aufsatz.</p>
      ${modifications
        .map(([code, label, info, cost]) => {
          const key = id + code
          const owned = s.mods.includes(key)
          const selected = !this.original && owned !== this.trial.has(key)
          const toggle = () => {
            if (this.original) {
              this.trial = new Set(modifications.map(([c]) => id + c).filter((k) => s.mods.includes(k)))
            }
            if (this.trial.has(key)) this.trial.delete(key)
            else this.trial.add(key)
            this.original = false
            update()
          }
          const action = owned
            ? '<span class="status-tag">Montiert</span>'
            : buy(
                cost,
                () => {
                  s.mods.push(key)
                  this.trial.delete(key)
                  this.original = false
                  if (s.gun === id) e.refreshGun()
                },
                cost + ' CR',
                !workshop,
              )
          return `<div class="kit-row mod-row">
          ${b('<span class="mod-check">' + (selected ? '✓' : '+') + '</span><span><strong>' + label + '</strong><small>' + info + '</small></span>', toggle, false, 'weapon-choice selectable' + (selected ? ' active' : ''), label + ' Vorschau')}
          ${action}</div>`
        })
        .join('')}
      <div class="bench-footer"><p class="kit-note">${workshop ? 'Einbau beim Kauf · Nur für diese Waffe' : 'Kauf am Handelsposten oder in einer Waffenwerkstatt an Bord oder auf Aether.'}</p>
      ${
        this.trial.size
          ? b(
              'Vorschau beenden',
              () => {
                this.selectGun(id)
                update()
              },
              false,
              'quiet',
            )
          : ''
      }</div>`
      : ''
    const skills = `
      <dl class="kit-data skill-data">${datum('Erfahrung', s.xp + ' XP')}${datum('Verfügbare Punkte', String(available))}</dl>
      <p class="kit-note">Alle 300 XP erhältst du einen Fähigkeitspunkt.</p>
      ${[
        ['Kampf', 'Schneller nachladen'],
        ['Technik', 'Pro Stufe +20 % Chance auf einen zusätzlichen Rohstoff'],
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
        ${
          bench
            ? this.weaponStage(e, id, b, update)
            : `<section class="kit-block pilot-block" aria-label="Spielfigur">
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
        </section>`
        }
        <section class="kit-block equipment-detail" aria-label="Ausrüstung verwalten">
          <div class="kit-tabs" role="group" aria-label="Ausrüstungsansicht">
            ${['Anzug', 'Modifikationen', 'Fähigkeiten']
              .map((tab) =>
                b(
                  tab,
                  () => {
                    if (tab !== this.tab) this.selectGun(s.gun)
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
