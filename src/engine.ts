import {
  contracts,
  trackedContract,
  stageOf,
  phase,
  remaining,
  paid,
  returning,
  actionId,
  instruction,
  type Contract,
} from './contracts.ts'
import { deployStage } from './contract-sites.ts'
import { rewards } from './economy.ts'
import { gates } from './citadel.ts'
import * as T from 'three'
import { World, V, dispose, type Point, type Enemy } from './world.ts'
import {
  settings,
  fresh,
  type Game,
  count,
  add,
  limit,
  weight,
  has,
  pay,
  grid,
  advance,
  ammo,
  mag,
  maxShield,
  maxHull,
  storm,
  dayLength,
  localTime,
  daylight,
  tickBase,
  unlock,
} from './state.ts'
import { worlds, ships, weapons, buildings } from './data.ts'
import { access, blockaded, chapters, completed, contactLine, endings, lockReason, story } from './story.ts'
import { Cinema, pendingFilm } from './cinema.ts'
import { escortReady, relief, missingTrace } from './operations.ts'
import { expression } from './cast.ts'
import { scriptFor, type Script } from './dialogue.ts'
import { assemblies, Assembly, fitting } from './assembly.ts'
import { Encounter } from './encounter.ts'
import { atMission, environment, objectiveMet, taskHint, taskTarget, taskTitle } from './campaign.ts'
import { migrate } from './save.ts'
import { insideCave, oreYield, regrowth, caveWall, nearCave } from './geology.ts'
import { gun, weaponModel, Parts, gray, blue, dark, orange } from './models.ts'
import { pod } from './buildings.ts'
import { pose } from './characters.ts'
import {
  SceneTransition,
  yieldToBrowser,
  lookFrom,
  viewOf,
  type CameraView,
  type TransitionKind,
} from './transitions.ts'
import { storey, trades } from './interiors.ts'
import { communities, cultures } from './settlements.ts'
import { clamp, waterLevel } from './terrain.ts'
import { landLimit, expeditions, survey } from './expeditions.ts'
import { Sound } from './audio.ts'
import { Interface, el } from './ui.ts'
import { hall, deckWidth, marketRoute } from './station-layout.ts'
import {
  advanceRequest,
  elevators,
  finishes,
  promenade,
  requestInfo,
  errandAt,
  trackedRequest,
} from './promenade.ts'
import { berths, gallery } from './showroom.ts'
import { decks, boardingZ, leviathan, stairs, deckLevelAt } from './decks.ts'
import { landing, onApron, reservedForLanding } from './landing.ts'
import { FlightView } from './flight.ts'
import { PadShot } from './manoeuvre.ts'
import {
  constrainFlight,
  course,
  destinations,
  distanceLabel,
  locked,
  meridian,
  obscured,
  placeShip,
  planets,
  position,
  type Destination,
} from './system.ts'

const rad = Math.PI / 180
const keys = new Set<string>()
export class Engine {
  s = fresh()
  cfg = { ...settings }
  sound = new Sound()
  ui = new Interface(this)
  renderer!: T.WebGLRenderer
  cam = new T.PerspectiveCamera(74, 1, 0.035, 780)
  private flightView?: FlightView
  private get viewCamera() {
    return this.flightView?.body.visible ? this.flightView.camera : this.cam
  }
  private updateFlightView(dt: number) {
    this.flightView?.update(this.cam, this.speed, this.s.clock, dt, !!this.cfg.outside)
  }
  handCam = new T.PerspectiveCamera(63, 1, 0.01, 20)
  hands = new T.Scene()
  hand = new T.Group()
  lamp = new T.SpotLight(0xfff6df, 0, 65, 0.33, 0.84, 1.36)
  lampSpill = new T.SpotLight(0xffefd2, 0, 17, 0.83, 0.9, 1.42)
  film?: Cinema
  encounter?: Encounter
  private encounterView = ''
  private portrait?: { camera: T.PerspectiveCamera; actor: T.Object3D; time: number; name: string }
  blast = new T.PointLight(0xffc476, 0, 3)
  world!: World
  playing = false
  paused = true
  fallback = false
  last = 0
  vy = 0
  walk = 0
  fire = false
  aim = false
  cool = 0
  hit = 0
  kick = 0
  hurt = 0
  reload = 0
  delay = 0
  tool = false
  holster = false
  scan = 0
  build = -1
  turn = 0
  valid = false
  ghost?: T.Mesh
  speed = new V()
  auto = false
  energy = 100
  saveAt = 0
  noticeTimer = 0
  bars = 0
  markers = 0
  foot = 0
  transition?: SceneTransition
  private parkedSurface?: { world: World; key: string }
  beams: { obj: T.Mesh; t: number }[] = []
  constructor() {
    try {
      Object.assign(this.cfg, JSON.parse(localStorage.getItem('erebus-options') || '{}'))
    } catch {}
    this.hands.add(this.handCam, new T.HemisphereLight(0xe9faff, 0xbcc4df, 1.5), this.blast)
    const key = new T.DirectionalLight(0xffdcac, 2.5)
    key.position.set(2, 6, -3)
    this.hands.add(key)
    // Three.js places spotlights at (0,1,0) by default. Keep the core parallel to the view.
    this.lamp.position.set(0.14, -0.12, -0.12)
    this.lamp.target.position.set(0, -0.05, -14)
    this.lampSpill.position.copy(this.lamp.position)
    this.lampSpill.target.position.set(0, -1.65, -4.1)
    this.cam.add(this.lamp, this.lamp.target, this.lampSpill, this.lampSpill.target)
    this.events()
    this.ui.init()
    requestAnimationFrame(this.frame)
  }
  initGL() {
    if (this.renderer) return true
    try {
      this.renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
      this.renderer.autoClear = false
      this.renderer.shadowMap.type = T.PCFShadowMap
      el('game').append(this.renderer.domElement)
      return true
    } catch {
      this.notify('WebGL 2 fehlt. Bitte Hardwarebeschleunigung im Browser aktivieren.')
      return false
    }
  }
  notify(txt: string) {
    el('notice').textContent = txt
    clearTimeout(this.noticeTimer)
    this.noticeTimer = window.setTimeout(() => (el('notice').textContent = ''), 3450)
  }
  storeCfg() {
    try {
      localStorage.setItem('erebus-options', JSON.stringify(this.cfg))
    } catch {}
    this.sound.start(this.cfg.volume)
    this.resize()
  }
  resize() {
    if (!this.renderer) return
    this.renderer.setPixelRatio(this.cfg.quality / 100)
    this.renderer.setSize(innerWidth, innerHeight)
    this.handCam.aspect = this.cam.aspect = innerWidth / innerHeight
    this.cam.updateProjectionMatrix()
    this.handCam.updateProjectionMatrix()
  }
  load(data: Game) {
    if (this.transition || !this.initGL()) return
    migrate(data)
    this.film = undefined
    el('cinema').hidden = true
    // An old surface save can be inside the footprint of a new cliff.
    if (data.mode === 'land' && caveWall(data.p, data.x, data.z, 0.34)) {
      const cave = nearCave(data.p, data.x, data.z, 0.34)!
      Object.assign(data, {
        x: cave.x,
        y: cave.y,
        z: cave.z - cave.direction * 3,
        yaw: cave.direction > 0 ? Math.PI : 0,
      })
    }
    // The old local orbits were confined to 167 m around what is now the sun.
    if (data.mode === 'space' && position(data).length() < 180) placeShip(data, planets[data.p])
    // A fresh game opens inside the hangar, before the first flight.
    void this.changeScene(
      'load',
      worlds[data.p].name,
      data,
      (world) => {
        // Added equipment may occupy the saved position in an older cabin.
        if ((data.mode === 'cabin' || data.tour >= 0) && world.solid(data.x, data.z, data.y)) data.x = 0
        if (
          data.mode === 'station' &&
          !data.upper &&
          data.tour < 0 &&
          elevators.some((l) => Math.abs(l.z - data.z) < 2.7 && Math.abs(l.x - data.x) < 4.1) &&
          world.solid(data.x, data.z, data.y)
        )
          data.x = Math.sign(data.x) * 5.5
        // A save from before the expansion may now be inside a wall.
        if (data.mode === 'land') {
          const ground = world.ground(data.x, data.z)
          if (
            world.solid(data.x, data.z, Math.max(ground, data.y)) &&
            !world.inside(data.x, data.z, data.y)
          ) {
            Object.assign(data, landing(data).spawn, { y: 0 })
          }
          // A previous save can place the player under the newly landed hull.
          if (onApron(data.x, data.z, 1) && landing(data).ramp && world.solid(data.x, data.z, 0))
            Object.assign(data, landing(data).spawn, { y: 0 })
          const town = communities[data.p].find(
            (t) => t.city && Math.hypot(data.x - t.x, data.z - t.z) < t.radius,
          )
          if (town) {
            const y = world.ground(data.x, data.z)
            if (world.solid(data.x, data.z, Math.max(y, data.y))) {
              Object.assign(data, { x: town.x, y, z: town.z + 37, yaw: 0 })
            }
          }
        }
        this.saveAt = data.clock
        this.hurt = this.delay = this.scan = this.cool = this.kick = 0
        this.energy = 100
        this.lamp.intensity = this.lampSpill.intensity = 0
      },
      () => {
        this.ui.save()
      },
    )
  }
  rebuild() {
    this.installWorld(new World(this.s, this.cfg))
  }
  private releaseWorld(world: World) {
    world.sun.shadow.dispose()
    dispose(world.scene)
  }
  private surfaceKey(s: Game) {
    // Moving, adding or removing a module changes the surface geometry.
    const layout = s.base.map(({ id, x, z, turn }) => [id, x, z, turn])
    return JSON.stringify([s.mode, s.p, s.ship, this.cfg.density, this.cfg.shadow, layout])
  }
  private installWorld(world: World, parkSurface = false) {
    if (this.world && this.world !== world) {
      this.cam.removeFromParent()
      if (parkSurface) this.parkedSurface = { world: this.world, key: this.surfaceKey(this.world.s) }
      else this.releaseWorld(this.world)
    }
    this.world = world
    this.flightView = this.s.mode === 'space' ? new FlightView(this.s.ship) : undefined
    if (this.flightView) this.world.scene.add(this.flightView.body)
    this.cam.far = this.s.mode === 'space' ? 32000 : 780
    this.cam.near = this.s.mode === 'space' ? 0.35 : 0.035
    this.world.scene.add(this.cam)
    this.beams = []
    this.vy = 0
    this.speed.setScalar(0)
    this.auto = false
    this.ghost = undefined
    this.build = -1
    this.renderer.shadowMap.enabled = !!this.cfg.shadow
    this.resize()
    this.refreshGun()
  }
  private placeCamera() {
    const { x, y, z, mode, rover, pitch, yaw } = this.s
    this.cam.position.set(x, y + (mode === 'space' ? 0 : rover ? 1.46 : 1.74), z)
    this.cam.rotation.set(pitch, yaw, 0, 'YXZ')
    this.cam.fov = this.cfg.fov
    this.cam.updateProjectionMatrix()
    this.cam.updateMatrixWorld()
    this.updateFlightView(0)
  }

  private departure(kind: TransitionKind, next?: Game) {
    const view = viewOf(this.cam)
    if (!next || kind === 'jump') {
      return { from: view, to: { ...view, fov: view.fov + (kind === 'jump' ? 19 : 0) } }
    }
    const target =
      kind === 'land' && this.s.mode === 'space'
        ? planets[next.p].center
        : kind === 'dock'
          ? meridian.center
          : kind === 'board'
            ? next.tour >= 0
              ? new V(berths[next.tour].x, 1.6, berths[next.tour].z)
              : new V(landing(next).x, 1.6, landing(next).door)
            : kind === 'exit'
              ? new V(0, 1.6, decks[this.s.tour >= 0 ? this.s.tour : this.s.ship].d)
              : kind === 'launch'
                ? new V(0, this.s.y + 2.05, -decks[this.s.ship].d)
                : kind === 'undock'
                  ? new V(0, 1.45, hall.launch + 3)
                  : undefined
    if (!target) return { from: view, to: view }
    const difference = target.clone().sub(view.position)
    const orbit = kind === 'land' || kind === 'dock'
    const distance = difference.length()
    const radius = kind === 'dock' ? meridian.radius : planets[next.p].radius
    const shift = difference.setLength(
      orbit
        ? Math.min(distance * 0.23, Math.max(0, (distance - radius - 6) * 0.64))
        : Math.min(1.2, distance * 0.57),
    )
    return { from: view, to: lookFrom(view, target, shift, view.fov + (orbit ? 6 : -4)) }
  }
  private arrivalView(kind: TransitionKind): CameraView {
    const view = viewOf(this.cam)
    const ahead = this.cam.getWorldDirection(new V())
    if (kind === 'launch' || kind === 'undock' || kind === 'jump') {
      return {
        ...view,
        position: view.position.clone().addScaledVector(ahead, kind === 'launch' ? 155 : 92),
        fov: view.fov + (kind === 'jump' ? 18 : 9),
      }
    }
    if (kind === 'board' || kind === 'exit' || kind === 'dock') {
      return {
        ...view,
        position: view.position.clone().addScaledVector(ahead, kind === 'dock' ? -2 : -0.72),
        fov: view.fov - 5,
      }
    }
    return view
  }
  private async exterior(animation: SceneTransition, world: World, departing: boolean) {
    if (!world.playerShip || animation.skipped) return
    const shot = new PadShot(world)
    const { ship, p, mode } = world.s
    const action =
      mode === 'station' ? (departing ? 'Abdocken' : 'Andocken') : departing ? 'Start' : 'Landung'
    const location = mode === 'station' ? 'Meridian' : worlds[p].name
    try {
      await animation.exterior(
        (progress) => {
          shot.pose(progress, this.cam.aspect, animation.reduced, departing, this.sound)
          world.update(shot.camera.position, 0)
          // Keep the hull visible through storms. World.update restores normal fog on foot.
          const fog = world.scene.fog
          if (fog instanceof T.FogExp2)
            fog.density = Math.min(
              fog.density,
              0.62 / shot.camera.position.distanceTo(world.playerShip!.position),
            )
          this.renderer.clear()
          this.renderer.render(world.scene, shot.camera)
        },
        action + ' · ' + location + '  /  ' + ships[ship][0],
      )
    } finally {
      shot.close()
    }
  }
  private async launchShot(animation: SceneTransition) {
    // Boarding normally keeps the actual landing site. Restoring a cabin
    // save or changing the active ship requires reconstructing that surface.
    const surface = { ...this.s, mode: 'land' as const }
    const parked = this.parkedSurface
    if (parked?.key === this.surfaceKey(surface)) {
      parked.world.s = surface
      await this.exterior(animation, parked.world, true)
    } else {
      const world = await World.prepare(surface, this.cfg, yieldToBrowser)
      try {
        await this.exterior(animation, world, true)
      } finally {
        this.releaseWorld(world)
      }
    }
  }
  private async playTransition(
    kind: TransitionKind,
    label: string,
    change: () => Promise<void>,
    next?: Game,
  ) {
    const animation = new SceneTransition(el('scene-transition'), kind, label)
    this.transition = animation
    keys.clear()
    this.fire = this.aim = false
    this.cancelBuild()
    const hadWorld = !!this.world && this.playing
    const departure = hadWorld ? this.departure(kind, next) : undefined
    if (this.paused) this.resume()
    el('hud').hidden = true
    const flight = kind === 'land' || kind === 'launch' || kind === 'jump'
    this.sound.play(flight ? 82 : 160, flight ? 275 : 80, flight ? 0.7 : 0.42, 0.13, flight)
    try {
      await animation.phase('closing', departure?.from, departure?.to)
      animation.preparing()
      if (kind === 'launch' && !animation.skipped) await this.launchShot(animation)
      if (kind === 'undock') await this.exterior(animation, this.world, true)
      await change()
      if (kind === 'land' || kind === 'dock') await this.exterior(animation, this.world, false)
      this.placeCamera()
      const arrived = viewOf(this.cam)
      const start = this.arrivalView(kind)
      if (!animation.reduced) {
        this.cam.position.copy(start.position)
        this.cam.quaternion.copy(start.rotation)
      }
      this.world.update(this.cam.position, 0)
      this.renderScene()
      this.sound.play(flight ? 134 : 295, flight ? 63 : 440, 0.35, 0.12, flight)
      await animation.phase('opening', start, arrived)
    } finally {
      animation.close()
      this.transition = undefined
      keys.clear()
      this.last = performance.now()
      if (this.playing) {
        this.placeCamera()
        this.hud()
        el('hud').hidden = false
      } else this.ui.home()
    }
  }
  private async changeScene(
    kind: TransitionKind,
    label: string,
    next: Game,
    setup: ((world: World) => void) | undefined,
    done: () => void,
  ) {
    try {
      await this.playTransition(
        kind,
        label,
        async () => {
          const parked = this.parkedSurface
          const reuse = kind === 'exit' && parked?.key === this.surfaceKey(next)
          const world = reuse ? parked.world : await World.prepare(next, this.cfg, yieldToBrowser)
          this.parkedSurface = undefined
          if (parked && !reuse) this.releaseWorld(parked.world)
          world.s = next
          this.s = next
          this.playing = true
          this.holster = this.tool = false
          setup?.(world)
          this.installWorld(world, kind === 'board')
          this.placeCamera()
          this.world.update(this.cam.position, 0)
          if (!reuse) await this.renderer.compileAsync(world.scene, this.cam)
        },
        next,
      )
      done()
    } catch (error) {
      console.error('Szenenwechsel fehlgeschlagen', error)
      this.notify('Szenenwechsel fehlgeschlagen · Bitte erneut versuchen')
    }
  }
  private changeSeat(kind: 'rover' | 'lift', label: string, action: () => void) {
    if (!this.renderer) return action()
    void this.playTransition(kind, label, async () => {
      action()
    }).catch((error) => {
      console.error('Übergang fehlgeschlagen', error)
      this.notify('Übergang fehlgeschlagen')
    })
  }
  refreshGun() {
    const s = this.s
    this.reload = 0
    dispose(this.hand)
    if (s.mode === 'space' || s.rover) {
      const m = new Parts()
      for (const j of [-1, 1]) {
        m.box(dark, 0.79 * j, 0, -0.94, 0.07, 1.82, 0.14, 0, 0, -0.29 * j)
        m.box(gray, 0.75 * j, -0.49, -0.88, 1.3, 0.28, 0.47, 0.28, 0, 0.18 * j)
        m.glow(blue, 0.54 * j, -0.428, -0.63, 0.31, 0.035, 0.03)
        if (s.rover) m.box(orange, 0.51 * j, -0.4, -0.94, 0.55, 0.12, 0.82)
      }
      m.box(dark, 0, -0.58, -0.88, 0.67, 0.26, 0.4, 0.42)
      for (let j = -3; j <= 3; j++) m.glow(blue, j * 0.073, -0.44, -0.78, 0.05, 0.02, 0.01)
      this.hand = m.done()
    } else {
      const tint = s.look[3] ? finishes[s.look[3]][1] : undefined
      this.hand = this.tool
        ? gun(0, false, false, true, true, false, tint)
        : weaponModel(s.gun, s.mods, true, tint)
    }
    this.hands.add(this.hand)
  }
  resume() {
    this.paused = false
    this.ui.panel = -2
    el('menu').hidden = true
    el('hud').hidden = false
    el('menu').innerHTML = ''
    this.last = performance.now()
    this.fallback = false
    try {
      this.renderer.domElement.requestPointerLock()?.catch(() => (this.fallback = true))
    } catch {
      this.fallback = true
    }
  }
  pause() {
    el('cinema').hidden = true
    this.closeEncounter()
    el('encounter').hidden = true
    this.paused = true
    keys.clear()
    this.fire = this.aim = false
    this.cancelBuild()
    if (document.pointerLockElement) document.exitPointerLock()
    el('hud').hidden = true
    el('menu').hidden = false
  }
  cancelBuild() {
    this.build = -1
    if (this.ghost) {
      dispose(this.ghost)
      this.ghost = undefined
    }
  }
  events() {
    window.addEventListener('resize', () => this.resize())
    window.addEventListener('pagehide', () => {
      if (this.playing && this.s.hp > 0) this.ui.save()
    })
    window.addEventListener('blur', () => {
      if (!this.paused && !this.transition) this.ui.open(0)
    })
    document.addEventListener('pointerlockchange', () => {
      if (document.pointerLockElement || this.paused) return
      if (this.transition) this.fallback = true
      else if (!this.fallback) this.ui.open(0)
    })
    document.addEventListener('pointerlockerror', () => (this.fallback = true))
    document.addEventListener('mousemove', (ev) => {
      if (this.paused || this.transition || this.film || (!document.pointerLockElement && !this.fallback))
        return
      if (this.encounter) {
        this.encounter.assembly?.move(ev.movementX, ev.movementY)
        return
      }
      const f = this.cfg.sense * 0.000021 * (this.aim ? 0.52 : 1)
      this.s.yaw -= ev.movementX * f
      this.s.pitch = clamp(this.s.pitch - ev.movementY * f, -1.5, 1.5)
    })
    window.addEventListener('contextmenu', (ev) => ev.preventDefault())
    window.addEventListener('mousedown', (ev) => {
      if (this.paused || this.transition || this.film) return
      if (this.encounter) {
        if (this.encounter.assembly && !ev.button) keys.add('Mouse0')
        return
      }
      if (this.build >= 0) {
        if (ev.button === 0) this.place()
        else this.cancelBuild()
        return
      }
      if (ev.button === 0) {
        this.fire = true
        this.shoot()
      }
      if (ev.button === 2) this.aim = true
    })
    window.addEventListener('mouseup', (ev) => {
      if (!ev.button) {
        keys.delete('Mouse0')
        this.fire = false
      }
      if (ev.button === 2) this.aim = false
    })
    window.addEventListener('wheel', () => {
      if (!this.paused && !this.transition && !this.film && !this.encounter && this.build < 0) this.choose(3)
    })
    window.addEventListener('keyup', (ev) => keys.delete(ev.code))
    window.addEventListener('keydown', (ev) => {
      const k = ev.code
      if (this.transition && k === 'Space') {
        ev.preventDefault()
        if (!ev.repeat) this.transition.skip()
        return
      }
      if (ev.repeat || this.transition) return
      if (this.paused) {
        if (
          k === 'Escape' ||
          (this.playing &&
            ({ KeyB: 11, KeyM: this.s.mode === 'space' ? 5 : 4, KeyJ: 3, KeyI: 1 } as Record<string, number>)[
              k
            ] === this.ui.panel)
        )
          this.ui.close()
        return
      }
      if (this.film) {
        ev.preventDefault()
        this.film.key(k)
        if (k === 'Escape') this.ui.open(0)
        return
      }
      if (this.encounter) {
        ev.preventDefault()
        if (k === 'Backspace' && !this.encounter.assembly && this.encounter.page > 0) {
          this.encounter.page--
          this.encounter.selected = -1
          return
        }
        if (k === 'Backspace' || k === 'Escape') {
          this.closeEncounter()
          return
        }
        if (this.encounter.assembly) keys.add(k)
        this.encounter.key(k)
        return
      }
      if (ev.ctrlKey || k === 'Space' || k === 'Tab') ev.preventDefault()
      keys.add(k)
      const s = this.s
      switch (k) {
        case 'Escape':
        case 'KeyP':
          this.ui.open(0)
          break
        case 'KeyI':
          this.ui.open(1)
          break
        case 'KeyJ':
          this.ui.open(3)
          break
        case 'KeyM':
          this.ui.open(s.mode === 'space' ? 5 : 4)
          break
        case 'KeyC':
          if (s.mode === 'space') {
            this.cfg.outside = this.cfg.outside ? 0 : 1
            this.updateFlightView(0)
            this.storeCfg()
          }
          break
        case 'KeyB':
          if (s.mode === 'land' && !s.p && !s.rover) this.ui.open(11)
          else this.notify('Basisbau zu Fuss auf Aether')
          break
        case 'KeyE':
          this.interact()
          break
        case 'KeyF':
          this.lamp.intensity = this.lamp.intensity ? 0 : 114
          this.lampSpill.intensity = this.lamp.intensity ? 17 : 0
          break
        case 'KeyR':
          if (this.build >= 0) this.turn = (this.turn + 1) % 4
          else this.startReload()
          break
        case 'KeyG':
          if (s.mode === 'space') {
            if (this.auto) {
              this.auto = false
              s.waypoint = ''
              this.notify('Flugassistent aus')
            } else this.setCourse(meridian)
          }
          break
        case 'KeyQ':
          this.pulse()
          break
        case 'KeyV':
          if (s.mode === 'land' && (s.rover || grid(s).online(9))) {
            this.changeSeat('rover', s.rover ? 'Ausstieg' : 'Fahrersitz', () => {
              s.rover = !s.rover
              this.refreshGun()
            })
          } else this.notify('Garage ohne Strom oder nicht gebaut')
          break
        case 'KeyH':
          this.holster = !this.holster
          break
        case 'Digit1':
        case 'Digit2':
        case 'Digit3':
          this.choose(+k.slice(-1))
          break
        case 'Digit4':
          this.use('Medikit')
          break
        case 'Digit5':
          this.use('Sauerstoff')
          break
        case 'Space':
          if (
            (s.mode === 'land' || (s.mode === 'station' && s.tour < 0)) &&
            s.stamina > 7 &&
            s.y <= this.world.floor(s.x, s.z, s.y) + 0.06
          ) {
            this.vy = 6.6
            s.stamina -= 7
          }
          break
      }
    })
  }
  choose(n: number) {
    if (this.s.mode === 'space') return
    this.holster = false
    this.tool = n === 2
    const s = this.s
    if (n === 3) s.gun = s.guns[(s.guns.indexOf(s.gun) + 1) % s.guns.length]
    this.refreshGun()
  }
  use(k: string) {
    const s = this.s,
      attr = k === 'Medikit' ? 'hp' : 'oxygen'
    if (s[attr] >= 100 || !s.inv[k]) return this.notify(s.inv[k] ? 'Bereits voll' : 'Kein Vorrat')
    add(s.inv, k, -1)
    s[attr] = Math.min(100, s[attr] + (attr === 'hp' ? 55 : 85))
    this.sound.play()
  }
  near() {
    if (!this.world) return
    const s = this.s
    const lift = this.world.liftAt(s.x, s.z, s.y)
    if (lift) return lift
    let best: Point | undefined,
      min = 1e4
    for (const q of this.world.points) {
      if (this.auto && s.mode === 'space' && q.id !== s.waypoint) continue
      if (
        !q.mesh.visible ||
        ![
          'operation',
          'service',
          'salvage',
          'parley',
          'trace',
          'ore',
          'ship',
          'site',
          'base',
          'shop',
          'wreck',
          'cargo',
          'facility',
          'pilot',
          'exit',
          'dock',
          'launch',
          'deckLift',
          'foundry',
          'freightDesk',
          'diner',
          'bunk',
          'atelier',
          'host',
          'errand',
          'display',
          'broker',
          'ramp',
          'return',
          'catalog',
          'planet',
          'survey',
          'client',
          'assignment',
          'resident',
          'contact',
          'vendor',
        ].includes(q.kind)
      )
        continue
      if ((s.mode === 'cabin' || s.tour >= 0) && Math.abs(q.pos.y - s.y) > 1.4) continue
      const d = Math.hypot(q.pos.x - s.x, q.pos.z - s.z, s.mode === 'space' ? q.pos.y - s.y : 0)
      if (q.kind === 'facility' || (s.mode === 'cabin' && q.kind === 'cargo' && s.ship !== 0)) {
        if (
          d > 2.15 ||
          !this.world.clear(new V(s.x, s.y + 1.56, s.z), new V(q.pos.x, q.pos.y + 1.56, q.pos.z))
        )
          continue
      }
      if (q.cave && insideCave(s.p, s.x, s.z)?.id !== q.cave) continue
      if (q.activity) {
        if (d >= 3.1 || Math.abs(q.pos.y - s.y) > 1.5 || q.activity === 'Schlafen') continue
        if (!this.world.clear(new V(s.x, s.y + 1.55, s.z), new V(q.pos.x, q.pos.y + 1.55, q.pos.z))) continue
      }
      if (
        (d < min || q.id === story[s.step].target) &&
        d <
          ((
            {
              salvage: 22,
              base: 4.25,
              ship: 4,
              dock: meridian.range,
              planet: planets[q.index]?.range,
              launch: 3.6,
              display: 3.7,
              return: 2.4,
              catalog: 2.8,
              site: 3.8,
              ore: 3.4,
              pilot: 2.6,
              exit: 2,
            } as Record<string, number>
          )[q.kind] || 3.1)
      ) {
        if (q.id === story[s.step].target) return q
        best = q
        min = d
      }
    }
    return best
  }
  canTrade() {
    const q = this.near()
    return (
      q?.kind === 'shop' ||
      q?.kind === 'vendor' ||
      !!(q?.kind === 'base' && this.s.base[q.index].id === 10 && grid(this.s).active[q.index])
    )
  }
  checkObjective() {
    if (this.encounter || this.film || !objectiveMet(this.s)) return false
    this.next()
    return true
  }
  closeEncounter() {
    if (this.portrait) expression(this.portrait.actor, 0, false)
    this.portrait = undefined
    this.encounter = undefined
    keys.clear()
  }
  private frameSpeaker(name: string) {
    this.portrait = undefined
    if (!this.renderer || (this.s.mode !== 'land' && !this.s.upper)) return
    const q = this.near()
    if (
      !q ||
      q.name !== name ||
      !(
        ['contact', 'client', 'parley', 'resident', 'host'].includes(q.kind) ||
        q.mesh.userData.captive ||
        q.mesh.userData.storyPerson
      )
    )
      return
    const focus = q.pos.clone().add(new V(0, 1.46, 0))
    const yaw = Math.atan2(this.s.x - q.pos.x, this.s.z - q.pos.z)
    for (const offset of [0, 0.7, -0.7, 1.6, -1.6, Math.PI]) {
      const angle = yaw + offset
      const eye = focus.clone().add(new V(Math.sin(angle) * 2.1, 0.16, Math.cos(angle) * 2.1))
      if (this.world.solid(eye.x, eye.z, q.pos.y) || !this.world.clear(eye, focus)) continue
      q.mesh.rotation.y = angle
      const camera = this.cam.clone(false)
      camera.fov = 47
      camera.position.copy(eye)
      camera.lookAt(focus)
      camera.updateProjectionMatrix()
      this.renderer.clear()
      this.renderer.render(this.world.scene, camera)
      this.portrait = { camera, actor: q.mesh, time: 0, name: q.name }
      break
    }
  }
  speak(script: Script, finish?: (choice: number) => void) {
    this.frameSpeaker(script.title ? (this.near()?.name ?? '') : script.lines[0].speaker)
    keys.clear()
    this.fire = this.aim = false
    this.encounter = new Encounter(script, (choice) => {
      this.closeEncounter()
      finish?.(choice)
    })
  }
  beginMission(script: Script) {
    const mission = story[this.s.step]
    this.speak(script, (choice) => {
      if (mission.answer && choice !== mission.answer) {
        if (mission.field)
          return this.notify('Das passt nicht zu den Hinweisen. Mit J kannst du die Gespräche nachlesen.')
        this.notify(mission.hint ?? 'Zugriff verweigert · Prüfe die Hinweise im Journal')
        return
      }
      const parts = mission.fit
        ? fitting(mission.at?.[2] ?? mission.title, mission.fit)
        : assemblies[mission.id]
      if (parts) {
        const work = new Encounter(script, () => this.completeInteraction(choice))
        work.assembly = new Assembly(parts)
        this.encounter = work
        return
      }
      this.completeInteraction(choice)
    })
  }
  updateAssembly(dt: number, pressed: Set<string>) {
    const session = this.encounter
    if (!session?.assembly) return
    const previous = session.assembly.index
    const done = session.assembly.tick(dt, pressed)
    if (previous !== session.assembly.index) this.sound.play(230, 840, 0.22)
    if (done) {
      this.closeEncounter()
      session.onFinish(0)
    }
  }
  private completeInteraction(choice: number) {
    const s = this.s,
      m = story[s.step]
    if (!atMission(s) || !m.target) return
    if (m.field?.action === 'X') {
      const point = this.world.points.find((q) => q.id === m.target)
      if (!point || point.pos.distanceTo(position(s)) > 6) return
    } else if (this.near()?.id !== m.target) return
    if (m.escort && !escortReady(s)) return
    if (missingTrace(s)) return
    if (m.id === 'archive') {
      if (choice >= 1 && choice <= 3) this.finish(choice - 1)
      return
    }
    if (m.options && !m.options[choice - 1]) return
    if (m.id === 'watch') {
      if (choice !== 1 && choice !== 2) return
      s.pact = choice
      s.shield = maxShield(s)
      s.hull = maxHull(s)
    }
    if (m.cost && !pay(s.inv, m.cost)) return
    if (m.options) s.decisions[m.id] = choice
    if (m.id === 'upgrade_4') add(s.inv, choice === 1 ? 'Medikit' : 'Sauerstoff', 1)
    if (m.id === 'sarun' && choice === 2) s.credits += rewards.neutrality
    if (m.id === 'upgrade') s.hull = maxHull(s)
    if (m.target === 'site' && !s.logs.includes(s.p + 'site')) s.logs.push(s.p + 'site')
    this.next()
  }
  next() {
    const done = story[this.s.step]
    const cr = advance(this.s)
    this.world.theatre?.sync()
    if (!trackedContract(this.s)) this.s.waypoint = ''
    this.sound.play(420, 1260, 0.6)
    const opened = access.indexOf(this.s.step)
    const reward =
      done.part ??
      (done.id === 'sarun' && this.s.decisions.sarun === 2
        ? 'Neutralität · +' + rewards.neutrality + ' CR'
        : done.alliance
          ? 'Bündnis · ' + done.alliance
          : opened > 0
            ? worlds[opened].name + ' freigeschaltet'
            : 'Ziel erreicht')
    const gifts = Object.entries(done.gift ?? {}).map(([item, amount]) => '+' + amount + ' ' + item)
    this.notify([reward, ...gifts, '+' + cr + ' CR', '+150 XP'].join(' · '))
    this.ui.save()
  }
  finish(j: number) {
    const s = this.s
    if (story[s.step].id !== 'archive' || !atMission(s)) return
    s.ending = j
    s.decisions.archive = j + 1
    for (let k = 0; k < 3; k++) s.rep[k] += j === k ? 65 : -15
    if (j === 1) s.credits += rewards.trusteeship
    if (j === 2) {
      unlock(s, 6)
      this.refreshGun()
    }
    this.next()
    const [speaker, text] = endings[j]
    this.speak({ lines: text.split(/(?<=\.) /).map((line) => ({ speaker, text: line })) })
  }
  private talkToClient(c: Contract) {
    const s = this.s
    const speaker = c.client
    if (paid(s, c)) return this.speak({ lines: [{ speaker, text: c.thanks }] })
    if (returning(s, c)) {
      this.speak({ lines: [{ speaker, text: c.thanks }], action: c.reward + ' CR abholen' }, () => {
        if (!returning(s, c)) return
        s.contracts[c.index]++
        s.credits += c.reward
        if (s.waypoint === c.id) s.waypoint = ''
        this.notify(c.title + ' · +' + c.reward + ' CR')
        this.ui.save()
      })
      return
    }
    const active = !!phase(s, c)
    const details =
      c.title +
      ' · ' +
      c.area.type +
      ' ' +
      c.area.sector +
      ' · ' +
      c.enemies +
      ' Gegner · ' +
      c.reward +
      ' CR'
    this.speak(
      {
        lines: [
          { speaker, text: active ? instruction(s, c) : c.brief },
          { speaker, text: details },
        ],
        options: [active ? 'Einsatz verfolgen' : 'Auftrag annehmen', 'Später'],
      },
      (choice) => {
        if (choice !== 1) return
        if (!phase(s, c)) {
          s.contracts[c.index] = 1
          deployStage(this.world, c)
        }
        s.waypoint = c.id
        this.ui.save()
        this.notify(c.title + ' · ' + instruction(s, c))
      },
    )
  }
  private workOnContract(q: Point, scan = false) {
    const s = this.s,
      c = contracts[q.index],
      stage = stageOf(s, c)
    if (!stage || q.id !== actionId(s, c)) return
    s.waypoint = c.id
    if (remaining(s, c).length) return this.notify('Zuerst die Wache ausschalten · ' + instruction(s, c))
    if (stage.action === 'scan' && !scan) return this.notify('Q · Peilsignal scannen')
    const finish = () => {
      if (q.id !== actionId(s, c) || remaining(s, c).length) return
      q.mesh.visible = false
      s.contracts[c.index]++
      deployStage(this.world, c)
      this.ui.save()
      this.notify(c.title + ' · ' + instruction(s, c))
    }
    if (stage.fit) {
      const work = new Encounter({ lines: [{ speaker: c.client, text: stage.label }] }, finish)
      work.assembly = new Assembly(fitting(stage.label, stage.fit))
      this.fire = this.aim = false
      keys.clear()
      this.encounter = work
    } else if (stage.action === 'free') {
      this.speak(
        {
          lines: [
            {
              speaker: q.name,
              text:
                phase(s, c) === 2
                  ? 'Ich kenne den Weg. Die andere Zelle ist noch bewacht.'
                  : 'Ich sehe das Rettungssignal. Wir kommen von hier allein weiter.',
            },
          ],
          action: 'Fluchtweg zeigen',
        },
        finish,
      )
    } else finish()
  }
  private rideLift(i: number) {
    const lift = elevators[i]
    const next = structuredClone(this.s)
    next.upper = !next.upper
    Object.assign(next, {
      x: next.upper ? 0 : lift.x - Math.sign(lift.x) * 2.1,
      z: next.upper ? lift.upperZ - Math.sign(lift.upperZ) * 2.1 : lift.z,
      yaw: next.upper ? (lift.upperZ > 0 ? 0 : Math.PI) : (Math.sign(lift.x) * Math.PI) / 2,
      pitch: 0.035,
      y: 0,
      waypoint: '',
    })
    const label = next.upper ? 'Deck 02 · Promenade' : 'Deck 01 · Basar'
    const done = () => {
      this.ui.save()
      this.notify(label + ' · M für den Stationsplan')
    }
    if (!this.renderer) {
      this.s = next
      this.rebuild()
      done()
    } else void this.changeScene('lift', label, next, undefined, done)
  }
  private talkOnDeck(i: number) {
    const s = this.s
    const { job, ready, paid, phase, hint } = requestInfo(s, i)
    const speaker = job.name
    if (paid) return this.speak({ lines: [{ speaker, text: job.thanks }] })
    if (ready)
      return this.speak(
        { lines: [{ speaker, text: job.thanks }], action: job.reward + ' CR und 75 XP abholen' },
        () => {
          if (!advanceRequest(s, i, job.id)) return
          this.notify(job.title + ' · +' + job.reward + ' CR · +75 XP')
          this.ui.save()
        },
      )
    this.speak(
      {
        lines: [
          { speaker, text: phase ? hint : job.brief },
          { speaker, text: job.title + ' · ' + job.reward + ' CR · 75 XP' },
        ],
        options: [phase ? 'Auftrag verfolgen' : 'Auftrag annehmen', 'Später'],
      },
      (choice) => {
        if (choice !== 1) return
        if (!phase) advanceRequest(s, i, job.id)
        s.waypoint = job.id
        this.ui.save()
        this.notify(requestInfo(s, i).hint)
      },
    )
  }
  interact() {
    if (this.transition || this.encounter || this.film) return
    const s = this.s,
      q = this.near()
    if (s.rover) {
      this.changeSeat('rover', 'Ausstieg', () => {
        s.rover = false
        this.refreshGun()
      })
      return
    }
    if (s.mode === 'space' && !q) return this.notify('Noch ausser Reichweite · M für die Sternenkarte')
    if (!q) return this.notify('Näher an das Ziel gehen · Q zum Scannen')
    this.sound.play()
    if (q.kind === 'client') {
      if (s.waypoint === q.id && paid(s, contracts[q.index])) s.waypoint = ''
      return this.talkToClient(contracts[q.index])
    }
    if (q.kind === 'assignment') return this.workOnContract(q)
    if (q.kind === 'deckLift') return this.rideLift(q.index)
    if (q.kind === 'host') return this.talkOnDeck(q.index)
    if (q.kind === 'errand' || q.kind === 'diner') {
      const task = errandAt(s, q.id)
      if (task) {
        const { job, index } = task
        const finish = () => {
          if (!advanceRequest(s, index, q.id)) return
          this.ui.save()
          this.notify('✓ ' + job.title + ' · ' + requestInfo(s, index).hint)
        }
        if (job.id === 'remy' && q.id === 'cooler') {
          this.speak({ lines: [{ speaker: job.name, text: task.hint }] }, finish)
          this.encounter!.assembly = new Assembly(fitting('Kühlpumpe', 'pump'))
          return
        }
        return finish()
      }
      if (q.kind === 'errand') return this.notify(q.name + ' · Kein offener Auftrag')
    }
    if (q.id === s.waypoint) s.waypoint = ''
    if (q.kind === 'diner' || q.kind === 'atelier') return this.ui.open(q.kind === 'diner' ? 26 : 27)
    const mission = story[s.step]
    if (q.kind === 'trace') return this.pulse()
    if (q.kind === 'parley' && mission.parley && atMission(s)) {
      if (!this.holster) return this.notify('H · Waffe wegstecken, um zu verhandeln')
      if (mission.defeat!.some((id) => s.dead.includes(id)))
        return this.notify('Ira verweigert nach dem ersten Todesfall das Gespräch.')
      this.speak(
        {
          lines: [
            {
              speaker: q.name,
              text: 'Du bist von der Waage. Sie zahlen uns seit Monaten nichts. Wieso sollten meine Leute das Lager verlassen?',
            },
            {
              speaker: 'Du',
              text: 'Hier ist der Durchschlag von der Waage. Die Firma, die euch die Mahlzeiten berechnet, kassiert auch euren Sold.',
            },
            {
              speaker: 'Ira',
              text: 'Meine Nummer. Und da ist die von meinem Bruder. Gib mir das Blatt für die Gilde und ich ziehe meine Leute ab. Wir nehmen die Strasse nach Westen.',
            },
          ],
          options: mission.options,
        },
        (choice) => {
          if (choice !== 1) {
            this.holster = false
            return
          }
          s.decisions[mission.id] = choice
          for (const id of mission.defeat!) {
            const guard = this.world.enemies.find((e) => e.id === id)
            if (guard) {
              guard.hp = 0
              guard.mesh.visible = true
            }
            if (!s.dead.includes(id)) s.dead.push(id)
          }
          this.world.theatre?.withdraw(q, mission.defeat!)
          this.checkObjective()
        },
      )
      return
    }
    if (atMission(s) && q.id === mission.target) {
      if (mission.field?.action === 'X') return this.pulse()
      if (mission.orbit && this.speed.length() > 10)
        return this.notify('Schub lösen · unter 10 m/s ankoppeln')
      if (missingTrace(s)) return this.notify('Untersuche zuerst die markierten Spuren mit Q')
      if (mission.escort && !escortReady(s))
        return this.notify('Die Gruppe ist noch unterwegs · Kehre zur blauen Eskorte zurück')
      if (mission.cost && !has(s.inv, mission.cost)) {
        return this.notify(taskTitle(s))
      }
      this.beginMission(scriptFor(s, q.name))
      return
    }
    switch (q.kind) {
      case 'service': {
        if (q.id === 'backup') return this.ui.open(story[s.step].prepare ? 7 : 21)
        if (q.id === 'relief') {
          const [key, n] = relief(s)
          if (s.aid[s.p] >= 3) return this.notify('Versorgung gesichert · alle Teams im Einsatz')
          if (!pay(s.inv, { [key]: n })) return this.notify('Aufbauhilfe · benötigt ' + n + ' ' + key)
          s.aid[s.p]++
          s.credits += rewards.relief
          this.world.theatre?.sync()
          this.ui.save()
          return this.notify('Team versorgt · ' + s.aid[s.p] + '/3 · +' + rewards.relief + ' CR')
        }
        s.hp = s.oxygen = 100
        if (q.id === 'arsenal' || q.id === 'embassy')
          add(s.inv, 'Munition', Math.max(0, 48 - count(s.inv, 'Munition')))
        return this.notify('Versorgung aufgefüllt')
      }
      case 'ore': {
        const n = oreYield(this.tool, s.skill[1])
        if (weight(s.inv) + n * 0.5 > limit(s)) return this.notify('Rucksack voll · I')
        s.taken[q.id] = s.clock + regrowth(q.name)
        q.mesh.visible = false
        add(s.inv, q.name, n)
        s.xp += 10
        this.notify('+' + n + ' ' + q.name)
        this.checkObjective()
        break
      }
      case 'operation':
      case 'contact':
        this.speak({
          lines: [
            {
              speaker: q.name,
              text: contactLine(s, q.id) ?? 'Dein Funkgerät zeigt den aktuellen Auftrag. ' + taskTitle(s),
            },
          ],
        })
        break
      case 'ship':
        if (!completed(s, 'repair')) return this.notify('Fähre beschädigt · ' + taskTitle(s))
        if (!completed(s, 'air')) return this.notify(taskTitle(s))
        this.travel('cabin', s.p)
        break
      case 'bunk':
        s.clock += dayLength(s.p) / 3
        s.stamina = 100
        this.ui.save()
        this.notify('Ausgeruht · 8 Ortsstunden geschlafen')
        break
      case 'pilot':
        this.travel('space', s.p)
        break
      case 'exit':
        this.travel('land', s.p)
        break
      case 'foundry':
        this.ui.open(21)
        break
      case 'freightDesk':
      case 'cargo':
        this.ui.open(19)
        break
      case 'facility':
        if (s.mode === 'cabin') this.ui.open(q.index)
        break
      case 'dock':
        this.travel('station', s.p)
        break
      case 'launch':
        this.travel('space', s.p)
        break
      case 'display':
      case 'broker':
      case 'catalog':
        this.ui.showShip(q.kind === 'broker' ? s.ship : q.index)
        break
      case 'ramp':
        this.visitShip(q.index)
        break
      case 'return':
        this.visitShip(-1)
        break
      case 'planet':
        this.travel('land', q.index)
        break
      case 'lift':
        this.changeSeat('lift', q.name.replace('Lift · ', ''), () => {
          s.x = q.pos.x
          s.y = q.pos.y
          s.z = q.pos.z
          this.vy = 0
        })
        break
      case 'vendor':
      case 'shop':
        if (q.id === 'workshop') this.ui.kit.openWeapon(s.gun)
        this.ui.open(q.id === 'workshop' ? 2 : q.id === 'yard' ? 8 : 10)
        break
      case 'resident': {
        const closest = communities[s.p]
          .filter((t) => t.kind === 'camp' && [0, 1, 2, 3].some((i) => !s.dead.includes(t.id + 'guard' + i)))
          .sort((a, b) => Math.hypot(s.x - a.x, s.z - a.z) - Math.hypot(s.x - b.x, s.z - b.z))[0]
        const info =
          s.ending >= 0
            ? endings[s.ending][1]
            : s.p === 0 && completed(s, 'breach') && !completed(s, 'roof')
              ? 'Das Dach ist weg. Wir schlafen bei der Station.'
              : closest && q.index % 3 === 1
                ? closest.name +
                  ' liegt ' +
                  Math.round(Math.hypot(s.x - closest.x, s.z - closest.z)) +
                  ' m entfernt. Auf der Karte ist es rot markiert.'
                : q.index % 3 === 2
                  ? 'An den Leuchtsignalen kannst du Sauerstoff auffüllen. Mit Q findest du sie.'
                  : (q.culture ?? cultures[s.p]).hint
        this.speak({ lines: [{ speaker: q.name, text: info }] })
        break
      }
      case 'survey': {
        const site = expeditions[s.p][q.index]
        if (site) {
          this.notify(survey(s, site))
          this.ui.save()
        }
        break
      }
      case 'wreck':
        if (!s.logs.includes(s.p + 'wreck')) {
          s.logs.push(s.p + 'wreck')
          s.credits += rewards.recorder
          add(s.inv, 'Munition', 45)
          this.notify('Flugschreiber geborgen · +' + rewards.recorder + ' CR · +45 Schuss')
        } else this.notify('Wrack bereits geborgen')
        break
      case 'site':
        this.notify(taskTitle(s))
        break
      case 'base': {
        const id = s.base[q.index].id
        if (!grid(s).active[q.index]) return this.ui.open(6)
        if (id === 0) {
          s.hp = s.oxygen = 100
          this.notify('Lebenserhaltung · vollständig erholt')
        } else this.ui.open(({ 2: 20, 3: 21, 4: 7, 5: 2, 9: 6, 10: 10 } as Record<number, number>)[id] || 6)
      }
    }
  }
  visitShip(id: number) {
    const current = this.s
    if (this.transition || current.mode !== 'station' || (id < 0 && current.tour < 0)) return
    const entering = id >= 0
    const berth = berths[entering ? id : current.tour]
    if (!berth) return
    if (this.paused) this.ui.close()
    const next = structuredClone(current)
    Object.assign(next, {
      tour: id,
      waypoint: '',
      x: entering ? 0 : berth.ramp,
      z: entering ? boardingZ(id) : berth.z,
      y: 0,
      pitch: 0,
      yaw: entering ? 0 : (berth.side * Math.PI) / 2,
    })
    const done = () => {
      this.ui.save()
      if (!entering) this.notify('Hangar 02 · ' + berth.name)
    }
    if (!this.renderer) {
      this.s = next
      this.rebuild()
      done()
      return
    }
    void this.changeScene(
      entering ? 'board' : 'exit',
      entering ? berth.name : 'Hangar 02',
      next,
      undefined,
      done,
    )
  }
  setCourse(body: Destination) {
    if (this.s.mode !== 'space') return
    if (locked(this.s, body.index)) return this.notify(lockReason(body.index))
    this.s.waypoint = body.id
    this.auto = true
    this.notify('Anflug · ' + body.name)
  }
  travel(mode: Game['mode'], p: number, returning = false, died = false) {
    if (this.transition) return
    if (!worlds[p]) return
    if (locked(this.s, p)) return this.notify(lockReason(p))
    if (mode === 'land' && blockaded(this.s, p))
      return this.notify('Landezone blockiert · Besiege den Abfangjäger')
    if (mode !== 'land' && !completed(this.s, 'air')) return this.notify(taskTitle(this.s))
    const from = this.s.mode
    const s = structuredClone(this.s)
    if (died) {
      s.credits = Math.max(0, s.credits - 100)
      s.hull = maxHull(s)
      s.hp = 100
      s.shield = maxShield(s)
      add(s.inv, 'Munition', 24)
    }
    s.waypoint = ''
    s.p = p
    s.mode = mode
    s.tour = -1
    s.upper = false
    s.rover = false
    s.y = s.pitch = s.yaw = 0
    s.x = 0
    s.z = mode === 'cabin' ? boardingZ(s.ship) - 0.65 : 0
    if (mode === 'space') placeShip(s, from === 'station' ? meridian : planets[p])
    if (mode === 'station') {
      s.z = hall.entry
      s.pitch = 0.09
      if (from === 'station') {
        s.yaw = Math.PI
        s.z = hall.launch - 2
      }
    }
    if (mode === 'land') Object.assign(s, landing(s).spawn)
    if (mode === 'land' && !s.visited.includes(p)) {
      s.visited.push(p)
      s.xp += 90
    }
    if (returning || mode !== 'land') s.oxygen = 100
    const kind: TransitionKind = returning
      ? 'rescue'
      : mode === 'station'
        ? 'dock'
        : mode === 'cabin'
          ? 'board'
          : mode === 'land'
            ? from === 'space'
              ? 'land'
              : 'exit'
            : from === 'space'
              ? 'jump'
              : from === 'station'
                ? 'undock'
                : 'launch'
    const planet = worlds[p].name
    const label =
      kind === 'dock' || kind === 'undock' || mode === 'station'
        ? 'Station Meridian'
        : kind === 'board' || kind === 'exit'
          ? ships[s.ship][0]
          : planet
    const done = () => {
      this.ui.save()
      if (mode === 'station')
        this.notify(
          from === 'station'
            ? 'Hangar 01 · E zum Abdocken'
            : 'Meridian · Aufzüge im Basar zu Deck 02 · M für den Stationsplan',
        )
      else if (kind === 'undock') this.notify('Von Meridian abgedockt · M für Flugziele')
      else
        this.notify(
          (mode === 'space' ? 'Orbit · ' : mode === 'land' ? 'Landestelle · ' : 'Borddeck · ') + planet,
        )
    }
    if (!this.renderer) {
      this.s = s
      this.aim = this.fire = this.holster = this.tool = false
      this.rebuild()
      done()
      return
    }
    void this.changeScene(kind, label, s, undefined, done)
  }
  rescue(died: boolean) {
    const s = this.s
    this.travel(s.mode === 'station' ? 'station' : 'land', blockaded(s, s.p) ? 0 : s.p, true, died)
  }
  pulse() {
    const s = this.s
    this.scan = 7
    this.sound.play(1320, 220, 0.87)
    const signal = this.world.points.find(
      (q) =>
        q.kind === 'assignment' &&
        q.mesh.visible &&
        stageOf(s, contracts[q.index])?.action === 'scan' &&
        Math.hypot(q.pos.x - s.x, q.pos.z - s.z, q.pos.y - s.y) < 6,
    )
    if (signal) return this.workOnContract(signal, true)
    const m = story[s.step]
    if (m.field?.action === 'X' && atMission(s)) {
      const point = this.world.points.find((q) => q.id === m.target)
      if (point && point.pos.distanceTo(position(s)) <= 6) {
        this.beginMission(scriptFor(s, point.name))
        return
      }
    }
    if (atMission(s) && m.traces)
      for (const q of this.world.points) {
        if (
          q.kind !== 'trace' ||
          !q.mesh.visible ||
          Math.hypot(q.pos.x - s.x, q.pos.z - s.z) > 6 ||
          Math.abs(q.pos.y - s.y) > 4
        )
          continue
        const id = m.id + q.index
        if (s.evidence.includes(id)) continue
        s.evidence.push(id)
        q.mesh.visible = false
        if (s.waypoint === q.id) s.waypoint = ''
        this.ui.save()
        this.speak({ lines: [{ speaker: q.name, text: m.traces[q.index][3] }] })
        return
      }
    for (const q of this.world.points)
      if (
        q.kind === 'animal' &&
        q.pos.distanceTo(this.cam.position) < 25 + 6 * s.skill[3] &&
        !s.scans.includes(s.p)
      ) {
        s.scans.push(s.p)
        s.xp += 100
        s.rep[2] += 5
        this.notify('Lexikon · ' + q.name + ' · +100 XP')
        this.checkObjective()
        return
      }
    this.notify('Scanner aktiv · Signale markiert')
  }
  preview() {
    if (!this.ghost) {
      this.ghost = new T.Mesh(
        new T.BoxGeometry(5.95, 0.15, 5.95),
        new T.MeshBasicMaterial({ transparent: true, opacity: 0.52, depthWrite: false }),
      )
      const shape = new T.LineSegments(
        new T.EdgesGeometry(this.ghost.geometry),
        new T.LineBasicMaterial({ color: blue, transparent: true, opacity: 0.85 }),
      )
      this.ghost.add(shape)
      const model = pod(this.build)
      model.position.y = -0.29
      const tint = new T.MeshBasicMaterial({ transparent: true, opacity: 0.55, vertexColors: true })
      tint.color = (this.ghost.material as T.MeshBasicMaterial).color
      model.traverse((child) => {
        if (child instanceof T.Mesh && child.geometry.hasAttribute('color')) {
          child.material = tint
          child.castShadow = false
        }
      })
      this.ghost.add(model)
      this.world.scene.add(this.ghost)
    }
    const s = this.s,
      d = clamp(10 + s.pitch * 5, 6, 14)
    const x = 6 * Math.round((s.x - Math.sin(s.yaw) * d) / 6),
      z = 6 * Math.round((s.z - Math.cos(s.yaw) * d) / 6)
    this.valid = this.world.canBuild(x, z) && Math.hypot(x - s.x, z - s.z) > 4.25
    this.ghost.rotation.y = (this.turn * Math.PI) / 2
    this.ghost.position.set(x, this.world.ground(x, z) + 0.29, z)
    ;(this.ghost.material as T.MeshBasicMaterial).color.set(this.valid ? 0x47eeff : 0xff4141)
  }
  place() {
    if (this.ghost && reservedForLanding(this.ghost.position.x, this.ghost.position.z, 4))
      return this.notify('Landeplatz freihalten · Baue ausserhalb der markierten Fläche')
    if (!this.valid || !this.ghost || !pay(this.s.inv, buildings[this.build][1]))
      return this.notify('Fläche blockiert · versuche es weiter rechts')
    const { x, z } = this.ghost.position,
      s = this.s,
      id = this.build
    s.base.push({ x, z, id, turn: this.turn, on: true })
    this.world.room(x, z, id, this.turn, s.base.length - 1)
    this.cancelBuild()
    this.sound.play(75, 210, 0.47, 0.3, true)
    if (!this.checkObjective()) this.ui.save()
  }
  startReload() {
    const s = this.s
    if (s.mode === 'space' || this.tool || this.reload || s.mags[s.gun] >= mag(s)) return
    if (!s.inv[ammo(s)]) return this.notify('Keine Reserve · Munition unter I herstellen')
    this.reload = weapons[s.gun][4] / (1 + s.skill[0] * 0.14)
    this.sound.play(130, 400, 0.24, 0.17, true)
  }
  beam(from: T.Vector3, to: T.Vector3, color: number) {
    const ray = new T.Mesh(
      new T.CylinderGeometry(0.019, 0.019, from.distanceTo(to), 5),
      new T.MeshBasicMaterial({ color }),
    )
    ray.position.lerpVectors(from, to, 0.5)
    ray.quaternion.setFromUnitVectors(new V(0, 1, 0), to.clone().sub(from).normalize())
    this.world.scene.add(ray)
    this.beams.push({ obj: ray, t: 0.1 })
  }
  shoot() {
    const s = this.s,
      space = s.mode === 'space'
    if (
      this.cool > 0 ||
      this.reload ||
      s.mode === 'cabin' ||
      s.mode === 'station' ||
      this.build >= 0 ||
      s.rover
    )
      return
    if (!space && (this.holster || this.tool)) {
      this.fire = false
      if (this.tool) this.interact()
      return
    }
    const [, power, rate, , , range, spread] = weapons[s.gun]
    if (!space && !s.mags[s.gun]) {
      this.startReload()
      this.fire = false
      return
    }
    if (!space) s.mags[s.gun]--
    this.cool = space ? 0.16 : rate
    this.kick = 1
    if (!space && [0, 3, 4].includes(s.gun)) this.fire = false
    this.sound.play(space || s.gun >= 5 ? 520 : 154, 38, 0.31, 0.44, true)
    const sight = this.viewCamera
    const origin = this.cam.position
    this.cam.updateMatrixWorld()
    for (let n = 0; n < (s.gun === 3 && !space ? 8 : 1); n++) {
      const f = space ? 0.001 : spread * (this.aim ? 0.39 : 1)
      const dir = new V((Math.random() - 0.5) * f * 2, (Math.random() - 0.5) * f * 2, -1)
        .normalize()
        .applyQuaternion(sight.quaternion)
      const ray = new T.Ray(sight.position, dir)
      let distance = space ? 240 : range,
        enemy: Enemy | undefined,
        crit = false
      for (const q of this.world.enemies) {
        if (q.hp <= 0) continue
        if (q.pos.distanceTo(origin) < 42) q.alert = 7
        const mid = q.pos.clone()
        if (q.kind === 'pirate' || q.kind === 'beast') mid.y += 1.15
        const d = mid.distanceTo(origin)
        const r = q.kind === 'fighter' ? 5 : q.kind === 'boss' ? 2 : q.kind === 'pirate' ? 0.72 : 0.91
        if (
          d > distance ||
          ray.distanceToPoint(mid) > r ||
          !this.world.clear(origin, mid) ||
          (sight !== this.cam && mid.clone().sub(origin).dot(dir) <= 0)
        )
          continue
        enemy = q
        distance = d
        crit = ray.distanceToPoint(mid) < r * 0.37
      }
      const start =
        sight !== this.cam
          ? this.flightView!.muzzle()
          : new V(space ? 0.64 : 0.18, space ? -0.39 : -0.14, -0.52)
              .applyQuaternion(this.cam.quaternion)
              .add(origin)
      const end =
        enemy && sight !== this.cam
          ? enemy.pos
          : ray.at(distance + sight.position.distanceTo(origin), new V())
      this.beam(start, end, space || s.gun >= 5 ? blue : 0xffdf83)
      if (enemy) {
        this.hit = 0.17
        enemy.hp -=
          (space
            ? (s.up.includes(2) ? 52 : 26) * (s.ship === 3 || s.ship === 6 || s.ship === leviathan ? 1.6 : 1)
            : power) * (crit ? 1.6 : 1)
        enemy.alert = 10
        if (s.battle[enemy.id]) s.battle[enemy.id].hp = enemy.hp
        if (enemy.hp <= 0) {
          enemy.mesh.visible = false
          s.dead.push(enemy.id)
          delete s.battle[enemy.id]
          s.xp += 80
          s.credits += rewards.enemy
          if (!space) add(s.inv, 'Munition', 15)
          if (enemy.kind === 'pirate') {
            s.rep[3] += 4
            s.rep[4] -= 3
          }
          this.notify(enemy.name + ' · +' + rewards.enemy + ' CR · +80 XP')
          this.checkObjective()
        }
      }
    }
    if (!space) s.pitch += 0.009 * (s.gun === 3 ? 3 : 1) * (s.mods.includes(s.gun + 'g') ? 0.4 : 1)
  }
  damage(n: number, environment = false) {
    const s = this.s
    if (s.mode === 'space') {
      s.hull = Math.max(0, s.hull - n)
      if (!s.hull) s.hp = 0
    } else {
      n *= s.armor && s.inv.Panzerung ? 0.64 : 1
      const absorb = environment ? 0 : Math.min(s.shield, n)
      s.shield -= absorb
      s.hp = Math.max(0, s.hp - n + absorb)
    }
    if (!environment) {
      this.hurt = 1
      this.delay = 6
      this.sound.play(84, 30, 0.29, 0.35, true)
    } else this.hurt = Math.max(0.25, this.hurt)
  }
  ai(q: Enemy, dt: number) {
    if (q.hp <= 0) return
    if (q.mesh.userData.platoon)
      return this.world.theatre?.assault?.defend(
        q,
        this.cam.position,
        dt,
        (a, b, c) => this.beam(a, b, c),
        (n) => this.damage(n),
      )
    const m = story[this.s.step]
    if (
      this.holster &&
      m.parley &&
      m.defeat?.includes(q.id) &&
      !m.defeat.some((id) => this.s.dead.includes(id))
    )
      return
    if (this.s.mode === 'land' && q.pos.distanceToSquared(this.cam.position) > 100 ** 2) {
      q.alert = 0
      return
    }
    const s = this.s,
      t = s.clock,
      ally = this.world.theatre?.targetFor(q, this.cam.position),
      player = ally ? ally.pos.clone().add(new V(0, 1.25, 0)) : this.cam.position,
      dir = player.clone().sub(q.pos),
      d = dir.length()
    const boss = q.kind === 'boss',
      air = q.kind === 'drone' || boss,
      space = q.kind === 'fighter',
      beast = q.kind === 'beast'
    const line = this.world.clear(q.pos.clone().add(new V(0, air ? 0 : 1, 0)), player)
    if (d < (space ? 87 : q.mesh.userData.contract ? 36 : boss ? 39 : daylight(s) > 0 ? 23 : 30) && line)
      q.alert = 5
    q.alert -= dt
    q.cool -= dt
    if (space) {
      q.pos.x = q.home.x + Math.sin(t * 0.28) * 32
      q.pos.z = q.home.z + Math.cos(t * 0.28) * 18
      q.pos.y = q.home.y + Math.cos(t * 0.55) * 7
      q.mesh.lookAt(player)
    } else {
      const chase = q.alert > 0
      const v = chase
        ? dir
        : q.home
            .clone()
            .sub(q.pos)
            .add(new V(Math.cos(t * 0.51 + q.phase) * 4, 0, Math.sin(t * 0.51 + q.phase) * 4))
      const angle = Math.atan2(v.x, v.z)
      q.mesh.rotation.y = angle
      const speed = chase ? (beast ? 5 : boss ? 2.55 : 2.22) : 1.1
      if (!air) pose(q.mesh, t + q.phase, Math.sin(t * (chase ? 9 : 5) + q.phase) * 0.32)
      const close = beast ? 1.65 : 9
      const go = chase ? (d > close ? 1 : beast ? 0 : -0.45) : 1
      const side = chase && !beast ? Math.cos(t * 1.4 + q.phase) * 0.88 : 0
      const dx = (Math.sin(angle) * go + Math.cos(angle) * side) * speed * dt,
        dz = (Math.cos(angle) * go - Math.sin(angle) * side) * speed * dt
      if (!this.world.solid(q.pos.x + dx, q.pos.z, q.pos.y)) q.pos.x += dx
      if (!this.world.solid(q.pos.x, q.pos.z + dz, q.pos.y)) q.pos.z += dz
      q.pos.y =
        this.world.ground(q.pos.x, q.pos.z) +
        (air ? (boss ? 3 : 1.97) + Math.sin(t * 2) * 0.37 : 0.06 * Math.sin(t * 9))
    }
    if (q.alert > 0 && line && d < (space ? 110 : beast ? 2.5 : 38) && q.cool < 0) {
      const salvo = boss && q.hp < q.max * 0.57
      q.cool = salvo ? 0.6 : space ? 2.7 : 1.7 + Math.random() * 0.52
      const miss = Math.random() < (keys.has('ShiftLeft') ? 0.46 : 0.19)
      const target = player.clone().add(new V(miss ? 1.92 : 0.23, -0.2, -0.35))
      if (!beast) this.beam(q.pos.clone().add(new V(0, air ? 0 : 1.22, 0)), target, 0xff4831)
      if (!miss && ally) {
        ally.mesh.userData.hp -= boss ? 32 : 18
        ally.mesh.userData.hit = 1
      } else if (!miss) this.damage(space ? 9 : boss ? 13 : 6 + s.p)
    }
  }
  move(dt: number) {
    const s = this.s,
      k = (a: string) => +keys.has(a)
    let x = k('KeyD') - k('KeyA'),
      z = k('KeyS') - k('KeyW')
    const moving = !!(x || z),
      running = !!(k('ShiftLeft') || k('ShiftRight')),
      crouch = k('ControlLeft')
    this.cam.rotation.set(s.pitch, s.yaw, 0, 'YXZ')
    if (s.mode === 'space') {
      if (moving) this.auto = false
      const pos = position(s)
      const target = this.auto && destinations.find((b) => b.id === s.waypoint)
      const boost = moving && running && this.energy > 1
      this.energy = clamp(this.energy + dt * (boost ? -14 : 10), 0, 100)
      const thrust = ships[s.ship][1] * (s.up.includes(0) ? 1.4 : 1) * (1 + s.skill[2] * 0.1)
      if (target) {
        const remaining = pos.distanceTo(target.center) - target.range * 0.82
        const dir = course(pos, target, s)
        s.yaw = Math.atan2(-dir.x, -dir.z)
        s.pitch = Math.asin(dir.y)
        this.cam.rotation.set(s.pitch, s.yaw, 0, 'YXZ')
        if (remaining <= 1) {
          this.auto = false
          this.speed.setScalar(0)
          s.waypoint = ''
          this.notify(
            target.name +
              (target === meridian
                ? ' · E zum Andocken'
                : blockaded(s, target.index)
                  ? ' · Abfangjäger voraus'
                  : ' · E zum Landen'),
          )
        } else {
          this.speed
            .copy(dir)
            .multiplyScalar(Math.min(460 * Math.sqrt(thrust), Math.max(22, remaining * 1.4), remaining / dt))
        }
      } else {
        const dir = new V(x, 0, z).applyQuaternion(this.cam.quaternion).normalize()
        this.speed.lerp(dir.multiplyScalar(thrust * (boost ? 315 : 94)), dt * 3.5)
      }
      pos.addScaledVector(this.speed, dt)
      constrainFlight(pos, s)
      s.x = pos.x
      s.y = pos.y
      s.z = pos.z
      const orbit = planets.find((body) => pos.distanceToSquared(body.center) < body.range ** 2)
      if (orbit && !locked(s, orbit.index)) s.p = orbit.index
      this.cam.position.copy(pos)
      return
    }
    const land = s.mode === 'land',
      swim = land && s.p !== 3 && s.y < waterLevel[s.p] && this.world.ground(s.x, s.z) < waterLevel[s.p]
    const fast = running && s.stamina > 1 && moving && !crouch
    const speed =
      (s.rover ? 15 : swim ? 3.2 : crouch ? 2 : fast ? 8 : 4.65) * (weight(s.inv) > limit(s) ? 0.55 : 1)
    s.stamina = clamp(s.stamina + dt * (fast && !s.rover ? -6.6 : 10), 0, 100)
    const delta = new V(x, 0, z)
      .normalize()
      .applyAxisAngle(new V(0, 1, 0), s.yaw)
      .multiplyScalar(speed * dt)
    if (!this.world.solid(s.x + delta.x, s.z, s.y)) s.x += delta.x
    if (!this.world.solid(s.x, s.z + delta.z, s.y)) s.z += delta.z
    const station = s.mode === 'station' && s.tour < 0
    const deck = decks[s.tour >= 0 ? s.tour : s.ship]
    const width = land
      ? landLimit
      : station
        ? (s.upper ? promenade.width : deckWidth(s.z)) / 2 - 0.65
        : deck.w - 0.56
    s.x = clamp(s.x, -width, width)
    s.z = land
      ? clamp(s.z, -landLimit, landLimit)
      : station
        ? s.upper
          ? clamp(s.z, -promenade.depth / 2 + 0.65, promenade.depth / 2 - 0.65)
          : clamp(s.z, gallery.north + 0.65, hall.south - 0.65)
        : clamp(s.z, -deck.d + 2.04, deck.d - 0.99)
    const floor = this.world.floor(s.x, s.z, s.y)
    const room = this.world.inside(s.x, s.z, s.y)
    this.vy -= dt * 16 * (land ? worlds[s.p].g : 1)
    s.y += this.vy * dt
    if (!land && !station && s.y > deck.height - 2) {
      s.y = deck.height - 2
      this.vy = 0
    }
    if (room) {
      const ceiling = room.house.y + (room.floor + 1) * storey - 2.02
      if (s.y > ceiling) {
        s.y = ceiling
        this.vy = 0
      }
    }
    const cave = land && insideCave(s.p, s.x, s.z)
    if (cave && s.y > floor + 1.5) {
      s.y = floor + 1.5
      this.vy = Math.min(0, this.vy)
    }
    if (cave && s.waypoint === cave.id) s.waypoint = ''
    if (!land && !station && deck === decks[leviathan]) {
      s.y = floor
      this.vy = 0
    }
    const level = land ? Math.max(floor, waterLevel[s.p] - (s.p === 3 ? 0 : crouch ? 0.84 : 1.21)) : floor
    if (s.y <= level) {
      s.y = level
      this.vy = 0
    }
    if (moving) {
      this.walk += speed * dt * 2.2
      if (this.foot < this.walk && !s.rover && !this.vy) {
        this.sound.play(82, 45, 0.16, 0.08, true)
        this.foot = this.walk + 3.9
      }
    }
    this.cam.position.set(
      s.x,
      s.y + (s.rover ? 1.46 : crouch ? 1.07 : 1.74) + (moving && !s.rover ? 0.034 * Math.sin(this.walk) : 0),
      s.z,
    )
    if (land) {
      const gear = environment(s, s.p)
      const hazard = gear.tech !== undefined && !gear.protectedSuit
      const sealed =
        !!room ||
        s.rover ||
        this.world.points.some(
          (q) =>
            ['ship', 'base', 'shop', 'survey'].includes(q.kind) && q.pos.distanceTo(this.cam.position) < 5,
        )
      s.oxygen = clamp(
        s.oxygen + dt * (sealed || !gear.air ? 17 : completed(s, 'sarun') ? -0.45 : -0.66),
        0,
        100,
      )
      if (!sealed) {
        if (hazard) this.damage(1.19 * dt, true)
        if (!s.oxygen) this.damage(4 * dt, true)
        if (s.p === 2 && !s.inv.Filter && ((!cave && storm(s)) || swim)) this.damage(1.2 * dt, true)
        if (s.p === 4 && swim) this.damage(14 * dt, true)
      }
    }
  }
  update(dt: number) {
    const s = this.s
    s.clock += dt
    tickBase(s, dt)
    this.hit -= dt
    this.delay -= dt
    this.scan -= dt
    this.cool -= dt
    this.kick = Math.max(0, this.kick - dt * 6)
    this.hurt = Math.max(0, this.hurt - dt * 2.3)
    if (this.delay < 0) s.shield = Math.min(maxShield(s), s.shield + dt * 5)
    if (this.reload > 0) {
      this.reload -= dt
      if (this.reload <= 0) {
        const a = ammo(s),
          n = Math.min(mag(s) - s.mags[s.gun], count(s.inv, a))
        add(s.inv, a, -n)
        s.mags[s.gun] += n
        this.reload = 0
      }
    }
    this.checkObjective()
    this.move(dt)
    this.updateLens(dt)
    this.updateFlightView(dt)
    this.world.update(this.cam.position, dt)
    this.world.theatre?.tick(dt, (a, b, c) => this.beam(a, b, c))
    if (this.build >= 0) this.preview()
    if (this.fire) this.shoot()
    for (const q of this.world.enemies) {
      if (s.mode === 'land' && q.hp > 0)
        q.mesh.visible =
          q.pos.distanceToSquared(this.cam.position) < 200 ** 2 || q.id === 'warden' || q.id === '1a'
      this.ai(q, dt)
    }
    if (
      s.mode === 'land' &&
      s.waypoint &&
      communities[s.p].some((c) => c.id === s.waypoint && Math.hypot(c.x - s.x, c.z - s.z) < 9)
    )
      s.waypoint = ''
    this.beams = this.beams.filter((b) => {
      b.t -= dt
      if (b.t > 0) return true
      dispose(b.obj)
      return false
    })
    if (s.hp <= 0) {
      this.ui.open(16)
      return
    }
    if (s.clock - this.saveAt > 22) {
      this.ui.save()
      this.saveAt = s.clock
    }
    const vehicle = s.mode === 'space' || s.rover
    if (!vehicle) {
      const zoom = this.aim && !this.tool
      const scoped = s.mods.includes(s.gun + 's') || s.gun === 4
      this.hand.position.set(
        zoom ? 0 : 0.202 + Math.sin(this.walk * 0.5) * 0.007,
        zoom
          ? scoped
            ? -0.134
            : -0.086
          : -0.185 + Math.sin(s.clock * 2) * 0.003 + Math.cos(this.walk) * 0.006,
        -0.438 + this.kick * 0.043,
      )
      this.hand.rotation.set(this.kick * 0.094 - this.reload * 0.39, zoom ? 0 : 0.078, this.reload ? -0.6 : 0)
      this.hand.visible = !this.holster && this.build < 0 && s.mode === 'land'
    }
    this.blast.intensity = this.kick * 0.59
    this.blast.position.set(0.21, 0.01, -0.73)
    this.hud()
  }
  private updateLens(dt: number) {
    const s = this.s
    this.cam.fov = T.MathUtils.lerp(
      this.cam.fov,
      this.cfg.fov *
        (this.aim
          ? s.mode === 'space'
            ? 0.74
            : s.gun === 4
              ? 0.29
              : s.mods.includes(s.gun + 's')
                ? 0.56
                : 0.73
          : 1),
      dt * 10,
    )
    this.cam.updateProjectionMatrix()
    this.cam.updateMatrixWorld()
  }
  frame = (t: number) => {
    requestAnimationFrame(this.frame)
    if (this.cfg.fps && t - this.last < 1000 / this.cfg.fps - 1) return
    if (this.transition) {
      if (this.transition.rendering && this.world) {
        this.last = t
        this.transition.camera(this.cam, t)
        this.updateFlightView(0)
        this.world.update(this.cam.position, 0)
        this.renderScene()
      }
      return
    }
    if (this.paused) return
    const elapsed = (t - this.last) / 1000
    const dt = Math.min(0.062, elapsed)
    this.last = t
    const reel = pendingFilm(this.s)
    if (reel && !this.film && !this.encounter) {
      this.film = new Cinema(this.world, reel)
      this.fire = this.aim = false
      keys.clear()
      this.cancelBuild()
    }
    if (this.film) {
      el('encounter').hidden = true
      el('hud').hidden = true
      el('cinema').hidden = false
      if (!this.film.tick(Math.min(0.5, elapsed), this.cam, this.sound, el('cinema'))) {
        this.renderer.clear()
        this.renderer.render(this.world.scene, this.cam)
        return
      }
      this.film = undefined
      this.placeCamera()
      this.ui.save()
      el('hud').hidden = false
    }
    const box = el('encounter')
    if (this.encounter) {
      this.updateAssembly(dt, keys)
      if (this.encounter) {
        if (this.portrait && !this.encounter.assembly) {
          const p = this.portrait
          p.time += dt
          const speaker = this.encounter.script.lines[this.encounter.page].speaker
          const speaking = !speaker.includes('Funk') && p.name.includes(speaker.split(' · ')[0])
          expression(p.actor, p.time, speaking)
          p.camera.fov += ((speaking ? 40 : 48) - p.camera.fov) * dt * 4
          p.camera.aspect = this.cam.aspect
          p.camera.updateProjectionMatrix()
          const head = p.actor.getObjectByName('head')
          if (head) head.rotation.x = Math.sin(p.time * (speaking ? 6 : 2)) * (speaking ? 0.055 : 0.018)
          const arm = p.actor.getObjectByName('arm')
          if (arm) arm.rotation.x = speaking ? -0.18 + 0.16 * Math.sin(p.time * 2.4) : 0
          this.renderer.clear()
          this.renderer.render(this.world.scene, p.camera)
        }
        const html = this.encounter.html()
        if (this.encounterView !== html || box.hidden) {
          box.innerHTML = html
          this.encounterView = html
        }
        box.hidden = false
        return
      }
    }
    if (!box.hidden) {
      box.hidden = true
      box.replaceChildren()
    }
    this.update(dt)
    this.renderScene()
  }
  private renderScene() {
    const r = this.renderer
    r.clear()
    r.render(this.world.scene, this.viewCamera)
    if (this.viewCamera === this.cam && (!this.transition || this.s.mode === 'space' || this.s.rover)) {
      r.clearDepth()
      r.render(this.hands, this.handCam)
    }
  }
  hud() {
    const s = this.s,
      space = s.mode === 'space',
      station = s.mode === 'station',
      w = worlds[s.p],
      q = this.near(),
      storyNow = story[s.step],
      points = this.world.points
    el('prompt').classList.toggle('outside', space && !!this.cfg.outside)
    const compass = ((Math.round(-s.yaw / rad) % 360) + 360) % 360
    const bar = (n: number, c: string) =>
      '<div class="bar"><i style="width:' + clamp(n, 0, 100) + '%;background:' + c + '"></i></div>'
    const set = (key: string, msg: string) => {
      const tag = el(key)
      if (tag.innerHTML !== msg) tag.innerHTML = msg
    }
    set(
      'compass',
      '· ┆ · &nbsp; ' +
        ['N', 'NO', 'O', 'SO', 'S', 'SW', 'W', 'NW', 'N'][Math.round(compass / 45)] +
        ' &nbsp; ' +
        String(compass).padStart(3, '0') +
        '° &nbsp; · ┆ ·',
    )
    let title = taskTitle(s)
    if (space && this.auto) title = 'Anflug · ' + destinations.find((b) => b.id === s.waypoint)?.name
    else if (space && q?.kind === 'planet' && q.index === storyNow.planet && !storyNow.orbit)
      title = 'E · Auf ' + q.name + ' landen'
    else if (space && q?.kind === 'dock' && storyNow.planet === 6) title = 'E · An Meridian andocken'
    const cave = s.mode === 'land' && insideCave(s.p, s.x, s.z)
    if (s.tour >= 0) title = ships[s.tour][0] + ' · Besichtigung'
    const assault = storyNow.battle ? this.world.theatre?.assault : undefined
    const contract = trackedContract(s)
    if (contract) title = contract.title
    const request = trackedRequest(s)
    if (s.upper) title = request?.job.title ?? 'Promenade'
    const hint = s.upper
      ? (request?.hint ?? 'Goldene Rauten markieren Aufträge · M für den Stationsplan')
      : contract
        ? instruction(s, contract)
        : assault
          ? 'Allianz ' +
            assault.allies.filter((q) => q.mesh.userData.hp > 0).length +
            ' · Garde ' +
            assault.foes.filter((q) => q.hp > 0).length +
            (assault.active ? ' · R Nachladen' : ' · Zur Front vorrücken')
          : s.tour >= 0
            ? 'M Bordplan · E am Cockpit für Schiffsdaten · E an der Hecktür zum Ausstieg'
            : cave
              ? 'F Licht · Q Erz orten · 2 Multitool · E abbauen'
              : taskHint(s)
    set(
      'objective',
      '<small>' +
        (s.upper
          ? 'Meridian · Deck 02'
          : contract
            ? 'Spezialauftrag · ' + contract.reward + ' CR'
            : s.tour >= 0
              ? 'Meridian · Hangar 02'
              : chapters[storyNow.chapter] + ' · ' + storyNow.chain) +
        ' · J Journal</small>' +
        title +
        (hint ? '<div class="task-hint">' + hint + '</div>' : ''),
    )
    const room = this.world.inside(s.x, s.z, s.y)
    const warning =
      Math.max(Math.abs(s.x), Math.abs(s.z)) > landLimit - 10
        ? 'Gebietsgrenze'
        : s.p === 3 && !s.tech.includes(1)
          ? 'Kälte'
          : s.p === 4 && !s.tech.includes(2)
            ? 'Hitze'
            : s.oxygen < 25
              ? 'Sauerstoff niedrig'
              : ''
    const city = communities[s.p].find(
      (t) => t.kind === 'city' && (s.x - t.x) ** 2 + (s.z - t.z) ** 2 < t.radius ** 2,
    )
    const aboard = s.tour === leviathan || (s.mode === 'cabin' && s.ship === leviathan)
    const deckName = aboard ? (deckLevelAt(s.y) ? 'Deck 02 · Wohnen' : 'Deck 01 · Technik') : 'Borddeck'
    set(
      'place',
      station
        ? 'Meridian · ' +
            (s.upper
              ? 'Deck 02'
              : s.tour >= 0
                ? deckName
                : s.z > 18
                  ? 'Hangar 01'
                  : s.z < hall.north
                    ? 'Hangar 02'
                    : Math.abs(s.x) > hall.width / 2
                      ? s.x < 0
                        ? 'Industrie · West'
                        : 'Versorgung · Ost'
                      : 'Basar')
        : space
          ? q?.kind === 'planet'
            ? q.name + ' · Orbit'
            : q?.kind === 'dock'
              ? 'Meridian · Anflugzone'
              : 'Erebus-System'
          : w.name +
            ' &nbsp; ' +
            (s.mode === 'cabin'
              ? deckName
              : room
                ? localTime(s) +
                  '<br>' +
                  trades[(room.house.trade + room.floor) % trades.length].place +
                  ' · ' +
                  (room.floor ? room.floor + '. OG' : 'EG')
                : localTime(s) +
                  ' · ' +
                  Math.round(w.temp - 5 + daylight(s) * 7) +
                  ' °C<br>' +
                  (city ? city.name + ' · ' : '') +
                  (cave ? cave.name : storm(s) ? w.weather : daylight(s) > 0 ? 'Klar' : 'Nacht') +
                  (warning ? ' · <em>' + warning + '</em>' : '')),
    )
    set(
      'vitals',
      space
        ? 'Hülle ' +
            Math.ceil(s.hull) +
            bar((100 * s.hull) / maxHull(s), '#91e2ff') +
            'Boost' +
            bar(this.energy, '#ffb860')
        : '<small>Vital ' +
            Math.ceil(s.hp) +
            ' &nbsp; Schild ' +
            Math.ceil(s.shield) +
            '</small>' +
            bar((s.shield / maxShield(s)) * 100, '#82d4ff') +
            bar(s.hp, '#79e9c4') +
            bar(s.stamina, '#fcbb6d') +
            (s.oxygen < 99 ? 'O₂ ' + Math.ceil(s.oxygen) + ' %' : ''),
    )
    set(
      'weapon',
      station
        ? s.credits + ' CR'
        : s.mode === 'cabin'
          ? ships[s.ship][0]
          : space
            ? ships[s.ship][0] + '<br><strong>' + Math.round(this.speed.length()) + '</strong> m/s'
            : s.rover
              ? 'Rover · V'
              : this.tool
                ? 'Multitool'
                : this.holster
                  ? 'Holster'
                  : this.build >= 0
                    ? buildings[this.build][0]
                    : '<small>' +
                      weapons[s.gun][0] +
                      '</small>' +
                      (this.reload
                        ? 'Nachladen …'
                        : '<strong>' + s.mags[s.gun] + '</strong> / ' + count(s.inv, ammo(s))),
    )
    const action: Record<string, string> = {
      ship:
        storyNow.id === 'repair' ? 'Teile einbauen' : !completed(s, 'air') ? 'Start gesperrt' : 'Einsteigen',
      trace: 'Analysieren',
      parley: 'Verhandeln',
      operation: 'Interagieren',
      service: 'Nutzen',
      salvage: 'Koppeln',
      contact: 'Sprechen',
      exit: 'Aussteigen',
      pilot: 'Triebwerke starten',
      shop: 'Handeln',
      deckLift: 'Aufzug benutzen',
      diner: q?.id === 'galley' ? 'Gratis essen' : 'Speisekarte',
      bunk: '8 Ortsstunden schlafen',
      atelier: 'Ausrüstung gestalten',
      host: 'Sprechen',
      errand: 'Prüfen',
      site: 'Terminal öffnen',
      ore: 'Abbauen',
      dock: 'Andocken',
      launch: 'Abdocken',
      display: 'Schiff ansehen / kaufen',
      broker: 'Schiffsladen öffnen',
      ramp: 'Innen besichtigen',
      catalog: 'Schiffsdaten',
      return: 'Aussteigen',
      planet:
        q && locked(s, q.index)
          ? 'Route gesperrt'
          : q && blockaded(s, q.index)
            ? 'Abfangjäger aktiv'
            : 'Landen',
      base: 'Benutzen',
      foundry: 'Herstellen',
      freightDesk: 'Schiff beladen',
      cargo: 'Öffnen',
      facility: 'Benutzen',
      wreck: 'Bergen',
      client: q?.kind === 'client' && returning(s, contracts[q.index]) ? 'Prämie abholen' : 'Sprechen',
      assignment:
        q?.kind === 'assignment' && stageOf(s, contracts[q.index])?.action === 'scan'
          ? 'Mit Q scannen'
          : 'Interagieren',
      survey: q && s.logs.includes(q.id) ? 'O₂ auffüllen' : 'Erkunden',
      resident: 'Sprechen · ' + q?.activity,
      lift: 'Fahren',
      vendor: 'Handeln',
    }
    if (q && (q.kind === 'diner' || q.kind === 'errand')) {
      const job = errandAt(s, q.id)
      if (job) action[q.kind] = job.hint
    }
    set(
      'prompt',
      this.build >= 0
        ? (this.valid
            ? 'Linksklick · Bauen'
            : this.ghost && reservedForLanding(this.ghost.position.x, this.ghost.position.z, 4)
              ? '<em>Landeplatz freihalten</em>'
              : '<em>Fläche blockiert</em>') + ' &nbsp; R · Drehen &nbsp; Rechtsklick · Abbrechen'
        : s.rover
          ? 'V · Aussteigen'
          : q
            ? '<kbd>E</kbd> ' + q.name + ' &nbsp; / &nbsp; ' + action[q.kind]
            : '',
    )
    set(
      'tips',
      space
        ? 'WASD Schub　 Shift Boost　 G ' +
            (this.auto ? 'Kurs abbrechen' : 'Meridian') +
            '　 M Sternenkarte　 E Landen　 C ' +
            (this.cfg.outside ? 'Cockpit' : 'Aussenansicht')
        : station
          ? s.tour >= 0
            ? 'WASD Besichtigen　 E Interaktion　 M Bordplan'
            : 'WASD Gehen　 Shift Sprint　 E Interaktion　 M Stationsplan　 ' +
              (s.upper ? 'Lift · Zurück zum Basar' : 'Nordgang · Markthallen West und Ost')
          : s.mode === 'cabin'
            ? 'WASD Gehen　 E Benutzen　 M Bordplan　 I Inventar　 Esc Pause'
            : 'E Interaktion　 Q Scan　 I Inventar　 J Journal　 M Karte　 B Bauen　 Esc Pause',
    )
    set('reticle', this.hit > 0 ? '<em>×</em>' : this.aim ? '·' : '+')
    el('damage').style.opacity = String(this.hurt)
    let target = taskTarget(s, points)
    if (station && !s.upper && s.tour < 0 && s.waypoint) {
      const goal = points.find((p) => p.id === s.waypoint)
      if (goal) target = marketRoute(s.x, s.z, goal)
    }
    if (aboard) {
      target = s.waypoint || target
      const goal = points.find((p) => p.id === target)
      const from = deckLevelAt(s.y)
      if (goal && from !== goal.pos.y) {
        const score = (z: number) =>
          Math.hypot(s.x - stairs.x, s.z - z) + Math.hypot(goal.pos.x - stairs.x, goal.pos.z - z)
        const center = stairs.centers.reduce((a, b) => (score(a) <= score(b) ? a : b))
        target = 'stairs' + center + '-' + from
      }
    }
    let marks = ''
    const occupied: { x: number; y: number }[] = []
    const mark = (
      v: T.Vector3,
      name: string,
      color: string,
      pin = false,
      d = this.cam.position.distanceTo(v),
    ) => {
      const pt = v.clone().project(this.viewCamera)
      if (pt.z > 1 || pt.z < -1 || Math.abs(pt.x) > 0.9 || Math.abs(pt.y) > 0.83) {
        if (!pin) return
        pt.x = v.clone().applyMatrix4(this.viewCamera.matrixWorldInverse).x > 0 ? 0.8 : -0.8
        pt.y = 0
      }
      const x = ((pt.x + 1) * innerWidth) / 2,
        y = ((1 - pt.y) * innerHeight) / 2
      if (!pin && x < innerWidth * 0.43 && y < 170) return
      if (!pin && occupied.some((o) => Math.abs(o.x - x) < 201 && Math.abs(o.y - y) < 37)) return
      occupied.push({ x, y })
      marks +=
        '<div style="left:' +
        x +
        'px;top:' +
        y +
        'px;color:' +
        color +
        '">' +
        name +
        ' · ' +
        distanceLabel(d) +
        '<i></i></div>'
    }
    // From the eastern halls the objective is behind a solid wall. Mark the
    // open checkpoint first so the player can follow the road to the next ring.
    const checkpoint = !contract && assault && gates.find(([, z]) => s.z > z + 4 && assault.center.z < z)
    if (checkpoint) mark(new V(checkpoint[0], 3, checkpoint[1]), checkpoint[3], '#ffcb70', true)
    const ordered = points
      .filter(
        (p) =>
          (p.mesh.visible ||
            (p.kind === 'companion' && p.id === target) ||
            (p.id === target &&
              ['city', 'village', 'camp', 'pirate', 'drone', 'boss', 'ore'].includes(p.kind))) &&
          (space || p.id === target || p.pos.distanceToSquared(this.cam.position) < 180 ** 2),
      )
      .sort(
        (a, b) =>
          Number(b.id === target) - Number(a.id === target) ||
          a.pos.distanceToSquared(this.cam.position) - b.pos.distanceToSquared(this.cam.position),
      )
    for (const p of ordered) {
      const d = this.cam.position.distanceTo(p.pos),
        pin = p.id === target
      if (aboard && p === q) continue
      if (aboard && !pin && (d > 25 || deckLevelAt(s.y) !== p.pos.y || p.kind === 'stairs')) continue
      if (p.mesh.userData.platoon && (checkpoint || (!pin && d > 3.5))) continue
      if (space && !pin && obscured(this.cam.position, p.pos)) continue
      if (cave && !pin && p.cave !== cave.id && p.id !== cave.id) continue
      const ore = p.kind === 'ore' && d < 7
      const enemy = this.world.enemies.find((a) => a.id === p.id)
      const important =
        (station
          ? (p.kind === 'deckLift' && d < 32) ||
            (p.kind === 'host' && d < 23) ||
            (['foundry', 'freightDesk'].includes(p.kind) && d < 18) ||
            (p.kind === 'launch' && s.z > -40) ||
            p.kind === 'return' ||
            (p.kind === 'broker' && s.z < -22) ||
            (p.kind === 'ramp' && d < 11) ||
            (p.kind === 'display' && d < 14) ||
            (!['catalog', 'exhibit', 'junction'].includes(p.kind) && d < 6)
          : ['ship', 'dock', 'planet', 'pilot', 'exit', 'cargo', 'shop'].includes(p.kind)) ||
        (aboard && ['bunk', 'diner', 'facility'].includes(p.kind) && d < 9) ||
        (p.kind === 'vendor' && d < 28) ||
        (['contact', 'service', 'companion'].includes(p.kind) && d < 14) ||
        (p.kind === 'cave' && (cave || d < (this.scan > 0 ? 180 : 40))) ||
        (p.kind === 'client' && d < 48) ||
        (p.kind === 'assignment' && d < 23) ||
        (p.kind === 'survey' && !s.logs.includes(p.id) && d < (this.scan > 0 ? 180 : 55)) ||
        (['city', 'village', 'camp'].includes(p.kind) && d > 14 && d < 160)
      if (
        pin ||
        ore ||
        important ||
        (enemy && enemy.alert > 0) ||
        (this.scan > 0 && d < 49 + s.skill[3] * 8)
      ) {
        mark(
          p.pos
            .clone()
            .add(
              new V(
                0,
                enemy
                  ? enemy.kind === 'fighter'
                    ? 5
                    : 2.6
                  : space
                    ? p.kind === 'dock'
                      ? 108
                      : p.kind === 'salvage'
                        ? 6
                        : planets[p.index].radius * 0.67
                    : 2,
                0,
              ),
            ),
          (cave && p.id === cave.id
            ? 'Ausgang'
            : enemy && !pin && p.name.includes(' · ')
              ? p.name.split(' · ')[1]
              : p.name) +
            (space && p.kind === 'planet' && locked(s, p.index) ? ' · Gesperrt' : '') +
            (enemy ? ' ' + Math.ceil((enemy.hp / enemy.max) * 100) + '%' : ''),
          enemy ? '#ff937c' : pin ? '#ffcb70' : '#a6eeff',
          pin,
          d,
        )
      }
    }
    set('marks', marks)
  }
}
