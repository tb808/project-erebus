import { worlds } from './data.ts'
import type { Engine } from './engine.ts'
import { StarChart } from './star-chart.ts'
import { currentOrbit, destinations, distanceLabel, locked, meridian, orbits, position } from './system.ts'
import { completed, finalStep, lockReason, story, stationId } from './story.ts'
import { environment } from './campaign.ts'
import { caveOnly } from './geology.ts'

const tint = (id: number) => '#' + worlds[id].haze.toString(16).padStart(6, '0')
function location(e: Engine) {
  if (
    e.s.mode === 'station' ||
    (e.s.mode === 'space' && position(e.s).distanceTo(meridian.center) < meridian.range)
  )
    return stationId
  return currentOrbit(e.s)
}

export class StarMenu {
  private chart = new StarChart()
  private selected = 0
  private state?: Engine['s']
  private picked = false

  render(e: Engine) {
    const mission = story[e.s.step].planet
    if (this.state !== e.s) {
      this.state = e.s
      this.picked = false
    }
    if (!this.picked) this.selected = e.s.step < finalStep && !locked(e.s, mission) ? mission : e.s.p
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
          <button type="button" class="chart-anchor" data-map-planet="${stationId}"><span>Meridian</span></button>
          <div class="chart-guide">
            <span><i class="chart-loc"></i> Standort</span>
            <span><i class="chart-pin"></i> Auswahl</span>
            <small>Ziehen zum Verschieben · Mausrad zum Zoomen</small>
          </div>
          <p class="chart-fallback">Die 3D-Karte konnte nicht geladen werden. Die Planetenliste ist weiterhin verfügbar.</p>
        </div>
        <section class="star-dossier" aria-label="Informationen zum Reiseziel"></section>
      </div>
      <div class="star-selector" role="group" aria-label="Flugziele">
        ${orbits
          .map(
            ({ id }) => `
          <button type="button" data-select-planet="${id}" class="star-chip" style="--planet-tint:${tint(id)}">
            <i aria-hidden="true"></i><span><strong>${worlds[id].name}</strong><small></small></span>
          </button>`,
          )
          .join('')}
          <button type="button" data-select-planet="${stationId}" class="star-chip" style="--planet-tint:#ffbf62">
            <i></i><span><strong>Meridian</strong><small></small></span>
          </button>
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
    this.chart.mount(stage, location(e), this.selected, choose, position(e.s))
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
      if (button.hasAttribute('data-fly') && e.s.mode === 'space') {
        this.unmount()
        e.resume()
        e.setCourse(destinations[this.selected])
      }
      if (button.hasAttribute('data-jump') && this.canJump(e)) {
        this.unmount()
        e.travel('space', this.selected)
      }
    })
    this.update(view, e)
  }

  private canJump(e: Engine) {
    return (
      e.s.mode === 'space' &&
      this.selected !== stationId &&
      this.selected !== location(e) &&
      !locked(e.s, this.selected)
    )
  }

  private update(view: HTMLElement, e: Engine) {
    const id = this.selected
    const p = worlds[id]
    const from = location(e)
    const here = id === from
    const forbidden = locked(e.s, id)
    const orbit = e.s.mode === 'space'
    const mission = e.s.step < finalStep && story[e.s.step].planet === id
    const eligible = this.canJump(e)
    const label = here
      ? 'Aktueller Standort'
      : forbidden
        ? 'Route gesperrt'
        : orbit
          ? 'Sprung nach ' + destinations[id].name
          : 'Sprung im Orbit verfügbar'
    const prep = p && environment(e.s, id)
    const guidance = forbidden
      ? lockReason(id)
      : mission && story[e.s.step].id === 'intercept'
        ? 'Vor der Landung musst du den Abfangjäger ausschalten.'
        : e.s.mode === 'station'
          ? 'Kehre zu Hangar 01 zurück und docke mit E ab.'
          : here
            ? orbit
              ? 'Drücke nach dem Schliessen E, um zu landen.'
              : 'Sprünge zu anderen Planeten startest du aus dem Orbit.'
            : orbit
              ? 'WASD übernimmt die Steuerung. Im Zielorbit landest du mit E.'
              : e.s.mode === 'cabin'
                ? 'Starte die Triebwerke am Cockpit mit E.'
                : !completed(e.s, 'air')
                  ? 'Schliesse die Startvorbereitungen auf Aether ab.'
                  : 'Steige in deine Fähre und starte die Triebwerke.'
    this.chart.setRoute(from, id)
    for (const button of view.querySelectorAll<HTMLButtonElement>(
      '[data-select-planet], [data-map-planet]',
    )) {
      const target = Number(button.dataset.selectPlanet ?? button.dataset.mapPlanet)
      button.setAttribute('aria-pressed', String(target === id))
      button.classList.toggle('active', target === id)
      button.classList.toggle('at-position', target === from)
      const info = button.querySelector('small')
      if (info)
        info.textContent =
          target === from
            ? 'Standort'
            : locked(e.s, target)
              ? 'Gesperrt'
              : e.s.step < finalStep && story[e.s.step].planet === target
                ? 'Hauptmission'
                : (worlds[target]?.kind ?? 'Handelsstation')
    }
    const fly =
      orbit && !here && !forbidden
        ? `<button type="button" class="primary" data-fly>Anflug · ${distanceLabel(position(e.s).distanceTo(destinations[id].center))}</button>`
        : ''
    if (id === stationId) {
      view.querySelector('.star-dossier')!.innerHTML = `
        <div class="star-dossier-head" style="--planet-tint:#ffbf62">
        <small>Handelsstation</small><h3>Meridian</h3><p>Hangar 01 · Zivile Zone</p></div>
        <div class="star-ores"><small>Basar</small><p>14 Stände auf Deck 01. Westlich liegt die Giesserei, östlich das Frachtterminal.</p></div>
        <div class="chart-jump">${fly}<p>${orbit ? (here ? 'Drücke E, um anzudocken.' : 'Mit G fliegst du direkt zur Station. Docke mit E an und erkunde den Basar zu Fuss.') : e.s.mode === 'station' ? 'Du bist auf Meridian. Mit M öffnest du den Stationsplan.' : 'Starte zuerst ins All. Mit G fliegst du dann zur Station.'}</p></div>`
      return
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
      <div class="star-ores"><small>Rohstoffe</small><ul>${p.ore.map((ore) => '<li>' + ore + (caveOnly(ore) ? ' · nur Höhlen' : '') + '</li>').join('')}</ul></div>
      <div class="briefing"><strong>Vorbereitung</strong>
        <p>${prep.hint}</p><b class="${prep.ready ? 'ready' : 'missing'}">${prep.checks.join(' · ')}</b>
      </div>
      <div class="chart-jump">
        ${fly}
        <button type="button" data-jump ${eligible ? '' : 'disabled'}>${label}</button>
        <p>${guidance}</p>
      </div>`
  }

  unmount() {
    this.chart.unmount()
  }
}
