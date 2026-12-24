import * as T from 'three'
import { expression } from './cast.ts'
import { scenes, callback } from './scenes.ts'
import { pose } from './characters.ts'
import { shuttle } from './models.ts'
import type { Sound } from './audio.ts'
import { dispose, type World } from './world.ts'
import { forces, objective } from './operations.ts'
import type { Game } from './state.ts'
import { worlds } from './data.ts'
import { atMission } from './campaign.ts'

type XYZ = [number, number, number]
type Shot = [string, string, XYZ, XYZ, XYZ, ('blast' | 'fleet' | 'run' | 'escape' | 'march')?, string?]
const reels: Record<string, Shot[]> = {
  mara: [
    [
      'Aegis · Hangar Süd',
      'Aether, 08.42 Uhr. Letzte Tour vor dem Feierabend. Dann trifft der Blitz das Netz.',
      [-10, 1.7, 21],
      [-10, 1.7, 14],
      [-10, 2, 4],
    ],
    [
      'Toma',
      'Der Blitz kam durch die Bodenleitung. Der Regler ist geschmolzen, die Pumpe hat einen Riss.',
      [-16, 3, 11],
      [-14, 1.8, 11],
      [-12, 1.6, 7],
    ],
    [
      'Toma',
      'Und der Navigator zeigt uns elf Sonnen. Mara kurbelt seit einer Stunde die Notbatterie. Geh zu ihr. Ich prüfe den Regler.',
      [-6, 2, 12],
      [-6, 1.6, 10],
      [-5, 1.5, 8],
    ],
    [
      'Mara',
      'Süd an Hangar. Wenn noch jemand am Gerät ist, ich brauche hier zwei freie Hände.',
      [4.6, 2, 16.2],
      [3.8, 1.65, 15.2],
      [2.2, 1.39, 12],
    ],
  ],
  breach: [
    [
      'Mara · Notkanal',
      'Juna, hörst du das? Das sind Schüsse! Der Bus ist noch am Tor!',
      [-125, 7, -38],
      [-118, 4, -43],
      [-110, 2, -58],
      'run',
    ],
    [
      'Juna',
      'Alle hinter die Mauer! Sanitäter zum Pumpenhaus!',
      [-104, 2, -62],
      [-106, 2, -60],
      [-99, 2, -49],
      'blast',
    ],
    [
      'Liv',
      'Sie kommen in zwei Reihen. Ich halte den Funk frei. Wir brauchen dich hier!',
      [-119, 2, -52],
      [-115, 2, -52],
      [-110, 1, -39],
      'run',
    ],
  ],
  repair: [
    [
      'Enno',
      'Die Kisten hatten zwei Böden. Oben Medikamente. Darunter Zielkarten von Lindenhafen.',
      [-401, 6, -105],
      [-395, 3, -109],
      [-390, 1, -111],
    ],
    [
      'Juna',
      'Hier steht Obsidian-Direktorat. Operation EREBUS. Die nächste Lieferung geht an Hadis Mine auf Varkon.',
      [-114, 3, -67],
      [-112, 2, -71],
      [-110, 1, -74],
    ],
  ],
  air: [
    [
      'Toma',
      'Eine Sonne auf der Anzeige. Das gefällt mir schon besser.',
      [-16, 3, -3],
      [-15, 2, 4],
      [-10, 2, 4],
    ],
    [
      'Juna',
      'Südhangar, der Himmel gehört dir. Wenn du die Kolonie erreichst, frag nach den Menschen zuerst.',
      [-9, 3, 16],
      [-12, 2, 12],
      [-10, 2, 5],
    ],
  ],
  summit: [
    [
      'Nima',
      'Als wir zuletzt an einem Tisch sassen, gab es hier noch keinen Hafen.',
      [-124, 4, -26],
      [-119, 2, -31],
      [-115, 1, -37],
    ],
    [
      'Yli',
      'Ein Sarun-Siegel am Zünder! Sperrt die Docks!',
      [-110, 2, -34],
      [-111, 2, -32],
      [-116, 1, -37],
      'blast',
    ],
  ],
  treaty: [
    [
      'Yli',
      'Zeitstempel aus dem Frachter. Die Bombe war an Bord, bevor unser Gast das Siegel bekam.',
      [-121, 3, -29],
      [-118, 2, -32],
      [-115, 1, -36],
    ],
    [
      'Nima',
      'Ratsschreiber Iven hat es kopiert. Obsidian bezahlte ihn für zwei Kriege zum Preis von einem.',
      [-116, 2, -33],
      [-113, 2, -33],
      [-115, 1, -37],
    ],
    ['Sefa', 'Dann teilen wir ab heute die Wache.', [-123, 6, -25], [-110, 5, -26], [-115, 1, -37], 'march'],
  ],
  betrayal: [
    [
      'Admiral Voss',
      'Früher flog ich selbst die Hungerroute. Zwei Räte stritten um eine Landung. Im Frachtraum verdarb das Insulin.',
      [-7, 2, -66],
      [-4, 2, -66],
      [-2, 1, -69],
    ],
    ['Du', 'Und dafür hast du unsere Leute in Boreas geopfert?', [4, 2, -66], [3, 2, -66], [-2, 1, -69]],
    [
      'Voss',
      'Eine einzige Hand am Schalter, und der Streit endet. Danke für die Flottenschlüssel.',
      [-9, 3, -59],
      [-5, 6, -56],
      [2, 5, -67],
      'escape',
    ],
  ],
  relay: [
    [
      'Vika',
      'Jeder dieser Punkte ist ein Frachter. Die Linien treffen sich über Erebus-6.',
      [70, 8, 31],
      [88, 6, 32],
      [95, 2, 6],
    ],
    [
      'Juna',
      'Die Festung kann jedes Sprungfenster schliessen. Eine Woche ohne Frachter, und die erste Kolonie kniet.',
      [116, 5, 30],
      [104, 3, 22],
      [95, 2, 5],
      'march',
    ],
    [
      'Toma',
      'Dein Gegenfeld gibt der Flotte einen Versuch. Bring mein Werkzeug wieder.',
      [94, 3, 24],
      [98, 2, 19],
      [95, 2, 7],
    ],
  ],
  beach: [
    [
      'Flottenkanal',
      'Alle Verbände aus dem Sprung. Schilde nach vorn.',
      [-302, 125, 117],
      [-220, 85, 90],
      [-203, 31, -42],
      'fleet',
    ],
    [
      'Juna',
      'Drei Sperrringe. Sieh dir diese Anlage an. Dort oben entscheiden sie, wer morgen noch Luft bekommt.',
      [-125, 44, 73],
      [-178, 22, 61],
      [-192, 21, 14],
      'fleet',
    ],
    [
      'Vika',
      'Wir gehen vor der Mauer runter. Bring die Pioniere nach Hause.',
      [-182, 5, 63],
      [-193, 2, 58],
      [-192, 2, 36],
      'march',
    ],
  ],
  home: [
    [
      'Mara',
      'Ich habe die Namen der Rückkehrer ans Tor geschrieben. Heute musste ich ein zweites Blatt holen.',
      [-128, 7, -31],
      [-112, 5, -40],
      [-110, 2, -62],
      'march',
    ],
    [
      'Juna',
      'Die letzte Kolonne kommt durch. Macht die Strasse frei!',
      [-110, 2, -64],
      [-116, 2, -61],
      [-110, 1, -50],
      'march',
    ],
    ['Toma', 'Eine Sache fehlt mir noch. Mein Werkzeug.', [-15, 3, 14], [-10, 2, 12], [-5, 1, 8]],
  ],
}
export const filmIds = [...Object.keys(reels), ...Object.keys(scenes)]
export function pendingFilm(s: Game) {
  const id = objective(s).id
  return atMission(s) && filmIds.includes(id) && !s.seen.includes(id) ? id : ''
}

const focusIds: Record<string, string[]> = {
  mara: ['', 'toma', 'toma'],
  breach: ['', '', 'livHome'],
  repair: ['ennoHome', 'juna'],
  air: ['toma', 'juna'],
  summit: ['nima', ''],
  treaty: ['yli', 'nima', 'arrival-walk0'],
  betrayal: ['escapeVoss', 'escapeVoss', ''],
  relay: ['relay', '', ''],
  home: ['mara', 'juna', 'toma'],
}
function shotsFor(s: Game, id: string): Shot[] {
  const frame = ([who, line, actor]: string[]): Shot => [
    who,
    line,
    [0, 2, 5],
    [0, 2, 4],
    [0, 1.5, 0],
    undefined,
    actor,
  ]
  const shots: Shot[] =
    scenes[id]?.map(frame) ??
    reels[id].map(([a, b, c, d, e, f], i): Shot => [a, b, c, d, e, f, focusIds[id]?.[i]])
  const extra = callback(s, id)
  if (extra) shots.push(frame(extra))
  if (id === 'home')
    shots.push([
      'Hadi',
      'Die erste Fähre hatte noch einen Platz. Hallo, Min. Hier ist Papa. Diesmal ohne Funkgerät.',
      [3.2, 2.2, 17.7],
      [2.5, 1.76, 16.7],
      [2.55, 1.42, 12],
    ])
  return shots
}
export function transcript(s: Game, id: string) {
  return shotsFor(s, id).map(([speaker, text]) => ({ speaker, text }))
}

const v = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
export class Cinema {
  time = 0
  index = -1
  skip = false
  paused = false
  props = new T.Group()
  flash = new T.PointLight(0xff9143, 0, 28)
  keyLight = new T.PointLight(0xffe6c4, 0, 9)
  rim = new T.PointLight(0x57bdff, 0, 8)
  shots: Shot[]
  lengths: number[]
  id: string
  world: World
  private actor?: T.Object3D
  private start = v(0, 0, 0)
  private end = v(0, 0, 0)
  private focus = v(0, 0, 0)
  private reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  constructor(w: World, id: string) {
    this.world = w
    this.id = id
    this.shots = shotsFor(w.s, id)
    this.lengths = this.shots.map(([, line]) => Math.min(8, Math.max(4.1, 1.65 + line.length / 17)))
    w.scene.add(this.props, this.flash, this.keyLight, this.rim)
    w.update(v(w.s.x, w.s.y + 1.6, w.s.z), 0)
    if (id === 'beach' || id === 'betrayal') {
      const n = id === 'beach' ? forces(w.s).length : 1
      for (let j = 0; j < n; j++) this.props.add(shuttle(j % 4, 'flight'))
    }
  }
  key(code: string) {
    if (code === 'Space') this.skip = true
    if (code === 'KeyP') this.paused = !this.paused
    if (code === 'Enter' || code === 'ArrowRight' || code === 'ArrowLeft') {
      this.time =
        this.lengths
          .slice(0, Math.max(0, this.index + (code === 'ArrowLeft' ? -1 : 1)))
          .reduce((a, b) => a + b, 0) + 0.001
      this.paused = false
    }
  }
  private frame(i: number) {
    const [, , a, b, c, , id] = this.shots[i],
      w = this.world
    const pos = ([x, y, z]: XYZ) => v(x, w.ground(x, z) + y, z)
    if (this.actor) expression(this.actor, 0, false)
    this.actor = id
      ? (w.points.find((q) => q.id === id && q.mesh.visible)?.mesh ?? w.scene.getObjectByName(id))
      : undefined
    const actor = this.actor
    if (!actor) {
      this.start = pos(a)
      this.end = pos(b)
      this.focus = pos(c)
      return
    }
    this.focus = actor.position.clone().add(v(0, 1.53, 0))
    const side = i % 2 ? 1 : -1,
      distance = i === 0 ? 4.6 : i === 1 ? 2.88 : 2.48
    // Check the entire camera move against local architecture.
    for (const d of [distance, 2, 1.5]) {
      for (const yaw of [0, 0.85, -0.85, 1.6, -1.6, 2.5, -2.5, Math.PI]) {
        const eye = (offset: number) =>
          this.focus.clone().add(v(Math.sin(yaw + offset) * d, 0.04 + d * 0.055, Math.cos(yaw + offset) * d))
        const from = eye(0.24 * side),
          to = eye(-0.12 * side)
        if (
          [from, to, eye(0)].some(
            (p) => w.solid(p.x, p.z, p.y - 1.4) || !w.clear(p, this.focus) || w.ground(p.x, p.z) > p.y - 0.5,
          )
        )
          continue
        this.start = from
        this.end = to
        return
      }
    }
    this.start = this.focus.clone().add(v(0, 0.15, 1.35))
    this.end = this.start.clone()
  }
  tick(dt: number, cam: T.PerspectiveCamera, sound: Sound, box: HTMLElement) {
    if (!this.paused) this.time += dt
    let i = 0,
      elapsed = this.time
    while (i < this.lengths.length && elapsed >= this.lengths[i]) elapsed -= this.lengths[i++]
    if (this.skip || i >= this.shots.length) {
      if (this.actor) expression(this.actor, 0, false)
      dispose(this.props)
      for (const light of [this.flash, this.keyLight, this.rim]) light.removeFromParent()
      box.hidden = true
      this.world.s.seen.push(this.id)
      if (this.id === 'betrayal') {
        const actor = this.world.scene.getObjectByName('escapeVoss')
        if (actor) actor.visible = false
      }
      return true
    }
    const w = this.world,
      [speaker, words, , , , act] = this.shots[i]
    const t = elapsed / this.lengths[i],
      u = this.reduced ? 0.5 : t * t * (3 - 2 * t)
    if (this.index !== i) {
      this.frame(i)
      this.index = i
      box.hidden = false
      box.innerHTML =
        '<div class="slate">' +
        worlds[w.s.p].name +
        '　/　' +
        objective(w.s).chain +
        '</div><div class="subtitles"><header><b>' +
        speaker +
        '</b><span>' +
        (i + 1) +
        '  /  ' +
        this.shots.length +
        '</span></header><div>' +
        words +
        '</div><footer>←　Zurück　　↵　Weiter　　P　Pause　　Leertaste　Überspringen</footer><i></i></div>'
      if (act === 'blast' || act === 'escape') sound.play(160, 32, 2, 0.34, true)
    }
    if (box.style) {
      box.style.setProperty('--progress', String(t))
      box.style.setProperty(
        '--fade',
        String(this.reduced ? 0 : Math.max(0, 1 - Math.min(elapsed, this.lengths[i] - elapsed) * 4.8)),
      )
      box.classList.toggle('frozen', this.paused)
    }
    const actor = this.actor
    if (this.id === 'betrayal' && act !== 'escape') {
      const admiral = w.scene.getObjectByName('escapeVoss')
      if (admiral) {
        admiral.visible = true
        admiral.position.z = -69
      }
    }
    cam.position.lerpVectors(this.start, this.end, u)
    const aim = this.focus.clone()
    if (actor) {
      aim.y += 0.065
      const direction = cam.position.clone().sub(aim).normalize()
      aim.addScaledVector(v(direction.z, 0, -direction.x), (0.21 - 0.08 * u) * (i % 2 ? 1 : -1))
      this.keyLight.position.copy(cam.position).add(v(1, 1, 0))
      this.rim.position
        .copy(actor.position)
        .addScaledVector(direction, -1.4)
        .add(v(-0.6, 2, 0))
    }
    cam.lookAt(aim)
    cam.fov = actor ? 39 - u * 3 : 54 - u * 4
    cam.updateProjectionMatrix()
    w.update(cam.position, this.paused ? 0 : dt)
    this.keyLight.intensity = actor ? 9 : 0
    this.rim.intensity = actor ? 8 : 0
    if (actor) {
      const a = Math.atan2(cam.position.x - actor.position.x, cam.position.z - actor.position.z)
      actor.rotation.y = a + (i % 2 ? 0.32 : -0.32)
      const speaking = speaker !== 'Du' && !speaker.includes('·')
      pose(actor, w.s.clock + this.time, 0)
      expression(actor, this.time, speaking)
      const head = actor.getObjectByName('head')
      if (head) {
        head.rotation.x += Math.sin(elapsed * 4) * 0.053
        head.rotation.y += i % 2 ? -0.16 : 0.16
        const arm = actor.getObjectByName('arm')
        if (arm && speaking) arm.rotation.x -= 0.54 * Math.sin(t * Math.PI) ** 2
      }
    }
    this.flash.position.copy(this.focus)
    this.flash.intensity = act === 'blast' && !this.reduced ? 620 * Math.exp(-elapsed * 4) : 0
    this.props.visible = act === 'escape' || act === 'fleet'
    this.props.children.forEach((o, j) => {
      if (act === 'escape') {
        const h = w.ground(-2, -69)
        o.position.set(-2, h + 2 + u * u * 53, -80 - u * u * 63)
        o.rotation.x = 0.32 * u
        const voss = w.scene.getObjectByName('escapeVoss')
        if (voss) {
          voss.visible = t < 0.43
          voss.rotation.y = Math.PI
          voss.position.z = -69 - Math.min(0.43, t) * 15
          pose(voss, this.time, 0.49 * Math.sin(elapsed * 11))
        }
      } else {
        const sign = j % 2 ? 1 : -1,
          flight = (i + t) / 2
        o.position.set(
          -195 + sign * Math.ceil(j / 2) * 18,
          58 - 26 * flight + j * 4,
          145 - 262 * flight + j * 14,
        )
        o.rotation.z = sign * 0.18 * Math.sin(flight * Math.PI)
      }
    })
    if (w.scene.fog instanceof T.FogExp2) w.scene.fog.density = act === 'fleet' ? 0.0027 : 0.004
    return false
  }
}
