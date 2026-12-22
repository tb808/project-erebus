import { Assembly, workbench } from './assembly.ts'
import type { Script } from './dialogue.ts'

// No game state is changed until all lines, choices and mechanical steps are complete.
export class Encounter {
  page = 0
  selected = -1
  assembly?: Assembly
  script: Script
  onFinish: (choice: number) => void
  constructor(script: Script, onFinish: (choice: number) => void) {
    this.script = script
    this.onFinish = onFinish
  }
  get last() {
    return this.page === this.script.lines.length - 1
  }
  key(code: string) {
    if (this.assembly) {
      if (code === 'KeyR') this.assembly.rotate()
      return
    }
    const options = this.last && this.script.options
    if (options) {
      if (['ArrowRight', 'KeyD', 'ArrowDown', 'KeyS'].includes(code))
        this.selected = (this.selected + 1) % options.length
      if (['ArrowLeft', 'KeyA', 'ArrowUp', 'KeyW'].includes(code))
        this.selected =
          this.selected < 0 ? options.length - 1 : (this.selected + options.length - 1) % options.length
      const n = Number(code.replace('Digit', ''))
      if (n >= 1 && n <= options.length) this.selected = n - 1
      if (this.selected < 0) return
    }
    if (code !== 'Space') return
    if (this.last) this.onFinish(this.selected + 1)
    else this.page++
  }
  html() {
    if (this.assembly) return '<div class="workbench">' + workbench(this.assembly) + '</div>'
    const { speaker, text } = this.script.lines[this.page]
    const options = this.last && this.script.options
    const label = options
      ? this.selected < 0
        ? '1–' + options.length + ' auswählen'
        : 'Auswahl bestätigen'
      : this.last
        ? (this.script.action ?? 'Gespräch beenden')
        : 'Weiter'
    return `<div class="subtitles">
      <header><b>${speaker}</b><span>${this.page + 1} / ${this.script.lines.length}</span></header>
      <div aria-live="polite">${text}</div>
      ${options ? `<div class="replies">${options.map((o, i) => `<span class="${i === this.selected ? 'picked' : ''}">${i + 1}　${o}</span>`).join('')}</div>` : ''}
      <footer><span>⌫ ${this.page ? 'Zurück' : 'Abbrechen'}</span><span>${!options || this.selected >= 0 ? '<kbd>Leertaste</kbd> ' : ''}${label}</span></footer>
    </div>`
  }
}
