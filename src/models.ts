import { ships } from './data.ts'
import { decks, leviathan } from './decks.ts'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export const dark = 0x202b35,
  white = 0xd3d9d8,
  gray = 0x647584,
  black = 0x0d1720,
  orange = 0xf78028,
  blue = 0x65eaff,
  red = 0xff4435
const basic = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.67, metalness: 0.19 })
const light = new T.MeshBasicMaterial({ vertexColors: true })
const glass = new T.MeshStandardMaterial({
  vertexColors: true,
  transparent: true,
  opacity: 0.34,
  roughness: 0.13,
  metalness: 0.22,
  depthWrite: false,
  side: T.DoubleSide,
})
export const sharedPartMaterial = (material: T.Material) =>
  material === basic || material === light || material === glass

// Share one texture across both entrances and all copies of a module.
export function nameplate(
  obj: T.Group,
  label: string,
  color: number,
  width: number,
  height: number,
  y: number,
  z: number,
  both = true,
) {
  if (typeof document === 'undefined') return
  const canvas = document.createElement('canvas')
  canvas.width = 768
  canvas.height = Math.round((canvas.width * height) / width)
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.fillStyle = '#09141c'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = '#' + new T.Color(color).getHexString()
  for (const x of [0, 746]) ctx.fillRect(x, 0, 22, canvas.height)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#e1f6ff'
  ctx.font = 'bold ' + Math.floor(canvas.height * 0.75) + 'px Arial, sans-serif'
  ctx.fillText(label.toUpperCase(), 384, canvas.height * 0.55, 675)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const plate = new T.Mesh(new T.PlaneGeometry(width, height), new T.MeshBasicMaterial({ map }))
  plate.position.set(0, y, z)
  obj.add(plate)
  if (both) {
    const rear = plate.clone()
    rear.rotation.y = Math.PI
    rear.position.z = -z
    obj.add(rear)
  }
}
export class Parts {
  groups: T.BufferGeometry[][] = [[], [], []]
  put(
    g: T.BufferGeometry,
    c: number,
    x: number,
    y: number,
    z: number,
    rx = 0,
    ry = 0,
    rz = 0,
    lit: boolean | 'glass' = false,
  ) {
    if (g.index) g = g.toNonIndexed()
    g.deleteAttribute('uv')
    g.rotateX(rx).rotateZ(rz).rotateY(ry).translate(x, y, z)
    const col = new T.Color(c),
      a = new Float32Array(g.attributes.position.count * 3)
    for (let i = 0; i < a.length; i += 3) col.toArray(a, i)
    g.setAttribute('color', new T.BufferAttribute(a, 3))
    this.groups[lit === 'glass' ? 2 : +lit].push(g)
  }
  box(
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rx = 0,
    ry = 0,
    rz = 0,
    r = 0,
    lit = false,
  ) {
    this.put(
      r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d),
      c,
      x,
      y,
      z,
      rx,
      ry,
      rz,
      lit,
    )
  }
  glow(c: number, x: number, y: number, z: number, w: number, h: number, d: number) {
    this.box(c, x, y, z, w, h, d, 0, 0, 0, 0, true)
  }
  pane(x: number, y: number, z: number, w: number, h: number, ry = 0, rz = 0, rx = 0) {
    this.put(new T.PlaneGeometry(w, h), 0x4faad3, x, y, z, rx, ry, rz, 'glass')
  }
  beam(
    c: number,
    start: [number, number, number],
    end: [number, number, number],
    radius: number,
    lit = false,
  ) {
    const a = new T.Vector3(...start),
      d = new T.Vector3(...end).sub(a)
    const g = new T.CylinderGeometry(radius, radius, d.length(), 8)
    a.addScaledVector(d, 0.5)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()))
    this.put(g, c, a.x, a.y, a.z, 0, 0, 0, lit)
  }
  ring(c: number, x: number, y: number, z: number, r: number, thickness: number, rx = 0, lit = false) {
    this.put(new T.TorusGeometry(r, thickness, 6, 32), c, x, y, z, rx, 0, 0, lit)
  }
  tube(
    c: number,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    rx = 0,
    rz = 0,
    top = r,
    n = 12,
    lit = false,
  ) {
    this.put(new T.CylinderGeometry(top, r, h, n), c, x, y, z, rx, 0, rz, lit)
  }
  ball(c: number, x: number, y: number, z: number, w: number, h = w, d = w, lit = false) {
    this.put(new T.SphereGeometry(1, 16, 10).scale(w, h, d), c, x, y, z, 0, 0, 0, lit)
  }
  done() {
    const obj = new T.Group()
    this.groups.forEach((geos, i) => {
      if (!geos.length) return
      const mesh = new T.Mesh(mergeGeometries(geos), [basic, light, glass][i])
      mesh.castShadow = mesh.receiveShadow = !i
      obj.add(mesh)
    })
    return obj
  }
}
// Join chamfered cross sections along the fuselage. Sharp edges keep the cockpit facets legible.
function hull(sections: [z: number, y: number, halfWidth: number, halfHeight: number][]) {
  const points: number[] = [],
    faces: number[] = []
  for (const [j, [z, y, w, h]] of sections.entries()) {
    const k = Math.min(w, h) * 0.52
    for (const [a, b] of [
      [-w + k, -h],
      [w - k, -h],
      [w, -h + k],
      [w, h - k],
      [w - k, h],
      [-w + k, h],
      [-w, h - k],
      [-w, -h + k],
    ])
      points.push(a, y + b, z)
    if (j)
      for (let i = 0; i < 8; i++) {
        const a = (j - 1) * 8 + i,
          b = (j - 1) * 8 + ((i + 1) % 8)
        faces.push(a, b, b + 8, a, b + 8, a + 8)
      }
  }
  const end = (sections.length - 1) * 8
  for (let i = 1; i < 7; i++) faces.push(0, i + 1, i, end, end + i, end + i + 1)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  g.setIndex(faces)
  const flat = g.toNonIndexed()
  flat.computeVertexNormals()
  return flat
}
function foil(points: number[][], thickness: number) {
  return new T.ExtrudeGeometry(new T.Shape(points.map(([x, y]) => new T.Vector2(x, y))), {
    depth: thickness,
    bevelSize: 0.04,
    bevelThickness: 0.04,
    bevelSegments: 1,
  }).translate(0, 0, -thickness / 2)
}

// Separate pivots keep the landing equipment attached to the hull in motion.
function landingEquipment(obj: T.Group, id: number, trim: number) {
  const { bow, wing } = decks[id]
  const gear = new Parts(),
    ramp = new Parts()
  const heavy = id >= 4
  const hinge = heavy ? bow : 4.48
  const height = heavy ? 0.76 : 0.84
  if (heavy) ramp.box(gray, 0, 0.35 - height, 1.36, 3, 0.19, 2.88, 0.285)
  else {
    ramp.box(gray, 0, 0.43 - height, 1, 2.1, 0.16, 2.4, 0.38)
    for (let j = 0; j < 8; j++)
      ramp.box(dark, 0, 0.85 - height - j * 0.106, 0.17 + j * 0.26, 1.95, 0.06, 0.13, 0.38)
  }
  for (const i of [-1, 1]) {
    if (heavy) {
      for (const dz of [-0.54, 0.55]) {
        const x = i * wing * 0.42,
          z = bow * dz
        gear.tube(gray, x, 1.55, z, 0.44, 3)
        gear.box(black, x, 0.23, z, 1.88, 0.46, 2.8)
        gear.beam(dark, [x, 0.45, z + 1], [x, 3.49, z - 1], 0.22)
      }
      ramp.box(trim, i * 1.52, 0.45 - height, 1.36, 0.16, 0.18, 2.88, 0.285)
    } else {
      ramp.box(trim, i * 1.035, 0.54 - height, 1, 0.094, 0.1, 2.4, 0.38)
      for (const z of [-2.6, 2.6]) {
        gear.beam(gray, [i * 1.86, 0.21, z], [i * 2.71, 1.56, z + 0.42], 0.093)
        gear.beam(trim, [i * 1.86, 0.21, z], [i * 1.64, 0.81, z], 0.17)
        gear.tube(gray, i * 1.62, 0.66, z, 0.125, 1.46, 0, i * 0.32)
        gear.box(dark, i * 1.85, 0.13, z, 0.82, 0.24, 1.42, 0, 0, 0, 0.09)
      }
    }
  }
  const struts = gear.done(),
    door = ramp.done()
  struts.name = 'gear'
  door.name = 'ramp'
  door.position.set(0, height, hinge)
  obj.add(struts, door)
}

// Purpose-built hulls. A shared aft docking collar and landing gear mate
// with the same lifts on Meridian and on the ground.
function capitalShip(id: number, parked: boolean) {
  const { bow: L, accent: c } = decks[id]
  const m = new Parts(),
    half = Math.PI / 2
  const b = m.box.bind(m),
    g = m.glow.bind(m)
  const skin = id === 4 ? 0xf6a237 : id === 5 ? 0xdaf1f2 : id === 6 ? 0x455069 : 0xe6e0ca
  const plasma = id === 6 ? 0xff714c : id === 7 ? 0xb4ffbb : blue
  const cabin = 0x113955
  const nozzles: number[][] = []
  function jet(x: number, y: number, z: number, r: number) {
    nozzles.push([x, y, z, 0.69 * r])
    for (const [dz, scale, len, color] of [
      [-2, 1.12, 2.9, gray],
      [-1.36, 1.16, 0.34, skin],
      [-0.78, 1.06, 0.44, black],
      [-0.36, 0.99, 0.46, dark],
      [-0.12, 0.84, 0.18, black],
    ])
      m.tube(color, x, y, z + dz * r, r * scale, r * len, half, 0, r * scale, 24)
    m.ring(plasma, x, y, z - 0.04 * r, 0.71 * r, 0.07 * r, 0, true)
    m.tube(plasma, x, y, z - 0.04 * r, r * 0.38, 0.04, half, 0, r * 0.36, 24, true)
  }
  function bridge(y: number, z: number, w: number) {
    m.put(
      hull([
        [z - 1.3, y - 0.4, w * 0.7, 0.58],
        [z + 0.25, y, w, 1.22],
        [z + 3, y, w * 0.92, 1.22],
      ]),
      cabin,
      0,
      0,
      0,
    )
    b(skin, 0, y + 1.23, z + 1.44, 2 * w + 0.19, 0.25, 3.6, 0, 0, 0, 0.11)
    for (let j = -3; j <= 3; j++)
      m.beam(dark, [j * w * 0.212, y - 0.86, z - 1.35], [j * w * 0.313, y + 1.23, z + 0.1], 0.078)
    g(plasma, 0, y - 0.71, z - 1.35, w * 1.15, 0.065, 0.08)
  }
  const sides = [-1, 1]
  if (id === 4) {
    // Industrial tug with a cantilevered cargo crane and exposed pressure tanks.
    m.put(
      hull([
        [-11, 3.55, 2, 1.6],
        [-8, 4, 4.4, 3],
        [9.5, 4, 4.4, 3],
      ]),
      dark,
      0,
      0,
      0,
    )
    b(skin, 0, 3.85, 1, 8.96, 6.1, 16.9, 0, 0, 0, 0.69)
    bridge(6, -9.25, 3.2)
    for (const s of sides) {
      for (let i = 0; i < 3; i++) {
        const z = -5.3 + i * 5
        b(gray, s * 4.6, 3.1, z, 2.4, 3.5, 4.53, 0, 0, 0, 0.27)
        b(skin, s * 5.64, 3.1, z, 1, 3.05, 4.1)
        for (const dz of [-1.32, 1.32]) b(black, s * 5.8, 3.1, z + dz, 0.88, 3.21, 0.24)
      }
      jet(s * 3.19, 3.3, 10.8, 1.58)
      b(black, s * 2, 2.9, -10.46, 1.19, 1.6, 1.2)
      g(white, s * 2, 3.2, -11.07, 0.8, 0.41, 0.04)
    }
    for (const z of [-4.4, 5.1]) {
      b(black, 3, 8, z, 0.97, 3.2, 1)
      b(skin, 4.27, 9.65, z, 7.5, 0.86, 1)
      m.beam(gray, [2, 7, z], [7.87, 9.45, z], 0.17)
      b(black, 7.62, 7.83, z, 0.21, 3.5, 0.21)
      b(gray, 7.62, 6.15, z, 1.05, 0.58, 1)
    }
    for (let i = 0; i < 3; i++) m.tube(i === 1 ? gray : white, -2 + i, 7.18, 0.85, 0.5, 11, half)
  } else if (id === 5) {
    // Lenticular research saucer with an illuminated equatorial ring.
    m.tube(dark, 0, 3.04, 0, 8.9, 4.1, 0, 0, 13.8, 64)
    m.tube(skin, 0, 5.76, 0, 13.94, 1.8, 0, 0, 10.8, 64)
    m.ring(c, 0, 4.93, 0, 13.83, 0.115, half, true)
    m.ring(gray, 0, 6.65, 0, 10.71, 0.19, half)
    m.ball(cabin, 0, 6.56, 0, 7.8, 3.89, 7.8)
    for (let j = 0; j < 24; j++) {
      const a = (j * Math.PI) / 12
      const radial = (r: number) => [Math.sin(a) * r, Math.cos(a) * r]
      const [x, z] = radial(10)
      b(j % 3 ? gray : dark, x, 6.68, z, 0.36, 0.13, 4, 0, a)
      const [u, v] = radial(13.77)
      b(j % 3 ? plasma : blue, u, 5.35, v, 2.5, 0.17, 0.12, 0, a, 0, 0, true)
      if (j % 3 === 0) m.beam(white, [x * 0.77, 6.7, z * 0.77], [x * 0.3, 10.21, z * 0.3], 0.13)
    }
    m.tube(white, 0, 10.23, 0, 3.38, 0.55, 0, 0, 2.64, 32)
    bridge(5.26, -12.6, 2.7)
    for (const s of sides) jet(s * 4, 3.66, 13.56, 1.44)
  } else if (id === 6) {
    // Long split bow, red armour plates, swept stabilisers and twin railguns.
    m.put(
      hull([
        [-18, 4.1, 3.9, 1.9],
        [-10, 4.35, 7.6, 3.05],
        [17.3, 4.35, 7.6, 3.05],
      ]),
      skin,
      0,
      0,
      0,
    )
    for (const s of sides) {
      const x = s * 8.85
      m.put(
        hull([
          [-21, 3.3, 1.22, 1.3],
          [-9, 3.7, 2.54, 2.6],
          [14, 4.34, 3.7, 3.5],
          [19, 4, 3, 3],
        ]),
        dark,
        x,
        0,
        0,
      )
      m.put(
        foil(
          [
            [0, -8],
            [s * 6, 16],
            [0, 13],
          ],
          1,
        ),
        skin,
        x,
        4,
        0,
        half,
      )
      b(c, x, 6.52, -5, 1.44, 0.39, 23, -0.098)
      b(gray, x, 6.52, -5, 2.17, 0.22, 23, -0.098)
      b(black, s * 2.38, 7.58, 3, 2.12, 0.49, 19, 0, 0, 0, 0.19)
      for (let j = 0; j < 14; j++)
        b(j % 5 === 0 ? c : gray, s * 2.38, 7.92, -5.5 + j * 1.31, 1.88, 0.22, 0.75, 0.24)
      b(dark, s * 2.15, 4.11, -18, 2.86, 1.13, 0.23)
      g(plasma, s * 2.15, 4.13, -18.14, 2.32, 0.19, 0.08)
      for (let i = 0; i < 4; i++) {
        const z = -16 + i * 1.6
        b(gray, x, 5.11, z, 2.06, 0.34, 0.45)
        g(red, x, 5.37, z, 1.57, 0.07, 0.21)
      }
      for (let i = 0; i < 6; i++)
        b(i === 3 ? c : skin, x, 7.3, 3 + i * 2.52, 6, 0.76, 2.29, -0.16, 0, 0, 0.18)
      b(dark, s * 10, 9.3, 12, 1, 7, 5, -0.48, 0, -s * 0.27)
      b(c, s * 10.83, 12, 10.56, 1.08, 0.68, 5.14, -0.48, 0, -s * 0.27)
      jet(x, 4.15, 20.92, 2.72)
      jet(s * 4.16, 4.65, 19.93, 1.67)
      for (const dx of [-0.45, 0.45]) {
        m.tube(black, x + dx, 5.18, -16, 0.38, 9.9, half)
        m.ring(plasma, x + dx, 5.18, -20.98, 0.29, 0.06, 0, true)
      }
      for (let j = 0; j < 8; j++) g(c, s * 4.6, 7.44, -7 + j * 2.8, 1.5, 0.09, 0.27)
    }
    b(dark, 0, 7.5, 11, 2.36, 1.42, 6, 0, 0, 0, 0.24)
    m.tube(gray, 0, 8.4, 9.5, 1.52, 0.57)
    m.tube(dark, 0, 9.1, 9.5, 1.24, 1.07, 0, 0, 0.85)
    m.tube(white, 0, 10.92, 9.5, 0.13, 3.3)
    m.ball(red, 0, 12.61, 9.5, 0.21, 0.21, 0.21, true)
    bridge(7.65, -12, 4.66)
  } else if (id === leviathan) {
    // Armoured spine between two swept engine carriers. The gold vanes
    // frame the exposed cooling loops, with a recessed city of windows below.
    const navy = 0x243550,
      ivory = 0xe9e4d9
    m.put(
      hull([
        [-L, 10, 5, 2],
        [-75, 11, 16, 7],
        [-50, 12, 21, 10],
        [48, 12, 22, 10],
        [81, 10, 15, 8],
        [87, 7, 6, 6],
      ]),
      navy,
      0,
      0,
      0,
    )
    m.put(
      hull([
        [-84, 13, 7, 1],
        [-62, 19, 15, 3],
        [-24, 20, 19, 4],
        [23, 20, 17, 4],
        [65, 17, 12, 3],
      ]),
      ivory,
      0,
      0,
      0,
    )
    m.put(
      hull([
        [-71, 20, 4, 1],
        [-38, 25, 9, 3],
        [12, 25, 9, 3],
        [36, 22, 7, 2],
      ]),
      navy,
      0,
      0,
      0,
    )
    bridge(25, -51, 10)
    bridge(28, -32, 7.8)
    for (const s of sides) {
      // Swept pylons and twin outboard nacelles, with a gap ahead of the wing.
      m.put(
        foil(
          [
            [s * 15, -49],
            [s * 48, 11],
            [s * 49, 63],
            [s * 16, 51],
          ],
          6,
        ),
        gray,
        0,
        11,
        0,
        half,
      )
      m.put(
        foil(
          [
            [s * 16, -47],
            [s * 48, 12],
            [s * 47, 21],
            [s * 16, -31],
          ],
          1.3,
        ),
        c,
        0,
        14,
        0,
        half,
      )
      m.put(
        hull([
          [-23, 12, 2, 2],
          [6, 12, 8, 7],
          [48, 12, 9, 10],
          [70, 12, 8.5, 9],
        ]),
        navy,
        s * 44,
        0,
        0,
      )
      m.put(
        hull([
          [-21, 14, 1, 1],
          [16, 19, 7, 3],
          [52, 21, 8, 3],
          [65, 19, 7, 2],
        ]),
        ivory,
        s * 44,
        0,
        0,
      )
      m.put(
        foil(
          [
            [18, 20],
            [57, 33],
            [64, 32],
            [58, 21],
          ],
          1.9,
        ),
        navy,
        s * 44,
        0,
        0,
        0,
        -half,
      )
      m.beam(c, [s * 44, 20, 16], [s * 44, 32, 56], 0.42)
      for (let j = 0; j < 7; j++) {
        const z = -44 + j * 15
        b(j % 3 ? ivory : c, s * 19, 16, z, 5.2, 7.4, 13.6, 0, 0, 0, 0.7)
        b(black, s * 21.7, 14, z, 0.34, 2.5, 12.9)
        for (let k = -3; k <= 3; k++) g(k % 3 ? blue : c, s * 21.93, 14, z + k * 1.7, 0.2, 0.82, 1.15)
        b(navy, s * 11, 23.4, z - 5, 5.5, 1, 1.1)
        if (j >= 3) {
          b(navy, s * 29, 14, z + 4, 14, 4, 12)
          for (let k = -2; k <= 2; k++) g(blue, s * 29, 16.04, z + 4 + 2 * k, 9, 0.14, 0.6)
        }
      }
      for (let j = 0; j < 6; j++) {
        const z = 18 + j * 8
        b(j % 3 === 0 ? c : gray, s * 44, 22.6, z, 14, 0.8, 2)
        g(blue, s * 52.98, 12, z, 0.14, 1, 5)
        b(dark, s * 10, 26, -23 + j * 6, 3.2, 4, 4.6)
      }
      for (const x of [7, 14]) m.beam(c, [s * x, 17, -74], [s * x, 23, -47], 0.56)
      for (let j = 0; j < 6; j++) g(blue, s * (2 + j * 2), 12, -79, 0.8, 1, 1)
      jet(s * 44, 12, 82, 9)
      jet(s * 23, 10, 79, 7.3)
      jet(s * 10, 9, 87, 5.6)
      m.tube(gray, s * 21, 6, -48, 2, 8)
      m.tube(gray, s * 21, 6, 48, 2, 8)
    }
    for (const z of [-16, 3, 22]) {
      m.tube(dark, 0, 27, z, 7, 2, 0, 0, 6, 32)
      m.ball(cabin, 0, 28, z, 5.6, 3.6, 5.6)
      m.ring(blue, 0, 28.4, z, 5.7, 0.22, half, true)
      for (const s of sides) m.beam(c, [s * 5.5, 28, z], [0, 31.7, z], 0.21)
    }
    // Bow sensors and lateral radiators remain visible from the concourse.
    for (const s of sides) {
      m.beam(c, [s * 5, 9, -88], [s * 16, 10, -75], 0.22, true)
      for (let j = 0; j < 8; j++) {
        const x = s * (5 + j * 1.44),
          z = -88 + j * 1.72
        b(black, x, 11, z, 1.8, 2.42, 0.63, 0, -s * 0.84)
        g(blue, x, 11, z - 0.4, 1.6, 0.57, 0.54)
      }
      for (let j = 0; j < 9; j++) {
        const z = -41 + j * 11
        b(gray, s * 20.9, 9, z, 0.58, 5.1, 9.8)
        b(black, s * 21.3, 9, z, 0.39, 3.6, 8.7)
        for (let k = -2; k <= 2; k++) b(k === 0 ? c : gray, s * 21.56, 9, z + k * 1.65, 0.43, 3, 0.42, 0.19)
      }
      b(gray, s * 9, 6.4, 82, 8, 6, 2.1)
      for (const z of [-46, 47]) {
        b(navy, s * 21, 6, z, 6.2, 6, 10, 0, 0, 0, 1)
        g(c, s * 21, 3, z, 5.6, 0.18, 9)
      }
    }
    b(navy, 0, 5, 83, 8, 8, 7)
  } else {
    // Deep-space ark, terraced bow, conservatory domes and container outriggers.
    m.put(
      hull([
        [-28, 5.2, 5, 1.5],
        [-21, 5.6, 10.9, 4.35],
        [24, 5.6, 10.9, 4.35],
      ]),
      skin,
      0,
      0,
      0,
    )
    b(dark, 0, 10.16, -1, 16, 0.69, 42, 0, 0, 0, 0.33)
    for (const z of [-11, 3, 17]) {
      m.tube(gray, 0, 10.48, z, 6.31, 0.77, 0, 0, 6.2, 32)
      m.ball(0x216657, 0, 10.64, z, 5.8, 3.8, 5.8)
      for (let j = 0; j < 8; j++) {
        const a = (j * Math.PI) / 4
        m.beam(
          white,
          [Math.sin(a) * 6, 10.83, z + Math.cos(a) * 6],
          [Math.sin(a) * 2, 14.45, z + Math.cos(a) * 2],
          0.15,
        )
      }
      m.ring(c, 0, 10.87, z, 6, 0.12, half, true)
      m.tube(white, 0, 14.47, z, 2.23, 0.42, 0, 0, 1.76, 24)
      m.ring(c, 0, 14.66, z, 1.64, 0.075, half, true)
    }
    for (const s of sides) {
      for (let j = 0; j < 6; j++) {
        const z = -16 + j * 6.5
        b(dark, s * 12.33, 5.1, z, 5.5, 7.71, 6.13, 0, 0, 0, 0.5)
        for (let k = 0; k < 2; k++) {
          b((j + k) % 3 ? skin : 0x64834f, s * 13.4, 3.5 + k * 3.19, z, 4.4, 3, 5.83, 0, 0, 0, 0.26)
          for (let t = 0; t < 5; t++)
            g(plasma, s * 15.625, 3.72 + k * 3.19, z - 1.84 + t * 0.91, 0.07, 0.48, 0.53)
        }
        b(gray, s * 10, 9.71, z, 2.52, 1.13, 6, 0, 0, 0, 0.16)
      }
      jet(s * 11.6, 5.74, 27.8, 4.2)
      jet(s * 5, 4.64, 27, 2.27)
      b(0x64834f, s * 6.46, 7.83, -22.41, 2.33, 2.21, 6.26, -0.37)
      b(dark, s * 2.61, 5.4, -28.1, 4.26, 1.14, 0.28)
      for (let j = 0; j < 4; j++) g(plasma, s * (1.04 + j * 0.91), 5.51, -28.26, 0.62, 0.39, 0.07)
      for (let j = 0; j < 7; j++) {
        const z = -19.1 + j * 6.5
        b(gray, s * 13.27, 5.35, z, 5.07, 7.23, 0.21)
        b(dark, s * 15.81, 5.41, z, 0.14, 6.13, 0.26)
      }
      for (const t of sides) {
        b(dark, s * 12.95, 5.46 + t * 2.26, -19.36, 4.69, 1.41, 0.37)
        for (let j = 0; j < 5; j++)
          b(gray, s * (11.4 + j * 0.78), 5.46 + t * 2.26, -19.61, 0.47, 0.91, 0.22, 0, 0.21)
      }
      m.beam(gray, [s * 4.3, 4.2, -27.85], [s * 10.45, 4.2, -20.79], 0.33)
      m.beam(c, [s * 4.3, 4.72, -27.85], [s * 10.45, 4.72, -20.79], 0.086, true)
    }
    bridge(9.3, -23.21, 6.24)
  }
  // Aft airlock and boarding lights.
  b(dark, 0, 3.1, L - 2.38, 4.16, 4.7, 4.52, 0, 0, 0, 0.3)
  b(gray, 0, 2.55, L - 0.1, 3.21, 3.89, 0.32)
  b(black, 0, 2.57, L + 0.11, 2.62, 3.54, 0.15)
  g(c, 0, 4.22, L + 0.21, 2.74, 0.15, 0.08)
  for (const s of sides) {
    g(c, s * 1.29, 2.6, L + 0.21, 0.09, 3.36, 0.08)
  }
  const obj = m.done()
  obj.userData.nozzles = nozzles
  if (parked) landingEquipment(obj, id, c)
  obj.name = ships[id][0]
  if (parked) nameplate(obj, obj.name, c, 3.63, 0.54, 4.98, L + 0.2, false)
  return obj
}
export function shuttle(id = 0, mode: 'land' | 'flight' | 'wreck' = 'land') {
  if (id >= 4) return capitalShip(id, mode === 'land')
  const wreck = mode === 'wreck',
    scout = id === 1,
    cargo = id === 2,
    armored = id === 3
  const paint = wreck ? 0x524e4a : [white, orange, 0x738698, 0x374354][id]
  const stripe = wreck ? 0x7e4427 : [orange, white, 0xffb232, 0xca4241][id]
  const plasma = wreck ? black : armored ? 0xff624a : blue
  const nose = scout ? -7.67 : armored ? -7.04 : cargo ? -5.95 : -6.45
  const m = new Parts(),
    b = m.box.bind(m),
    t = m.tube.bind(m)
  b(dark, 0, 1.95, 0, 3.9, 2.45, 9, 0, 0, 0, 0.62)
  b(paint, 0, 2.4, -0.55, 4.1, 2.2, 7.2, 0, 0, 0, 0.58)
  m.put(
    hull([
      [nose, 1.55, scout ? 0.39 : 1.06, 0.33],
      [-5.1, 1.76, 1.66, 0.68],
      [-3, 1.83, 2, 1],
    ]),
    paint,
    0,
    0,
    0,
  )
  m.put(
    hull([
      [-5.92, 2.15, 1.03, 0.24],
      [-4.04, 2.81, 1.66, 0.74],
      [-2.45, 2.87, 1.68, 0.8],
    ]),
    wreck ? black : 0x153349,
    0,
    0,
    0,
  )
  b(paint, 0, 3.64, -2.99, 3.11, 0.17, 1.93, 0.06, 0, 0, 0.08)
  for (const x of [-1, 0, 1]) m.beam(dark, [x * 0.88, 2.4, -5.94], [x * 1.33, 3.6, -4.01], 0.073)
  m.beam(gray, [-0.91, 2.41, -5.94], [0.91, 2.41, -5.94], 0.058)
  b(black, 0, 1.55, nose - 0.02, scout ? 0.51 : 1.43, 0.24, 0.08)
  m.glow(plasma, 0, 1.55, nose - 0.069, scout ? 0.33 : 0.97, 0.053, 0.03)
  b(dark, 0, 3.19, 4.4, 2.64, 0.52, 0.42)
  b(stripe, 0, 3.49, 4.4, 2.67, 0.08, 0.42)
  b(gray, 0, 3.54, 0.47, 1.1, 0.16, 3.7, 0, 0, 0, 0.056)
  b(dark, 0, 3.64, 0.29, 0.72, 0.07, 2.87)
  for (let j = 0; j < 9; j++) b(j === 0 ? stripe : gray, 0, 3.71, -0.81 + j * 0.28, 0.56, 0.11, 0.14, 0.41)
  b(black, 0, 1.8, 4.49, 2.35, 2.5, 0.2)
  for (let j = -1; j < 2; j++) b(gray, j * 0.58, 1.7, 4.61, 0.55, 2.16, 0.08)
  for (let i of [-1, 1]) {
    m.beam(gray, [i * (scout ? 0.49 : 0.94), 1.44, nose + 0.35], [i * 1.6, 1.33, -4.8], 0.048)
    b(dark, i * 1.54, 1.72, 4.31, 0.52, 2.01, 0.49, 0, 0, 0, 0.09)
    b(gray, i * 1.54, 1.68, 4.58, 0.38, 1.67, 0.08)
    for (let j = 0; j < 4; j++) b(black, i * 1.54, 1.05 + j * 0.17, 4.64, 0.28, 0.08, 0.04)
    m.glow(plasma, i * 1.54, 2.26, 4.65, 0.17, 0.18, 0.06)
    b(black, i * 0.38, 1.39, 4.69, 0.54, 0.12, 0.064)
    for (let j = 0; j < 3; j++)
      b(stripe, i * 0.38 + (j - 1) * 0.14, 1.39, 4.73, 0.051, 0.11, 0.018, 0, 0, -0.41)
    b(stripe, i * 1.1, 1.79, 4.63, 0.15, 2.48, 0.12)
    m.glow(plasma, i * 0.63, 2.9, 4.65, 0.72, 0.08, 0.08)
    m.beam(stripe, [i * 1.05, 2.08, -5.94], [i * 1.78, 2.38, -3.27], 0.071)
    m.beam(gray, [i * 1.34, 2.53, -5.11], [i * 1.69, 3.39, -3.99], 0.069)
    m.glow(wreck ? black : 0xffedca, i * 1.51, 1.76, -5.35, 0.16, 0.14, 0.32)
    const tip = scout ? 6.27 : armored ? 5.93 : 5.35
    const sweep = scout ? 2.7 : armored ? -1.02 : 0.47
    if (!wreck || i === -1) {
      const wing = [
        [1.7, -3.4],
        [tip, sweep],
        [tip, sweep + 1.1],
        [4.12, 3.18],
        [1.7, 3.58],
      ]
      m.put(
        foil(
          wing.map(([x, z]) => [x * i, z]),
          0.24,
        ),
        paint,
        0,
        2.11,
        0,
        Math.PI / 2,
      )
      m.put(
        foil(
          [
            [i * (tip - 0.47), sweep - 0.19],
            [i * tip, sweep],
            [i * tip, sweep + 1.1],
            [i * (tip - 0.47), sweep + 1.08],
          ],
          0.075,
        ),
        stripe,
        0,
        2.28,
        0,
        Math.PI / 2,
      )
      if (!wreck) m.glow(i < 0 ? red : 0x6dffc6, i * tip, 2.15, sweep + 0.41, 0.13, 0.11, 0.45)
      const finX = cargo ? 1.66 : 4.12
      const finHeight = scout ? 1.55 : armored ? 2.97 : 2.41
      m.put(
        foil(
          [
            [1.4, 0],
            [0.2, finHeight],
            [-0.72, finHeight],
            [-1.18, 0],
          ],
          0.17,
        ),
        dark,
        i * finX,
        2.24,
        2.18,
        0,
        Math.PI / 2,
        -i * 0.17,
      )
      m.put(
        foil(
          [
            [0.31, finHeight - 0.34],
            [0.2, finHeight],
            [-0.72, finHeight],
            [-0.81, finHeight - 0.34],
          ],
          0.2,
        ),
        stripe,
        i * finX,
        2.24,
        2.18,
        0,
        Math.PI / 2,
        -i * 0.17,
      )
    }
    if (cargo) {
      b(dark, i * 4.12, 2.12, 0.25, 1.59, 2.1, 5.34, 0, 0, 0, 0.16)
      for (let j = -1; j <= 1; j++) {
        const z = 0.25 + j * 1.73
        b(stripe, i * 4.17, 2.22, z, 1.64, 2.02, 1.58)
        for (const t of [-1, 1]) b(dark, i * 4.17, 3.25, z + t * 0.67, 1.69, 0.083, 0.12)
        for (let k = -2; k <= 2; k++) b(0xb46d21, i * 5.01, 2.2, z + 0.24 * k, 0.056, 1.67, 0.105)
        b(white, i * 5.055, 2.74, z, 0.02, 0.21, 0.82)
      }
    } else if (armored) {
      t(black, i * 4.32, 2, -1.15, 0.29, 4.94, Math.PI / 2)
      t(gray, i * 4.32, 2, -4.05, 0.15, 1.63, Math.PI / 2)
      t(stripe, i * 4.32, 2, -4.93, 0.21, 0.47, Math.PI / 2)
      for (let j = 0; j < 4; j++) b(gray, i * 2.61, 3.34, -1.47 + j * 1.06, 1.13, 0.2, 0.81, -0.18)
    } else if (scout) {
      t(gray, i * 1.06, 1.73, -6.38, 0.048, 3.11, Math.PI / 2)
      t(white, i * 1.06, 1.73, -7.79, 0.11, 0.46, Math.PI / 2)
    }
    // Recessed compressor faces and segmented inlet lips.
    const ex = i * 2.61
    m.ring(gray, ex, 2.33, -3.16, 0.89, 0.144)
    m.ring(plasma, ex, 2.33, -3.2, 0.73, 0.029, 0, !wreck)
    t(black, ex, 2.33, -3.2, 0.71, 0.07, Math.PI / 2, 0, 0.71, 24)
    for (let j = 0; j < 16; j++) {
      const a = (j * Math.PI) / 8
      b(gray, ex + Math.sin(a) * 0.44, 2.33 + Math.cos(a) * 0.44, -3.27, 0.107, 0.49, 0.058, 0, 0, -a + 0.41)
    }
    t(gray, ex, 2.33, -3.4, 0.086, 0.35, Math.PI / 2, 0, 0.28)
    m.beam(gray, [ex + i * 1.01, 2.56, -2.51], [ex + i * 1.01, 2.56, 2.72], 0.053)
    for (let j = 0; j < 4; j++) {
      b(dark, ex + i * 0.98, 2.54, -1.9 + j * 1.24, 0.16, 0.3, 0.21)
      b(stripe, ex + i * 1.07, 2.54, -1.9 + j * 1.24, 0.037, 0.23, 0.12)
    }
    t(black, i * 2.61, 2.33, 0.4, 0.91, 7.25, Math.PI / 2, 0, 1)
    for (let j = 0; j < 5; j++)
      t(j === 3 ? stripe : paint, i * 2.61, 2.33, -2.35 + j * 1.24, 1.035, 1.17, Math.PI / 2)
    for (let j = 0; j < 6; j++) t(gray, i * 2.61, 2.33, 3.35 + j * 0.13, 1.01, 0.053, Math.PI / 2)
    t(black, i * 2.61, 2.33, 4.1, 0.86, 0.33, Math.PI / 2, 0, 0.73)
    for (let j = 0; j < 22; j++) {
      const a = (j * Math.PI) / 11
      b(gray, i * 2.61 + Math.sin(a) * 0.82, 2.33 + Math.cos(a) * 0.82, 4.15, 0.18, 0.16, 0.29, 0, 0, -a)
    }
    t(gray, i * 2.61, 2.33, 4.32, 0.31, 0.04, Math.PI / 2)
    t(black, i * 2.61, 2.33, 4.35, 0.25, 0.04, Math.PI / 2)
    t(plasma, i * 2.61, 2.33, 4.38, 0.13, 0.04, Math.PI / 2, 0, 0.13, 16, true)
    b(black, i * 0.57, 1.94, 4.664, 0.48, 0.52, 0.054)
    b(0x415766, i * 0.57, 1.93, 4.694, 0.39, 0.4, 0.04)
    for (let j = 0; j < 3; j++) b(black, i * 0.58, 1.1 + j * 0.11, 4.65, 0.51, 0.056, 0.046)
    if (!wreck) m.glow(0xffdb9a, i * 0.92, 0.72, 4.68, 0.09, 0.48, 0.09)
    t(plasma, i * 2.61, 2.33, 4.27, 0.65, 0.04, Math.PI / 2, 0, 0.65, 20, true)
    t(dark, i * 2.61, 2.33, 4.3, 0.53, 0.04, Math.PI / 2)
    for (let j = 0; j < 9; j++) b(gray, i * 1.2, 3.51, -1 + j * 0.39, 0.86, 0.1, 0.28)
  }
  const obj = m.done()
  obj.name = ships[id][0]
  obj.userData.nozzles = [
    [-2.61, 2.33, 4.4, 0.64],
    [2.61, 2.33, 4.4, 0.64],
  ]
  if (mode === 'land') landingEquipment(obj, id, stripe)
  if (mode === 'land') nameplate(obj, obj.name, stripe, 2.51, 0.37, 3.22, 4.622, false)
  return obj
}
export function drone(type: string, accent: number) {
  const m = new Parts(),
    b = m.box.bind(m)
  if (type === 'drone' || type === 'boss') {
    m.ball(dark, 0, 0, 0, 0.74, 0.58, 0.61)
    m.ball(red, 0, 0.02, 0.52, 0.26, 0.22, 0.18, true)
    for (let i of [-1, 1]) {
      b(white, i * 0.65, 0.05, 0, 0.43, 0.92, 0.81, 0, 0.1, -i * 0.38, 0.12)
      b(gray, i * 0.76, -0.3, 0, 0.33, 0.29, 1.62)
      m.glow(red, i * 0.76, -0.3, 0.82, 0.14, 0.12, 0.06)
      if (type === 'boss')
        for (let j = 0; j < 3; j++)
          b(accent, i * (1 + j * 0.2), 0.65 - j * 0.5, 0, 0.12, 1.3, 0.4, 0, 0, -i * 0.33)
    }
  }
  return m.done()
}
export function weaponModel(id: number, mods: readonly string[], gloves = false, tint?: number) {
  return gun(
    id,
    mods.includes(id + 's'),
    mods.includes(id + 'm'),
    false,
    gloves,
    mods.includes(id + 'g'),
    tint,
  )
}

export function gun(
  id: number,
  scope: boolean,
  ext: boolean,
  tool: boolean,
  gloves = true,
  grip = false,
  tint?: number,
) {
  const m = new Parts(),
    b = m.box.bind(m),
    t = m.tube.bind(m)
  const l = tool ? 0.28 : [0.29, 0.44, 0.58, 0.54, 0.76, 0.48, 0.56][id],
    c = tint ?? (tool ? orange : [0xb9b8ae, gray, white, orange, 0x838677, blue, 0xbe78ff][id])
  // Local space in metres, muzzle along -Z
  b(dark, 0, -0.085, 0.004, 0.066, 0.19, 0.085, -0.22, 0, 0, 0.014)
  b(black, 0, -0.012, -0.09, 0.076, 0.067, 0.29, 0, 0, 0, 0.009)
  b(c, 0, 0.029, -l * 0.36, 0.083, 0.071, l * 0.83, 0, 0, 0, 0.011)
  b(dark, 0, 0.033, -l * 0.36, 0.084, 0.016, l * 0.75)
  b(black, 0, 0.023, 0.066, 0.082, 0.084, 0.03, 0, 0, 0, 0.009)
  b(gray, 0, 0.026, 0.08, 0.068, 0.067, 0.007, 0, 0, 0, 0.004)
  b(black, 0, 0.03, 0.084, 0.058, 0.033, 0.004)
  for (const i of [-1, 1]) {
    t(black, i * 0.024, 0.003, 0.085, 0.004, 0.004, Math.PI / 2)
    t(gray, i * 0.024, 0.003, 0.088, 0.002, 0.002, Math.PI / 2)
    b(black, i * 0.042, 0.04, -0.128, 0.004, 0.025, 0.053)
    for (let j = 0; j < 4; j++) b(gray, i * 0.044, 0.039, -0.109 - 0.012 * j, 0.004, 0.017, 0.004, 0.3)
  }
  for (let j = 0; j < 5; j++) b(dark, 0, 0.066, -0.068 - 0.019 * j, 0.045, 0.003, 0.01)
  b(black, 0, 0.067, -0.014, 0.058, 0.005, 0.05)
  m.glow(orange, 0, 0.07, -0.014, 0.011, 0.001, 0.034)
  for (let j = 0; j < 6; j++) m.glow(blue, -0.021 + j * 0.0084, 0.03, 0.087, 0.005, 0.009, 0.002)
  for (let i of [-1, 1]) {
    for (let j = 0; j < 6; j++) b(gray, i * 0.042, 0.031, 0.037 - j * 0.012, 0.008, 0.052, 0.006, 0.22)
    b(orange, i * 0.043, 0.036, -0.078, 0.006, 0.057, 0.019)
    b(black, i * 0.026, 0.078, 0.033, 0.016, 0.027, 0.032)
    m.glow(blue, i * 0.026, 0.081, 0.05, 0.008, 0.007, 0.002)
  }
  t(black, 0, 0.023, -l * 0.83, 0.031, l * 0.34, Math.PI / 2)
  t(gray, 0, 0.023, -l, 0.038, 0.058, Math.PI / 2)
  t(black, 0, 0.023, -l - 0.03, 0.026, 0.004, Math.PI / 2)
  if (!tool) {
    // Receiver panels, trigger guard and individual silhouettes for the armoury.
    b(black, 0, -0.088, -0.06, 0.027, 0.011, 0.104)
    b(black, 0, -0.059, -0.103, 0.027, 0.066, 0.012)
    b(gray, 0, -0.059, -0.056, 0.017, 0.036, 0.012, 0.29)
    for (const side of [-1, 1]) {
      b(gray, side * 0.039, -0.019, -0.042, 0.006, 0.033, 0.124)
      for (const z of [-0.09, 0]) t(black, side * 0.043, -0.019, z, 0.006, 0.005, 0, Math.PI / 2, 0.006, 6)
      for (let j = 0; j < 4; j++)
        b(0x384450, side * 0.034, -0.086 - j * 0.019, 0.005 + j * 0.004, 0.005, 0.006, 0.064, -0.22)
      for (let j = 0; j < (id === 0 ? 3 : 7); j++) {
        const z = -l * 0.73 + j * (id ? 0.025 : 0.014)
        b(black, side * 0.043, 0.03, z, 0.006, 0.046, id ? 0.016 : 0.007, -0.21)
        if (id >= 5) m.glow(c, side * 0.047, 0.03, z, 0.003, 0.028, 0.006)
      }
    }
    if (id === 3) {
      t(gray, 0, -0.029, -0.391, 0.023, 0.27, Math.PI / 2)
      for (let j = 0; j < 6; j++) b(dark, 0, -0.035, -0.294 - j * 0.02, 0.084, 0.086, 0.014)
    } else if (id === 4) {
      t(black, 0, 0.023, -l - 0.065, 0.045, 0.12, Math.PI / 2)
      for (let j = 0; j < 4; j++) t(gray, 0, 0.023, -l - 0.035 - j * 0.023, 0.046, 0.009, Math.PI / 2)
    } else if (id >= 5) {
      for (let j = 0; j < 4; j++) m.ring(c, 0, 0.023, -l * 0.82 - j * 0.018, 0.042, 0.005, 0, true)
    }
    if (grip) {
      b(0x364952, 0, -0.109, 0.014, 0.086, 0.153, 0.103, -0.22, 0, 0, 0.015)
      for (const side of [-1, 1]) {
        b(orange, side * 0.044, -0.109, 0.015, 0.005, 0.128, 0.077, -0.22)
        for (let i = 0; i < 6; i++)
          b(black, side * 0.048, -0.06 - i * 0.019, 0.004 + i * 0.004, 0.008, 0.01, 0.071, 0.14)
      }
      b(dark, 0, -0.179, 0.035, 0.095, 0.031, 0.119, -0.22)
      b(orange, 0, -0.056, 0.062, 0.086, 0.02, 0.023, -0.22)
    }
  }
  b(dark, 0, 0.075, -l * 0.728, 0.012, 0.023, 0.022)
  m.glow(orange, 0, 0.084, -l * 0.715, 0.007, 0.008, 0.005)
  if (id || tool) {
    b(dark, 0, -0.05, -0.21, 0.09, 0.12, 0.18, 0, 0, 0, 0.018)
    if (!tool) {
      for (const side of [-1, 1]) {
        b(gray, side * 0.045, -0.05, -0.213, 0.007, 0.064, 0.119)
        for (let j = 0; j < 4; j++)
          b(black, side * 0.049, -0.05, -0.257 + j * 0.028, 0.004, 0.049, 0.012, 0.19)
        b(c, side * 0.046, -0.094, -0.214, 0.005, 0.008, 0.11)
      }
      // In first person the stock rests behind the shoulder.
      if (!gloves) {
        const end = [0, 0.223, 0.298, 0.285, 0.345, 0.263, 0.248][id]
        b(black, 0, 0.002, 0.105, 0.067, 0.066, 0.073)
        b(gray, 0, 0.012, (end + 0.1) / 2, 0.044, 0.029, end - 0.1)
        m.beam(dark, [0, -0.019, 0.095], [0, -0.089, end], 0.016)
        b(c, 0, 0.019, end - 0.036, 0.065, 0.045, 0.102, 0, 0, 0, 0.011)
        b(dark, 0, -0.036, end, 0.079, 0.159, 0.053, 0.08, 0, 0, 0.012)
        for (let j = 0; j < 5; j++) b(black, 0, 0.019 - j * 0.027, end + 0.026, 0.081, 0.015, 0.015)
        if (id === 3 || id === 4) b(c, 0, -0.023, end - 0.064, 0.057, 0.063, 0.11, 0.25)
        if (id >= 5) m.glow(c, 0, -0.011, end - 0.089, 0.052, 0.015, 0.112)
      }
    }
    b(black, 0, -0.1, -0.136, 0.057, ext ? 0.28 : 0.17, 0.094, 0.22)
    for (let i = 0; i < 10; i++) b(black, 0, 0.069, -0.05 - i * 0.021, 0.067, 0.012, 0.014)
    if (gloves) {
      b(tint ?? gray, -0.09, -0.19, -0.2, 0.117, 0.17, 0.43, 0.62, -0.41, 0, 0.033)
      b(black, -0.025, -0.085, -0.27, 0.126, 0.11, 0.124, 0, 0, 0.37, 0.03)
    }
  }
  if (ext) {
    const z = id ? -0.165 : 0.045,
      y = id ? -0.244 : -0.235
    b(gray, 0, y + 0.023, z, 0.074, 0.104, 0.096, id ? 0.22 : -0.22, 0, 0, 0.009)
    b(black, 0, y - 0.028, z, 0.089, 0.029, 0.119)
    b(orange, 0, y - 0.018, z, 0.091, 0.009, 0.12)
    for (const side of [-1, 1])
      for (let j = 0; j < 3; j++)
        m.glow(blue, side * 0.039, y + 0.009, z + 0.024 - j * 0.024, 0.005, 0.025, 0.009)
  }
  if (scope || id === 4) {
    b(black, 0, 0.087, -0.05, 0.072, 0.047, 0.11)
    m.put(new T.TorusGeometry(0.042, 0.008, 8, 32), dark, 0, 0.134, -0.04)
    m.glow(red, 0, 0.134, -0.04, 0.004, 0.004, 0.003)
    if (scope) {
      b(gray, 0, 0.101, -0.059, 0.087, 0.022, 0.131)
      for (const side of [-1, 1]) {
        b(dark, side * 0.044, 0.138, -0.055, 0.014, 0.073, 0.065, -0.2)
        b(orange, side * 0.052, 0.129, -0.053, 0.005, 0.021, 0.042, -0.2)
        m.glow(blue, side * 0.044, 0.126, -0.019, 0.009, 0.01, 0.005)
      }
      b(black, 0, 0.178, -0.061, 0.098, 0.015, 0.061)
      m.pane(0, 0.14, -0.059, 0.073, 0.06)
    }
  }
  if (gloves) {
    b(tint ?? gray, 0.028, -0.247, 0.165, 0.14, 0.156, 0.29, -0.54, 0.22, 0, 0.04)
    b(black, 0, -0.13, 0.035, 0.116, 0.125, 0.116, -0.22, 0, 0, 0.029)
    for (let i = 0; i < 4; i++) b(dark, -0.025, -0.08 - i * 0.024, -0.03, 0.087, 0.023, 0.04, 0, 0, 0, 0.007)
  }
  return m.done()
}
