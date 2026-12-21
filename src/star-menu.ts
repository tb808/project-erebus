import { worlds } from './data.ts'
import type { Engine } from './engine.ts'
import { orbits, StarChart } from './star-chart.ts'
import { story } from './story.ts'

const tint = (id: number) => '#' + worlds[id].haze.toString(16).padStart(6, '0')
const locked = (e: Engine, id: number) => id === 5 && e.s.step < 8

export class StarMenu {
  private chart = new StarChart()
  private selected = 0
  private state?: Engine['s']
  private picked = false

  render(e: Engine) {
    const mission = story[e.s.step][1]
    if (this.state !== e.s) {
      this.state = e.s
      this.picked = false
    }
    if (!this.picked) this.selected = e.s.step < 10 && !locked(e, mission) ? mission : e.s.p
    return `<section class="star-menu" aria-label="Sternenkarte des Erebus-Systems">
      <div class="chart-grid">
        <div class="chart-stage" aria-label="Interaktive 3D-Sternenkarte">
          <div class="chart-title"><strong>Erebus-System</strong><small>Schematische Darstellung</small></div>
          <div class="chart-tools" role="group" aria-label="Kartenansicht">
            <button type="button" data-chart-view="out" aria-label="Verkleinern">−</button>
            <button type="button" data-chart-view="in" aria-label="Vergrössern">+</button>
            <button type="button" data-chart-view="reset" aria-label="Ansicht zurücksetzen" title="Ansicht zurücksetzen">↺</button>
          </div>
          ${orbits
            .map(
              ({ id }) => `
            <button type="button" class="chart-anchor" data-map-planet="${id}" aria-label="${worlds[id].name} auf der Karte auswählen">
              <span>${worlds[id].name}</span>
            </button>`,
            )
            .join('')}
          <div class="chart-guide">
            <span><i class="chart-loc"></i> Standort</span>
            <span><i class="chart-pin"></i> Auswahl</span>
            <small>Ziehen zum Verschieben · Mausrad zum Zoomen</small>
          </div>
          <p class="chart-fallback">Die 3D-Karte konnte nicht geladen werden. Die Planetenliste ist weiterhin verfügbar.</p>
        </div>
        <section class="star-dossier" aria-label="Informationen zum Reiseziel"></section>
      </div>
      <div class="star-selector" role="group" aria-label="Planeten">
        ${orbits
          .map(
            ({ id }) => `
          <button type="button" data-select-planet="${id}" class="star-chip" style="--planet-tint:${tint(id)}">
            <i aria-hidden="true"></i><span><strong>${worlds[id].name}</strong><small></small></span>
          </button>`,
          )
          .join('')}
      </div>
    </section>`
  }

  attach(menu: HTMLElement, e: Engine) {
    const view = menu.querySelector<HTMLElement>('.star-menu')
    const stage = view?.querySelector<HTMLElement>('.chart-stage')
    if (!view || !stage) return
    const choose = (id: number) => {
      this.selected = id
      this.picked = true
      this.update(view, e)
    }
    this.chart.mount(stage, e.s.p, this.selected, choose)
    view.addEventListener('click', (event) => {
      const button = (event.target as HTMLElement).closest('button')
      if (!button) return
      const target = button.dataset.selectPlanet ?? button.dataset.mapPlanet
      if (target !== undefined) {
        choose(Number(target))
        if (button.dataset.selectPlanet !== undefined) this.chart.showPlanet(this.selected)
        e.sound.play(610, 930, 0.07)
      }
      if (button.dataset.chartView === 'out') this.chart.changeZoom(1 / 1.2)
      if (button.dataset.chartView === 'in') this.chart.changeZoom(1.2)
      if (button.dataset.chartView === 'reset') this.chart.reset()
      if (button.hasAttribute('data-jump') && this.canJump(e)) {
        this.unmount()
        e.travel('space', this.selected)
      }
    })
    this.update(view, e)
  }

  private canJump(e: Engine) {
    return e.s.mode === 'space' && this.selected !== e.s.p && !locked(e, this.selected)
  }

  private update(view: HTMLElement, e: Engine) {
    const id = this.selected
    const p = worlds[id]
    const here = id === e.s.p
    const forbidden = locked(e, id)
    const orbit = e.s.mode === 'space'
    const mission = e.s.step < 10 && story[e.s.step][1] === id
    const eligible = this.canJump(e)
    const label = here
      ? 'Aktueller Standort'
      : forbidden
        ? 'Archiv gesperrt'
        : orbit
          ? 'Sprung nach ' + p.name
          : 'Sprung im Orbit verfügbar'
    const guidance = here
      ? orbit
        ? 'Drücke nach dem Schliessen E, um zu landen.'
        : 'Sprünge zu anderen Planeten startest du aus dem Orbit.'
      : forbidden
        ? 'Folge der Hauptmission, um Zugang zum Archiv zu erhalten.'
        : orbit
          ? 'Nach dem Sprung landest du mit E am Ziel.'
          : e.s.mode === 'cabin'
            ? 'Starte die Triebwerke am Cockpit mit E.'
            : e.s.step < 3
              ? 'Repariere die Fähre und starte vom Cockpit aus.'
              : 'Steige in deine Fähre und starte die Triebwerke.'
    this.chart.setRoute(e.s.p, id)
    for (const button of view.querySelectorAll<HTMLButtonElement>(
      '[data-select-planet], [data-map-planet]',
    )) {
      const target = Number(button.dataset.selectPlanet ?? button.dataset.mapPlanet)
      button.setAttribute('aria-pressed', String(target === id))
      button.classList.toggle('active', target === id)
      button.classList.toggle('at-position', target === e.s.p)
      const info = button.querySelector('small')
      if (info)
        info.textContent =
          target === e.s.p
            ? 'Standort'
            : locked(e, target)
              ? 'Gesperrt'
              : e.s.step < 10 && story[e.s.step][1] === target
                ? 'Hauptmission'
                : worlds[target].kind
    }
    view.querySelector('.star-dossier')!.innerHTML = `
      <div class="star-dossier-head" style="--planet-tint:${tint(id)}">
        <div class="star-flags">
          <small>${p.kind}</small>
          ${mission ? '<span class="star-tag">Hauptmission</span>' : ''}
        </div>
        <h3>${p.name}</h3>
        <p>${p.site} · ${p.weather}</p>
      </div>
      <dl class="star-facts">
        <div><dt>Temperatur</dt><dd>${p.temp < 0 ? '−' + Math.abs(p.temp) : '+' + p.temp} °C</dd></div>
        <div><dt>Gravitation</dt><dd>${p.g.toLocaleString('de-CH')} g</dd></div>
        <div><dt>Gefahr</dt><dd>${p.risk}</dd></div>
      </dl>
      <div class="star-ores"><small>Rohstoffe</small><ul>${p.ore.map((ore) => '<li>' + ore + '</li>').join('')}</ul></div>
      <div class="chart-jump">
        ${!here ? `<div class="chart-route"><span>${worlds[e.s.p].name}</span><i>→</i><strong>${p.name}</strong></div>` : ''}
        <button type="button" data-jump class="${eligible ? 'primary' : ''}" ${eligible ? '' : 'disabled'}>${label}</button>
        <p>${guidance}</p>
      </div>`
  }

  unmount() {
    this.chart.unmount()
  }
}
