import * as T from 'three'
import { buildings, worlds } from './data.ts'
import { Parts, nameplate, dark, gray, white, blue, black, orange, red } from './models.ts'

const steel = 0x8799a5,
  brass = 0xe8ad4d,
  mint = 0x58f4bc,
  warm = 0xffdb93
const sides = [-1, 1]
const accents = [
  0x378bac,
  blue,
  0xe7a739,
  orange,
  0x486ace,
  0xd55b46,
  brass,
  orange,
  0x53b673,
  0xe2ae32,
  0x28bcbc,
  0x497af4,
  mint,
  0x1fb693,
  0xd2662a,
]

function crate(m: Parts, x: number, y: number, z: number, c: number) {
  m.box(c, x, y, z, 0.92, 0.68, 1.05)
  for (const s of sides) {
    m.box(dark, x, y + 0.3 * s, z, 0.96, 0.085, 1.09)
    m.box(gray, x, y, z + 0.38 * s, 0.97, 0.7, 0.08)
    m.box(white, x + 0.464 * s, y, z, 0.02, 0.15, 0.32)
  }
}

function consoleDesk(m: Parts, s: number, z: number, color: number) {
  m.box(dark, s * 2.23, 0.72, z, 0.94, 1, 1.38)
  m.box(steel, s * 2.16, 1.22, z, 1.09, 0.08, 1.46)
  m.box(black, s * 2.42, 1.65, z, 0.14, 0.78, 1.32)
  m.glow(0x15334b, s * 2.34, 1.65, z, 0.025, 0.66, 1.22)
  for (let j = 0; j < 5; j++) {
    const width = 0.52 + Math.cos(j * 7.9) * 0.31
    m.glow(j ? color : white, s * 2.32, 1.88 - j * 0.11, z - 0.5 + width / 2, 0.02, 0.034, width)
    m.box(j === 4 ? orange : black, s * 1.92, 1.28, z + j * 0.2 - 0.4, 0.28, 0.05, 0.14)
  }
}

function deck(m: Parts, accent: number) {
  m.box(dark, 0, -0.38, 0, 5.8, 1, 5.8)
  m.box(steel, 0, 0.13, 0, 5.91, 0.15, 5.91)
  for (let j = -3; j <= 3; j++) m.box(gray, 0, 0.207, j * 0.84, 5.7, 0.01, 0.82)
  for (const s of sides) {
    m.box(dark, 0, 0.13, s * 2.94, 5.92, 0.18, 0.09)
    m.box(accent, s * 1.12, 0.217, 0, 0.062, 0.01, 5.7)
    for (const t of sides) {
      m.box(black, s * 2.6, -0.24, t * 2.59, 0.74, 0.68, 0.74)
      m.box(accent, s * 2.6, 0, t * 2.59, 0.76, 0.11, 0.76)
    }
  }
}

// Full-height windows and a pitched glass ceiling expose the growing beds.
function greenhouse(m: Parts) {
  for (const s of sides) {
    m.pane(s * 2.84, 1.86, 0, 5.6, 2.75, Math.PI / 2)
    m.pane(s * 1.42, 3.85, 0, 3.11, 5.65, 0, -s * 0.418, Math.PI / 2)
    for (let i = -2; i <= 2; i++) {
      const z = i * 1.39
      m.box(white, s * 2.84, 1.85, z, 0.105, 2.85, 0.105)
      m.beam(white, [s * 2.84, 3.22, z], [0, 4.48, z], 0.085)
    }
    m.box(steel, s * 2.84, 0.47, 0, 0.24, 0.56, 5.7)
    m.box(dark, s * 2.84, 3.22, 0, 0.22, 0.14, 5.8)
    m.box(white, s * 2.26, 0.53, 0, 1.12, 0.61, 4.78)
    m.box(0x38271f, s * 2.26, 0.85, 0, 1, 0.05, 4.65)
    m.box(dark, s * 2.15, 3, 0, 0.24, 0.11, 4.81)
    for (const t of sides) m.tube(steel, s * 2.15, 3.25, t * 1.39, 0.031, 0.53)
    m.glow(0xfbc1ff, s * 2.15, 2.91, 0, 0.19, 0.09, 4.76)
    m.tube(dark, s * 1.87, 0.91, 0, 0.045, 4.65, Math.PI / 2)
    for (let j = -4; j <= 4; j++) {
      const z = j * 0.49,
        h = 1.35 + Math.sin(j * 3.6) * 0.34
      m.tube(steel, s * 1.96, 0.91, z, 0.032, 0.19, 0, Math.PI / 2)
      m.tube(0x347841, s * 2.2, (h + 0.8) / 2, z, 0.034, h - 0.8)
      for (let k = 0; k < 5; k++) {
        const a = j + k * 2.4
        m.put(
          new T.IcosahedronGeometry(1).scale(0.38, 0.102, 0.157),
          [0x80c545, 0x32a062, 0x437c23][k % 3],
          s * 2.2 + 0.19 * Math.cos(a),
          h - 0.25 + k * 0.15,
          z - 0.19 * Math.sin(a),
          0,
          a,
          0.64,
        )
      }
      m.put(new T.IcosahedronGeometry(0.12), j % 2 ? orange : 0xffcb3c, s * 2.2, h + 0.21, z)
    }
    m.put(
      new T.CircleGeometry(1, 3, Math.PI / 2).scale(3.28, 0.84, 1),
      0x4ea980,
      0,
      3.63,
      s * 2.78,
      0,
      s < 0 ? Math.PI : 0,
      0,
      'glass',
    )
  }
  m.box(white, 0, 4.48, 0, 0.23, 0.19, 5.8)
}

// Give each facade a readable symbol at eye height, also when the roof is hidden.
function badge(m: Parts, id: number, s: number) {
  const x = 2.913 * s
  const stroke = (z1: number, y1: number, z2: number, y2: number, c = white, r = 0.043) =>
    m.beam(c, [x, 2 + y1, z1], [x, 2 + y2, z2], r, true)
  const circle = (z: number, y: number, r: number, c = white) =>
    m.put(new T.TorusGeometry(r, 0.041, 5, 24), c, x, 2 + y, z, 0, Math.PI / 2, 0, true)
  if (id === 0) {
    for (const d of sides) {
      stroke(d * 0.46, -0.11, 0, 0.33, warm)
      stroke(d * 0.31, -0.01, d * 0.31, -0.32, warm)
      stroke(d * 0.31, -0.32, 0, -0.32, warm)
    }
  } else if (id === 13) {
    m.glow(mint, x, 2, 0, 0.036, 0.76, 0.24)
    m.glow(mint, x, 2, 0, 0.036, 0.24, 0.76)
  } else if (id === 2) {
    for (const d of sides) {
      stroke(0, 0.39, d * 0.35, 0.2, brass)
      stroke(0, 0.02, d * 0.35, 0.2, brass)
      stroke(d * 0.35, 0.2, d * 0.35, -0.19, brass)
      stroke(d * 0.35, -0.19, 0, -0.39, brass)
    }
    stroke(0, 0.03, 0, -0.39, brass)
  } else if (id === 9) {
    circle(0, 0, 0.35, brass)
    for (let j = 0; j < 5; j++) stroke(0, 0, Math.cos(j * 1.257) * 0.35, Math.sin(j * 1.257) * 0.35, brass)
  } else if (id === 5) {
    circle(0, 0, 0.29)
    for (const d of sides) {
      stroke(0, 0.19 * d, 0, 0.41 * d, red)
      stroke(0.19 * d, 0, 0.41 * d, 0, red)
    }
  } else if (id === 3) {
    stroke(-0.29, -0.27, 0.19, 0.21, brass, 0.083)
    circle(-0.29, -0.27, 0.105, brass)
    stroke(0.05, 0.11, 0.08, 0.37, brass, 0.073)
    stroke(0.11, 0.05, 0.39, 0.06, brass, 0.073)
  } else if (id === 10) {
    for (const d of sides) {
      stroke(-0.42, 0.14 * d, 0.42, 0.14 * d, mint)
      stroke(d * 0.42, 0.14 * d, d * 0.19, 0.35 * d, mint)
    }
  } else if (id === 14) {
    for (const d of sides) {
      stroke(0, 0.4, d * 0.25, 0.01, orange)
      stroke(d * 0.25, 0.01, d * 0.21, -0.23, orange)
      stroke(d * 0.21, -0.23, 0, -0.36, orange)
    }
  } else {
    for (let j = 0; j < 3; j++)
      m.put(
        new T.TorusGeometry(0.43, 0.022, 5, 28).scale(1, 0.43, 1),
        blue,
        x,
        2,
        0,
        0,
        Math.PI / 2,
        (j * Math.PI) / 3,
        true,
      )
    m.ball(white, x, 2, 0, 0.07, 0.07, 0.07, true)
  }
}

function shell(m: Parts, id: number, accent: number) {
  const industrial = [2, 3, 5, 9, 14].includes(id),
    garage = id === 9
  const edge = garage ? 1.68 : 0.94
  const finish = industrial ? 0x687989 : id === 10 ? 0x255162 : white
  if (id === 8) greenhouse(m)
  else {
    m.box(dark, 0, 3.27, 0, 5.95, 0.23, 5.94)
    m.box(finish, 0, 3.5, 0, 5.77, 0.28, 5.76, 0, 0, 0, 0.12)
    for (const s of sides) {
      m.box(finish, s * 2.81, 0.81, 0, 0.23, 1.2, 5.64)
      m.box(finish, s * 2.81, 2.94, 0, 0.23, 0.57, 5.64)
      m.box(accent, s * 2.9, 1.31, 0, 0.12, 0.19, 5.56)
      m.box(black, s * 2.81, 2, 0, 0.12, 1.37, 5.51)
      for (let j = -1; j <= 1; j++) {
        const z = j * 1.71
        if (!j) {
          m.box(accent, s * 2.87, 2, 0, 0.026, 1.26, 1.58)
          m.box(black, s * 2.888, 2, 0, 0.019, 1.12, 1.46)
          badge(m, id, s)
        } else if (industrial) {
          m.box(dark, s * 2.865, 2, z, 0.15, 1.22, 1.6)
          for (let k = -3; k <= 3; k++)
            m.box(steel, s * 2.95, 2 + k * 0.145, z, 0.065, 0.068, 1.42, 0, 0, s * 0.4)
        } else {
          m.box(0x214460, s * 2.89, 2.03, z, 0.1, 1.12, 1.6)
          m.glow(id === 0 ? warm : blue, s * 2.955, 2.51, z, 0.02, 0.03, 1.46)
          m.box(0x3a6176, s * 2.946, 2.17, z, 0.016, 0.08, 1.54)
        }
        // Replace broad blank wall surfaces with removable access panels.
        m.box(dark, s * 2.936, 0.78, z, 0.034, 0.71, 1.53)
        m.box(finish, s * 2.957, 0.78, z, 0.022, 0.63, 1.45)
        m.box(black, s * 2.977, 0.92, z - 0.39, 0.027, 0.072, 0.36)
        for (const t of sides) m.box(steel, s * 2.973, 0.55, z + t * 0.5, 0.042, 0.096, 0.21)
        if (id === 14 || id === 11) {
          for (const t of sides)
            m.beam(
              t < 0 ? dark : accent,
              [s * 2.946, 0.34, z + t * 0.24],
              [s * 2.946, 1.34, z + t * 0.24],
              0.052,
            )
        }
      }
      for (let j = -1; j <= 1; j += 2) m.box(steel, s * 2.89, 1.79, j * 0.85, 0.17, 3.03, 0.12)
      m.glow(id === 0 ? warm : 0xe9faff, s * 1.21, 3.14, 0, 0.13, 0.04, 4.81)
      m.box(dark, s * 2.83, 3.66, 0, 0.21, 0.17, 5.76)
    }
  }

  for (const s of sides) {
    // The airlock frame fits between neighbouring modules on the six metre grid.
    m.box(black, 0, 2.96, s * 2.78, 5.5, 0.58, 0.36)
    m.box(accent, 0, 3.27, s * 2.87, 5.86, 0.12, 0.22)
    m.glow(0xffedcf, 0, 2.67, s * 2.81, edge * 1.88, 0.06, 0.22)
    for (const t of sides) {
      const x = (t * (2.63 + edge)) / 2,
        w = 2.63 - edge
      m.box(finish, x, 0.79, s * 2.77, w, 1.16, 0.24)
      m.box(accent, x, 1.26, s * 2.81, w, 0.18, 0.29)
      if (id === 8) m.pane(x, 2.03, s * 2.78, w, 1.32)
      else {
        m.box(black, x, 2.01, s * 2.77, w, 1.34, 0.22)
        m.box(industrial ? gray : 0x234960, x, 2.02, s * 2.78, w - 0.21, 1.07, 0.26)
        if (industrial) {
          for (let k = -2; k <= 2; k++) m.box(dark, x, 2 + k * 0.15, s * 2.93, w - 0.33, 0.07, 0.06)
        } else {
          m.glow(id === 0 ? warm : blue, x, 2.46, s * 2.925, w - 0.3, 0.048, 0.025)
          m.box(0x44778d, x, 2.14, s * 2.92, w - 0.25, 0.09, 0.02)
        }
      }
      m.box(dark, t * 2.72, 1.71, s * 2.72, 0.49, 3.31, 0.52, 0, 0, 0, 0.09)
      m.box(accent, t * 2.72, 2.76, s * 2.72, 0.5, 0.42, 0.54)
      m.box(steel, t * 2.72, 1.47, s * 2.964, 0.24, 1.83, 0.043)
      for (const y of [0.64, 2.27])
        m.tube(black, t * 2.72, y, s * 2.99, 0.048, 0.02, Math.PI / 2, 0, 0.048, 6)
      if (industrial)
        for (let j = -2; j <= 2; j++)
          m.box(brass, x + (j * (w - 0.24)) / 5, 0.49, s * 2.91, 0.095, 0.29, 0.056, 0, 0, -0.46)
      else if (id !== 8) {
        m.box(dark, x, 0.68, s * 2.908, 0.93, 0.42, 0.051)
        for (let j = -1; j <= 1; j++)
          m.box(steel, x, 0.68 + j * 0.11, s * 2.956, 0.85, 0.05, 0.044, -s * 0.46)
      }
      m.box(steel, t * (edge + 0.04), 1.43, s * 2.8, 0.16, 2.51, 0.33)
      m.glow(mint, t * (edge + 0.04), 2.19, s * 2.976, 0.074, 0.59, 0.02)
      m.box(black, t * (edge + 0.25), 1.24, s * 2.94, 0.24, 0.4, 0.09)
      m.glow(blue, t * (edge + 0.25), 1.31, s * 2.99, 0.14, 0.16, 0.014)
    }
  }
}

function tower(m: Parts, x: number, z: number, h: number, r: number, accent: number) {
  m.tube(steel, x, 3.57 + h / 2, z, r, h)
  for (const f of [0.08, 0.6, 0.9, 1]) m.tube(f === 0.9 ? accent : dark, x, 3.54 + h * f, z, r + 0.045, 0.14)
  m.tube(black, x, 3.62 + h, z, r * 0.82, 0.04)
}

function roof(m: Parts, id: number, accent: number) {
  const flat = Math.PI / 2
  switch (id) {
    case 0: // Life support and twin water tanks
      m.box(white, 0, 3.88, 0, 3.8, 0.62, 4.4, 0, 0, 0, 0.25)
      for (const s of sides) {
        m.tube(steel, 2.16 * s, 3.91, 0, 0.41, 3.86, flat)
        for (const z of [-1.6, 0, 1.6]) m.tube(accent, 2.16 * s, 3.91, z, 0.44, 0.19, flat)
        m.box(0x203951, s, 4.18, 0, 1.48, 0.07, 3.46)
        for (let j = -3; j <= 3; j++) m.box(gray, s, 4.24, j * 0.43, 1.29, 0.15, 0.22, 0.38)
      }
      break
    case 2:
    case 9:
      // A gable with standing seams and triangular end trusses.
      for (const s of sides) {
        m.box(id === 9 ? 0x3c5064 : 0x9caeb4, s * 1.44, 4.01, 0, 3, 0.16, 5.82, 0, 0, -s * 0.28)
        for (let j = -3; j <= 3; j++) m.box(dark, s * 1.44, 4.12, j * 0.94, 3, 0.1, 0.1, 0, 0, -s * 0.28)
        m.put(
          new T.CircleGeometry(1, 3, Math.PI / 2).scale(3.31, 0.54, 1),
          dark,
          0,
          3.88,
          2.87 * s,
          0,
          s < 0 ? Math.PI : 0,
        )
        m.box(accent, 0, 3.53, s * 2.89, 5.54, 0.25, 0.15)
        for (const t of sides) m.beam(steel, [0, 4.39, s * 2.92], [2.77 * t, 3.57, s * 2.92], 0.067)
        if (id === 9) {
          for (let i = 0; i < 4; i++) m.box(gray, 0, 3.38 + i * 0.125, s * 2.954, 3.46, 0.086, 0.065)
          for (const t of sides) m.glow(brass, 2.12 * t, 3.63, s * 2.98, 0.29, 0.17, 0.04)
        }
      }
      break
    case 3: // A service crane with hanging hook
      m.tube(dark, -1.65, 4.24, -0.55, 0.46, 1.3)
      m.tube(orange, -1.65, 4.99, -0.55, 0.29, 1.15)
      m.box(brass, 0, 5.47, -0.55, 5.4, 0.33, 0.46)
      m.box(gray, -2.24, 5.15, -0.55, 0.91, 0.65, 1.05)
      m.beam(gray, [-1.66, 6.33, -0.55], [2.43, 5.56, -0.55], 0.054)
      m.beam(dark, [-1.66, 5.45, -0.55], [-1.66, 6.39, -0.55], 0.084)
      m.tube(black, 1.73, 4.92, -0.55, 0.037, 1.1)
      m.ring(orange, 1.73, 4.29, -0.55, 0.18, 0.052)
      tower(m, -1.89, 1.84, 1.23, 0.32, accent)
      break
    case 4: {
      // Observatory dome with a dark slit and a projecting optical barrel.
      m.tube(dark, 0, 3.82, 0, 2.25, 0.44)
      m.tube(accent, 0, 4.07, 0, 2.19, 0.13)
      m.put(new T.SphereGeometry(2.1, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), white, 0, 4.11, 0)
      m.put(
        new T.SphereGeometry(2.132, 8, 16, Math.PI * 0.41, 0.18 * Math.PI, 0, Math.PI / 2),
        dark,
        0,
        4.11,
        0,
      )
      for (let i = 0; i < 3; i++)
        m.tube([dark, steel, black][i], 0, 5.17 + i * 0.25, 1.66 + i * 0.41, 0.48 - i * 0.036, 0.49, 1.02)
      m.tube(blue, 0, 5.803, 2.695, 0.33, 0.028, 1.02, 0, 0.33, 18, true)
      m.tube(gray, -2.41, 5, -1.74, 0.06, 3.2)
      m.ball(red, -2.41, 6.61, -1.74, 0.11, 0.11, 0.11, true)
      break
    }
    case 5:
      m.box(dark, 0, 3.87, 0, 4.4, 0.55, 3.9)
      for (const s of sides) {
        m.box(gray, 1.18 * s, 4.28, 0, 1.44, 0.42, 3.38)
        for (let j = -3; j <= 3; j++) m.box(black, 1.18 * s, 4.51, j * 0.4, 1.21, 0.08, 0.22)
        for (let j = -1; j <= 1; j++) m.box(accent, j * 0.58, 3.65, s * 2.87, 0.32, 0.55, 0.14, 0, 0, -0.4)
      }
      break
    case 10:
      m.tube(black, 0, 4.04, 0, 0.53, 1.1)
      for (const s of sides) {
        if (s === 1) m.ring(steel, 0, 5.43, 0, 1.12, 0.13)
        m.beam(mint, [-0.57 * s, 5.43 + 0.31 * s, 0], [0.57 * s, 5.43 + 0.31 * s, 0], 0.07, true)
        for (const t of sides)
          m.beam(mint, [0.57 * s, 5.43 + 0.31 * s, 0], [0.29 * s, 5.43 + 0.31 * s + 0.24 * t, 0], 0.07, true)
        for (let j = -5; j <= 5; j++)
          m.box(j % 2 ? accent : 0xf5e4ae, j * 0.48, 3.58, s * 2.61, 0.47, 0.24, 0.72, s * 0.22)
      }
      break
    case 11:
      m.tube(black, 0, 3.81, 0, 2.48, 0.46)
      m.tube(0x164780, 0, 5.06, 0, 1.43, 2.66)
      for (let j = 0; j < 5; j++) {
        m.ring(gray, 0, 4.13 + j * 0.53, 0, 1.64, 0.17, flat)
        m.ring(blue, 0, 4.32 + j * 0.53, 0, 1.55, 0.087, flat, true)
      }
      for (let j = 0; j < 8; j++) {
        const a = (j * Math.PI) / 4
        m.box(steel, Math.cos(a) * 1.88, 5.13, Math.sin(a) * 1.88, 0.45, 2.85, 0.48, 0, -a)
      }
      m.tube(dark, 0, 6.53, 0, 2.07, 0.29, 0, 0, 1.48)
      m.ring(blue, 0, 6.69, 0, 1, 0.08, flat, true)
      break
    case 13:
      for (const s of sides) {
        m.box(white, 0, 4.03, s * 2.65, 1.48, 1.56, 0.29, 0, 0, 0, 0.13)
        m.glow(0x01966f, 0, 4.03, s * 2.81, 1.12, 0.36, 0.05)
        m.glow(0x01966f, 0, 4.03, s * 2.81, 0.36, 1.12, 0.05)
        m.box(white, 1.84 * s, 3.89, 0, 1.11, 0.57, 3.92)
        for (let j = -3; j <= 3; j++) m.box(gray, 1.84 * s, 4.19, j * 0.48, 0.82, 0.08, 0.21)
      }
      break
    case 14:
      for (const s of sides) {
        tower(m, 1.38 * s, -1, 4.18 + s, 0.58, orange)
        tower(m, 1.38 * s, 1.39, 2.1, 0.84, brass)
        m.beam(brass, [1.38 * s, 5.2, 1.39], [1.38 * s, 5.2, -1], 0.18)
        m.beam(gray, [1.38 * s, 6.07, -1], [0, 6.07, -1], 0.14)
      }
      break
  }
}

function interior(m: Parts, id: number, accent: number) {
  for (const s of sides) {
    const x = 2.26 * s
    switch (id) {
      case 0:
      case 13:
        for (const y of id === 0 ? [0.71, 1.91] : [0.88]) {
          m.box(dark, x, y, 0, 1.04, 0.24, 2.45)
          m.box(white, x, y + 0.19, 0, 0.99, 0.18, 2.32, 0, 0, 0, 0.05)
          m.box(0xe6e9db, x, y + 0.32, -0.87, 0.75, 0.13, 0.45, 0, 0, 0, 0.04)
          m.box(accent, x, y + 0.31, 0.39, 1, 0.11, 1.48)
          for (const z of [-1.19, 1.19]) m.tube(steel, x, y - 0.29, z, 0.08, 0.59)
        }
        if (id === 13) {
          m.tube(steel, x, 1.42, -1.41, 0.034, 2.36)
          m.box(mint, x, 2.3, -1.43, 0.26, 0.39, 0.1)
          m.box(black, x, 1.89, 0, 0.18, 0.64, 0.94)
          for (let j = 0; j < 9; j++)
            m.glow(mint, x - s * 0.1, 1.87 + Math.sin(j * 2) * 0.12, j * 0.085 - 0.34, 0.03, 0.16, 0.04)
        } else for (const z of [-1.15, 1.15]) m.tube(steel, x - s * 0.45, 1.47, z, 0.041, 2.48)
        for (const z of [-1.9, 1.9]) {
          m.box(steel, x, 1.29, z, 0.9, 2.14, 0.68)
          m.box(accent, x - s * 0.46, 1.61, z, 0.04, 0.23, 0.57)
          m.glow(mint, x - s * 0.49, 1.61, z, 0.02, 0.07, 0.22)
        }
        break
      case 2:
        for (let i = 0; i < 3; i++) {
          m.box(steel, x, 0.26 + 0.91 * i, 0, 1.07, 0.08, 4.84)
          for (let j = 0; j < 4; j++)
            if ((j + i + s) % 5 !== 0)
              crate(m, x, 0.66 + i * 0.91, (j - 1.5) * 1.17, [orange, gray, 0x467184][(i + j) % 3])
        }
        for (let j = -2; j <= 2; j++) m.box(brass, x - s * 0.51, 1.56, j * 1.17, 0.07, 2.67, 0.07)
        break
      case 3:
      case 5:
        m.box(gray, x, 0.68, 0, 0.87, 0.89, 4.37)
        m.box(steel, x, 1.18, 0, 1.11, 0.14, 4.5)
        m.box(dark, x + s * 0.3, 1.98, 0, 0.11, 1.35, 4.48)
        for (let i = -2; i <= 2; i++) {
          m.box(black, x - s * 0.45, 0.79, i * 0.84, 0.05, 0.51, 0.75)
          m.box(accent, x - s * 0.49, 0.94, i * 0.84, 0.04, 0.1, 0.31)
          if (id === 3) {
            m.box(steel, x + s * 0.22, 2, i * 0.69, 0.08, 0.72, 0.1)
            m.box(brass, x + s * 0.18, 2.31, i * 0.69, 0.15, 0.19, 0.41)
          } else {
            m.box(steel, x + s * 0.19, 2, i * 0.74, 0.11, 0.98, 0.18)
            m.box(black, x + s * 0.1, 1.86, i * 0.74, 0.19, 0.47, 0.29)
            m.box(accent, x + s * 0.13, 1.86, i * 0.74 + 0.25, 0.1, 0.12, 0.31)
          }
        }
        m.glow(warm, x, 2.7, 0, 0.18, 0.044, 4.17)
        break
      case 9:
        m.box(brass, x, 1.4, 0, 0.36, 2.43, 0.58)
        m.box(dark, x, 0.61, 0, 0.53, 0.41, 3.96)
        for (const z of [-1.41, 1.41]) {
          m.put(new T.TorusGeometry(0.41, 0.14, 8, 24), black, x, 1.28, z, 0, Math.PI / 2)
          m.tube(gray, x, 1.28, z, 0.28, 0.21, 0, Math.PI / 2)
          m.box(brass, x - s * 0.4, 0.39, z, 1.1, 0.18, 0.39)
        }
        break
      case 10:
        m.box(dark, x, 0.77, 0, 1, 1.09, 4.64)
        m.box(white, x, 1.36, 0, 1.13, 0.12, 4.73)
        m.glow(mint, x - 0.52 * s, 1.18, 0, 0.04, 0.09, 4.6)
        for (let j = -3; j <= 3; j++) {
          m.tube([brass, accent, red, steel][(j + 3) % 4], x, 1.63, j * 0.58, 0.19, 0.45, 0, 0, 0.1, 6)
          m.tube(gray, x, 1.89, j * 0.58, 0.084, 0.09)
        }
        break
      case 4:
      case 11:
      case 14:
        consoleDesk(m, s, 0, id === 14 ? orange : blue)
        for (const z of [-1.64, 1.64]) {
          m.tube(dark, x, 1.52, z, 0.44, 2.6)
          m.tube(id === 14 ? orange : mint, x, 1.56, z, 0.46, 1.59, 0, 0, 0.46, 12, true)
          for (let j = -1; j <= 1; j++) m.tube(steel, x, 1.56 + j * 0.79, z, 0.49, 0.15)
        }
        break
    }
  }
}

export const outdoor = (id: number) => [1, 6, 7, 12].includes(id)

function machinery(m: Parts, id: number, accent: number) {
  if (id === 1) {
    // Tilt the whole photovoltaic grid around the same axle as its mounts.
    const a = 0.41
    for (const s of sides) {
      m.tube(steel, s * 1.16, 1.29, 0, 0.17, 2.18)
      m.box(dark, s * 1.16, 0.46, 0, 0.64, 0.51, 1.62)
      m.tube(gray, s * 1.16, 2.16, 0, 0.27, 0.59, 0, Math.PI / 2)
      const panel = new Parts()
      panel.box(steel, 0, 0, 0, 2.8, 0.17, 5.53)
      for (let j = -4; j <= 4; j++)
        for (let i = -2; i <= 2; i++) {
          panel.box((j + i) % 2 ? 0x16416d : 0x20345f, i * 0.54, 0.104, j * 0.59, 0.52, 0.05, 0.57)
          panel.box(0x5584a4, i * 0.54, 0.132, j * 0.59, 0.017, 0.01, 0.57)
        }
      for (const g of panel.groups[0]) m.groups[0].push(g.rotateX(a).translate(s * 1.43, 2.47, 0))
    }
    m.box(black, 0, 0.77, 0, 1.49, 1.07, 0.91)
    m.glow(mint, 0, 0.75, 0.46, 0.98, 0.13, 0.04)
  } else if (id === 7) {
    m.tube(gray, 0, 0.85, 0, 1.14, 1.24, 0, 0, 0.75)
    m.tube(white, 0, 5.95, 0, 0.69, 9.4, 0, 0, 0.25)
    for (let j = 0; j < 3; j++) m.tube(orange, 0, 1.58 + j * 0.34, 0, 0.71 - j * 0.015, 0.17)
    for (let j = 0; j < 14; j++) m.box(steel, 0, 1.69 + j * 0.46, 0.72 - j * 0.02, 0.46, 0.057, 0.13)
    m.box(white, 0, 10.7, -0.19, 1.14, 1.24, 2.57, 0, 0, 0, 0.26)
    m.tube(dark, 0, 10.7, 1.17, 0.4, 0.67, Math.PI / 2)
    m.ball(red, 0, 11.36, -0.69, 0.13, 0.13, 0.13, true)
  } else if (id === 6) {
    m.tube(dark, 0, 0.61, 0, 1.37, 0.79)
    m.tube(steel, 0, 4.13, 0, 0.29, 6.78)
    for (let j = 0; j < 16; j++) m.tube(brass, 0, 1.23 + j * 0.29, 0.43, 0.13, 0, 0.26)
    for (const s of sides)
      for (const t of sides) {
        m.beam(orange, [s * 1.28, 0.27, t * 0.89], [s * 0.48, 7.23, t * 0.37], 0.105)
        for (let j = 0; j < 4; j++) {
          const a = j % 2 ? -1 : 1
          m.beam(
            steel,
            [s * (1.28 - j * 0.2) * a, 0.31 + j * 1.72, t * (0.89 - j * 0.13)],
            [-s * (1.08 - j * 0.2) * a, 2.03 + j * 1.72, t * (0.76 - j * 0.13)],
            0.05,
          )
        }
      }
    m.box(dark, 0, 7.19, 0, 2.03, 0.4, 1.43)
    m.ring(brass, 0, 7.79, 0, 0.53, 0.105)
    m.glow(warm, 0, 7.18, 0.73, 1.48, 0.1, 0.05)
  } else {
    for (let j = -1; j <= 1; j++) {
      const x = j * 0.87
      m.box(gray, x, 1.53, 0, 0.81, 2.54, 1.56, 0, 0, 0, 0.11)
      for (const s of sides) {
        m.box(black, x, 1.46, s * 0.79, 0.62, 2.04, 0.079)
        for (let i = 0; i < 6; i++)
          m.glow(i < 4 ? accent : 0x285159, x, 0.79 + i * 0.23, s * 0.84, 0.4, 0.13, 0.024)
        m.box(s > 0 ? red : black, x, 2.83, s * 0.43, 0.25, 0.19, 0.19)
        m.box(steel, x, 2.97, s * 0.43, 0.87, 0.1, 0.12)
      }
    }
  }
}

function rotor() {
  const m = new Parts()
  m.tube(white, 0, 0, 0.06, 0.56, 0.93, Math.PI / 2, 0, 0.21, 16)
  for (let j = 0; j < 3; j++) {
    const a = (j * Math.PI * 2) / 3
    for (const [r, h, w, c] of [
      [1.08, 1.64, 0.38, steel],
      [2.61, 1.53, 0.29, white],
      [3.63, 0.54, 0.24, orange],
    ])
      m.box(c, -Math.sin(a) * r, Math.cos(a) * r, 0, w, h, 0.15, 0.02, 0, a)
  }
  const obj = m.done()
  obj.name = 'rotor'
  obj.scale.set(0.75, 0.75, 1)
  obj.position.set(0, 10.7, 1.52)
  return obj
}

export function pod(id: number, planet = 0) {
  const m = new Parts(),
    accent = id < 0 ? worlds[planet].accent : accents[id]
  const style = id < 0 ? [4, 2, 8, 4, 14, 11][planet] : id
  deck(m, accent)
  if (outdoor(id)) machinery(m, id, accent)
  else {
    shell(m, style, accent)
    roof(m, style, accent)
    interior(m, style, accent)
  }
  const obj = m.done()
  obj.name = id < 0 ? worlds[planet].site : buildings[id][0]
  if (id === 7) obj.add(rotor())
  if (!outdoor(id)) nameplate(obj, obj.name, accent, 3.97, 0.48, 2.96, 2.97)
  return obj
}
