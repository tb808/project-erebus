import * as T from 'three'
import { person, pose } from './characters.ts'
import { shuttle } from './models.ts'
import type { Sound } from './audio.ts'
import { dispose, type World } from './world.ts'
import { forces, objective } from './operations.ts'
import type { Game } from './state.ts'
import { atMission } from './campaign.ts'

type XYZ = [number, number, number]
type Shot = [string, string, XYZ, XYZ, XYZ, ('blast' | 'fleet' | 'run' | 'escape' | 'march')?]
const reels: Record<string, Shot[]> = {
  mara: [
    [
      'Aegis · Hangar Süd',
      'Aether, 08:42. Du hast heute eigentlich nur Frachtdienst.',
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
      'Und der Navigator zeigt uns elf Sonnen. Ich besorge Werkzeug. Frag Mara, ob in der Stadt noch Licht brennt.',
      [-6, 2, 12],
      [-6, 1.6, 10],
      [-5, 1.5, 8],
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
      'Hier steht Obsidian-Direktorat. Operation EREBUS. Und die nächste Lieferung geht an eine Mine auf Varkon.',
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
      'Kestrel, der Himmel gehört dir. Wenn du die Kolonie erreichst, frag nach den Menschen zuerst.',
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
export function pendingFilm(s: Game) {
  const id = objective(s).id
  return atMission(s) && !!reels[id] && !s.seen.includes(id) ? id : ''
}
export class Cinema {
  time = 0
  index = -1
  skip = false
  props = new T.Group()
  flash = new T.PointLight(0xff9143, 0, 25)
  shots: Shot[]
  id: string
  world: World
  constructor(w: World, id: string) {
    this.world = w
    this.id = id
    this.shots = reels[id]
    w.scene.add(this.props, this.flash)
  }
  tick(dt: number, cam: T.PerspectiveCamera, sound: Sound, box: HTMLElement) {
    this.time += dt
    const i = Math.floor(this.time / 6)
    if (this.skip || i >= this.shots.length) {
      dispose(this.props)
      this.flash.removeFromParent()
      box.hidden = true
      this.world.s.seen.push(this.id)
      return true
    }
    const [speaker, words, start, end, focus, act] = this.shots[i]
    const pos = ([x, y, z]: XYZ) => new T.Vector3(x, y + this.world.ground(x, z), z)
    const t = this.time / 6 - i,
      target = pos(focus)
    if (this.index !== i) {
      this.index = i
      dispose(this.props)
      this.props = new T.Group()
      this.world.scene.add(this.props)
      box.hidden = false
      box.innerHTML =
        '<div class="subtitles"><header><b>' +
        speaker +
        '</b><span>Leertaste · Überspringen</span></header><div>' +
        words +
        '</div></div>'
      sound.play([110, 146.83, 164.81][i % 3], 82, 5, 0.19)
      sound.play(220, 220, 3, 0.06)
      const fleet = act === 'fleet' || act === 'escape'
      if (act)
        for (
          let j = 0;
          j < (act === 'escape' ? 1 : act === 'fleet' || act === 'march' ? forces(this.world.s).length : 5);
          j++
        ) {
          const actor = fleet
            ? shuttle(j % 4, 'flight')
            : person(
                this.world.s.p,
                j,
                (act === 'run' && i === 2) || act === 'march',
                act === 'march' ? 0x48caff : act === 'run' && i === 2 ? undefined : 0xffbb66,
              )
          this.props.add(actor)
        }
      if (act === 'blast' || act === 'escape') sound.play(160, 32, 2, 0.34, true)
    }
    this.flash.position.copy(target)
    this.flash.intensity = act === 'blast' ? 500 * Math.exp(-t * 8) : 0
    this.props.children.forEach((a, j) => {
      const air = act === 'fleet' || act === 'escape',
        fall = act === 'blast'
      const x = target.x + (j - (this.props.children.length - 1) / 2) * (air ? 11 : 1.62)
      const z =
        target.z +
        (air ? 26 - 52 * t + (j % 2) * 9 : fall ? j * 0.5 : act === 'march' ? 5 - 9 * t : 9 * t - 5)
      a.position.set(
        x,
        air ? target.y + (act === 'escape' ? t * t * 45 : 5 + (j % 2) * 3) : this.world.ground(x, z),
        z,
      )
      if (!air) {
        a.rotation.y = act === 'march' ? Math.PI : 0
        pose(a, this.time, Math.sin(this.time * 10 + j) * 0.46)
        if (fall) a.rotation.x = -Math.min(t * 8, 1) * 1.45
      }
    })
    cam.position.lerpVectors(pos(start), pos(end), t * t * (3 - 2 * t))
    cam.lookAt(target)
    cam.fov = 56
    cam.updateProjectionMatrix()
    this.world.update(cam.position, dt)
    if (this.world.scene.fog instanceof T.FogExp2)
      this.world.scene.fog.density = act === 'fleet' ? 0.0027 : 0.004
    return false
  }
}
