import { streetLights } from './districts.ts'
import { paving } from './paving.ts'
import * as T from 'three'
import { gates, halls } from './citadel.ts'
import { Parts, gray, white, dark, black, orange, red, blue, nameplate } from './models.ts'
import { clad } from './surfaces.ts'
import { completed } from './story.ts'
import type { Theatre } from './theatre.ts'

const concrete = 0x858582,
  iron = 0x44505a,
  oxide = 0xa1432c,
  brass = 0xd49c46
const sides = [-1, 1]

export function fortress(t: Theatre) {
  const w = t.world
  const add = (b: Parts, x = 0, z = 0, y = 0) => {
    const o = clad(b.done(), t.finish)
    o.position.set(x, y, z)
    t.group.add(o)
    return o
  }
  const block = (x: number, z: number, a: number, d: number, h: number) => {
    w.block(x, z, a, d, h, 0)
    if (h >= 4) w.mapStructures.push({ x, z, w: a, d })
  }

  // Buttresses, recessed armour plates and patrol walks share the same footprint
  // as the long collision strips. Reuse each segment between watchtowers.
  const wall = (x: number, z: number, end: number, vertical = false, h = 18) => {
    const length = end - (vertical ? z : x),
      count = Math.ceil(length / 9),
      a = length / count
    block(
      x + (vertical ? 0 : length / 2),
      z + (vertical ? length / 2 : 0),
      vertical ? 5 : length,
      vertical ? length : 5,
      h,
    )
    const b = new Parts()
    b.box(iron, 0, h / 2, 0, a, h, 3.6)
    b.box(black, 0, h - 0.82, 0, a, 0.76, 5.9)
    b.box(concrete, 0, h - 0.23, 0, a, 0.48, 6.2)
    for (const j of sides) {
      b.box(concrete, 0, h * 0.36, j * 1.92, a - 0.15, h * 0.72, 0.42)
      b.box(dark, 0, 1, j * 2.18, a, 2, 0.56)
      b.box(gray, -a * 0.43, h * 0.49, j * 2.15, 0.91, h, 0.76)
      b.box(iron, -a * 0.43, h * 0.34, j * 2.51, 0.56, h * 0.68, 0.24)
      b.box(oxide, 0, h * 0.69, j * 2.16, a - 0.1, 0.8, 0.13)
      b.box(black, 0, h * 0.83, j * 1.84, a * 0.69, 1.36, 0.18)
      for (let k = -2; k <= 2; k++)
        b.box(gray, 0, h * 0.83 + k * 0.25, j * 2, a * 0.62, 0.085, 0.36, 0.17 * j)
      for (let k = 1; k <= 3; k++) b.box(iron, 0, k * h * 0.16, j * 2.14, a, 0.05, 0.07)
      b.box(dark, 0, h + 0.64, j * 2.76, a, 0.14, 0.14)
      b.box(gray, 0, h + 1.12, j * 2.76, a, 0.14, 0.14)
      for (const k of sides) b.box(gray, k * a * 0.25, h + 0.56, j * 2.76, 0.12, 1.2, 0.12)
      b.glow(0xffcd8f, 0, h - 1.26, j * 2.28, 1.63, 0.12, 0.12)
    }
    const panel = clad(b.done(), t.finish)
    for (const mesh of panel.children as T.Mesh[]) {
      const batch = new T.InstancedMesh(mesh.geometry, mesh.material, count)
      batch.castShadow = batch.receiveShadow = mesh.castShadow
      for (let k = 0; k < count; k++) {
        const u = (k + 0.5) * a
        batch.setMatrixAt(
          k,
          new T.Matrix4()
            .makeRotationY(vertical ? -Math.PI / 2 : 0)
            .setPosition(x + (vertical ? 0 : u), 0, z + (vertical ? u : 0)),
        )
      }
      t.group.add(batch)
    }
  }
  for (const x of [-266, -66]) wall(x, -68, 34, true)
  for (const x of [-341, -174]) wall(x, -226, -68, true, 23)
  wall(-341, -226, -174, false, 23)
  const watch = (x: number, z: number, h: number) => {
    block(x, z, 10, 10, h)
    const b = new Parts()
    b.box(iron, 0, h * 0.5, 0, 9, h, 9)
    for (const j of sides) {
      for (const k of sides) {
        b.box(concrete, j * 4.35, h * 0.48, k * 4.35, 1.35, h * 0.96, 1.35)
        b.box(oxide, j * 4.35, h * 0.72, k * 4.35, 1.42, 4, 1.42)
        b.box(black, j * 4.35, h * 0.35, k * 4.35, 1.43, 2, 1.43)
      }
      for (let i = 0; i < 6; i++) b.box(gray, 0, h * 0.23 + i * 0.8, j * 4.52, 5.5, 0.35, 0.46)
      b.box(black, 0, h - 2, j * 5.34, 10, 2, 0.29)
      for (let i = -3; i <= 3; i++)
        b.glow(i % 3 ? 0xffc68c : 0x8b5942, i * 1.39, h - 2, j * 5.5, 1.19, 0.74, 0.06)
      b.tube(black, j * 3, h + 2, 0, 0.09, 6)
      b.glow(red, j * 3, h + 5, 0, 0.26, 0.34, 0.26)
    }
    for (const y of [h - 3.6, h - 0.55]) b.box(gray, 0, y, 0, 11.7, 1, 11.7)
    b.box(dark, 0, h - 2.2, 0, 10.7, 2.7, 10.7)
    b.tube(gray, 0, h + 0.54, 0, 3, 1.1, 0, 0, 2.55)
    b.box(iron, 0, h + 1.8, 0, 4.7, 1.76, 3.4, 0, 0, 0, 0.35)
    for (const sign of sides) {
      b.box(black, 0, h * 0.56, sign * 4.53, 6.4, h * 0.23, 0.22)
      b.box(oxide, 0, h * 0.56, sign * 4.68, 5.6, h * 0.22, 0.17)
      for (const j of sides) {
        b.box(white, j * 0.74, h * 0.57, sign * 4.8, 0.45, 3.5, 0.13, 0, 0, j * 0.47)
        b.box(iron, j * 2.25, h * 0.34, sign * 4.74, 0.32, h * 0.64, 0.24)
        b.tube(gray, j * 3.28, h * 0.36, sign * 4.61, 0.17, h * 0.72)
        for (const y of [2.8, 4.4, 12, 15]) b.tube(black, j * 3.28, y, sign * 4.61, 0.22, 0.23)
      }
      b.glow(0xffd48d, 0, 4, sign * 4.57, 2, 0.14, 0.17)
      b.box(gray, 0, 4.22, sign * 4.75, 3, 0.25, 0.74)
    }
    add(b, x, z)
    const barrels = new Parts()
    for (const j of sides) {
      barrels.tube(black, j * 1.15, 0, 3.6, 0.27, 6, Math.PI / 2)
      barrels.tube(gray, j * 1.15, 0, 5.8, 0.39, 1.32, Math.PI / 2)
    }
    const gun = add(barrels, x, z, h + 1.78)
    t.visuals.push((s) => (gun.rotation.x = completed(s, 'guns') ? 0.21 : -0.18))
  }
  for (const [x, z, h] of [
    [-266, 34, 30],
    [-66, 34, 32],
    [-66, -68, 28],
    [-266, -68, 34],
    [-174, -68, 36],
    [-341, -68, 32],
    [-341, -150, 37],
    [-174, -150, 40],
    [-341, -226, 43],
    [-174, -226, 42],
    [-111, 34, 26],
    [-266, -21, 26],
    [-66, -18, 24],
    [-341, -110, 25],
    [-341, -201, 31],
    [-302, -150, 27],
  ])
    watch(x, z, h)
  for (const [i, [x, z, id, label]] of gates.entries()) {
    const h = 18 + i * 3
    wall(i ? -341 : -266, z, x - 8, false, h)
    wall(x + 8, z, i === 2 ? -174 : -66, false, h)
    for (const j of sides) watch(x + 13 * j, z, h + 12)
    const arch = new Parts()
    arch.box(iron, 0, h * 0.5 + 5.5, 0, 17, h - 11, 6)
    for (const j of sides) {
      arch.box(black, 0, 11.4, j * 3, 17, 0.82, 0.9)
      arch.box(oxide, 0, 12.23, j * 3, 17, 0.68, 0.38)
      arch.box(gray, j * 7.76, 5.5, 0, 0.54, 11, 6.4)
      for (let k = 0; k < 8; k++)
        arch.box(brass, j * 7.76, 0.86 + 1.25 * k, 3.23, 0.64, 0.48, 0.1, 0, 0, j * 0.44)
      arch.glow(white, 0, 10.94, j * 2.51, 10, 0.1, 0.29)
    }
    nameplate(add(arch, x, z), label, orange, 12.6, 2.15, 14.3, 3.3)
    const seal = new Parts()
    for (const j of sides) {
      seal.box(dark, j * 4, 5.5, 0, 7.95, 11, 1.7)
      for (let k = 0; k < 5; k++) {
        seal.box(iron, j * 4, 1.1 + k * 2.2, 0, 7.52, 1.85, 1.92)
        seal.box(gray, j * 4, 1.12 + k * 2.2, 0, 6.85, 0.21, 2.05)
      }
      seal.glow(red, j * 0.4, 5.53, 0, 0.13, 10.5, 2.16)
    }
    t.show(clad(seal.done(), t.finish), x, z, (s) => !completed(s, id))
    w.block(x, z, 16, 2, 11)
    const slab = w.blocks.at(-1)!
    t.visuals.push((s) => (slab.h = completed(s, id) ? -100 : 11))
    t.flag(x + 6, z + 6, id)
  }
  for (const [id, [x, z, label, a, d, h]] of Object.entries(halls)) {
    t.structure(label, x, z, '', a, d, h, red)
    t.flag(x + 5, z + d / 2 + 2, id)
    w.mapStructures.push({ x, z, w: a, d })
    const interior = new Parts()
    for (const j of sides) {
      const u = j * (a / 2 - 2.35)
      for (let k = -2; k <= 2; k++) {
        const v = d * k * 0.15
        if (id === 'copy' || id === 'supply') {
          interior.tube(id === 'copy' ? gray : oxide, u, 2.2, v, 1.14, 4.4)
          for (const y of [0.37, 3.7, 4.4]) interior.tube(black, u, y, v, 1.2, 0.17)
          interior.tube(gray, u, 5.24, v, 0.25, 1.7)
          interior.tube(gray, u, 6.1, 0, 0.36, d * 0.72, Math.PI / 2)
        } else {
          interior.box(black, u, 1.8, v, 2, 3.6, 2.1)
          for (let r = 0; r < 8; r++) {
            interior.box(iron, u, 0.33 + r * 0.4, v, 2.12, 0.32, 2)
            interior.glow(r % 3 ? blue : orange, u - j * 1.08, 0.33 + r * 0.4, v + 0.61, 0.06, 0.08, 0.32)
          }
        }
        w.block(x + u, z + v, 2.3, 2.3, 4)
      }
    }
    add(interior, x, z)
  }
  t.service('oxygen', 'Luftverteiler', -241, -12, (s) => completed(s, 'supply'))
  const plant = new Parts()
  for (const [x, z, h] of [
    [-310, -93, 35],
    [-323, -93, 48],
    [-310, -79, 27],
    [-282, -184, 42],
    [-301, -184, 31],
    [-321, -184, 53],
    [-253, -53, 20],
    [-244, -53, 20],
    [-235, -53, 20],
  ]) {
    plant.tube(iron, x, h / 2, z, 5, h, 0, 0, 3.9, 20)
    block(x, z, 9, 9, h)
    for (let y = 3; y < h; y += 5)
      plant.tube(y > h - 6 ? oxide : gray, x, y, z, 5.35 - y / h, 0.79, 0, 0, 5.35 - y / h, 20)
    plant.tube(dark, x, h, z, 4.53, 1)
    plant.tube(orange, x, h + 0.51, z, 3.7, 0.12, 0, 0, 3.7, 20, true)
    for (const j of sides) plant.tube(gray, x + 4.7 * j, h * 0.43, z, 0.35, h * 0.86)
  }
  for (const [x, z, a] of [
    [-282, -86, 70],
    [-299, -168, 67],
    [-145, -54, 139],
  ]) {
    for (const j of sides) plant.tube(j > 0 ? oxide : gray, x, 9, z + j * 0.78, 0.67, a, 0, Math.PI / 2)
    for (let i = 1; i < a; i += 15) {
      plant.box(iron, x - a / 2 + i, 4.4, z, 0.76, 8.8, 3.2)
      plant.box(gray, x - a / 2 + i, 8.14, z, 1.6, 0.58, 4.8)
      block(x - a / 2 + i, z, 0.76, 3.2, 9)
    }
  }
  // Feed pipes beside the reconnaissance trace and retaining collars.
  for (const x of [-178.6, -176.9]) {
    plant.tube(gray, x, 0.18, 39, 0.72, 6.4, Math.PI / 2)
    for (const z of [37, 39.3, 42]) plant.tube(oxide, x, 0.18, z, 0.79, 0.21, Math.PI / 2)
    plant.tube(black, x, 0.18, 42.24, 0.56, 0.13, Math.PI / 2)
    for (let i = -2; i <= 2; i++) plant.box(gray, x + i * 0.2, 0.21, 42.32, 0.067, 0.88, 0.08)
  }
  block(-177.75, 39.4, 3.1, 5.8, 0.89)
  add(plant)
  // Freight gantry, suspended hoist and power conduits.
  const crane = new Parts()
  for (const j of sides) {
    const x = j * 20
    crane.box(brass, x, 11, 0, 1.6, 22, 2.1)
    crane.box(iron, x, 2, 0, 3, 4, 4)
    block(-222 + x, 14, 3, 4, 22)
    crane.beam(brass, [x, 14, 0], [x - j * 7, 21, 0], 0.55)
    for (const y of [21, 24]) crane.box(brass, 0, y, j, 53, 0.64, 0.53)
    for (let k = -26; k < 26; k += 2)
      crane.beam(brass, [k, k % 4 ? 21 : 24, j], [k + 2, k % 4 ? 24 : 21, j], 0.16)
    crane.tube(black, -10 + j, 16, 0, 0.05, 10)
  }
  crane.box(iron, -10, 21, 0, 4, 3, 4)
  crane.box(brass, -10, 11, 0, 3, 1.2, 1.3)
  crane.box(oxide, -10, 9, 0, 6, 2.8, 2.6)
  add(crane, -222, 14)
  const cargo = new Parts()
  for (const [x, z, count] of [
    [-253, 20, 3],
    [-248, 15, 2],
    [-234, 23, 1],
    [-147, 19, 2],
    [-157, 16, 1],
    [-87, 6, 3],
    [-87, 10, 2],
    [-273, -102, 2],
    [-262, -103, 1],
    [-286, -139, 2],
    [-305, -139, 3],
    [-257, -201, 2],
    [-257, -197, 1],
    [-316, -213, 3],
  ]) {
    block(x, z, 8, 3, count * 3)
    for (let i = 0; i < count; i++) {
      const y = 1.5 + i * 3
      cargo.box([oxide, iron, 0x586c62][(count + i) % 3], x, y, z, 8, 2.98, 2.85)
      for (const j of sides) {
        cargo.box(black, x, y + j * 1.4, z, 8, 0.13, 3)
        for (let k = -6; k <= 6; k++) cargo.box(gray, x + k * 0.61, y, z + j * 1.44, 0.074, 2.74, 0.07)
        cargo.box(white, x + j * 2.88, y + 0.74, z, 0.96, 0.52, 3.01)
      }
    }
  }
  // Staggered cover leaves the central lanes and hall entrances open.
  for (const [x, z] of [
    [-201, 24],
    [-184, 19],
    [-212, 9],
    [-177, 3],
    [-199, -9],
    [-169, -17],
    [-213, -24],
    [-137, 1],
    [-111, -4],
    [-133, -28],
    [-117, -34],
    [-232, -83],
    [-215, -91],
    [-243, -104],
    [-217, -117],
    [-231, -129],
    [-232, -164],
    [-211, -171],
    [-241, -181],
    [-206, -185],
  ]) {
    cargo.box(concrete, x, 0.54, z, 4.7, 1.08, 1.18)
    cargo.box(iron, x, 1.04, z, 4.8, 0.14, 1.25)
    for (let k = -2; k <= 2; k++) cargo.box(brass, x + k * 0.84, 0.78, z, 0.4, 0.32, 1.21, 0, 0, 0.4)
    block(x, z, 4.7, 1.2, 1.12)
  }
  add(cargo)
  const spire = new Parts()
  for (let i = 0; i < 5; i++) {
    const a = 32 - i * 5,
      y = 17 + i * 11
    spire.box(iron, 0, y + 5.5, 0, a, 11, a * 0.69)
    spire.box(black, 0, y + 9, 0, a + 0.2, 2.8, a * 0.69 + 0.17)
    for (const j of sides) {
      spire.box(gray, j * a * 0.47, y + 5, 0, 1.65, 13, a * 0.74)
      spire.glow(red, j * a * 0.47, y + 8, 0, 0.32, 7, a * 0.74 + 0.13)
      for (let k = 0; k < a - 3; k += 1.6)
        spire.glow(k % 4 ? 0xffc791 : white, k - a / 2 + 1.5, y + 9, j * a * 0.35, 0.98, 0.77, 0.28)
    }
  }
  for (const j of [-1, 0, 1]) {
    spire.tube(gray, j * 4, 75, 0, 0.42, 21 - j * 6)
    spire.glow(red, j * 4, 85.6 - j * 3, 0, 0.57, 0.5, 0.57)
  }
  add(spire, -222, -206)
  const radar = new Parts()
  radar.tube(gray, 0, 2, 0, 0.58, 4)
  radar.tube(white, 0, 5, 0, 1, 2, 1.02, 0, 4, 24)
  radar.beam(black, [0, 5, 0], [0, 8, 5], 0.15)
  const scanner = add(radar, -190, -123, 10)
  t.routines.push((time) => (scanner.rotation.y = time * 0.5))
  streetLights(t, [
    [-199, 28],
    [-185, 28],
    [-199, -15],
    [-185, -15],
    [-231, -34],
    [-152, -34],
    [-123, -34],
    [-105, -34],
    [-229, -60],
    [-215, -60],
    [-229, -78],
    [-215, -78],
    [-229, -111],
    [-215, -111],
    [-229, -142],
    [-215, -142],
    [-229, -188],
    [-215, -188],
  ])
  paving(t, -166, -17, 200, 102, [
    [-192, -1, 94],
    [-222, -54, 28],
    [-166, -41, 158, Math.PI / 2],
  ])
  paving(t, -257.5, -147, 167, 158, [
    [-222, -130, 124],
    [-248, -95, 135, Math.PI / 2],
    [-246, -177, 134, Math.PI / 2],
  ])
  paving(t, -192, 42, 16, 16, [[-192, 42, 16]])
}
