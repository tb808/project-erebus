import * as T from 'three'
import { Parts, shuttle, weaponModel } from './models.ts'
import type { Game } from './state.ts'
import { finishes } from './promenade.ts'
import { worlds } from './data.ts'

const rubber = 0x222b2d
const ceramic = 0xd7d2bf
const alloy = 0x6e7775
const signal = 0xe89349
const led = 0x9eeaff

export function pilot(state: Game, display = false) {
  const [helmet, body, pack, paint] = state.look
  const [, base, accent, light] = finishes[paint]
  const led = paint ? light : 0x9eeaff
  const armored = !!state.inv.Panzerung && state.armor
  const cold = state.tech.includes(1)
  const heat = state.tech.includes(2)
  const plates = paint ? base : armored ? 0x818d82 : ceramic
  const trim = paint ? accent : heat ? 0xda5336 : cold ? 0x79afb6 : signal
  const suit = new Parts()
  const box = suit.box.bind(suit)
  const ball = suit.ball.bind(suit)
  const soft = (x: number, y: number, z: number, w: number, h: number, d: number, c = plates, rz = 0) =>
    box(c, x, y, z, w, h, d, 0, 0, rz, Math.min(w, h, d) * 0.21)

  // Pressure suit, torso harness and backpack.
  ball(rubber, 0, 1.35, 0, 0.228, 0.295, 0.146)
  ball(rubber, 0, 0.98, 0, 0.193, 0.176, 0.136)
  soft(0, 1.51, 0.075, 0.395, 0.33, 0.226)
  soft(0, 1.435, 0.198, 0.277, 0.177, 0.038, alloy)
  soft(0, 1.44, 0.228, 0.163, 0.08, 0.025, rubber)
  suit.glow(led, 0, 1.447, 0.244, 0.077, 0.016, 0.005)
  for (let seam = 0; seam < 5; seam++) soft(0, 1.13 + seam * 0.038, 0.114, 0.21, 0.027, 0.082, alloy)
  soft(0, 1.056, 0.019, 0.374, 0.09, 0.263, rubber)
  soft(0, 1.056, 0.156, 0.12, 0.07, 0.048, alloy)
  soft(0, 1.451, -0.208, 0.379, 0.554, 0.23, alloy)
  soft(0, 1.46, -0.326, 0.287, 0.42, 0.065, plates)
  soft(0, 1.255, -0.35, 0.265, 0.044, 0.046, trim)
  if (state.tech.includes(0)) soft(0, 1.066, -0.214, 0.22, 0.2, 0.15, trim)
  if (state.tech.includes(4)) suit.glow(led, 0, 1.46, -0.363, 0.087, 0.032, 0.008)

  for (const side of [-1, 1]) {
    soft(side * 0.16, 1.45, 0.179, 0.035, 0.298, 0.053, rubber, side * 0.09)
    soft(side * 0.197, 1.055, 0.091, 0.1, 0.152, 0.112, trim, side * 0.06)
    soft(side * 0.145, 1.488, -0.371, 0.042, 0.411, 0.051, rubber)
    suit.tube(alloy, side * 0.178, 1.469, -0.248, 0.052, 0.4)
    for (let seam = 0; seam < 6; seam++)
      box(rubber, side * 0.093, 1.475 + seam * 0.028, -0.364, 0.1, 0.011, 0.017)
    const hose = new T.CatmullRomCurve3([
      new T.Vector3(side * 0.16, 1.641, -0.26),
      new T.Vector3(side * 0.215, 1.602, -0.024),
      new T.Vector3(side * 0.211, 1.428, 0.174),
      new T.Vector3(side * 0.145, 1.367, 0.199),
    ])
    suit.put(new T.TubeGeometry(hose, 14, 0.021, 7, false), rubber, 0, 0, 0)

    // Segmented limb armour and joints.
    const shift = side === 1 ? -0.039 : 0.032
    ball(rubber, side * 0.135, 0.801, shift, 0.119, 0.26, 0.111)
    soft(side * 0.154, 0.808, 0.074 + shift, 0.167, 0.28, 0.114, plates, side * 0.09)
    soft(side * 0.167, 0.825, 0.132 + shift, 0.059, 0.18, 0.026, armored ? trim : alloy, side * 0.09)
    ball(rubber, side * 0.16, 0.552, 0.02 + shift, 0.097, 0.099, 0.102)
    soft(side * 0.166, 0.535, 0.102 + shift, 0.149, 0.129, 0.088)
    ball(rubber, side * 0.176, 0.333, shift, 0.089, 0.229, 0.083)
    soft(side * 0.177, 0.329, 0.059 + shift, 0.134, 0.276, 0.111)
    soft(side * 0.179, 0.202, 0.097 + shift, 0.099, 0.049, 0.061, trim)
    soft(side * 0.187, 0.105, 0.05 + shift, 0.181, 0.163, 0.302, rubber)
    soft(side * 0.189, 0.112, 0.135 + shift, 0.162, 0.111, 0.147)
    soft(side * 0.186, 0.032, 0.055 + shift, 0.184, 0.058, 0.307, rubber)

    ball(rubber, side * 0.231, 1.488, 0, 0.11, 0.142, 0.086)
    ball(rubber, side * 0.276, 1.317, 0.003, 0.081, 0.16, 0.079)
    soft(side * 0.268, 1.486, 0.024, armored ? 0.19 : 0.151, 0.184, 0.205, plates, side * 0.22)
    soft(side * 0.283, 1.515, 0.114, 0.089, 0.056, 0.04, trim, side * 0.22)
    soft(side * 0.281, 1.311, 0.05, 0.106, 0.166, 0.1, ceramic, side * 0.22)
    ball(rubber, side * 0.308, 1.207, 0.018, 0.071, 0.077, 0.08)
    soft(side * 0.336, 1.113, 0.065, 0.123, 0.19, 0.135, plates, side * 0.27)
    if (side < 0) {
      soft(-0.355, 1.137, 0.134, 0.08, 0.102, 0.039, rubber, -0.27)
      suit.glow(led, -0.354, 1.14, 0.157, 0.036, 0.032, 0.006)
    }
    soft(side * 0.369, 1.011, 0.093, 0.092, 0.109, 0.116, rubber, side * 0.22)
    for (let joint = 0; joint < 3; joint++)
      soft(side * (0.35 + joint * 0.024), 1.011, 0.153, 0.018, 0.055, 0.019, alloy)
  }

  // Helmet with a separate reflective visor.
  suit.tube(alloy, 0, 1.655, 0, 0.129, 0.074)
  ball(plates, 0, 1.783, 0.003, 0.148, 0.162, 0.142)
  ball(rubber, 0, 1.771, 0.1, 0.13, 0.096, 0.071)
  soft(0, 1.683, 0.086, 0.191, 0.075, 0.139, trim)
  for (const side of [-1, 1]) {
    soft(side * 0.139, 1.773, 0.001, 0.047, 0.096, 0.084, alloy)
    suit.glow(led, side * 0.13, 1.797, 0.057, 0.023, 0.016, 0.01)
  }
  if (state.inv.Filter) {
    suit.tube(rubber, 0, 1.687, 0.183, 0.045, 0.046, Math.PI / 2)
    for (let slit = 0; slit < 3; slit++) box(alloy, 0, 1.67 + slit * 0.016, 0.208, 0.051, 0.005, 0.006)
  }
  // All attachments share the same hardpoints so mixed sets stay aligned.
  if (helmet === 3) suit.ring(led, 0, 2.01, 0, 0.213, 0.014, Math.PI / 2, true)
  if (helmet === 5) ball(plates, 0, 1.79, -0.053, 0.201, 0.212, 0.174)
  if (body === 3) {
    suit.tube(trim, 0, 1.46, 0.246, 0.116, 0.045, Math.PI / 2)
    suit.tube(led, 0, 1.46, 0.274, 0.077, 0.018, Math.PI / 2, 0, 0.077, 20, true)
  }
  if (body === 5)
    for (let i = 0; i < 20; i++) {
      const a = (i * Math.PI) / 10
      ball(i % 2 ? ceramic : 0xb7c4ca, 0.23 * Math.sin(a), 1.622, 0.168 * Math.cos(a), 0.064)
    }
  if (body === 6) {
    suit.tube(trim, 0, 1.62, 0, 0.218, 0.086, 0, 0, 0.24)
    soft(0, 1.03, -0.423, 0.55, 1.18, 0.047, 0x252238)
  }
  if (pack === 3) suit.ring(led, 0, 1.41, -0.435, 0.475, 0.022, 0, true)
  if (pack === 5) {
    soft(0, 1.31, -0.394, 0.59, 0.78, 0.34, plates)
    for (const y of [1.11, 1.51]) soft(0, y, -0.569, 0.57, 0.061, 0.035, trim)
  }
  for (const j of [-1, 1]) {
    if (helmet === 1) {
      soft(j * 0.163, 1.79, 0, 0.09, 0.24, 0.29, trim)
      soft(j * 0.075, 1.845, 0.151, 0.17, 0.049, 0.071, plates)
    } else if (helmet === 2) {
      soft(j * 0.18, 1.874, -0.031, 0.047, 0.242, 0.132, trim, -j * 0.49)
      soft(j * 0.079, 1.827, 0.169, 0.179, 0.027, 0.044, plates, j * 0.21)
    } else if (helmet === 4) {
      if (j === 1) suit.tube(plates, 0, 1.89, 0, 0.234, 0.071, 0, 0, 0.12, 10)
      suit.beam(trim, [0, 1.9, 0.18], [0.185 * j, 1.989, 0.14], 0.034)
      suit.beam(trim, [0.185 * j, 1.989, 0.14], [0.21 * j, 2.076, 0.12], 0.019)
    } else if (helmet === 5) {
      ball(ceramic, j * 0.148, 1.764, 0.082, 0.059, 0.104, 0.092)
    } else if (helmet === 6) {
      suit.beam(trim, [j * 0.128, 1.864, 0], [j * 0.21, 2.056, 0], 0.014)
      ball(led, j * 0.21, 2.056, 0, 0.024, 0.024, 0.024, true)
    }
    if (body === 1) {
      soft(j * 0.33, 1.525, 0, 0.267, 0.255, 0.337, plates, j * 0.22)
      soft(j * 0.34, 1.52, 0.173, 0.223, 0.063, 0.018, trim, j * 0.22)
      soft(j * 0.18, 0.398, 0.142, 0.215, 0.396, 0.104)
    } else if (body === 2) {
      soft(j * 0.111, 1.471, 0.251, 0.34, 0.076, 0.042, trim, j * 0.68)
      soft(j * 0.354, 1.603, 0.014, 0.358, 0.075, 0.21, plates, j * 0.58)
    } else if (body === 3) {
      suit.ring(led, j * 0.31, 1.517, 0, 0.157, 0.014, Math.PI / 2, true)
      for (let k = 0; k < 3; k++)
        soft(j * (0.24 + 0.06 * k), 1.55 + 0.044 * k, 0, 0.046, 0.214, 0.146, trim, -j * 0.54)
    } else if (body === 4) {
      for (let k = 0; k < 4; k++) {
        soft(
          j * (0.32 + 0.024 * k),
          1.568 - 0.064 * k,
          0,
          0.203,
          0.057,
          0.316,
          k % 2 ? trim : plates,
          j * 0.19,
        )
        soft(
          j * (0.22 + 0.022 * k),
          0.987 - 0.072 * k,
          0.091,
          0.179,
          0.068,
          0.241,
          k % 2 ? plates : trim,
          j * 0.14,
        )
      }
    } else if (body === 5) {
      soft(j * 0.269, 0.935, 0, 0.151, 0.231, 0.221, trim)
      ball(plates, j * 0.27, 1.48, 0, 0.157, 0.148, 0.154)
    } else if (body === 6) {
      soft(j * 0.24, 1.028, -0.459, 0.041, 1.16, 0.028, trim)
      soft(j * 0.339, 1.52, 0, 0.107, 0.324, 0.191, plates, -j * 0.63)
    }
    if (pack === 1) {
      suit.tube(plates, j * 0.226, 1.394, -0.352, 0.122, 0.73)
      for (const y of [1.14, 1.66]) suit.tube(trim, j * 0.226, y, -0.352, 0.13, 0.064)
    } else if (pack === 2) {
      for (let k = 0; k < 3; k++)
        soft(
          j * (0.44 - 0.052 * k),
          1.607 - 0.127 * k,
          -0.334,
          0.728 - 0.11 * k,
          0.121,
          0.082,
          k === 1 ? trim : plates,
          j * 0.482,
        )
    } else if (pack === 4) {
      suit.beam(rubber, [-0.273 * j, 0.684, -0.439], [0.352 * j, 1.757, -0.439], 0.046)
      suit.beam(trim, [0.352 * j, 1.757, -0.439], [0.48 * j, 1.987, -0.439], 0.034)
      soft(j * 0.353, 1.757, -0.439, 0.241, 0.031, 0.132, trim, j * 0.53)
    } else if (pack === 6) {
      for (let k = 0; k < 4; k++)
        suit.put(
          new T.OctahedronGeometry(1).scale(0.084, 0.427, 0.071),
          k % 2 ? led : trim,
          j * (0.211 + k * 0.11),
          1.604 - k * 0.14,
          -0.393,
          0,
          0,
          -j * (0.38 + k * 0.426),
          k % 2 === 1,
        )
    }
  }
  const model = suit.done()
  const visor = new T.Mesh(
    new T.SphereGeometry(1, 40, 24),
    new T.MeshPhysicalMaterial({
      color: paint ? accent : 0x0e3040,
      roughness: 0.21,
      metalness: 0.53,
      clearcoat: 1,
    }),
  )
  visor.position.set(0, 1.777, 0.122)
  visor.scale.set(0.12, 0.078, 0.06)
  model.add(visor)
  const reflection = new Parts()
  reflection.box(0x3d8193, -0.025, 1.786, 0.179, 0.114, 0.014, 0.005, 0, 0.18, 0.14, 0.002, true)
  if (helmet === 6)
    for (let i = -1; i <= 1; i++) {
      reflection.tube(rubber, i * 0.082, 1.772, 0.178, 0.045, 0.055, Math.PI / 2)
      reflection.tube(led, i * 0.082, 1.772, 0.209, 0.032, 0.014, Math.PI / 2, 0, 0.032, 12, true)
    }
  model.add(reflection.done())
  if (display) return model
  const weapon = weaponModel(state.gun, state.mods, false, paint ? base : undefined)
  weapon.scale.setScalar(state.gun ? 0.73 : 0.65)
  weapon.rotation.set(-1.16, -0.29, 0.13)
  weapon.position.set(0.411, 1.02, 0.156)
  model.add(weapon)
  model.position.y = -0.96
  const stage = new T.Group()
  stage.add(model)
  return stage
}

export function itemKind(name: string) {
  if (['Medikit', 'Sauerstoff'].includes(name)) return 'Vorrat'
  if (['Munition', 'Zellen'].includes(name)) return 'Munition'
  if (['Filter', 'Panzerung'].includes(name)) return 'Anzug'
  if (['Platten', 'Elektronik'].includes(name)) return 'Bauteil'
  return 'Rohstoff'
}

export function itemTint(name: string) {
  const colors: Record<string, string> = {
    Eisen: '#b8d5e1',
    Kupfer: '#f3a164',
    Silizium: '#83dec8',
    Titan: '#abc0d0',
    Kryokristall: '#7fd7ff',
    Thermalkristall: '#ff9869',
    Leuchtkristall: '#c4a5ff',
    Biomasse: '#abcd79',
    Heilkraut: '#84dba1',
    Medikit: '#f4a48d',
    Sauerstoff: '#9dc9d9',
    Munition: '#f0c37a',
    Zellen: '#d4a4fb',
    Panzerung: '#b2bda6',
    Filter: '#b2bda6',
  }
  return colors[name] ?? '#c6d6d7'
}

function cargoItem(name: string) {
  const model = new Parts()
  const tint = Number('0x' + itemTint(name).slice(1))
  if (name === 'Medikit') {
    model.box(0xcfcab7, 0, 0, 0, 1.23, 0.78, 0.46, 0, 0, 0, 0.08)
    model.box(rubber, 0, 0.46, 0, 0.44, 0.12, 0.115)
    for (const x of [-0.45, 0.45]) model.box(alloy, x, 0, 0.234, 0.12, 0.7, 0.065)
    model.box(0xd66e52, 0, 0, 0.251, 0.34, 0.092, 0.04)
    model.box(0xd66e52, 0, 0, 0.251, 0.092, 0.34, 0.04)
  } else if (name === 'Sauerstoff' || name === 'Filter') {
    model.tube(ceramic, 0, -0.02, 0, 0.28, 1.15)
    model.tube(tint, 0, -0.22, 0, 0.295, 0.41)
    model.tube(alloy, 0, 0.55, 0, 0.123, 0.21)
    model.box(rubber, 0, 0.02, 0.262, 0.26, 0.54, 0.095, 0, 0, 0, 0.03)
    model.glow(led, 0, 0.14, 0.314, 0.13, 0.029, 0.02)
    model.tube(signal, 0, 0.673, 0, 0.159, 0.051)
  } else if (name === 'Munition') {
    for (let j = 0; j < 4; j++) {
      const x = j * 0.234 - 0.35
      model.tube(alloy, x, -0.127, 0, 0.103, 0.51, 0, 0, 0.099, 20)
      model.tube(tint, x, 0.194, 0, 0.087, 0.2, 0, 0, 0.048)
      model.tube(signal, x, 0.319, 0, 0.048, 0.073, 0, 0, 0.008)
      model.tube(rubber, x, -0.38, 0, 0.108, 0.047)
    }
  } else if (itemKind(name) !== 'Rohstoff') {
    for (let j = 0; j < 3; j++) {
      model.box(rubber, 0, j * 0.14 - 0.18, 0, 1.05, 0.133, 0.75, 0, j * 0.075, 0, 0.024)
      model.box(tint, 0, j * 0.14 - 0.108, 0, 1, 0.02, 0.69)
    }
    for (const x of [-0.33, 0.33]) model.glow(tint, x, 0.23, 0, 0.075, 0.024, 0.47)
  } else {
    const organic = ['Biomasse', 'Fasern', 'Heilkraut', 'Brennstoff'].includes(name)
    model.put(new T.DodecahedronGeometry(0.46).scale(1.38, 0.67, 1), 0x40484a, 0, -0.21, 0)
    for (let j = 0; j < 7; j++) {
      const a = j * 2.4
      const x = Math.sin(a) * 0.28
      const z = Math.cos(a) * 0.29
      if (organic) model.ball(tint, x, (j % 3) * 0.14, z, 0.22, 0.36, 0.17)
      else
        model.put(
          new T.CylinderGeometry(0.021, 0.15, 0.57 + (j % 3) * 0.16, 6).rotateZ(x).rotateX(-z),
          tint,
          x,
          0.02 + j * 0.024,
          z,
        )
    }
  }
  return model.done()
}

export type WeaponView = { id: number; mods: string[] }

export class Inspection {
  private renderer?: T.WebGLRenderer
  private scene = new T.Scene()
  private camera = new T.PerspectiveCamera(32, 1, 0.05, 30)
  private thumbnailCamera = new T.PerspectiveCamera(32, 1, 0.05, 30)
  private thumbnails = new Map<string, string>()
  private bufferSize = new T.Vector2()
  private model?: T.Group
  private size?: ResizeObserver
  private angle = 0.38
  private lastItem = ''
  private mode: 'pilot' | 'item' | 'weapon' | 'ship' = 'pilot'
  private pitch = 0
  private zoom = 1
  private weaponId = -1
  private weaponSize = new T.Vector3()
  private target?: HTMLElement

  mount(container: HTMLElement, state: Game, item?: string, weapon?: WeaponView) {
    this.unmount()
    if (!this.renderer) {
      try {
        this.renderer = new T.WebGLRenderer({ alpha: true, antialias: true })
      } catch {
        container.textContent = '3D-Vorschau nicht verfügbar'
        return
      }
      this.renderer.setPixelRatio(Math.min(1.6, window.devicePixelRatio))
      this.renderer.toneMapping = T.ACESFilmicToneMapping
      this.scene.add(new T.HemisphereLight(0xd4efff, 0x92816a, 2.18))
      for (const [color, intensity, x, y, z] of [
        [0xffedce, 4.8, -3, 5, 4],
        [0x78c7e8, 4.2, 1, 2, -4],
        [0xff9b65, 2.6, 3, 1, 1],
      ]) {
        const lamp = new T.DirectionalLight(color, intensity)
        lamp.position.set(x, y, z)
        this.scene.add(lamp)
      }
    }
    const ship = container.dataset.ship
    if (ship !== undefined) {
      if (this.mode !== 'ship') {
        this.mode = 'ship'
        this.resetView()
      }
      const mesh = shuttle(Number(ship), 'flight')
      const bounds = new T.Box3().setFromObject(mesh)
      mesh.position.copy(bounds.getCenter(new T.Vector3())).negate()
      this.model = new T.Group()
      this.model.add(mesh)
      this.model.scale.setScalar(1.57 / bounds.getSize(new T.Vector3()).length())
    } else if (weapon) {
      const changed = this.mode !== 'weapon' || this.weaponId !== weapon.id
      this.mode = 'weapon'
      if (changed) this.resetView()
      this.weaponId = weapon.id
      const mesh = weaponModel(
        weapon.id,
        weapon.mods,
        false,
        state.look[3] ? finishes[state.look[3]][1] : undefined,
      )
      const bounds = new T.Box3().setFromObject(mesh)
      // Reserve room for all attachments. Keep the receiver fixed during comparisons.
      bounds.min.y = -0.29
      bounds.max.y = 0.19
      bounds.max.z = Math.max(0.112, bounds.max.z)
      bounds.getSize(this.weaponSize)
      mesh.position.copy(bounds.getCenter(new T.Vector3())).negate()
      this.model = new T.Group()
      this.model.add(mesh)
    } else {
      if (item !== undefined && item !== this.lastItem) this.angle = -0.47
      if (item === undefined && this.mode !== 'pilot') this.angle = 0.38
      this.mode = item === undefined ? 'pilot' : 'item'
      this.model = item === undefined ? pilot(state) : cargoItem(item)
    }
    this.lastItem = item ?? ''
    this.scene.add(this.model)
    this.target = container
    container.prepend(this.renderer.domElement)
    const surface = this.renderer.domElement
    surface.setAttribute('aria-hidden', 'true')
    let drag: { x: number; y: number } | undefined
    surface.onpointerdown = (ev) => {
      if (ev.button !== 0) return
      drag = { x: ev.clientX, y: ev.clientY }
      surface.setPointerCapture(ev.pointerId)
      container.focus({ preventScroll: true })
    }
    surface.onpointermove = (ev) => {
      if (drag === undefined) return
      this.rotate((ev.clientX - drag.x) * 0.012, (ev.clientY - drag.y) * 0.01)
      drag = { x: ev.clientX, y: ev.clientY }
    }
    surface.onlostpointercapture = () => {
      drag = undefined
    }
    surface.onwheel =
      weapon || ship !== undefined
        ? (ev) => {
            ev.preventDefault()
            this.magnify(ev.deltaY > 0 ? -0.1 : 0.1)
          }
        : null
    container.onkeydown = (ev) => {
      if ((weapon || ship !== undefined) && ['ArrowUp', 'ArrowDown', '+', '-', '0'].includes(ev.key)) {
        ev.preventDefault()
        if (ev.key === '0') this.resetView()
        else if (ev.key === '+' || ev.key === '-') this.magnify(ev.key === '+' ? 0.15 : -0.15)
        else this.rotate(0, ev.key === 'ArrowUp' ? -0.18 : 0.18)
        return
      }
      if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return
      ev.preventDefault()
      this.rotate(ev.key === 'ArrowLeft' ? -0.28 : 0.28)
    }
    this.size = new ResizeObserver(() => this.draw())
    this.size.observe(container)
    this.draw()
  }

  resetView() {
    this.angle = this.mode === 'ship' ? 2.41 : Math.PI / 2 - 0.24
    this.pitch = this.mode === 'ship' ? 0.39 : 0.14
    this.zoom = 1
    this.draw()
  }

  magnify(delta: number) {
    this.zoom = T.MathUtils.clamp(this.zoom + delta, 0.65, 2.1)
    this.draw()
  }

  rotate(angle: number, tilt = 0) {
    this.angle += angle
    if (this.mode === 'weapon' || this.mode === 'ship')
      this.pitch = T.MathUtils.clamp(this.pitch + tilt, -Math.PI / 2, Math.PI / 2)
    this.draw()
  }

  addThumbnails(elements: NodeListOf<HTMLElement>) {
    const renderer = this.renderer
    const preview = this.model
    if (!renderer || !preview) return
    this.thumbnailCamera.position.set(0, 1.08, 2.72)
    this.thumbnailCamera.lookAt(0, 0, 0)
    preview.visible = false
    try {
      for (const holder of elements) {
        const name = holder.dataset.thumbnail!
        let url = this.thumbnails.get(name)
        if (!url) {
          const mesh = cargoItem(name)
          mesh.rotation.y = -0.5
          this.scene.add(mesh)
          renderer.setSize(96, 96, false)
          renderer.render(this.scene, this.thumbnailCamera)
          url = renderer.domElement.toDataURL('image/webp', 0.85)
          this.thumbnails.set(name, url)
          this.release(mesh)
        }
        const icon = document.createElement('img')
        icon.src = url
        icon.alt = ''
        holder.replaceChildren(icon)
        holder.classList.add('has-thumbnail')
      }
    } finally {
      preview.visible = true
      this.draw()
    }
  }

  private draw() {
    const target = this.target
    if (!this.renderer || !this.model || !target || !target.clientHeight || !target.clientWidth) return
    const w = target.clientWidth
    const h = target.clientHeight
    this.renderer.getSize(this.bufferSize)
    if (this.bufferSize.x !== w || this.bufferSize.y !== h) this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    const distance = Math.max(1, 0.66 / this.camera.aspect)
    if (this.mode === 'ship') {
      this.camera.position.set(0, 0, Math.max(2.45, 3.3 / this.camera.aspect) / this.zoom)
      this.model.rotation.x = this.pitch
    } else if (this.mode === 'weapon') {
      const fit = Math.max((this.weaponSize.z * 2.13) / this.camera.aspect, this.weaponSize.y * 2.46)
      this.camera.position.set(0, 0, fit / this.zoom)
      this.model.rotation.x = this.pitch
    } else if (this.mode === 'pilot')
      this.camera.position.set(0, 0.14, 4.4 * Math.max(distance, 0.8 / this.camera.aspect))
    else this.camera.position.set(0, 1.36, 2.86 * distance)
    this.camera.lookAt(0, 0, 0)
    this.camera.updateProjectionMatrix()
    this.model.rotation.y = this.angle
    this.renderer.render(this.scene, this.camera)
  }

  unmount() {
    this.size?.disconnect()
    if (this.target) this.target.onkeydown = null
    this.target = undefined
    if (this.model) this.release(this.model)
    this.model = undefined
  }

  private release(model: T.Group) {
    model.traverse((obj) => {
      if (obj instanceof T.Mesh) {
        obj.geometry.dispose()
        // Parts uses shared materials. The visor belongs to this preview.
        if (obj.material instanceof T.MeshPhysicalMaterial) obj.material.dispose()
      }
    })
    model.removeFromParent()
  }
}
