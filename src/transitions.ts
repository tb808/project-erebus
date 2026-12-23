import { MathUtils, PerspectiveCamera, Quaternion, Vector3 } from 'three'

export const nextFrame = () => new Promise<number>((resolve) => requestAnimationFrame(resolve))
export const yieldToBrowser = () => new Promise<void>((resolve) => setTimeout(resolve, 0))

export const transitions = {
  load: { label: 'Spiel laden', tone: 'door', color: '#a3e9ff', depart: 300, arrive: 520 },
  land: { label: 'Landeanflug', tone: 'flight', color: '#ffb17d', depart: 710, arrive: 1080 },
  board: { label: 'Einsteigen', tone: 'door', color: '#a3e9ff', depart: 510, arrive: 530 },
  exit: { label: 'Ausstieg', tone: 'door', color: '#ffcc9f', depart: 410, arrive: 540 },
  launch: { label: 'Startsequenz', tone: 'flight', color: '#a3e9ff', depart: 675, arrive: 1000 },
  jump: { label: 'Hyperraumsprung', tone: 'flight', color: '#b4a0ff', depart: 620, arrive: 820 },
  dock: { label: 'Andocken', tone: 'door', color: '#ffcc9f', depart: 695, arrive: 810 },
  undock: { label: 'Abdocken', tone: 'flight', color: '#a3e9ff', depart: 470, arrive: 850 },
  rescue: { label: 'Rückkehr', tone: 'door', color: '#a3e9ff', depart: 400, arrive: 530 },
  lift: { label: 'Aufzug', tone: 'door', color: '#a3e9ff', depart: 240, arrive: 350 },
  rover: { label: 'Rover', tone: 'door', color: '#ffcc9f', depart: 210, arrive: 320 },
}
export type TransitionKind = keyof typeof transitions
export type CameraView = { position: Vector3; rotation: Quaternion; fov: number }
export function viewOf(camera: PerspectiveCamera): CameraView {
  return { position: camera.position.clone(), rotation: camera.quaternion.clone(), fov: camera.fov }
}
export function lookFrom(view: CameraView, at: Vector3, offset = new Vector3(), fov = view.fov): CameraView {
  const camera = new PerspectiveCamera()
  camera.position.copy(view.position).add(offset)
  camera.lookAt(at)
  return { ...viewOf(camera), fov }
}

export class SceneTransition {
  readonly reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  skipped = false
  skip() {
    this.skipped = true
  }
  rendering = false
  private motion?: { from: CameraView; to: CameraView; start: number; duration: number }
  private overlay: HTMLElement
  private kind: TransitionKind
  constructor(overlay: HTMLElement, kind: TransitionKind, destination: string) {
    this.overlay = overlay
    this.kind = kind
    const spec = transitions[kind]
    overlay.dataset.tone = spec.tone
    overlay.style.setProperty('--transition-accent', spec.color)
    overlay.querySelector('p')!.textContent = spec.label
    overlay.querySelector('strong')!.textContent = destination
  }

  async phase(name: 'closing' | 'opening', from?: CameraView, to?: CameraView) {
    const spec = transitions[this.kind]
    const duration = this.reduced ? 120 : name === 'closing' ? spec.depart : spec.arrive
    this.overlay.style.setProperty('--transition-duration', duration + 'ms')
    this.overlay.hidden = false
    this.overlay.dataset.phase = name
    const start = await nextFrame()
    this.rendering = !!from && !!to
    this.motion = from && to ? { from, to, start, duration } : undefined
    // The overlay must reach full coverage before the scene is swapped.
    let now = start
    while (now - start < duration) now = await nextFrame()
    this.rendering = false
    this.motion = undefined
  }

  preparing() {
    this.overlay.dataset.phase = 'preparing'
  }

  // The exterior shot runs between the two fades. Its own camera renders
  // directly, while simulation, combat and input remain suspended.
  async exterior(draw: (progress: number) => void, caption: string) {
    if (this.skipped) return
    const duration = this.reduced ? 2400 : this.kind === 'dock' || this.kind === 'undock' ? 3350 : 4950
    const door = this.overlay.querySelector<HTMLElement>('.transition-door')!
    this.overlay.querySelector<HTMLElement>('.flight-caption')!.textContent = caption
    try {
      draw(0)
      const start = await nextFrame()
      this.overlay.dataset.phase = 'exterior'
      let now = start
      while (!this.skipped) {
        const progress = Math.min(1, (now - start) / duration)
        door.style.opacity = String(1 - MathUtils.smoothstep(Math.min(progress, 1 - progress), 0, 0.065))
        draw(progress)
        if (progress >= 1) break
        now = await nextFrame()
      }
    } finally {
      door.style.removeProperty('opacity')
      this.preparing()
    }
  }

  camera(camera: PerspectiveCamera, now: number) {
    if (!this.motion) return
    const { from, to, start, duration } = this.motion
    const elapsed = MathUtils.clamp((now - start) / duration, 0, 1)
    const progress = this.reduced ? 1 : MathUtils.smoothstep(elapsed, 0, 1)
    camera.position.lerpVectors(from.position, to.position, progress)
    camera.quaternion.slerpQuaternions(from.rotation, to.rotation, progress)
    camera.fov = MathUtils.lerp(from.fov, to.fov, progress)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }

  close() {
    this.overlay.hidden = true
    delete this.overlay.dataset.phase
  }
}
