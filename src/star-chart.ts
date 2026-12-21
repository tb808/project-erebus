import * as T from 'three'
import { worlds } from './data.ts'
import { planetMaterial } from './orbit.ts'
import { rng } from './terrain.ts'

// Planets in orbital order around the star. Sizes and distances are schematic.
export const orbits = [
  { id: 4, distance: 1.7, angle: -1.35, size: 0.37 },
  { id: 1, distance: 2.6, angle: 0.44, size: 0.49 },
  { id: 0, distance: 3.52, angle: 2.79, size: 0.66 },
  { id: 2, distance: 4.53, angle: -0.72, size: 0.56 },
  { id: 3, distance: 5.67, angle: 0.92, size: 0.53 },
  { id: 5, distance: 6.8, angle: -2.13, size: 0.47 },
] as const

function haloTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')!
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  gradient.addColorStop(0, 'rgba(255,211,147,0.96)')
  gradient.addColorStop(0.18, 'rgba(255,177,91,0.8)')
  gradient.addColorStop(0.38, 'rgba(255,137,60,0.31)')
  gradient.addColorStop(0.67, 'rgba(252,111,60,0.09)')
  gradient.addColorStop(1, 'rgba(255,122,51,0)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 128, 128)
  return new T.CanvasTexture(canvas)
}

function sunMaterial() {
  return new T.ShaderMaterial({
    vertexShader: `
      varying vec3 surface;
      varying vec3 facing;
      void main(){
        surface = position;
        facing = normalMatrix * normal;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      varying vec3 surface;
      varying vec3 facing;
      void main(){
        vec3 d = normalize(surface);
        float spots = sin(d.x*11. + 3.*sin(d.z*10.))*sin(d.y*18. + 5.*sin(d.x*9.));
        float detail = sin(d.x*56. + 3.*sin(d.z*42.))*sin(d.y*61. + 3.*sin(d.z*57.));
        float heat = smoothstep(-.64, .55, .68*spots + .24*detail);
        float edge = clamp(dot(normalize(facing),vec3(0.,0.,1.)),0.,1.);
        vec3 light = mix(vec3(1.,.28,.063),vec3(1.,.88,.56),.40 + heat*.54);
        gl_FragColor = vec4(light*(.7+.3*edge),1.);
        #include <colorspace_fragment>
      }`,
  })
}

export class StarChart {
  private renderer?: T.WebGLRenderer
  private scene = new T.Scene()
  private camera = new T.OrthographicCamera()
  private center = new T.Vector3()
  private chartOffset = new T.Vector3(0, 13, 8)
  private planets: T.Mesh[] = []
  private orbitLines: T.LineLoop[] = []
  private route = new T.Line(
    new T.BufferGeometry(),
    new T.LineDashedMaterial({
      color: 0xffbd82,
      dashSize: 0.13,
      gapSize: 0.09,
      transparent: true,
      opacity: 0.86,
      depthWrite: false,
    }),
  )
  private stage?: HTMLElement
  private labels: HTMLButtonElement[] = []
  private observer?: ResizeObserver
  private frame = 0
  private previous = 0
  private zoom = 1
  private viewWidth = 0
  private viewHeight = 0
  private from = 0
  private selected = 0
  private selectPlanet?: (id: number) => void
  private ray = new T.Raycaster()
  private pointer = new T.Vector2()
  private projected = new T.Vector3()

  private initialize() {
    if (this.renderer) return true
    try {
      this.renderer = new T.WebGLRenderer({ alpha: true, antialias: true })
    } catch {
      return false
    }
    this.renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio))
    this.renderer.domElement.setAttribute('aria-hidden', 'true')

    const geometry = new T.SphereGeometry(1, 48, 32)
    const sun = new T.Mesh(geometry, sunMaterial())
    sun.scale.setScalar(0.68)
    const corona = new T.Sprite(
      new T.SpriteMaterial({
        map: haloTexture(),
        depthWrite: false,
        transparent: true,
        blending: T.AdditiveBlending,
      }),
    )
    corona.scale.setScalar(4)
    this.scene.add(sun, corona, this.route)

    const random = rng(2897)
    const points = new Float32Array(580 * 3)
    for (let i = 0; i < points.length; i += 3) {
      points[i] = (random() - 0.5) * 36
      points[i + 1] = -0.8 - random() * 0.8
      points[i + 2] = (random() - 0.5) * 30
    }
    const stars = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(points, 3))
    this.scene.add(
      new T.Points(
        stars,
        new T.PointsMaterial({
          size: 0.018,
          color: 0xb6ddef,
          transparent: true,
          opacity: 0.64,
          depthWrite: false,
        }),
      ),
    )

    for (const orbit of orbits) {
      const points = Array.from({ length: 192 }, (_, i) => {
        const angle = (i * 2 * Math.PI) / 192
        return new T.Vector3(Math.cos(angle) * orbit.distance, -0.025, Math.sin(angle) * orbit.distance)
      })
      const line = new T.LineLoop(
        new T.BufferGeometry().setFromPoints(points),
        new T.LineBasicMaterial({
          color: 0x577680,
          transparent: true,
          opacity: 0.6,
          depthWrite: false,
        }),
      )
      this.orbitLines[orbit.id] = line
      const planet = new T.Mesh(geometry, planetMaterial(orbit.id, true))
      planet.scale.setScalar(orbit.size)
      planet.position.set(Math.cos(orbit.angle) * orbit.distance, 0, Math.sin(orbit.angle) * orbit.distance)
      planet.rotation.set(0.2, orbit.id * 0.62, -0.18)
      planet.userData.worldId = orbit.id
      this.planets[orbit.id] = planet
      this.scene.add(line, planet)
    }
    return true
  }

  mount(stage: HTMLElement, from: number, selected: number, onSelect: (id: number) => void) {
    if (!this.initialize()) {
      stage.classList.add('chart-unavailable')
      return
    }
    this.stage = stage
    this.selectPlanet = onSelect
    this.labels = Array.from(stage.querySelectorAll<HTMLButtonElement>('[data-map-planet]'))
    const surface = this.renderer!.domElement
    stage.prepend(surface)
    let pointerStart: { id: number; x: number; y: number; dragged: boolean } | undefined
    surface.onpointerdown = (event) => {
      if (event.button !== 0 || pointerStart) return
      pointerStart = { id: event.pointerId, x: event.clientX, y: event.clientY, dragged: false }
      surface.setPointerCapture(event.pointerId)
    }
    surface.onpointermove = (event) => {
      if (!pointerStart || pointerStart.id !== event.pointerId) {
        surface.classList.toggle('over-planet', this.pick(event) !== undefined)
        return
      }
      const dx = event.clientX - pointerStart.x
      const dy = event.clientY - pointerStart.y
      if (!pointerStart.dragged && Math.hypot(dx, dy) < 4) return
      pointerStart.dragged = true
      pointerStart.x = event.clientX
      pointerStart.y = event.clientY
      surface.classList.add('chart-dragging')
      const distance = (this.camera.top - this.camera.bottom) / this.viewHeight / this.zoom
      this.center.x = T.MathUtils.clamp(this.center.x - dx * distance, -7, 7)
      this.center.z = T.MathUtils.clamp(this.center.z - (dy * distance) / 0.85, -7, 7)
      this.layout()
    }
    surface.onpointerup = (event) => {
      if (pointerStart?.id !== event.pointerId) return
      if (!pointerStart.dragged) {
        const hit = this.pick(event)
        if (hit !== undefined) this.selectPlanet?.(hit)
      }
    }
    surface.onlostpointercapture = () => {
      pointerStart = undefined
      surface.classList.remove('chart-dragging')
    }
    surface.onwheel = (event) => {
      event.preventDefault()
      this.changeZoom(event.deltaY < 0 ? 1.13 : 1 / 1.13)
    }
    this.setRoute(from, selected)
    this.fit()
    this.observer = new ResizeObserver(() => this.fit())
    this.observer.observe(stage)
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.frame = requestAnimationFrame(this.animate)
    }
  }

  private pick(event: PointerEvent) {
    const bounds = this.renderer!.domElement.getBoundingClientRect()
    this.pointer.set(
      ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
      1 - ((event.clientY - bounds.top) / bounds.height) * 2,
    )
    this.ray.setFromCamera(this.pointer, this.camera)
    const hit = this.ray.intersectObjects(this.planets)[0]
    return hit?.object.userData.worldId as number | undefined
  }

  private fit() {
    if (!this.stage || !this.renderer) return
    const width = this.stage.clientWidth
    const height = this.stage.clientHeight
    if (!width || !height) return
    if (this.viewWidth !== width || this.viewHeight !== height) {
      this.viewWidth = width
      this.viewHeight = height
      this.renderer.setSize(width, height, false)
    }
    const aspect = width / height
    const half = Math.max(6.4, 7.65 / aspect)
    Object.assign(this.camera, { left: -half * aspect, right: half * aspect, top: half, bottom: -half })
    this.layout()
  }

  private layout() {
    if (!this.stage || !this.renderer) return
    this.camera.position.copy(this.center).add(this.chartOffset)
    this.camera.lookAt(this.center)
    this.camera.zoom = this.zoom
    this.camera.updateProjectionMatrix()
    this.camera.updateMatrixWorld()
    for (const label of this.labels) {
      const index = Number(label.dataset.mapPlanet)
      this.projected.copy(this.planets[index].position).project(this.camera)
      const x = (this.projected.x + 1) * 0.5 * this.viewWidth
      const y = (1 - this.projected.y) * 0.5 * this.viewHeight
      const orbit = orbits.find((candidate) => candidate.id === index)!
      const diameter = (orbit.size * this.viewHeight * this.zoom) / this.camera.top
      label.style.left = x + 'px'
      label.style.top = y + 'px'
      label.style.setProperty('--planet-size', Math.max(24, diameter) + 'px')
      label.hidden = x < 0 || x > this.viewWidth || y < 0 || y > this.viewHeight
    }
    this.renderer.render(this.scene, this.camera)
  }

  setRoute(from: number, selected: number) {
    this.from = from
    this.selected = selected
    if (!this.renderer) return
    for (const [id, line] of this.orbitLines.entries()) {
      const material = line.material as T.LineBasicMaterial
      material.color.set(id === selected ? 0xd09462 : id === from ? 0x6aadb4 : 0x577680)
      material.opacity = id === selected ? 0.76 : id === from ? 0.68 : 0.51
    }
    this.route.visible = this.from !== this.selected
    if (this.route.visible) {
      const origin = this.planets[from].position
      const target = this.planets[selected].position
      const apex = origin.clone().lerp(target, 0.5)
      apex.y += 0.84
      const path = new T.QuadraticBezierCurve3(origin, apex, target)
      this.route.geometry.dispose()
      this.route.geometry = new T.BufferGeometry().setFromPoints(path.getPoints(44))
      this.route.computeLineDistances()
    }
    this.layout()
  }

  changeZoom(factor: number) {
    this.zoom = T.MathUtils.clamp(this.zoom * factor, 0.75, 2.8)
    this.layout()
  }

  reset() {
    this.zoom = 1
    this.center.set(0, 0, 0)
    this.layout()
  }

  showPlanet(id: number) {
    if (!this.stage) return
    this.projected.copy(this.planets[id].position).project(this.camera)
    if (Math.abs(this.projected.x) > 0.83 || Math.abs(this.projected.y) > 0.76) this.reset()
  }

  private animate = (now: number) => {
    this.frame = requestAnimationFrame(this.animate)
    if (!this.renderer || !this.stage?.isConnected || now - this.previous < 40) return
    const elapsed = this.previous ? Math.min(0.12, (now - this.previous) / 1000) : 0
    this.previous = now
    this.planets.forEach((planet, i) => (planet.rotation.y += elapsed * (0.12 + i * 0.012)))
    this.renderer.render(this.scene, this.camera)
  }

  unmount() {
    cancelAnimationFrame(this.frame)
    this.previous = 0
    this.observer?.disconnect()
    if (this.stage) this.renderer?.domElement.remove()
    this.stage = undefined
    this.center.set(0, 0, 0)
    this.zoom = 1
    this.labels = []
    this.selectPlanet = undefined
  }
}
