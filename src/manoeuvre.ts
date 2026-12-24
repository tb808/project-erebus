import * as T from 'three'
import { decks } from './decks.ts'
import { worlds } from './data.ts'
import { manoeuvre, Thrusters } from './flight.ts'
import { dispose, type World } from './world.ts'
import type { Sound } from './audio.ts'

const smooth = T.MathUtils.smoothstep

// Transient effects are owned by the shot, never by the cached surface.
export class PadShot {
  camera = new T.PerspectiveCamera(57, 1, 0.1, 780)
  private ship: T.Group
  private rest: T.Vector3
  private rotation: T.Quaternion
  private gear?: T.Object3D
  private ramp?: T.Object3D
  private exhaust: Thrusters
  private lift: Thrusters
  private glow = new T.PointLight(0x67deff, 0, 16)
  private dust: T.Points<T.BufferGeometry, T.PointsMaterial>
  private size: number
  private hangar: boolean
  private external: boolean
  private particles: boolean
  private heardContact = false
  private heardThrust = false
  constructor(world: World) {
    const { ship: id, p, mode } = world.s
    this.ship = world.playerShip!
    this.rest = this.ship.position.clone()
    this.rotation = this.ship.quaternion.clone()
    this.hangar = mode === 'station'
    this.external = this.hangar && id >= 4
    this.particles = !!world.cfg.particles
    this.size = Math.max(decks[id].wing, decks[id].bow)
    this.gear = this.ship.getObjectByName('gear')
    this.ramp = this.ship.getObjectByName('ramp')
    this.exhaust = new Thrusters(this.ship, id)
    this.lift = new Thrusters(this.ship, id, true)
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.BufferAttribute(new Float32Array(150 * 3), 3))
    this.dust = new T.Points(
      geo,
      new T.PointsMaterial({
        color: worlds[p].soil,
        size: 0.11 + this.size * 0.007,
        transparent: true,
        depthWrite: false,
      }),
    )
    this.dust.frustumCulled = false
    this.dust.position.copy(this.rest)
    world.scene.add(this.glow, this.dust)
    this.glow.distance = this.size * 1.65
    this.glow.position.copy(this.rest)
    this.glow.position.y += 1.1
  }
  pose(progress: number, aspect: number, reduced: boolean, departing: boolean, sound: Sound) {
    const u = departing ? progress : 1 - progress
    const size = this.size
    const { lift, drive, forward, pitch, ramp, gear, power } = manoeuvre(u, size, this.hangar, this.external)
    const ship = this.ship
    ship.position.copy(this.rest)
    ship.quaternion.copy(this.rotation)
    // Approach from behind the pad and level off above it before touchdown.
    ship.translateZ(departing ? -forward : forward * 0.85)
    ship.position.y += lift
    ship.rotateX(departing ? pitch : -pitch * 0.55)
    if (this.gear) {
      this.gear.position.y = gear * (size > 8 ? 2.4 : 1.3)
      this.gear.visible = gear < 0.99
    }
    if (this.ramp) {
      this.ramp.rotation.x = -ramp * 1.855
      this.ramp.visible = ramp < 0.995
    }
    const time = progress * 5
    this.exhaust.burn(drive * (departing ? 1 : 0.32) + 0.11 * power, time)
    this.lift.burn(power * 1.8, time, lift + (size > 8 ? 2.15 : 1.39))
    const wash = power * (1 - smooth(lift, 1, size * 0.82 + 4))
    this.glow.intensity = wash * size * 10
    this.dust.visible = this.particles && !this.hangar && this.rest.y < 1 && wash > 0.01
    if (this.dust.visible) {
      const pos = this.dust.geometry.attributes.position
      this.dust.material.opacity = 0.65 * wash
      for (let i = 0; i < pos.count; i++) {
        const a = i * 2.39996
        const t = (i * 0.573 + time * (0.64 + (i % 7) * 0.08)) % 1
        const r = size * (0.27 + 1.1 * t)
        pos.setXYZ(
          i,
          Math.cos(a) * r,
          0.12 + Math.sin(t * Math.PI) * (0.19 + 0.16 * (i % 6)),
          Math.sin(a) * r,
        )
      }
      pos.needsUpdate = true
    }
    if (!this.heardThrust && u > 0.16) {
      this.heardThrust = true
      sound.play(departing ? 43 : 132, departing ? 162 : 41, reduced ? 1.5 : 3.3, 0.32, true)
    }
    if (!this.heardContact && ((!departing && u < 0.16) || (departing && u > 0.08))) {
      this.heardContact = true
      sound.play(123, 34, 0.41, 0.25, true)
    }
    const cam = this.camera
    cam.aspect = aspect
    cam.fov = 57 + Math.max(0, 1.36 - aspect) * 24
    cam.updateProjectionMatrix()
    const target = ship.position.clone()
    target.y += size * 0.235
    if (this.hangar && !this.external) {
      cam.position.set(8.8, 3.6, 19.26)
      cam.fov = 68
      cam.updateProjectionMatrix()
    } else {
      const angle = (this.hangar ? 0.58 : 0.47) + (reduced ? 0 : 0.21 * (1 - u))
      const pullback = Math.max(1, 1.12 / aspect)
      const distance = (size * (size > 8 ? 1.88 : 1.64) + 5) * pullback
      const approach = !departing && !this.hangar
      cam.position.copy(approach ? ship.position : this.rest)
      cam.position.x += distance * Math.sin(angle)
      cam.position.z += (this.rotation.y === 0 ? 1 : -1) * distance * Math.cos(angle)
      cam.position.y +=
        size * 0.54 + Math.max(0, size - 28) * 0.44 + 2.2 + lift * (approach ? 0.48 : reduced ? 0.37 : 0.19)
      // A narrow viewport takes the camera beyond the level apron, over the hills.
      cam.position.y += (pullback - 1) * size * 0.63
      if (this.external) cam.position.z = this.rest.z + distance
    }
    cam.lookAt(target)
    cam.updateMatrixWorld()
  }
  close() {
    this.ship.position.copy(this.rest)
    this.ship.quaternion.copy(this.rotation)
    if (this.gear) {
      this.gear.visible = true
      this.gear.position.y = 0
    }
    if (this.ramp) {
      this.ramp.visible = true
      this.ramp.rotation.x = 0
    }
    dispose(this.exhaust)
    dispose(this.lift)
    dispose(this.dust)
    this.glow.removeFromParent()
    this.glow.dispose()
  }
}
