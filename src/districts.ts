import { Parts, gray, white, black, dark, orange, blue } from './models.ts'
import { clad } from './surfaces.ts'
import { completed } from './story.ts'
import type { Theatre } from './theatre.ts'

function cable(b: Parts, x: number, z: number, u: number, v: number, h: number, sag: number) {
  const point = (i: number): [number, number, number] => [
    x + (u - x) * i,
    h - 4 * sag * i * (1 - i),
    z + (v - z) * i,
  ]
  for (let j = 0; j < 12; j++) b.beam(black, point(j / 12), point((j + 1) / 12), 0.038)
}
export function district(t: Theatre) {
  const p = t.world.s.p,
    b = new Parts(),
    sides = [-1, 1]
  if (p === 0) {
    // Overhead service crane and rails on the existing hangar struts.
    for (const j of sides) {
      b.box(0xd49e46, j * 7.6, 6.15, 0, 0.41, 0.38, 21)
      b.box(black, j * 7.6, 6.4, 0, 0.13, 0.13, 21)
      for (const z of [-9, 0, 9]) {
        b.box(gray, j * 7.93, 0.48, z, 0.89, 0.96, 1.12)
        for (const y of [0.22, 0.6]) b.box(orange, j * 7.9, y, z, 0.98, 0.17, 1.14)
        b.beam(dark, [j * 7.75, 4.45, z], [j * 5.22, 7.7, z], 0.15)
      }
      for (let i = 0; i < 12; i++) b.box(gray, j * 7.61, 6.25, i * 1.7 - 9.4, 0.51, 0.56, 0.12)
      cable(b, j * 7.41, -10, j * 7.41, 10, 7.2, 1.28)
    }
    for (const z of [6.8, 8]) {
      b.box(orange, 0, 6.65, z, 15.8, 0.41, 0.38)
      for (let i = -7; i <= 7; i++) b.box(black, i, 6.67, z, 0.2, 0.39, 0.4, 0, 0, 0.5)
    }
    b.box(black, 3.45, 6.41, 7.4, 2.21, 0.73, 1.61)
    b.tube(gray, 3.45, 5.54, 7.4, 0.045, 1.5)
    b.ring(orange, 3.45, 4.58, 7.4, 0.25, 0.066)
    t.show(clad(b.done(), t.finish), -10, 4)
  } else if (p === 1) {
    // A cable hoist with two winding wheels on the mine roof.
    for (const j of sides) {
      for (const k of sides) b.beam(gray, [j * 3, 0, k * 2.9], [j * 1.16, 13, k], 0.25)
      for (let i = 0; i < 5; i++) {
        const d = 2.9 - i * 0.37,
          y = i * 2.45
        b.beam(0xbc6442, [-d, y, j * d], [d - 0.35, y + 2.45, j * (d - 0.35)], 0.1)
        b.beam(0xbc6442, [d, y, j * d], [-d + 0.35, y + 2.45, j * (d - 0.35)], 0.1)
      }
      b.ring(orange, 1.18 * j, 14, 0, 1.48, 0.21)
      for (let i = 0; i < 4; i++) b.box(gray, 1.18 * j, 14, 0, 0.08, 2.95, 0.16, 0, 0, (Math.PI * i) / 4)
      b.tube(black, j * 2.69, 7, 0, 0.062, 14)
    }
    b.box(dark, 0, 12.61, 0, 6.43, 0.56, 3.4)
    b.glow(orange, 0, 12.67, 1.73, 4.3, 0.097, 0.09)
    t.show(clad(b.done(), t.finish), -16, -74, undefined, 4)
  } else if (p === 2) {
    // Open-sided leaf canopy at the assembly, with pendant lamps.
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8
      const x = Math.sin(a),
        z = Math.cos(a)
      b.box(i % 2 ? 0x33786a : 0x396659, x * 4, 5.72, z * 4, 2.55, 0.18, 8.15, 0.24, a)
      b.beam(0x805637, [0, 6.43, 0], [x * 8, 4.51, z * 8], 0.086)
      if (i % 2) {
        b.tube(dark, x * 5, 4.47, z * 5, 0.034, 1.55)
        b.ball(0xffcc81, x * 5, 3.66, z * 5, 0.19, 0.36, 0.19, true)
      }
    }
    for (const j of sides) for (const k of sides) b.tube(0x694533, j * 5, 2.45, k * 5, 0.2, 5)
    t.show(clad(b.done(), t.finish), -115, -38, (s) => completed(s, 'table'))
  } else if (p === 3) {
    for (let i = -16; i <= 16; i++) {
      const h = 0.23 + Math.sin(i * 17) ** 4 * 1.51
      b.tube(0xb3dbee, i * 0.25, 5 - h / 2, 4.32, 0.014, h, 0, 0, 0.115, 5)
    }
    b.box(white, 0, 5.42, 0, 8.93, 0.38, 8.85)
    b.tube(gray, -2.5, 9, 0, 0.21, 7)
    for (const k of [-1, 1]) {
      b.beam(dark, [-2.5, 11.83, 0], [k * 3.61, 5.65, 3.5], 0.036)
      b.glow(blue, k * 3, 4.17, 4.4, 0.11, 0.35, 0.09)
    }
    t.show(clad(b.done(), t.finish), -17, -76)
    const rotor = new Parts()
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3
      rotor.box(white, Math.sin(a) * 1.56, Math.cos(a) * 1.56, 0, 0.31, 3.12, 0.14, 0.17, 0, -a)
      rotor.box(orange, Math.sin(a) * 2.95, Math.cos(a) * 2.95, 0, 0.32, 0.3, 0.16, 0.17, 0, -a)
    }
    rotor.ball(dark, 0, 0, 0, 0.31)
    const wind = t.show(rotor.done(), -19.5, -75.5, undefined, 12.34)
    t.routines.push((time) => (wind.rotation.z = time * 1.8))
  } else if (p === 4) {
    for (const j of sides) {
      for (const x of [-20, 20]) {
        b.tube(gray, x, 7, j * 8, 0.18, 6)
        b.box(black, x, 9.8, j * 8, 0.37, 0.25, 4)
        for (const k of sides) b.tube(white, x, 10.1, j * 8 + k * 1.75, 0.12, 0.52)
      }
      for (const k of sides) cable(b, -20, j * 8 + k * 1.75, 20, j * 8 + k * 1.75, 10.3, 3.2)
      for (const y of [5, 5.67]) b.tube(0xa75137, 20 * j, y, 0, 0.28, 16, Math.PI / 2)
    }
    t.show(clad(b.done(), t.finish), 95, -2, (s) => completed(s, 'forge'))
  }
}

export function streetLights(t: Theatre, locations: number[][], after = '') {
  const b = new Parts()
  for (const j of [-1, 1]) {
    b.beam(gray, [0, 6, 0], [j * 1.7, 7, 0], 0.097)
    b.box(black, 1.62 * j, 7, 0, 1.22, 0.28, 0.62)
    b.glow(0xffeac9, 1.62 * j, 6.84, 0, 1, 0.07, 0.48)
    b.box(orange, 0.29 * j, 0.62, 0, 0.08, 0.37, 0.62)
  }
  b.tube(gray, 0, 3.5, 0, 0.16, 7, 0, 0, 0.088)
  b.box(dark, 0, 0.53, 0, 0.56, 1.06, 0.67)
  const lamp = clad(b.done(), t.finish)
  for (const [x, z] of locations) {
    t.show(lamp.clone(), x, z, (s) => !after || completed(s, after))
    t.world.block(x, z, 0.54, 0.65, 7)
    const block = t.world.blocks.at(-1)!
    if (after) t.visuals.push((s) => (block.h = completed(s, after) ? 7 : -100))
  }
}
