import { fieldDistance } from './operations.ts'
import * as T from 'three'
import { worlds } from './data.ts'
import { clearApproach, depthAt, floorAt, nearCave } from './geology.ts'
import { Parts } from './models.ts'
import { apron, reservedForLanding } from './landing.ts'
import { communities, inTown } from './settlements.ts'
import { expeditions, landLimit, nearbySite, rng } from './expeditions.ts'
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
export const waterLevel = [-9, -31, -4, -17, -20, -10]
const { smoothstep: smooth, lerp: mix } = T.MathUtils
function relief(x: number, z: number, p: number) {
  const hills = noise(x * 0.006 + 17 * p + 4.7, z * 0.006 - 3.3) - 0.5
  const rock = noise(x * 0.025 + 5 * p, z * 0.025 + 2) - 0.5
  const grit = noise(x * 0.085, z * 0.085 + 13 * p) - 0.5
  const rough = rock * 4 + grit * 0.65
  switch (p) {
    case 0: {
      // River valley, two glacial lakes and a broken range along the western watershed.
      const river = Math.abs(x - 108 - 58 * Math.sin(z * 0.012) - 14 * Math.sin(z * 0.038)) - 13
      const bank =
        Math.min(river, Math.hypot(x - 87, (z + 55) * 0.74) - 34, Math.hypot((x + 333) * 0.7, z - 209) - 67) +
        rock * 5
      const ridge = Math.abs(x + 368 + 0.41 * z + 56 * Math.sin(z * 0.017))
      const peak = 75 * (1 - smooth(ridge, 0, 135)) * (0.73 + hills + rock * 0.26)
      return mix(-13 + rough * 0.35, Math.max(-6, hills * 28 + rough + peak + 2), smooth(bank, -5, 23))
    }
    case 1: {
      // Wind-cut mesas, parallel dunes and a deeply incised dry canyon.
      const cut =
        Math.abs(z - 107 - 0.34 * x - 58 * Math.sin(x * 0.017) - 16 * Math.sin(x * 0.043)) + rock * 8
      const dune = Math.sin(z * 0.085 - x * 0.039 + 7 * hills)
      const mesa = smooth(hills + rock * 0.14, 0.09, 0.21)
      const shelf = 32 * mesa + 12 * hills + rough + 4 * dune * (1 - mesa)
      const gorge = -27 + rough + 11 * smooth(cut, 13, 22)
      const oasis = Math.hypot(x + 235, (z - 82) * 0.64)
      return Math.min(mix(gorge, shelf, smooth(cut, 28, 51)), mix(-36, 55, smooth(oasis, 20, 76)))
    }
    case 2: {
      // Braided marshes, low islands and steep jungle outcrops.
      const branch = Math.min(
        Math.abs(x + 99 + z * 0.32 + 58 * Math.sin(z * 0.023)),
        Math.abs(z - 95 + 84 * Math.sin(x * 0.013 + 1.7) + 25 * Math.sin(x * 0.037)),
      )
      const karst = 33 * smooth(hills + 0.19 * rock, 0.13, 0.35)
      return mix(-8 + rock * 3, hills * 17 + rough + karst, smooth(branch + rock * 12, 12, 46))
    }
    case 3: {
      const axis = x * 0.83 + z * 0.55 + 27 * Math.sin(z * 0.017) + rock * 5
      const fjord = Math.min(Math.abs(axis + 102) - 29, Math.abs(axis - 291) - 19)
      const teeth = 0.5 - 0.5 * Math.cos(0.041 * axis + 3 * hills + 0.9 * Math.sin(z * 0.026))
      const spine = 58 * teeth ** 3 * smooth(hills, -0.32, 0.2)
      return mix(-22 + rough * 0.5, Math.max(-13, 32 * hills + rough * 1.6 + spine), smooth(fjord, -6, 52))
    }
    case 4: {
      const seam = Math.min(
        Math.abs(x - 96 + 0.66 * z + 23 * Math.sin(z * 0.029)),
        Math.abs(z + 238 - 0.28 * x + 51 * Math.sin(x * 0.018)),
        Math.abs(z - 327 + 57 * Math.sin(x * 0.03)),
      )
      const cones = Math.max(
        0,
        102 - Math.hypot(x + 207, z - 95) * 0.67,
        81 - Math.hypot(x - 370, z + 282) * 0.52,
        98 - Math.hypot(x + 406, z + 417) * 0.61,
      )
      const basalt = Math.max(-15, hills * 39 + rough * 1.8 + cones)
      const bridge = 1 - smooth(Math.abs(Math.sin((x + z * 0.59) * 0.013)), 0.08, 0.3)
      return mix(-25 + rough * 0.6, basalt, Math.max(bridge, smooth(seam + rock * 9, 6, 36)))
    }
    default: {
      // Engineered terraces, sunken canals and orthogonal streets.
      const canal = Math.min(Math.abs(x + 129), Math.abs(z - 184), Math.abs(x - 358), Math.abs(z + 361))
      const platform =
        18 * smooth(Math.sin(x * 0.014 + 1.3) + Math.cos(z * 0.021 + 3) + 3 * hills, 0.5, 0.95) -
        6 * smooth(Math.sin(z * 0.023 + 2 * hills), 0.25, 0.65)
      return mix(-14, platform + rough * 0.24, smooth(canal, 9, 21))
    }
  }
}
// Level only actual footprints. Cache their elevations so a remote site never
// creates an underwater spawn or a discontinuity across a sector boundary.
const pads = communities.map((list, p) =>
  list.map((t) => ({ ...t, y: Math.max(waterLevel[p] + 3, relief(t.x, t.z, p)) })),
)
const levels = new Map(
  expeditions.flatMap((list, p) =>
    list.map((site) => [site, site ? Math.max(waterLevel[p] + 2, relief(site.x, site.z, p)) : 0] as const),
  ),
)
export function height(x: number, z: number, p: number) {
  const edge = Math.max(Math.abs(x - apron.x) - apron.w / 2, Math.abs(z - apron.z) - apron.d / 2)
  if(edge<=3) return 0
  return terrainHeight(x,z,p) * smooth(edge,3,19)
}
function terrainHeight(x:number,z:number,p:number){
  let y = relief(x, z, p)
  if (Math.abs(x) < 100 && Math.abs(z) < 130) {
    const pad = Math.min(
      Math.hypot(x, z - 6) - 20,
      Math.hypot(x - 43, z + 2) - 11,
      Math.hypot(x + 52, z + 30) - 10,
      Math.hypot(x - 2, z + 74) - 16,
      Math.hypot(x, z - clamp(z, -60, 0)) - 6,
    )
    y = mix(0, y, smooth(pad, 0, 24))
  }
  const field = fieldDistance(p, x, z)
  if (p === 5 && field <= 0) return 0
  if (field < 20) y = mix(0, y, smooth(field, 0, 20))
  const site = nearbySite(x, z, p)
  if (site) {
    const d2 = (site.x - x) ** 2 + (site.z - z) ** 2
    if (d2 < 60 ** 2) y = mix(levels.get(site)!, y, smooth(Math.sqrt(d2), 20, 60))
  }
  for (const t of pads[p]) {
    const d2 = (x - t.x) ** 2 + (z - t.z) ** 2
    if (d2 < (t.radius + 44) ** 2) {
      const blend = 36 + 16 * (noise(x * 0.037, z * 0.037) - 0.5)
      const settlement = mix(t.y,y,smooth(Math.sqrt(d2),t.radius,t.radius+blend))
      return p === 5 ? mix(0, settlement, smooth(field, 0, 12)) : settlement
    }
  }
  const cave = nearCave(p, x, z, 16)
  if (cave) {
    const d = depthAt(cave, z)
    const edge = Math.max(Math.abs(x - cave.x) - 16, -d, d - cave.length - 6)
    return mix(floorAt(cave, d), y, smooth(edge, 0, 16))
  }
  return p === 5 ? mix(0, y, smooth(field, 0, 12)) : y
}
function surface(p: number) {
  const ice = p === 3,
    lava = p === 4
  const material = new T.ShaderMaterial({
    fog: true,
    uniforms: {
      ...T.UniformsUtils.clone(T.UniformsLib.fog),
      clock: { value: 0 },
      tint: { value: new T.Color(worlds[p].water) },
      sunlight: { value: 1 },
    },
    vertexShader: `
      varying vec3 at;
      #include <fog_pars_vertex>
      void main(){
        at=(modelMatrix*vec4(position,1.)).xyz;
        vec4 mvPosition=viewMatrix*vec4(at,1.);
        gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `
      varying vec3 at;
      uniform float clock, sunlight;
      uniform vec3 tint;
      #include <fog_pars_fragment>
      float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      float field(vec2 p){
        vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
      }
      void main(){
        vec2 uv=at.xz;
        float t=clock*${ice ? '0.0' : lava ? '0.16' : '0.48'};
        float flow=field(uv*.27+vec2(.1,t*.4));
        float ripple=field(uv*vec2(.64,1.9)+vec2(flow*2.,t))*.45+flow*.55;
        float rim=pow(1.-abs(normalize(cameraPosition-at).y),3.);
        ${
          lava
            ? `vec3 c=mix(vec3(.09,.018,.009),tint*1.6,smoothstep(.3,.59,ripple))+vec3(.75,.55,.04)*smoothstep(.55,.8,ripple);`
            : ice
              ? `vec3 c=mix(tint,vec3(.86,.97,1.),.24+flow*.5+.22*smoothstep(.47,.5,ripple)) * sunlight;`
              : `vec3 c=(mix(tint*(.48+ripple*.65),vec3(.65,.83,.91),rim*.52)+vec3(.6)*smoothstep(.72,.9,ripple))*sunlight;`
        }
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  })
  const sheet = new T.Mesh(new T.PlaneGeometry(2360, 2360), material)
  sheet.renderOrder = 1
  sheet.rotation.x = -Math.PI / 2
  sheet.position.y = waterLevel[p]
  return sheet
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
        moon: {
          value: new T.Vector4(
            [-0.53, 0.16, -0.27, -0.72, 0.34, -0.15][p],
            [0.42, 0.36, 0.53, 0.27, 0.4, 0.52][p],
            -1,
            [0.244, 0.106, 0.32, 0.19, 0.15, 0.35][p],
          ),
        },
        rim: { value: new T.Color(w.accent) },
        day: { value: 1 },
        time: { value: 0 },
      },
      vertexShader: `varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 v;uniform vec3 top,haze,rim;uniform vec4 moon;uniform float day,time;
  float rand(vec2 p){return fract(sin(dot(p,vec2(41.1,471.7)))*43758.54);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);return mix(mix(rand(i),rand(i+vec2(1,0)),f.x),mix(rand(i+vec2(0,1)),rand(i+1.),f.x),f.y);}
  float fb(vec2 p){return .51*n(p)+.26*n(p*2.2)+.13*n(p*4.7)+.066*n(p*9.6)+.033*n(p*19.);}
  void main(){
   vec3 d=normalize(v);float h=max(0.,d.y);
   vec3 c=mix(haze,top,pow(smoothstep(0.,.77,h),.33))*day;
   c+=vec3(.5,.72,1.)*step(.998,rand(floor(d.xy*1100.)))*(1.-day);
   vec3 q=(d-normalize(moon.xyz))/moon.w;float r=length(q);
   if(r<1.){
    float a=sqrt(1.-r*r);float sun=max(.0,dot(vec3(q.xy,a),vec3(.8,.4,-.12)));
    c=mix(c,vec3(.07,.13,.21)*day+mix(vec3(.87),rim,.32)*sun*(.46+.8*fb(q.xy*11.))+rim*pow(1.-a,2.),.62);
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
    const u = k % 256,
      v = Math.floor(k / 256)
    const grit = random()
    const stone = noise(u / 3, v / 3)
    const shade = Math.min(255, 110 + grit * 79 + stone * 44 + noise(u / 15, v / 15) * 42)
    a.set([shade, shade, shade, 255], i)
  }
  const t = new T.DataTexture(a, size, size)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.magFilter = T.LinearFilter
  t.minFilter = T.LinearMipmapLinearFilter
  t.generateMipmaps = true
  t.needsUpdate = true
  return t
}
function groundCover(p: number) {
  if (p === 5) return
  const m = new Parts()
  for (let j = 0; j < 6; j++) {
    const a = j * 2.4,
      x = 0.48 * Math.cos(a),
      z = 0.48 * Math.sin(a),
      h = 0.46 + 0.1 * j
    if (!p || p === 1) {
      m.put(
        new T.OctahedronGeometry(1).scale(0.135, h, 0.11),
        p === 1 ? 0x69917a : 0x526729,
        x,
        h * 0.49,
        z,
        0,
        -a,
        -0.79,
      )
      if (j % 2 === 0) m.put(new T.IcosahedronGeometry(0.104), p ? 0xff8644 : 0xffcd56, x, h + 0.1, z)
    } else if (p === 2) {
      m.tube(0x84eac5, x, h * 0.5, z, 0.065, h, 0, 0, 0.04, 5)
      m.tube(j % 2 ? 0xec60de : 0x9246bb, x, h, z, 0.35, 0.32, 0, 0, 0.06, 7)
      m.tube(0xffbafa, x, h - 0.15, z, 0.35, 0.059, 0, 0, 0.35, 7)
    } else if (p === 3) {
      m.put(
        new T.OctahedronGeometry(1).scale(0.18, h * 1.29, 0.19),
        j % 2 ? 0x8ddfff : 0x67b7da,
        x,
        h * 0.5,
        z,
        0,
        -a,
        -0.51,
      )
    } else {
      m.tube(0x221e2c, x, h * 0.4, z, 0.27, h, 0, 0, 0.195, 6)
      m.tube(0xff7023, x, h * 0.78, z, 0.219, 0.091, 0, 0, 0.219, 6)
    }
  }
  return (m.done().children[0] as T.Mesh).geometry
}
export type Terrain = {
  update(cam: T.Vector3, range: number, time: number, day: number): void
  clearPad(x: number, z: number): void
  sample(x: number, z: number): number
}
export function* terrain(
  scene: T.Scene,
  p: number,
  density: number,
  addObstacle: (x: number, z: number, w: number, d: number, h: number) => void,
): Generator<void, Terrain> {
  // Stable per-planet seeds for the landing zone.
  const rand = rng([2674460471, 2278806615, 2958952676, 3639098737, 24277502, 704423563][p]),
    w = worlds[p],
    green = p === 0 || p === 2
  const tex = grit(rand)
  const size = 108,
    extent = landLimit / size
  tex.repeat.set(22, 22)
  tex.anisotropy = 4
  const material = new T.MeshStandardMaterial({
    map: tex,
    bumpMap: tex,
    bumpScale: p === 3 ? 0.012 : 0.032,
    vertexColors: true,
    roughness: p === 3 ? 0.68 : 0.96,
  })
  // A second rotated sampling scale masks repeated tiles on exposed slopes.
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      `
      #include <map_fragment>
      vec2 patchUV=mat2(.144,.092,-.092,.144)*vMapUv;
      float mineral=texture2D(map,patchUV).r;
      diffuseColor.rgb*=mix(vec3(.58,.55,.51),vec3(1.26,1.25,1.24),smoothstep(.50,.94,mineral));
    `,
    )
  }
  const soil = new T.Color(w.soil),
    stone = new T.Color(w.stone),
    snow = new T.Color(0xe4eeff)
  const c = new T.Color(),
    ember = new T.Color(0xab3515),
    path = new T.Color(0xb39a73)
  const tiles: { x: number; z: number; decor: T.Group }[] = []
  // Cache the two-metre grid. Interpolate the same triangle as PlaneGeometry,
  // especially where the canyon rims and banks curve sharply between vertices.
  const stride = landLimit + 1
  const elevations = new Float32Array(stride * stride)
  function sample(x: number, z: number) {
    if (Math.max(Math.abs(x), Math.abs(z)) >= landLimit) return height(x, z, p)
    const u = (x + landLimit) / 2,
      v = (z + landLimit) / 2
    const i = Math.floor(u),
      j = Math.floor(v),
      a = u - i,
      b = v - j
    const k = j * stride + i
    const right = elevations[k + 1],
      bottom = elevations[k + stride]
    if (a + b <= 1) {
      const y = elevations[k]
      return y + (right - y) * a + (bottom - y) * b
    }
    const y = elevations[k + stride + 1]
    return y + (bottom - y) * (1 - a) + (right - y) * (1 - b)
  }
  // Continue each biome past the playable area, retaining matching tile edges.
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
        if (Math.abs(x) <= landLimit && Math.abs(z) <= landLimit)
          elevations[((z + landLimit) * stride + x + landLimit) / 2] = h
        const grain = hash(x, z)
        c.copy(soil).lerp(stone, clamp((h - 7) * 0.021 + noise(x * 0.035, z * 0.035) * 0.67, 0, 1))
        if (p === 0 && h > 32) c.lerp(snow, clamp((h - 32) * 0.065 + grain * 0.22, 0, 1))
        if (p === 1 && (h < -8 || h > 12)) c.lerp(stone, 0.42 + 0.34 * Math.sin(h * 1.35))
        if (p === 4 && h < -9) c.lerp(ember, smooth(-h, 9, 22))
        if (green && h < waterLevel[p] + 2) c.lerp(path, smooth(waterLevel[p] - h, -2, 1))
        if (green && z < 21 && z > -89) {
          const trail = Math.abs(x - Math.sin(z * 0.09) * 3)
          c.lerp(path, clamp((3.6 - trail) / 2, 0, 0.96))
        }
        const cave = nearCave(p, x, z)
        if (cave) c.lerp(stone, 0.6).multiplyScalar(1 - 0.72 * smooth(depthAt(cave, z), 0, 9))
        c.multiplyScalar(0.72 + grain * 0.22 + 0.5 * noise(x * 0.25, z * 0.25)).toArray(colors, i * 3)
      }
      g.setAttribute('color', new T.BufferAttribute(colors, 3))
      g.computeVertexNormals()
      for (let i = 0; i < a.count; i++) {
        const steep = 1 - g.attributes.normal.getY(i)
        if (steep < 0.038) continue
        c.fromArray(colors, 3 * i).lerp(stone, Math.min(0.84, steep * 2.7))
        if (p === 1 || p === 4) c.multiplyScalar(0.8 + 0.19 * Math.sin(a.getY(i) * 2.3))
        c.toArray(colors, i * 3)
      }

      const ground = new T.Mesh(g, material)
      ground.position.set(cx, 0, cz)
      ground.receiveShadow = true
      const decor = new T.Group()
      scene.add(ground, decor)
      // Let the camera frustum cull the continuous terrain. Hiding individual
      // ground tiles by distance leaves gaps in front of the distant ridges.
      tiles.push({ x: cx, z: cz, decor })
      yield
    }
  const water = surface(p)
  scene.add(water)
  const obj = new T.Object3D()
  const wind = { value: 0 }
  const detail = groundCover(p)
  let grass: T.BufferGeometry | undefined
  // Run the seeded placement first. Reject both the mesh and its collider
  // together, including canopies extending beyond the trunk.
  const block = (x: number, z: number, w: number, d: number, h: number) => {
    if (!reservedForLanding(x, z, 10)) addObstacle(x, z, w, d, h)
  }
  const grassBatches: T.InstancedMesh[] = []
  function* scatter(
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
    if (geo === grass)
      mat.onBeforeCompile = (shader) => {
        shader.uniforms.wind = wind
        shader.vertexShader =
          'uniform float wind;\n' +
          shader.vertexShader.replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\ntransformed.x+=position.y*.31*sin(wind+instanceMatrix[3].x*.81+instanceMatrix[3].z*.49);',
          )
      }
    mesh.castShadow = shadow
    mesh.receiveShadow = true
    let j = 0
    const shade = new T.Color()
    for (let i = 0; i < n; i++) {
      if (i && i % 256 === 0) yield
      obj.rotation.set(0, rand() * 6.28, 0)
      const k = fn(i)
      if (k === undefined || clearApproach(p, obj.position.x, obj.position.z)) continue
      if (reservedForLanding(obj.position.x, obj.position.z, geo === grass ? 2 : 10)) continue
      obj.updateMatrix()
      mesh.setMatrixAt(j, obj.matrix)
      mesh.setColorAt(j++, shade.setRGB(k, k, k))
    }
    mesh.count = j
    if (geo === grass || geo === detail) grassBatches.push(mesh)
    parent.add(mesh)
  }
  function clear(x: number, z: number) {
    return (
      fieldDistance(p, x, z) < 4 ||
      Math.abs(x) < 6 ||
      Math.hypot(x, z - 6) < 22 ||
      Math.hypot(x - 40, z) < 13 ||
      Math.hypot(x, z + 72) < 18 ||
      Math.hypot(x + 52, z + 30) < 13 ||
      sample(x, z) < waterLevel[p] + 0.4 ||
      inTown(x, z, p, 3)
    )
  }
  yield* scatter(new T.DodecahedronGeometry(1, 0), 1800, w.stone, (i) => {
    const x = rand() * 290 - 145,
      z = rand() * 290 - 145
    if (clear(x, z)) return
    const k = (i % 8 === 0 ? 2.9 : 0.59) * rand() + 0.12,
      h = k * (p === 1 ? 3.45 : 0.92)
    obj.position.set(x, sample(x, z) - h * 0.21, z)
    obj.scale.set(k, h, k * 0.89)
    obj.rotation.z = rand() * 0.31
    if (h > 0.85) block(x, z, k * 1.45, k * 1.45, h * 0.72)
    return rand() * 0.69 + 0.48
  })
  if (green) {
    yield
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
        for (let j = 0; j < 7; j++) {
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
        m.put(
          new T.IcosahedronGeometry(1, 1).scale(2.7, 1.6, 2.5),
          i % 2 ? 0x14744b : 0x205156,
          Math.sin(i * 2) * 1.4,
          6 + i * 0.42,
          Math.cos(i * 2) * 1.4,
        )
    }
    yield* scatter((m.done().children[0] as T.Mesh).geometry, density * (p ? 22 : 15), 0xffffff, () => {
      const x = rand() * 260 - 130,
        z = rand() * 260 - 130
      if (clear(x, z) || noise(x * 0.036, z * 0.036) < 0.33 || sample(x, z) > 21) return
      const k = (rand() * 0.95 + 0.47) * (p === 2 ? 1.48 : 1)
      obj.position.set(x, sample(x, z) - 0.47, z)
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
    yield* scatter(
      tuft,
      density * 225,
      p ? 0x38af80 : 0xa3aa45,
      () => {
        const x = rand() * 110 - 55,
          z = rand() * 110 - 65
        if (Math.abs(x - 3 * Math.sin(z * 0.09)) < 2 || sample(x, z) < waterLevel[p]) return
        obj.position.set(x, sample(x, z) - 0.08, z)
        obj.scale.setScalar(rand() + 0.52)
        return 0.48 + rand() * 0.69
      },
      false,
    )
  }
  const tower = new Parts()
  tower.box(0x38344f, 0, 0, 0, 0.96, 1, 0.96)
  tower.box(0x262740, 0, 0.51, 0, 0.68, 0.09, 0.68)
  tower.box(0x444054, 0.06, 0.57, 0, 0.41, 0.07, 0.49)
  tower.box(0x15172a, 0.14, 0.65, 0.1, 0.034, 0.19, 0.033)
  tower.box(0xfd7655, 0.14, 0.75, 0.1, 0.046, 0.008, 0.046)
  for (const s of [-1, 1]) {
    tower.box(0x9876b4, 0.46 * s, -0.04, 0.46 * s, 0.12, 0.95, 0.12)
    tower.box(0x73eaeb, 0.48 * s, 0.08, 0.5 * s, 0.045, 0.63, 0.05)
    for (let i = 0; i < 7; i++) {
      const y = i * 0.105 - 0.31
      tower.box(0x15142c, 0, y, s * 0.48, 0.82, 0.046, 0.024)
      const lights = i % 3 === 0 ? 0xffcf98 : 0x8691ae
      tower.box(lights, 0.13 * ((i % 5) - 2), y, s * 0.496, 0.125, 0.021, 0.01)
      tower.box(lights, s * 0.496, y, -0.13 * ((i % 5) - 2), 0.01, 0.021, 0.125)
      tower.box(i % 3 ? 0x15142c : 0x728cae, s * 0.48, y, 0, 0.024, 0.036, 0.82)
    }
  }
  const ruin = (tower.done().children[0] as T.Mesh).geometry
  if (p === 5)
    yield* scatter(ruin, 280, 0xffffff, () => {
      const x = rand() * 300 - 150,
        z = rand() * 300 - 150
      if (clear(x, z)) return
      const h = rand() * 66 + 9
      obj.position.set(x, sample(x, z) + h * 0.44, z)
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
  const spire = p === 5 ? ruin : new T.CylinderGeometry(p === 3 ? 0.02 : 0.66, 1, 1, 6)
  for (const { x: cx, z: cz, decor } of tiles) {
    if (Math.abs(cx) > landLimit || Math.abs(cz) > landLimit) continue
    yield
    const random = rng(197 + p * 997 + cx * 8191 + cz)
    function* scatterTile(
      geo: T.BufferGeometry,
      n: number,
      color: number,
      radius: number,
      place: (x: number, z: number, y: number) => number | void,
      shadow = true,
    ) {
      yield* scatter(
        geo,
        n,
        color,
        () => {
          const x = cx + (random() - 0.5) * size,
            z = cz + (random() - 0.5) * size
          if (Math.max(Math.abs(x), Math.abs(z)) < radius) return
          const site = nearbySite(x, z, p)
          if (site && (x - site.x) ** 2 + (z - site.z) ** 2 < 23 ** 2) return
          const h = sample(x, z)
          if (fieldDistance(p, x, z) < 4 || h <= waterLevel[p] || inTown(x, z, p, 4)) return
          return place(x, z, h)
        },
        shadow,
        decor,
      )
    }
    yield* scatterTile(rock, 96, w.stone, 145, (x, z, y) => {
      const k = 0.22 + random() ** 4 * 2.7
      obj.position.set(x, y - k * 0.27, z)
      obj.scale.set(k, k * 0.93, k * 0.8)
      if (k > 1) block(x, z, k * 1.4, k * 1.4, k * 0.65)
      return 0.48 + random() * 0.65
    })
    if (grove && grass) {
      yield* scatterTile(grove, density * (p ? 3 : 2), 0xffffff, 130, (x, z, y) => {
        if (noise(x * 0.019, z * 0.019) < 0.39 || (!p && y > 36)) return
        const k = (0.64 + random() * 0.94) * (p ? 1.33 : 1)
        obj.position.set(x, y, z)
        obj.scale.setScalar(k)
        block(x, z, k * 0.5, k * 0.5, 6 * k)
        return 0.61 + random() * 0.68
      })
      yield* scatterTile(
        grass,
        density * 14,
        p ? 0x38af80 : 0xa3aa45,
        60,
        (x, z, y) => {
          if (!p && y > 34) return
          obj.position.set(x, y - 0.1, z)
          obj.scale.setScalar(0.85 + random() * 1.4)
          return 0.49 + random() * 0.65
        },
        false,
      )
    } else {
      yield* scatterTile(
        spire,
        p === 5 ? 42 : 24,
        p === 5 ? 0xffffff : p === 3 ? 0x9fdfff : w.stone,
        150,
        (x, z, y) => {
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
        },
      )
    }
    if (detail && density > 0) {
      yield* scatterTile(
        detail,
        density * 2,
        0xffffff,
        0,
        (x, z, y) => {
          if (Math.max(Math.abs(x), Math.abs(z)) < 100 && clear(x, z)) return
          if (noise(x * 0.047, z * 0.047) < 0.34) return
          const k = 0.38 + random() ** 2 * (p === 3 ? 2.4 : 1.15)
          obj.position.set(x, y - 0.08, z)
          obj.scale.setScalar(k)
          return 0.75 + random() * 0.58
        },
        false,
      )
    }
  }
  function update(cam: T.Vector3, range: number, time: number, day: number) {
    wind.value = time * 2.6
    water.material.uniforms.clock.value = time
    water.material.uniforms.sunlight.value = day
    for (const tile of tiles) {
      const d2 = (tile.x - cam.x) ** 2 + (tile.z - cam.z) ** 2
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
  return { update, clearPad, sample }
}
