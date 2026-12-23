import * as T from 'three'
import { decks } from './decks.ts'
import { shuttle } from './models.ts'
import { cameraClearance } from './system.ts'

const V = T.Vector3
const { smoothstep, clamp } = T.MathUtils

// The same nozzles drive the orbital view and the last leg of a surface launch.
export class Thrusters extends T.Group {
  private plumes: T.Mesh[] = []
  constructor(ship: T.Group, id: number, vertical = false) {
    super()
    const { bow, wing } = decks[id]
    const jets: number[][] = vertical
      ? [-1, 1].flatMap((s) =>
          [-1, 1].map((t) => [
            s * (id < 4 ? 2.62 : wing * 0.54),
            id < 4 ? 1.42 : 2.18,
            t * bow * 0.28,
            id < 4 ? 0.38 : wing * 0.064,
          ]),
        )
      : ship.userData.nozzles
    const geometry = new T.CylinderGeometry(0.065, 1, 1, 24, 1, true)
      .translate(0, 0.5, 0)
      .rotateX(Math.PI / 2)
    const material = new T.ShaderMaterial({
      uniforms: {
        tint: { value: new T.Color(id === 3 || id === 6 ? 0xff551c : id === 7 ? 0x61ffae : 0x38bdff) },
      },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
      vertexShader: `varying float t;
        void main(){t=position.z; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying float t;uniform vec3 tint;
        void main(){
          vec3 light=mix(vec3(1.),tint,smoothstep(0.,.38,t));
          gl_FragColor=vec4(light,.6*pow(max(0.,1.-t),1.65));
          #include <colorspace_fragment>
        }`,
    })
    for (const [x, y, z, r] of jets) {
      const plume = new T.Mesh(geometry, material)
      plume.position.set(x, y, z)
      plume.scale.set(r, r, 1)
      if (vertical) plume.rotation.x = Math.PI / 2
      this.add(plume)
      this.plumes.push(plume)
    }
    ship.add(this)
  }
  burn(power: number, time: number, maxLength = Infinity) {
    this.visible = power > 0.005
    this.plumes.forEach((jet, i) => {
      const pulse = 1 + 0.045 * Math.sin(41 * time + i * 2.5) + 0.025 * Math.sin(77 * time + i)
      jet.scale.z = Math.min(maxLength, jet.scale.x * power * 5.6 * pulse)
    })
  }
}

export class FlightView {
  readonly camera = new T.PerspectiveCamera()
  readonly body = new T.Group()
  private exhaust: Thrusters
  private radius: number
  private length: number
  private height: number
  private bank = 0
  private lastYaw?: number
  constructor(id: number) {
    const model = shuttle(id, 'flight')
    const bounds = new T.Box3().setFromObject(model)
    model.position.copy(bounds.getCenter(new V())).negate()
    const size = bounds.getSize(new V())
    this.radius = size.x / 2
    this.length = size.z / 2
    this.height = size.y / 2
    this.exhaust = new Thrusters(model, id)
    this.body.add(model)
    this.body.visible = false
  }
  // The pilot camera stays at the ship's position and sets the course. Only the
  // render camera follows the hull, so switching views never moves the player.
  update(pilot: T.PerspectiveCamera, velocity: T.Vector3, time: number, dt: number, outside: boolean) {
    this.body.visible = outside
    if (!outside) {
      this.lastYaw = undefined
      this.bank = 0
      return
    }
    const yaw = pilot.rotation.y
    const delta = yaw - (this.lastYaw ?? yaw)
    const turn = dt ? Math.atan2(Math.sin(delta), Math.cos(delta)) / dt : 0
    this.lastYaw = yaw
    const local = velocity.clone().applyQuaternion(pilot.quaternion.clone().invert())
    const roll = clamp(turn * 0.14 - local.x * 0.003, -0.39, 0.39)
    this.bank = T.MathUtils.damp(this.bank, roll, 5.8, dt)
    const power = clamp(-local.z / 240, 0, 1)
    this.exhaust.burn(0.11 + power, time)
    const camera = this.camera
    camera.aspect = pilot.aspect
    camera.fov = pilot.fov
    camera.near = 0.17
    camera.far = pilot.far
    camera.updateProjectionMatrix()
    const f = Math.tan(T.MathUtils.degToRad(camera.fov / 2))
    const size = Math.max(
      this.radius * 1.94,
      this.length * 1.72,
      this.height * 3.5,
      (this.radius * 2.95) / camera.aspect,
    )
    const back = this.length * 0.72 + (size * (1 + power * 0.08)) / f
    const up = back * Math.tan(Math.atan(0.32 * f) + 0.145)
    const offset = new V(0, up, back).applyQuaternion(pilot.quaternion)
    const scale = Math.min(1, cameraClearance(pilot.position, offset) / offset.length())
    this.body.position.copy(pilot.position)
    this.body.quaternion.copy(pilot.quaternion)
    this.body.rotateZ(this.bank)
    // Compress the chase rig as a unit close to a planet, preserving framing.
    this.body.scale.setScalar(scale)
    camera.position.copy(pilot.position).addScaledVector(offset, scale)
    camera.quaternion.copy(pilot.quaternion)
    camera.rotateX(-0.145)
    camera.updateMatrixWorld()
  }
  muzzle() {
    return this.body.localToWorld(new V(this.radius * 0.41, this.height * 0.23, -this.length))
  }
}

// Normalised from resting on the pad (0) to clear of it (1). A slow flare
// near contact and a short vertical hover precede forward acceleration.
export function manoeuvre(progress: number, size: number, hangar: boolean, external: boolean) {
  const u = clamp(progress, 0, 1)
  const rise = smoothstep(u, 0.12, 0.59)
  const climb = Math.max(0, (u - 0.46) / 0.54)
  const lift = hangar
    ? (external ? 12 : 4.3) * smoothstep(u, 0.14, 1)
    : (1.8 + size * 0.14) * rise + (32 + size * 1.6) * climb * climb
  const drive = hangar ? 0 : smoothstep(u, 0.65, 1)
  return {
    lift,
    forward: (size + 16) * climb ** 3 * (hangar ? 0 : 1),
    pitch: drive * 0.37,
    ramp: smoothstep(u, 0.015, 0.157),
    gear: smoothstep(u, 0.29, 0.55),
    power: smoothstep(u, 0.05, 0.31) * (1 - drive * 0.83),
    drive,
  }
}
