import * as T from 'three'
import { Parts, dark, gray, black, white, orange, blue, red } from './models.ts'
import { cultures } from './settlements.ts'
import type { Culture } from './cities.ts'

// Each pivot is a separate merged mesh. Clones share buffers, never joint transforms.
function joint(root: T.Group, parts: Parts, name: string, x: number, y: number, z: number, phase: number) {
  const limb = parts.done()
  limb.position.set(x, y, z)
  limb.name = name
  limb.userData.phase = phase
  root.add(limb)
}
export function pose(root: T.Object3D, time: number, stride: number) {
  for (const limb of root.children) {
    const s = limb.userData.phase
    switch (limb.name) {
      case 'leg':
        limb.rotation.x = s * stride
        break
      case 'arm':
        limb.rotation.x = -s * stride * 0.77 + 0.05 * Math.sin(time * 2)
        break
      case 'head':
        limb.rotation.y = 0.19 * Math.sin(time * 1.7)
        limb.rotation.x = 0.05 * Math.cos(time * 2.6)
        break
      case 'wing':
        limb.rotation.z = s * (0.12 + 0.47 * Math.sin(time * 4))
        break
      case 'tail':
        limb.rotation.y = 0.32 * Math.sin(time * 3)
        break
      case 'orbit':
        limb.rotation.y = time * 1.4
        break
    }
  }
}
export function person(p: number, variant = 0, armed = false, uniform?: number, local?: Culture) {
  const { wall, roof, trim } = local ?? cultures[p]
  const cloth =
    armed && uniform === undefined
      ? 0x572931
      : local
        ? variant % 2
          ? wall
          : roof
        : (uniform ?? [roof, wall, 0x374759, roof][variant % 4])
  const plate = armed ? (uniform ?? 0x312f35) : variant % 2 ? roof : wall
  const light = armed ? (uniform ?? red) : (uniform ?? trim)
  const skin =
    p === 0
      ? [0xbf7952, 0x8d5239, 0xe2ae88, 0xab6747][variant % 4]
      : p === 2
        ? [0x52bfa6, 0x439ea9, 0x82cc99, 0x6e9ec6][variant % 4]
        : dark
  const m = new Parts(),
    b = m.box.bind(m)
  m.tube(cloth, 0, 1.18, 0, 0.246, 0.6, 0, 0, 0.315, 8)
  b(plate, 0, 1.34, 0.185, 0.5, 0.31, 0.22, 0, 0, 0, 0.065)
  b(dark, 0, 1.38, 0.3, 0.22, 0.1, 0.03)
  m.glow(light, 0, 1.39, 0.32, 0.155, 0.031, 0.02)
  b(black, 0, 0.99, 0, 0.55, 0.12, 0.48, 0, 0, 0, 0.04)
  b(gray, 0, 1, 0.255, 0.126, 0.093, 0.04)
  b(dark, 0, 1.26, -0.29, 0.45, 0.47, 0.21, 0, 0, 0, 0.05)
  m.tube(black, 0, 1.54, 0, 0.14, 0.23)
  m.tube(plate, 0, 1.51, 0, 0.3, 0.1, 0, 0, 0.26)
  if (local) {
    // A civic sash and shoulder band leave the trade colours and tools visible.
    b(wall, 0, 1.29, 0.316, 0.091, 0.61, 0.029, 0, 0, 0.82)
    m.tube(trim, 0, 1.49, 0, 0.312, 0.046, 0, 0, 0.31, 10, true)
  }
  for (const s of [-1, 1]) {
    b(plate, s * 0.2, 0.95, 0.227, 0.134, 0.17, 0.11, 0, 0, 0, 0.022)
    b(black, s * 0.18, 1.31, 0.278, 0.054, 0.4, 0.04, 0, 0, -s * 0.17)
    m.tube(gray, s * 0.157, 1.28, -0.405, 0.081, 0.41)
    m.tube(light, s * 0.157, 1.37, -0.405, 0.084, 0.046, 0, 0, 0.084, 8, true)
    if (p === 1 || p === 2 || p === 5) b(cloth, s * 0.217, 0.784, -0.085, 0.16, 0.68, 0.42, 0.15, 0, s * 0.13)
  }
  if (armed) {
    b(black, 0.18, 1.16, 0.53, 0.16, 0.19, 0.95, 0, 0, 0, 0.04)
    b(gray, 0.18, 1.24, 0.36, 0.18, 0.14, 0.4)
    m.tube(black, 0.18, 1.16, 1.04, 0.056, 0.34, Math.PI / 2)
    m.glow(red, 0.18, 1.16, 1.214, 0.08, 0.08, 0.01)
  }
  const root = m.done()
  const head = new Parts()
  head.ball(skin, 0, 0, 0, 0.207, 0.25, 0.206)
  if ((p === 0 && !armed) || p === 2) {
    if (p === 0) {
      const hair = [0x38221b, 0x191921, 0x92562e, 0x392620][variant % 4]
      head.ball(hair, 0, 0.025, -0.086, 0.215, 0.208, 0.16)
      if (variant % 2) head.ball(hair, 0, -0.13, -0.211, 0.098, 0.179, 0.1)
      if (variant % 4 === 2) head.ball(hair, 0, -0.171, 0.082, 0.168, 0.112, 0.119)
    }
    head.ball(skin, 0, -0.075, 0.087, 0.16, 0.154, 0.129)
    head.ball(skin, 0, -0.044, 0.207, 0.034, 0.052, 0.037)
    head.box(0x492d2a, 0, -0.126, 0.211, 0.084, 0.015, 0.01)
    for (const s of [-1, 1]) {
      head.ball(white, s * 0.079, 0.005, 0.187, 0.045, 0.029, 0.018)
      head.ball(black, s * 0.078, 0.003, 0.204, 0.019, 0.024, 0.008)
      head.box(dark, s * 0.082, 0.064, 0.19, 0.088, 0.017, 0.017, 0, 0, s * 0.12)
      head.ball(skin, s * 0.201, -0.024, 0, 0.031, 0.064, 0.043)
    }
  } else {
    head.ball(black, 0, 0.015, 0.094, 0.223, 0.158, 0.167)
    head.glow(light, 0, 0.03, 0.259, 0.24, 0.035, 0.013)
    head.box(dark, 0, -0.121, 0.175, 0.2, 0.143, 0.128, 0, 0, 0, 0.033)
    for (let j = -2; j <= 2; j++) head.box(gray, j * 0.031, -0.124, 0.242, 0.012, 0.075, 0.012)
  }
  switch (p) {
    case 0: // Survey caps with radio and earpieces
      head.ball(cloth, 0, 0.148, -0.01, 0.231, 0.126, 0.242)
      head.box(plate, 0, 0.107, 0.176, 0.395, 0.035, 0.29, 0, 0, 0, 0.016)
      head.tube(dark, -0.246, 0.131, 0, 0.011, 0.44)
      head.ball(light, -0.246, 0.35, 0, 0.023, 0.023, 0.023, true)
      for (const s of [-1, 1]) head.tube(gray, s * 0.219, 0, 0, 0.088, 0.059, 0, Math.PI / 2)
      break
    case 1:
      for (let i = 0; i < 4; i++)
        head.tube(
          i === 1 ? trim : cloth,
          0,
          0.126 + i * 0.046,
          0,
          0.27 - i * 0.019,
          0.068,
          0,
          i % 2 ? 0.11 : -0.09,
        )
      head.tube(roof, 0, -0.161, 0, 0.26, 0.151, 0, 0, 0.225)
      head.box(cloth, 0, -0.12, -0.223, 0.42, 0.67, 0.094, 0.17)
      break
    case 2:
      for (let i = -3; i <= 3; i++) {
        head.tube(
          i % 2 ? cloth : 0x315966,
          i * 0.086,
          0.235,
          -0.045,
          0.084,
          0.5 - 0.04 * Math.abs(i),
          -0.42,
          -i * 0.29,
          0.004,
          6,
        )
        head.ball(light, i * 0.132, 0.42 - 0.043 * Math.abs(i), -0.137, 0.029, 0.029, 0.029, true)
      }
      break
    case 3:
      head.ball(cloth, 0, 0.024, -0.077, 0.32, 0.334, 0.284)
      for (let i = 0; i < 16; i++)
        head.put(
          new T.DodecahedronGeometry(0.08),
          i % 2 ? white : 0xb6c3cb,
          Math.sin(i * 0.393) * 0.259,
          Math.cos(i * 0.393) * 0.248,
          0.134,
        )
      break
    case 4:
      head.tube(roof, 0, 0.163, 0, 0.29, 0.193, 0, 0, 0.19, 8)
      head.glow(trim, 0, 0.214, 0.224, 0.19, 0.08, 0.061)
      for (const s of [-1, 1]) {
        head.tube(gray, s * 0.21, -0.106, 0.12, 0.109, 0.16, Math.PI / 2)
        head.tube(orange, s * 0.21, -0.106, 0.21, 0.08, 0.028, Math.PI / 2)
      }
      break
    case 5:
      head.ring(light, 0, 0.354, 0, 0.278, 0.014, Math.PI / 2, true)
      for (const s of [-1, 1])
        head.put(
          new T.OctahedronGeometry(0.12).scale(0.5, 2.8, 1),
          plate,
          s * 0.236,
          0.08,
          0,
          0,
          0,
          -s * 0.15,
        )
  }
  root.userData.unmasked = (p === 0 && !armed) || p === 2
  joint(root, head, 'head', 0, 1.765, 0, 0)
  for (const s of [-1, 1]) {
    const l = new Parts(),
      a = new Parts()
    l.tube(dark, 0, -0.239, 0, 0.104, 0.467, 0, 0, 0.137, 9)
    l.tube(cloth, 0, -0.651, 0, 0.09, 0.415, 0, 0, 0.118, 9)
    l.box(plate, 0, -0.474, 0.081, 0.183, 0.179, 0.11, 0, 0, 0, 0.047)
    l.tube(black, 0, -0.8, 0, 0.117, 0.18)
    l.box(black, 0, -0.867, 0.055, 0.239, 0.161, 0.36, 0, 0, 0, 0.044)
    l.box(gray, 0, -0.924, 0.045, 0.24, 0.045, 0.372)
    joint(root, l, 'leg', s * 0.148, 0.95, 0, s)
    a.tube(dark, 0, -0.176, 0, 0.094, 0.36, 0, 0, 0.118)
    a.ball(plate, 0, -0.056, 0, p === 4 ? 0.192 : 0.145, 0.151, 0.159)
    a.tube(light, 0, -0.165, 0, 0.114, 0.043, 0, 0, 0.114, 9, true)
    const handZ = armed ? 0.47 : 0.142,
      handY = armed ? -0.31 : -0.676
    const handX = armed ? 0.17 - s * 0.354 : 0
    a.beam(cloth, [0, -0.348, 0], [handX, handY, handZ], 0.097)
    a.ball(black, handX, handY, handZ, 0.103, 0.115, 0.11)
    a.box(plate, 0, -0.36, -0.068, 0.158, 0.143, 0.103, 0, 0, 0, 0.03)
    joint(root, a, armed ? 'grip' : 'arm', s * 0.354, 1.456, 0, s)
  }
  root.scale.set(1 + (p === 3 || p === 4 ? 0.14 : p === 2 ? -0.09 : 0), 0.94 + (variant % 4) * 0.035, 1)
  return root
}

export function creature(p: number, hunter = false) {
  const m = new Parts(),
    body = [0xb66632, 0xce8739, 0x263963, 0xc2d7df, 0x462935, 0x322758][p]
  const mark = hunter ? red : [0xffd689, 0xffb842, 0x67ffeb, blue, 0xff7526, 0x81fff0][p]
  const flying = (p === 2 && !hunter) || p === 5
  const y = flying ? 0 : p === 1 ? 0.69 : p === 3 ? 1.1 : 0.96
  const length = p === 3 ? 1.13 : p === 1 ? 0.77 : 0.92
  if (p === 5) {
    m.put(new T.IcosahedronGeometry(0.65), body, 0, 0, 0)
    m.ball(mark, 0, 0, 0.53, 0.25, 0.25, 0.19, true)
    m.ring(mark, 0, 0, 0.51, 0.34, 0.022, 0, true)
    for (const s of [-1, 1]) {
      m.put(new T.OctahedronGeometry(0.51).scale(0.65, 1.8, 0.93), gray, s * 0.65, 0, 0, 0, 0, -s * 0.4)
      m.glow(mark, s * 0.69, 0, 0.38, 0.08, 0.52, 0.04)
    }
    const root = m.done(),
      ring = new Parts()
    for (let i = 0; i < 6; i++)
      ring.put(
        new T.OctahedronGeometry(0.125).scale(1, 2, 1),
        mark,
        1.17 * Math.sin(i * 1.047),
        0.28,
        1.17 * Math.cos(i * 1.047),
        0,
        0,
        0,
        true,
      )
    joint(root, ring, 'orbit', 0, 0, 0, 0)
    return root
  }
  const width = p === 3 ? 0.68 : p === 0 ? 0.37 : 0.48
  m.ball(body, 0, y, 0, width, flying ? 0.224 : width, length)
  m.ball(p === 3 ? white : dark, 0, y - 0.09, 0.22, width * 0.85, width * 0.77, length * 0.78)
  const neck = p === 0 ? 0.68 : flying ? 0.06 : 0.24
  m.beam(body, [0, y, 0.46], [0, y + neck, 0.94], p === 3 ? 0.4 : 0.23)
  const hy = y + neck,
    hz = 0.98
  m.ball(body, 0, hy, hz, 0.293, 0.275, 0.38)
  m.ball(p === 0 ? 0xe3aa6d : dark, 0, hy - 0.09, 1.269, 0.213, 0.161, 0.237)
  m.ball(black, 0, hy - 0.063, 1.457, 0.137, 0.077, 0.072)
  for (const s of [-1, 1]) {
    m.ball(black, s * 0.236, hy + 0.04, 1.165, 0.081, 0.077, 0.081)
    m.ball(mark, s * 0.257, hy + 0.056, 1.201, 0.059, 0.048, 0.058, true)
    if (p === 0) {
      m.ball(body, s * 0.265, hy + 0.183, 0.82, 0.138, 0.089, 0.19)
      const horn = new T.CatmullRomCurve3([
        new T.Vector3(0.14 * s, hy + 0.2, 0.91),
        new T.Vector3(0.48 * s, hy + 0.56, 0.67),
        new T.Vector3(0.55 * s, hy + 0.91, 0.98),
        new T.Vector3(0.46 * s, hy + 1, 1.18),
      ])
      m.put(new T.TubeGeometry(horn, 12, 0.042, 6), mark, 0, 0, 0)
      for (let i = 0; i < 3; i++) {
        m.tube(
          mark,
          s * (0.24 + i * 0.096),
          hy + 0.51 + 0.09 * i,
          0.86,
          0.037,
          0.32,
          0.33,
          -s * 0.36,
          0.003,
          6,
        )
        m.ball(mark, s * 0.327, y + 0.1, 0.3 - i * 0.27, 0.042, 0.05, 0.073)
      }
    } else if (p === 3) {
      m.tube(0x87deff, s * 0.32, hy + 0.28, 0.94, 0.136, 0.92, -0.46, -s * 0.56, 0.008, 6)
      m.tube(white, s * 0.2, hy - 0.145, 1.36, 0.064, 0.45, 0.4, 0, 0.004, 8)
      for (let i = 0; i < 7; i++)
        m.put(new T.DodecahedronGeometry(0.23), i % 2 ? white : body, s * 0.43, y + 0.32, 0.62 - i * 0.19)
    } else if (p === 1) {
      for (let i = 0; i < 5; i++)
        m.put(
          new T.DodecahedronGeometry(0.39).scale(1, 0.78, 0.7),
          i % 2 ? 0x87432c : body,
          s * 0.199,
          y + 0.23,
          0.56 - i * 0.28,
        )
      m.beam(dark, [s * 0.21, hy + 0.13, 1], [s * 0.54, hy + 0.39, 1.34], 0.027)
      m.ball(mark, s * 0.54, hy + 0.39, 1.34, 0.065, 0.065, 0.065, true)
    } else if (!flying) {
      for (let j = 0; j < 6; j++) {
        m.put(
          new T.OctahedronGeometry(0.23).scale(0.71, 1.7, 0.95),
          dark,
          s * 0.26,
          y + 0.37,
          0.67 - j * 0.25,
          -0.6,
          0,
          -s * 0.46,
        )
        m.ball(mark, s * 0.416, y + 0.144, 0.67 - j * 0.25, 0.066, 0.117, 0.074, true)
      }
      m.tube(white, s * 0.15, hy - 0.236, 1.36, 0.012, 0.244, 0.2, 0, 0.055)
    }
  }
  const root = m.done()
  for (const s of [-1, 1]) {
    if (flying) {
      const wing = new Parts()
      for (let i = 0; i < 6; i++) {
        const span = 2.15 - i * 0.226
        wing.put(
          new T.OctahedronGeometry(1).scale(span * 0.58, 0.084, 0.354),
          i % 2 ? 0x903aa3 : 0x68439f,
          s * span * 0.5,
          0,
          0.48 - i * 0.214,
          0,
          s * 0.34,
        )
        wing.ball(mark, s * span * 0.891, 0.04, 0.48 - i * 0.214 - span * 0.139, 0.133, 0.035, 0.076, true)
      }
      joint(root, wing, 'wing', s * 0.217, 0, 0, s)
    } else
      for (const j of p === 1 ? [-1, 0, 1] : [-1, 1]) {
        const leg = new Parts(),
          thick = p === 3 ? 0.154 : p === 0 ? 0.065 : 0.093
        const knee = p === 1 ? 0.43 : 0.087
        leg.beam(body, [0, 0, 0], [s * knee, -y * 0.45, -j * 0.157], thick * 1.35)
        leg.ball(dark, s * knee, -y * 0.45, -j * 0.157, thick * 1.45)
        leg.beam(dark, [s * knee, -y * 0.45, -j * 0.157], [s * knee * 0.86, -y + 0.076, 0], thick)
        leg.ball(black, s * knee * 0.86, -y + 0.072, 0.04, thick * 1.47, 0.085, thick * 2)
        joint(root, leg, 'leg', s * width * 0.68, y, j * 0.535, s * (j || -1))
      }
  }
  const tail = new Parts()
  const long = p === 0 ? 0.37 : 1.13
  tail.beam(body, [0, 0, 0], [0, -0.23, -long], 0.085)
  tail.put(new T.OctahedronGeometry(0.162).scale(0.76, 0.89, 1.9), mark, 0, -0.223, -long, 0, 0, 0, p !== 0)
  joint(root, tail, 'tail', 0, y, -length * 0.76, 0)
  return root
}

// Tools attach to the pivot of the hand, so sleeves and props move together.
export function equipWorker(person: T.Group, job: number) {
  const hand = person.children.find((c) => c.name === 'arm' && c.userData.phase === 1)!
  const m = new Parts()
  switch (job) {
    case 0:
      m.box(0xbe8b56, 0, 0, 0, 0.32, 0.26, 0.3)
      m.box(0xffce70, 0, 0, 0, 0.075, 0.265, 0.31)
      m.box(white, 0.08, 0.14, 0, 0.063, 0.01, 0.108)
      break
    case 1:
      m.tube(0x238967, 0, 0, 0, 0.12, 0.28)
      m.beam(gray, [0, 0, 0], [0, 0.15, 0.28], 0.028)
      m.ring(gray, 0, 0.02, -0.11, 0.096, 0.013, Math.PI / 2)
      break
    case 2:
      m.box(gray, 0, 0, 0.08, 0.067, 0.051, 0.43)
      m.box(orange, 0, 0, -0.01, 0.081, 0.063, 0.22)
      for (const s of [-1, 1]) m.box(gray, s * 0.065, 0, 0.32, 0.051, 0.051, 0.123, 0, s * 0.37)
      break
    case 3:
      m.tube(white, 0, 0.04, 0, 0.066, 0.23)
      m.tube(0x43cfbf, 0, 0.15, 0, 0.071, 0.055)
      break
    case 4:
      m.beam(0x8b5430, [0, 0.1, -0.07], [0, -0.16, 0.34], 0.023)
      m.ball(gray, 0, -0.16, 0.34, 0.087, 0.045, 0.098)
      break
    default:
      m.box(dark, 0, 0.031, 0.072, 0.2, 0.073, 0.28)
      m.glow(job === 5 ? 0xb67aff : blue, 0, 0.07, 0.072, 0.147, 0.01, 0.21)
  }
  const tool = m.done()
  tool.name = 'tool'
  tool.position.set(0, -0.755, 0.154)
  tool.visible = false
  hand.add(tool)
}

export function workerPose(
  root: T.Object3D,
  time: number,
  job: number,
  moving: boolean,
  working: boolean,
  sleeping: boolean,
) {
  pose(root, time, moving ? Math.sin(time * 6.2) * 0.39 : 0)
  for (const limb of root.children) {
    if (limb.name === 'arm') {
      const tool = limb.getObjectByName('tool')
      if (tool) {
        tool.visible = working
        if (working) tool.rotation.x = 1.02
      }
      if (working) {
        const swing = job === 2 ? 0.39 : job === 4 ? 0.14 : 0.23
        limb.rotation.x =
          limb.userData.phase === 1 ? -1.02 + swing * Math.sin(time * (job === 2 ? 5 : 2.3)) : -0.62
        limb.rotation.y = job === 4 ? 0.21 * Math.cos(time * 2.3) : 0
      } else limb.rotation.y = 0
    }
    if (limb.name === 'head') {
      if (working) limb.rotation.x = 0.31
      if (sleeping) limb.rotation.set(0, 0.15 + 0.04 * Math.sin(time), 0)
    }
  }
}
