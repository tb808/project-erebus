import * as T from 'three'
import { worlds } from './data.ts'
import { Parts } from './models.ts'
import { landLimit, nearbySite, rng } from './expeditions.ts'
export { rng }
export const clamp = T.MathUtils.clamp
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
function landingHeight(x: number, z: number, p: number) {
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
function upland(x: number, z: number, p: number) {
  const hills = noise(x * 0.005 + p * 13, z * 0.005)
  const detail = noise(x * 0.024, z * 0.024 + p) * 5 + noise(x * 0.08, z * 0.08) * 0.65
  if (p === 1) return hills * 27 + Math.sin(z * 0.064 + hills * 13 + x * 0.03) * 5 + detail * 0.4
  if (p === 2) return hills * 16 + detail * 1.4
  if (p === 4) return 40 * Math.abs(hills - 0.44) + detail * 1.6
  if (p === 5) return hills * 9 + detail * 0.5
  const ridge = 1 - Math.abs(2 * noise(x * 0.008 + p, z * 0.008) - 1)
  return hills * (p === 3 ? 55 : 36) + ridge * ridge * (p === 3 ? 16 : 9) + detail
}
export function height(x: number, z: number, p: number) {
  const r2 = x * x + z * z
  if (r2 <= 110 ** 2) return landingHeight(x, z, p)
  let y = upland(x, z, p)
  const site = nearbySite(x, z, p)
  if (site) {
    const d2 = (site.x - x) ** 2 + (site.z - z) ** 2
    if (d2 < 55 ** 2)
      y = T.MathUtils.lerp(upland(site.x, site.z, p), y, T.MathUtils.smoothstep(Math.sqrt(d2), 20, 55))
  }
  if (r2 < 186 ** 2)
    return T.MathUtils.lerp(landingHeight(x, z, p), y, T.MathUtils.smoothstep(Math.sqrt(r2), 110, 186))
  // Continue the skyline well beyond the playable edge.
  return (
    y +
    T.MathUtils.smoothstep(Math.max(Math.abs(x), Math.abs(z)), landLimit, landLimit + 180) *
      (30 + noise(x * 0.013, z * 0.013) * 95)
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
  // Original random states just before grit(), so the landing area's rocks,
  // trees and ore stay in place around bases in existing saves.
  const rand = rng([2674460471, 2278806615, 2958952676, 3639098737, 24277502, 704423563][p]),
    w = worlds[p],
    green = p === 0 || p === 2
  const tex = grit(rand)
  const size = 108,
    extent = landLimit / size
  tex.repeat.set(22, 22)
  const material = new T.MeshStandardMaterial({ map: tex, vertexColors: true, roughness: 1 })
  const soil = new T.Color(w.soil),
    stone = new T.Color(w.stone),
    snow = new T.Color(0xe4eeff)
  const c = new T.Color(),
    path = new T.Color(0xb39a73)
  const tiles: { x: number; z: number; ground: T.Mesh; decor: T.Group }[] = []
  // Stretch the outermost row into the distant mountains, retaining matching edges.
  function axis(i: number) {
    if (i === -extent - 1) return { start: -landLimit - size * 5, width: size * 5 }
    return { start: i * size, width: i === extent ? size * 5 : size }
  }
  for (let j = -extent - 1; j <= extent; j++)
    for (let k = -extent - 1; k <= extent; k++) {
      const u = axis(j),
        v = axis(k)
      const g = new T.PlaneGeometry(u.width, v.width, size / 2, size / 2).rotateX(-Math.PI / 2)
      const a = g.attributes.position,
        colors = new Float32Array(a.count * 3)
      const cx = u.start + u.width / 2,
        cz = v.start + v.width / 2
      for (let i = 0; i < a.count; i++) {
        const x = cx + a.getX(i),
          z = cz + a.getZ(i),
          h = height(x, z, p)
        a.setY(i, h)
        const grain = hash(x, z)
        c.copy(soil).lerp(stone, clamp((h - 15) * 0.024 + noise(x * 0.035, z * 0.035) * 0.7, 0, 1))
        if (p === 0 && h > 32) c.lerp(snow, clamp((h - 32) * 0.065 + grain * 0.22, 0, 1))
        if (green && z < 21 && z > -89) {
          const trail = Math.abs(x - Math.sin(z * 0.09) * 3)
          c.lerp(path, clamp((3.6 - trail) / 2, 0, 0.96))
        }
        c.multiplyScalar(0.72 + grain * 0.22 + 0.5 * noise(x * 0.25, z * 0.25)).toArray(colors, i * 3)
      }
      g.setAttribute('color', new T.BufferAttribute(colors, 3))
      g.computeVertexNormals()
      const ground = new T.Mesh(g, material)
      ground.position.set(cx, 0, cz)
      ground.receiveShadow = true
      const decor = new T.Group()
      scene.add(ground, decor)
      tiles.push({ x: cx, z: cz, ground, decor })
    }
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
  let grass: T.BufferGeometry | undefined
  const grassBatches: T.InstancedMesh[] = []
  function scatter(
    geo: T.BufferGeometry,
    n: number,
    col: number,
    fn: (i: number) => number | void,
    shadow = true,
    parent: T.Object3D = scene,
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
    if (geo === grass) grassBatches.push(mesh)
    parent.add(mesh)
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
      if (clear(x, z) || noise(x * 0.036, z * 0.036) < 0.33 || landingHeight(x, z, p) > 21) return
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
    grass = tuft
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

  // Lightweight silhouettes for the wilderness. Each tile has its own instance
  // batches, so distant forests and city blocks don't all render at once.
  const tree = new Parts()
  if (green) {
    tree.tube(0x48372a, 0, 3, 0, 0.32, 7.6, 0, 0, 0.18, 5)
    for (let i = 0; i < 3; i++) {
      if (!p)
        tree.tube([0x18392d, 0x24573d, 0x326646][i], 0, 3.9 + i * 1.65, 0, 2.1 - i * 0.39, 4, 0, 0, 0.08, 7)
      else
        tree.put(
          new T.IcosahedronGeometry(1).scale(3.2, 2.4, 3.2),
          [0x165245, 0x14744b, 0x248156][i],
          Math.sin(i * 2.1) * 1.7,
          6 + i * 1.1,
          Math.cos(i * 2.1) * 1.7,
        )
    }
  }
  const grove = green ? (tree.done().children[0] as T.Mesh).geometry : undefined
  const rock = new T.DodecahedronGeometry(1)
  const spire = p === 5 ? new T.BoxGeometry() : new T.CylinderGeometry(p === 3 ? 0.02 : 0.66, 1, 1, 6)
  for (const { x: cx, z: cz, decor } of tiles) {
    if (Math.abs(cx) > landLimit || Math.abs(cz) > landLimit) continue
    const random = rng(197 + p * 997 + cx * 8191 + cz)
    function scatterTile(
      geo: T.BufferGeometry,
      n: number,
      color: number,
      radius: number,
      place: (x: number, z: number, y: number) => number | void,
      shadow = true,
    ) {
      scatter(
        geo,
        n,
        color,
        () => {
          const x = cx + (random() - 0.5) * size,
            z = cz + (random() - 0.5) * size
          if (Math.max(Math.abs(x), Math.abs(z)) < radius) return
          const site = nearbySite(x, z, p)
          if (site && (x - site.x) ** 2 + (z - site.z) ** 2 < 23 ** 2) return
          return place(x, z, height(x, z, p))
        },
        shadow,
        decor,
      )
    }
    scatterTile(rock, 96, w.stone, 145, (x, z, y) => {
      const k = 0.22 + random() ** 4 * 2.7
      obj.position.set(x, y - k * 0.27, z)
      obj.scale.set(k, k * 0.93, k * 0.8)
      if (k > 1) block(x, z, k * 1.4, k * 1.4, k * 0.65)
      return 0.48 + random() * 0.65
    })
    if (grove && grass) {
      scatterTile(grove, density * (p ? 3 : 2), 0xffffff, 130, (x, z, y) => {
        if (noise(x * 0.019, z * 0.019) < 0.39 || (!p && y > 36)) return
        const k = (0.64 + random() * 0.94) * (p ? 1.33 : 1)
        obj.position.set(x, y, z)
        obj.scale.setScalar(k)
        block(x, z, k * 0.5, k * 0.5, 6 * k)
        return 0.61 + random() * 0.68
      })
      scatterTile(
        grass,
        density * 14,
        p ? 0x38af80 : 0xa3aa45,
        60,
        (x, z, y) => {
          if ((!p && y > 34) || lake(x, z) < 25) return
          obj.position.set(x, y - 0.1, z)
          obj.scale.setScalar(0.85 + random() * 1.4)
          return 0.49 + random() * 0.65
        },
        false,
      )
    } else {
      scatterTile(spire, p === 5 ? 42 : 24, p === 3 ? 0x9fdfff : w.stone, 150, (x, z, y) => {
        if (noise(x * 0.015, z * 0.015) < 0.47) return
        const city = p === 5,
          width = city ? 5 + random() * 6 : 1 + random() * 2.5
        const h = (city ? 56 : p === 1 ? 16 : 10) * random() + 4
        obj.position.set(x, y + h * 0.5 - 1.5, z)
        obj.scale.set(width, h, width)
        if (city) obj.rotation.y = 0
        const d = city ? width : width * 1.5
        block(x, z, d, d, h - 1.5)
        return 0.46 + random() * 0.78
      })
    }
  }
  function update(cam: T.Vector3, range: number) {
    for (const tile of tiles) {
      const d2 = (tile.x - cam.x) ** 2 + (tile.z - cam.z) ** 2
      tile.ground.visible =
        d2 < (range * 1.7 + 80) ** 2 || Math.max(Math.abs(tile.x), Math.abs(tile.z)) > landLimit
      tile.decor.visible = d2 < (range + 72) ** 2
    }
  }
  // Clear the footprint on placement too, without reseeding the surrounding vegetation.
  function clearPad(x: number, z: number) {
    for (const batch of grassBatches) {
      const matrices = batch.instanceMatrix,
        a = matrices.array
      for (let i = 0; i < batch.count; i++) {
        const k = i * 16 + 12
        if (Math.abs(a[k] - x) > 3.48 || Math.abs(a[k + 2] - z) > 3.48) continue
        a[k + 1] -= 3
        matrices.needsUpdate = true
      }
    }
  }
  return { update, clearPad }
}
