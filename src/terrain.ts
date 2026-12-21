import * as T from 'three'
import { worlds } from './data.ts'
import { Parts } from './models.ts'
export const clamp = T.MathUtils.clamp
export const rng = (seed: number) => () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
function hash(x: number, z: number) {
  let a = Math.imul(x, 15731) ^ Math.imul(z, 789221)
  a = Math.imul(a ^ (a >>> 13), 0x5bd1e995)
  return ((a ^ (a >>> 15)) >>> 0) / 4294967296
}
function noise(x: number, z: number) {
  const i = Math.floor(x),
    j = Math.floor(z),
    a = x - i,
    b = z - j,
    u = a * a * (3 - 2 * a),
    v = b * b * (3 - 2 * b)
  return (
    (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) +
    (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v
  )
}
export const lake = (x: number, z: number) => Math.hypot(x - 52, (z + 50) * 0.76)
export function height(x: number, z: number, p: number) {
  const r = Math.hypot(x, z),
    h = noise(x * 0.036 + p * 100, z * 0.036) * 4 + noise(x * 0.14, z * 0.14) * 0.6
  const flat = Math.min(Math.hypot(x, z - 6) - 19, Math.hypot(x - 40, z) - 11, Math.hypot(x, z + 72) - 15)
  const ridge =
    clamp((r - 132) / 65, 0, 1) *
    (0.42 + noise(x * 0.05, z * 0.056)) *
    (1 - Math.abs(2 * noise(x * 0.018 + 8, z * 0.021) - 1)) ** 5 *
    (p === 0 || p === 3 ? 36 : 19)
  return (
    ridge +
    (h - 1.8) * clamp(flat / 19, 0, 1) +
    clamp((r - 87) / 90, 0, 1) *
      (noise(x * 0.009 + p, z * 0.009) * 65 +
        noise(x * 0.033, z * 0.033) * 19 +
        noise(x * 0.09, z * 0.09) * 5 -
        6) -
    clamp((25 - lake(x, z)) / 7, 0, 1) * 5
  )
}
export function skyDome(p: number) {
  const w = worlds[p]
  return new T.Mesh(
    new T.SphereGeometry(650, 32, 20),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: {
        top: { value: new T.Color(w.sky) },
        haze: { value: new T.Color(w.haze) },
        day: { value: 1 },
        time: { value: 0 },
      },
      vertexShader: `varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 v;uniform vec3 top,haze;uniform float day,time;
  float rand(vec2 p){return fract(sin(dot(p,vec2(41.1,471.7)))*43758.54);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);return mix(mix(rand(i),rand(i+vec2(1,0)),f.x),mix(rand(i+vec2(0,1)),rand(i+1.),f.x),f.y);}
  float fb(vec2 p){return .51*n(p)+.26*n(p*2.2)+.13*n(p*4.7)+.066*n(p*9.6)+.033*n(p*19.);}
  void main(){
   vec3 d=normalize(v);float h=max(0.,d.y);
   vec3 c=mix(haze,top,pow(smoothstep(0.,.77,h),.33))*day;
   c+=vec3(.5,.72,1.)*step(.998,rand(floor(d.xy*1100.)))*(1.-day);
   vec3 q=d-normalize(vec3(-.53,.42,-1.));float r=length(q)/.244;
   if(r<1.){
    float a=sqrt(1.-r*r);float sun=max(.0,dot(vec3(q.xy*4.,a),vec3(.8,.4,-.12)));
    c=mix(c,vec3(.07,.13,.21)*day+vec3(.85,.87,.87)*sun*(.46+.8*fb(q.xy*45.))+vec3(.3,.56,.92)*pow(1.-a,2.),.62);
   }
   vec2 uv=d.xz/(h+.04)*1.5+vec2(time*.004,0.);
   float clouds=smoothstep(.46,.81,fb(uv+fb(uv*.8)))*smoothstep(.025,.17,h);
   c=mix(c,vec3(1.,.94,.88)*day,clouds*.82);
   float dist=distance(d,normalize(vec3(.64,.38,-1.)));
   c+=vec3(1.,.8,.5)*day*(.021/(dist+.001)+.39*exp(-dist*7.)+step(dist,.033)*2.);
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`,
    }),
  )
}
function grit(random: () => number) {
  const size = 256,
    a = new Uint8Array(size * size * 4)
  for (let i = 0; i < a.length; i += 4) {
    const k = i / 4
    const v = 153 + random() * 75 + noise((k % 256) / 5, Math.floor(k / 256) / 5) * 26
    a.set([v, v, v, 255], i)
  }
  const t = new T.DataTexture(a, size, size)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.magFilter = T.LinearFilter
  t.minFilter = T.LinearMipmapLinearFilter
  t.generateMipmaps = true
  t.needsUpdate = true
  return t
}
export function terrain(
  scene: T.Scene,
  p: number,
  density: number,
  block: (x: number, z: number, w: number, d: number, h: number) => void,
) {
  const rand = rng(567 + p),
    w = worlds[p],
    green = p === 0 || p === 2
  const g = new T.PlaneGeometry(640, 640, 400, 400).rotateX(-Math.PI / 2)
  const a = g.attributes.position,
    colors = [],
    soil = new T.Color(w.soil),
    stone = new T.Color(w.stone)
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i),
      z = a.getZ(i),
      h = height(x, z, p)
    a.setY(i, h)
    const trail = Math.abs(x - Math.sin(z * 0.09) * 3)
    const c = soil.clone().lerp(stone, clamp(h * 0.063 + noise(x * 0.07, z * 0.07) * 0.59, 0, 1))
    if (p === 0 && h > 32) c.lerp(new T.Color(0xe4eeff), clamp((h - 32) * 0.043 + rand() * 0.22, 0, 1))
    if (green && z < 21 && z > -89) c.lerp(new T.Color(0xb39a73), clamp((3.6 - trail) / 2, 0, 0.96))
    colors.push(...c.multiplyScalar(0.72 + rand() * 0.22 + 0.5 * noise(x * 0.25, z * 0.25)).toArray())
  }
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.computeVertexNormals()
  const tex = grit(rand)
  tex.repeat.set(130, 130)
  const land = new T.Mesh(g, new T.MeshStandardMaterial({ map: tex, vertexColors: true, roughness: 1 }))
  land.receiveShadow = true
  scene.add(land)
  const water = new T.Mesh(
    new T.CircleGeometry(26, 64),
    new T.MeshPhongMaterial({
      color: w.water,
      shininess: 95,
      specular: 0xa0efff,
      emissive: p === 4 ? w.water : 0,
    }),
  )
  water.rotation.x = -Math.PI / 2
  water.scale.y = 1 / 0.76
  water.position.set(52, -1.62, -50)
  scene.add(water)
  const obj = new T.Object3D()
  function scatter(
    geo: T.BufferGeometry,
    n: number,
    col: number,
    fn: (i: number) => number | void,
    shadow = true,
  ) {
    const mat = new T.MeshStandardMaterial({
      color: col,
      side: T.DoubleSide,
      roughness: 0.94,
      vertexColors: !!geo.attributes.color,
    })
    const mesh = new T.InstancedMesh(geo, mat, n)
    mesh.castShadow = shadow
    mesh.receiveShadow = true
    let j = 0
    for (let i = 0; i < n; i++) {
      obj.rotation.set(0, rand() * 6.28, 0)
      const k = fn(i)
      if (k === undefined) continue
      obj.updateMatrix()
      mesh.setMatrixAt(j, obj.matrix)
      mesh.setColorAt(j++, new T.Color(k, k, k))
    }
    mesh.count = j
    scene.add(mesh)
  }
  function clear(x: number, z: number) {
    return (
      Math.abs(x) < 6 ||
      Math.hypot(x, z - 6) < 22 ||
      Math.hypot(x - 40, z) < 13 ||
      Math.hypot(x, z + 72) < 18 ||
      Math.hypot(x + 52, z + 30) < 13 ||
      lake(x, z) < 25
    )
  }
  scatter(new T.DodecahedronGeometry(1, 0), 1800, w.stone, (i) => {
    const x = rand() * 290 - 145,
      z = rand() * 290 - 145
    if (clear(x, z)) return
    const k = (i % 8 === 0 ? 2.9 : 0.59) * rand() + 0.12,
      h = k * (p === 1 ? 3.45 : 0.92)
    obj.position.set(x, height(x, z, p) - h * 0.21, z)
    obj.scale.set(k, h, k * 0.89)
    obj.rotation.z = rand() * 0.31
    if (h > 0.85) block(x, z, k * 1.45, k * 1.45, h * 0.72)
    return rand() * 0.69 + 0.48
  })
  if (green) {
    const m = new Parts()
    m.tube(0x493626, 0, 3.5, 0, 0.26, 7, 0, 0, 0.09, 6)
    for (let i = 0; i < 6; i++) {
      if (p === 0) {
        m.tube(
          [0x18392d, 0x1d4939, 0x264c3c][i % 3],
          0,
          3.12 + i * 0.91,
          0,
          1.28 - 0.15 * i,
          2.9,
          0,
          0,
          0.04,
          7,
        )
        for (let j = 0; j < 12; j++) {
          const r = (1.24 - i * 0.15) * (0.74 + 0.4 * rand())
          const a = j * 2.4 + i
          m.put(
            new T.ConeGeometry(r * 0.64, r * 1.82, 4).rotateZ(0.96).rotateY(a),
            j % 2 ? 0x28533c : 0x396849,
            Math.cos(a) * r,
            2.37 + i * 0.98 + rand() * 0.48,
            -Math.sin(a) * r,
          )
        }
      } else
        m.ball(
          i % 2 ? 0x14744b : 0x205156,
          Math.sin(i * 2) * 1.4,
          6 + i * 0.42,
          Math.cos(i * 2) * 1.4,
          2.7,
          1.6,
          2.5,
        )
    }
    scatter((m.done().children[0] as T.Mesh).geometry, density * (p ? 22 : 15), 0xffffff, () => {
      const x = rand() * 260 - 130,
        z = rand() * 260 - 130
      if (clear(x, z) || noise(x * 0.036, z * 0.036) < 0.33 || height(x, z, p) > 21) return
      const k = (rand() * 0.95 + 0.47) * (p === 2 ? 1.48 : 1)
      obj.position.set(x, height(x, z, p) - 0.47, z)
      obj.scale.setScalar(k)
      block(x, z, k * 0.45, k * 0.45, k * 6)
      return rand() * 0.68 + 0.62
    })
    const blades = []
    for (let i = 0; i < 9; i++) {
      const x = rand() - 0.5,
        z = rand() - 0.5
      blades.push(x, 0, z, x + 0.085, 0, z + 0.053, x + rand() * 0.28, 0.16 + rand() * 0.36, z + 0.06)
    }
    const tuft = new T.BufferGeometry()
    tuft.setAttribute('position', new T.Float32BufferAttribute(blades, 3))
    tuft.computeVertexNormals()
    scatter(
      tuft,
      density * 225,
      p ? 0x38af80 : 0xa3aa45,
      () => {
        const x = rand() * 110 - 55,
          z = rand() * 110 - 65
        if (Math.abs(x - 3 * Math.sin(z * 0.09)) < 2 || lake(x, z) < 23) return
        obj.position.set(x, height(x, z, p) - 0.08, z)
        obj.scale.setScalar(rand() + 0.52)
        return 0.48 + rand() * 0.69
      },
      false,
    )
  }
  if (p === 5)
    scatter(new T.BoxGeometry(), 360, 0x413e5c, () => {
      const x = rand() * 300 - 150,
        z = rand() * 300 - 150
      if (clear(x, z)) return
      const h = rand() * 66 + 9
      obj.position.set(x, height(x, z, p) + h * 0.44, z)
      obj.scale.set(7, h, 7)
      obj.rotation.y = 0
      block(x, z, 7, 7, h)
      return 0.3 + rand()
    })
}
