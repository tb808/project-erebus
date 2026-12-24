import type { Engine } from './engine.ts'
import type { Interface } from './ui.ts'
import { eat, equipmentSlots, finishes, lookPrice, styles, eateries, wear } from './promenade.ts'

const hex = (c: number) => '#' + c.toString(16).padStart(6, '0')
const swatch = (i: number) =>
  '<i style="background:linear-gradient(120deg,' +
  hex(finishes[i][1]) +
  ' 60%,' +
  hex(finishes[i][2]) +
  ' 60%)"></i>'
export class PromenadeMenu {
  look: number[] = []
  private tab = -1
  private receipt = ''
  render(e: Engine, b: Interface['btn'], index: number, keep: boolean, update: () => void) {
    const s = e.s,
      venue = eateries[index]
    if (!keep) {
      this.receipt = ''
      this.tab = -1
      this.look = s.look.slice()
    }
    if (venue.menu.length) {
      return `<section class="diner" style="--venue:${hex(venue.color)}">
        <small>${venue.id === 'galley' ? 'Leviathan IX　/　Deck 02 · Gratis für die Crew' : 'Meridian　/　Deck 02'}</small>
        <h3>${venue.name}</h3>
        <div class="diner-health">Gesundheit <strong>${Math.ceil(s.hp)} / 100</strong></div>
        <div class="health-track"><div style="width:${s.hp}%"></div></div>
        ${venue.menu
          .map(
            ([name, health, price], i) => `<div class="row">
          <div><strong>${name}</strong><small>+${health} Gesundheit</small></div>
          ${b(
            price ? 'Essen · ' + price + ' CR' : 'Gratis essen',
            () => {
              const healed = eat(s, index, i)
              if (!healed) return
              this.receipt = name + ' · +' + Math.ceil(healed) + ' Gesundheit'
              e.ui.save()
              update()
            },
            s.hp >= 100 || s.credits < price,
            '',
            name + ' essen · ' + price + ' CR',
          )}
        </div>`,
          )
          .join('')}
        <p aria-live="polite">${this.receipt}</p>
        <small>${s.hp >= 100 ? 'Deine Gesundheit ist voll.' : 'Du isst direkt an der Theke. Maximal 100 Gesundheit.'}</small>
      </section>`
    }
    const tab = this.tab
    const price = lookPrice(s, this.look)
    const changed = this.look.some((v, i) => v !== s.look[i])
    const shortage = price - s.credits
    const select = (look: number[]) => {
      this.look = look
      this.receipt = ''
      update()
    }
    const choices = (tab === 3 ? finishes : styles)
      .map((item, id) => {
        const look =
          tab < 0 ? [id, id, id, [0, 4, 1, 5, 2, 6, 3][id]] : this.look.map((v, i) => (i === tab ? id : v))
        const selected = look.every((v, i) => v === this.look[i])
        const cost = lookPrice(s, tab < 0 ? look : s.look.map((v, i) => (i === tab ? id : v)))
        const label = tab < 0 || tab === 3 ? item[0] : styles[id][tab + 1]
        const priceLabel = cost ? cost + ' CR' : 'Im Besitz'
        return b(
          `<span>${tab < 0 || tab === 3 ? swatch(look[3]) : ''}${label}</span><small>${priceLabel}</small>`,
          () => select(look),
          false,
          'selectable' + (selected ? ' active' : ''),
          String(label),
        )
      })
      .join('')
    return `<div class="equipment-layout atelier">
      <section class="kit-block">
        <div class="inspection-stage pilot-stage" tabindex="0" aria-label="Anprobe · Ziehen zum Drehen">
          <span class="stage-ring"></span>
          <div class="stage-controls"><button data-rotate="left" aria-label="Nach links drehen">←</button>
          <small>Ziehen zum Drehen</small><button data-rotate="right" aria-label="Nach rechts drehen">→</button></div>
        </div>
      </section>
      <section class="kit-block">
        <div class="kit-tabs">${['Sets', ...equipmentSlots]
          .map((name, i) =>
            b(
              name,
              () => {
                this.tab = i - 1
                update()
              },
              false,
              tab === i - 1 ? 'active' : '',
            ),
          )
          .join('')}</div>
        <div class="atelier-list">${choices}</div>
        <div class="atelier-order">
          <small>${this.look.map((id, i) => (i === 3 ? finishes[id][0] : styles[id][i + 1])).join(' · ')}</small>
          <div class="flex">${b(
            price ? 'Kaufen & anlegen · ' + price + ' CR' : changed ? 'Anlegen' : 'Angelegt',
            () => {
              if (!wear(s, this.look)) return
              e.refreshGun()
              e.ui.save()
              this.receipt = 'Ausrüstung gespeichert'
              update()
            },
            !changed || shortage > 0,
            'primary',
          )}
          ${b('Zurücksetzen', () => select(s.look.slice()), !changed)}</div>
          <small aria-live="polite">${shortage > 0 ? 'Noch ' + shortage + ' CR bis zum Kauf' : this.receipt || 'Rein kosmetisch · Gekaufte Teile lassen sich frei kombinieren.'}</small>
        </div>
      </section>
    </div>`
  }
}
