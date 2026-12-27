import * as T from 'three'
import { engraving, chimes } from './light/halo'
import { Seam, streaks, veils } from './light/seam'
import {
  box,
  can,
  dispose,
  ell,
  glow,
  gold,
  group,
  lit,
  metal,
  pack,
  ring,
  shade,
  star,
  tau,
  v,
} from './clay'
import { CAST, LAST, center, clamp, echoX, heightAt, mix, radius, smooth, type Flight } from './flight'
import { hikari } from './hikari'
import { hook, keepsake, Thread } from './finds'
import { place, type Tick } from './places'

function gate(p: T.Scene, w: number) {
  const g = group(p)
  const r = radius(w) + 0.017
  const bevel = metal('#e58020')
  ring(g, bevel, 0, 0, 0, r, 0.108, 64)
  ring(g, lit('#ffbc30', 2.18), 0, 0, 0.031, r, 0.079, 64)
  ring(g, lit('#fff4ae', 3.64), 0, 0, 0.082, r - 0.023, 0.035, 64)
  ring(g, lit('#ff8455', 1.63), 0, 0, 0.011, r + 0.19, 0.01, 52)
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8
    star(
      g,
      lit(i % 2 ? '#ffd172' : '#fff3c6', 2.98),
      r * Math.cos(a),
      r * Math.sin(a),
      0.114,
      i % 2 ? 0.081 : 0.169,
    )
  }
  for (let j = 0; j < 2; j++) {
    const s = j ? 1 : -1
    box(g, lit('#ffefa0', 2.12), s * (r + 0.234), 0, 0.02, 0.369, 0.048, 0.026)
  }
  engraving(g, r, ['#ffa1ec', '#91ffef', '#ffb484', '#b1b6ff', '#ffb47c'][w])
  glow(g, '#ff8f26', 0, 0, 0, 2.6, 0.131)
  return pack(g)
}
function gift(p: T.Scene, i: number) {
  const g = group(p)
  const a = keepsake(g, i)
  a.rotation.x = -0.09
  ring(g, metal(gold), 0, 0.978, 0, 0.272, 0.066)
  ring(g, lit('#fff1ab', 2.76), 0, 0.984, 0.041, 0.273, 0.025)
  can(g, metal('#b66c39'), 0, 0.674, 0, 0.057, 0.057, 0.32)
  ell(g, metal('#ffbc53'), 0, 0.657, 0, 0.094)
  const disk = glow(g, '#ffab39', 0, 0.974, -0.04, 1.31)
  const halo = glow(g, '#ff865c', 0, 0, -0.71, 3.246, 0.283)
  const orbit = group(g)
  for (let i = 0; i < 11; i++) {
    const a = (i * tau) / 11
    star(orbit, lit('#fff4c9', 2.11), 1.25 * Math.cos(a), 1.19 * Math.sin(a), 0, i % 3 ? 0.033 : 0.11)
  }
  pack(orbit)
  return { g, item: a, orbit, halo, disk }
}

export class Journey {
  scene = new T.Scene()
  cat = hikari(this.scene)
  gifts: ReturnType<typeof gift>[]
  rings: T.Group[] = []
  landing = group(this.scene)
  hook = hook(this.scene)
  line = new Thread(this.scene, '#ff1d38', 0.032, 47, 1.95)
  lights = chimes(this.scene, this.line)
  echo = new Thread(this.scene, '#49ebff', 0.032, 92, 2.67)
  guide = group(this.scene)
  echoStar = group(this.scene)
  sparkles: T.Mesh[] = []
  stamps: T.Mesh[] = []
  tick: Tick
  seam: Seam
  wind: ReturnType<typeof streaks>
  view = [new T.Vector3(), new T.Vector3()]
  pickedPosition = v()
  index: number
  constructor(world: number) {
    this.index = world
    const p = this.scene
    this.tick = place(p, world)
    this.seam = new Seam(p, veils[world + 1])
    this.wind = streaks(p, veils[world][2])
    this.gifts = [gift(p, world * 2), gift(p, world * 2 + 1)]
    const b = this.landing
    // Floating book, record, jam jar lid, journal and train platform.
    if (world === 1 || world === 2) {
      can(b, world === 1 ? '#171933' : '#ad263d', 0, -0.176, 0, 1.87, 1.86, 0.32, 48)
      for (let i = 0; i < 11; i++)
        ring(b, world === 1 ? '#665580' : '#f18861', 0, -0.01, 0, 0.714 + 0.109 * i, 0.014, 52).rotation.x =
          1.57
      can(b, world === 1 ? '#cf573d' : '#ffc882', 0, -0.019, 0, 0.645, 0.644, 0.046, 42)
    } else {
      const col = ['#bd3d6c', '', '', '#463a74', '#332838'][world]
      box(b, col, 0, -0.193, 0, 3.83, 0.4, 2.86, 0.071)
      box(b, world === 4 ? '#806677' : '#eacaac', 0, -0.164, 0, 3.839, 0.248, 2.87, 0.037)
      for (let j = 0; j < 4; j++) box(b, '#ab7d7d', 0, -0.249 + j * 0.052, 1.438, 3.811, 0.011, 0.007)
      for (const s of [-1, 1]) {
        box(b, lit('#ffcf72'), s * 1.72, 0.013, 0, 0.031, 0.016, 2.61)
        box(b, lit('#ffcf72'), 0, 0.013, s * 1.276, 3.45, 0.016, 0.031)
      }
    }
    pack(b)
    shade(b, 0, 0.027, 0, 2.37, 1.89, 0.93)
    this.cat.bag.visible = true
    for (let i = 0; i < 6; i++) this.rings.push(gate(p, world))
    for (let j = 0; j < 18; j++) {
      const a = star(p, lit(j % 3 ? '#ffe482' : '#fffbd2', 2.8), 0, 0, 0, 0.07)
      this.sparkles.push(a)
    }
    for (let i = 0; i < 20; i++)
      this.stamps.push(ell(this.guide, lit('#ffd688', 2.43), 0, 0, 0, 0.043, 0.043, 0.077, 6))
    star(this.echoStar, lit('#a8ffff', 3), 0, 0, 0, 0.35)
    glow(this.echoStar, '#5af7ff', 0, 0, 0.03, 1.84, 0.53)
  }
  dispose() {
    dispose(this.scene)
  }
  pose(game: Flight, cam: T.PerspectiveCamera, mouse: number, hover: number) {
    const w = this.index,
      t = game.time,
      dt = game.clock
    const casting = game.phase === 'cast',
      landing = game.phase === 'choose'
    const leave = game.phase === 'cross' ? smooth(dt / 0.9) : 0
    const air = casting ? smooth((dt - 0.75) / (CAST - 0.75)) : landing ? 0 : 1
    const d = game.distance + leave * 6.2
    const narrow = clamp((1.23 - cam.aspect) / 0.68)
    const y = game.y
    const lean = clamp(game.dx / 8, -1, 1)
    const me = this.cat.root
    const aim = game.selected < 0 ? hover : game.selected
    const gaze = aim < 0 ? mouse : aim * 2 - 1
    const crouch = casting ? Math.sin(Math.PI * smooth(dt / 0.52)) * 0.16 : 0
    me.position.set(game.x, mix(0.027, y, air) - crouch + 0.032 * Math.sin(t * 4) * air, -d)
    me.scale.setScalar(mix(0.782, 0.672, air) * (1 - 0.25 * narrow))
    me.rotation.order = 'YXZ'
    me.rotation.set(
      -air * 0.18 - 0.06 * lean * lean,
      Math.PI - 0.346 * lean - 0.242 * gaze * (1 - air),
      0.397 * lean,
    )
    this.cat.pose(t, air, lean, -gaze * (1 - air) * 0.62, 1 - air)
    this.tick(t, d)
    this.seam.mesh.position.set(0, heightAt(LAST, w) + 0.5, -LAST - 7.4)
    this.seam.pose(LAST + 7.4 - d, leave, t)
    this.wind(d, y, game.phase === 'fly' ? smooth(dt / 1.2) : leave)
    this.landing.visible = d < 6
    this.landing.position.z = air * 0.45
    this.landing.position.y = -air * 0.41
    // Both targets share the same camera-space area in landscape and portrait.
    const width = mix(2.44, 1.46, narrow) * Math.min(1, cam.aspect / 0.5)
    const size = mix(1.235, 0.885, narrow) * Math.min(1, cam.aspect / 0.48)
    const focus = mix(1.24, 1.14, narrow)
    const launch = casting ? smooth((dt - 0.76) / 0.46) : 0
    const mouth = this.cat.bag.localToWorld(v(-0.456, 0.077, -0.157))
    this.gifts.forEach(({ g, item, orbit, halo, disk }, i) => {
      const here = i === game.selected
      const rise = landing ? smooth(dt / 0.31) : 1
      g.visible = landing || casting
      const from = v((i * 2 - 1) * width, focus + 0.129 * Math.sin(t * 1.38 + i * 2.67), -3.41)
      g.position.copy(from)
      const z = here ? launch : casting ? smooth(dt / 0.45) : 0
      if (here) {
        g.position.lerp(mouth, z)
        g.position.y += Math.sin(z * Math.PI) * 0.69
      }
      g.scale.setScalar(size * (0.44 + 0.56 * rise) * (1 - 0.96 * z))
      item.rotation.set(-0.123, -0.1 + 0.327 * Math.sin(t * 0.87 + i * 3.4), 0.063 * Math.cos(t * 1.14 + i))
      orbit.rotation.z = t * 0.334 + i
      halo.material.opacity = aim === i ? 0.52 : 0.175
      disk.material.opacity = aim === i ? 0.8 : 0.48
      orbit.visible = landing
      if (here) this.pickedPosition.copy(g.position)
    })
    this.hook.visible = landing || casting
    this.line.tube.visible = !landing || game.clock > 0.14
    if (landing || casting) {
      const tip = mouth.clone().add(v(0.52, -0.35, 0.086))
      const h = this.hook
      if (casting) {
        const s = clamp(dt / 0.71),
          l = smooth(s / 0.773),
          back = smooth((s - 0.773) / 0.227)
        const scale = size * (1 - 0.96 * launch)
        const end = this.pickedPosition.clone().add(v(-0.21 * scale, 1.165 * scale, 0))
        // The barb clears the far rim, comes back through the eye and takes the load.
        const over = v(0.417 * scale, 0.153 * scale, -0.46 * scale).multiplyScalar(l * (1 - back))
        tip.lerp(end, l).add(over)
        tip.y += 1.19 * 4 * s * (1 - s) + 0.29 * Math.sin(Math.PI * back)
        h.rotation.set(-0.49 * Math.sin(s * Math.PI), (Math.PI / 2) * (1 - back), -0.64 * Math.sin(tau * s))
        h.scale.setScalar(mix(0.506, scale, l))
      } else {
        h.rotation.set(0.17, 0.17, 0.31 + 0.27 * Math.sin(t * 2.17))
        h.scale.setScalar(0.505)
      }
      h.position.copy(tip)
      const eye = h.localToWorld(v(0, 0.36, 0))
      const slack = casting ? 0.45 - 0.417 * smooth(dt / 0.713) : 0.37
      this.line.update((a, u) => {
        a.lerpVectors(mouth, eye, u)
        a.y -= slack * 4 * u * (1 - u)
        a.x += 0.041 * Math.sin(t * 4 + u * 9) * Math.sin(Math.PI * u)
        if (casting) a.y += Math.sin(u * Math.PI) * 0.72 * Math.sin(Math.PI * clamp(dt / CAST))
      })
    } else {
      // A narrow wake of real past positions is interpolated at the live end.
      const track = game.trip.trace
      const spacing = LAST / 23
      this.line.update((a, u) => {
        const dist = Math.max(0, game.distance - u * 8.83)
        const k = Math.min(track.length - 1, Math.floor(dist / spacing))
        const after = track[k + 1] ?? game.x
        const h = k === track.length - 1 ? Math.max(0.01, game.distance - k * spacing) : spacing
        const x = mix(track[k], after, clamp((dist - k * spacing) / h))
        a.set(
          x + 0.51 + 1.21 * Math.sin(2.99 * u) + 0.35 * Math.cos(7 * u + t * 5) * u,
          heightAt(dist, w) + 0.76 + 0.39 * u * Math.sin(u * 9 + t * 3.8),
          -d + u * 9.2,
        )
        a.lerp(mouth, 1 - smooth(u * 5))
      })
    }
    const visible = game.phase === 'fly'
    const trip = game.echo?.[w]
    this.echo.tube.visible = this.echoStar.visible = !!trip && visible
    if (visible && trip) {
      const ghost = (a: T.Vector3, off: number) => {
        const x = echoX(trip, d + off)
        a.set(x, heightAt(d + off, w) + 0.605, -d - off)
      }
      this.echo.update((a, u) => ghost(a, u * 47 + 1.35))
      ghost(this.echoStar.position, 4)
      this.echoStar.rotation.z = t * 1.9
    }
    const just = game.time - game.lastHit
    this.guide.visible = visible
    const current = game.results.length
    for (let i = 0; i < this.rings.length; i++) {
      const g = this.rings[i],
        data = game.gates[i],
        dd = data.d - d
      const x = center(data, visible ? dt : 0)
      g.position.set(x, heightAt(data.d, w) + 0.49, -data.d)
      g.visible = visible && dd > -1.17 && dd < 65
      const pulse = 1 + 0.024 * Math.cos((dd * Math.PI) / 4)
      g.scale.setScalar(pulse * smooth((65 - dd) / 10) * (1 + 0.63 * smooth(-dd / 1.17)))
      g.rotation.z = 0.065 * Math.sin(3 * t + i)
    }
    if (visible) {
      const next = game.gates[current]
      const tx = next ? center(next, dt) : 0,
        to = next?.d ?? LAST
      this.stamps.forEach((m, i) => {
        const u = (i + 1) / 21,
          dist = mix(d, to, u)
        m.position.set(mix(game.x, tx, smooth(u)), heightAt(dist, w) + 0.473, -dist)
        m.visible = dist - d > 1.6 && to - dist > 0.525
        m.scale.setScalar(0.021 + 0.039 * (0.5 + 0.5 * Math.cos(16 * u - t * 6)))
      })
    }
    this.lights(game, this.rings, y, d)
    this.sparkles.forEach((s, i) => {
      s.visible = just < 0.638
      if (!s.visible) return
      const a = 2.39996 * i,
        r = (1.46 + (i % 3) * 0.731) * Math.sqrt(just)
      s.position.set(game.x + r * Math.cos(a), y + 0.51 + r * Math.sin(a), -d - 3 * just + (i % 3) * 0.34)
      s.scale.setScalar(0.096 * (1 - just / 0.638))
      s.rotation.z = t * 3 + i
    })
    const fit = Math.max(1, 0.513 / cam.aspect)
    const choosy = 1 - air
    const depth = (5.222 + narrow * 1.558) * fit
    const x = game.x * (0.66 + 0.23 * narrow)
    cam.fov = mix(46 + narrow * 4, 57 + narrow * 9, air) + leave * 11 + Math.max(0, 1 - just * 2.5) * 2
    cam.position.set(
      x + choosy * mouse * 0.178,
      mix(2.52, y + 2.187, air) + 0.07 * air * Math.sin(t * 2.1),
      depth - d - 0.35 * air,
    )
    cam.lookAt(x * 0.81 + mouse * 0.07 * choosy, mix(1.103, heightAt(d + 4.21, w) + 0.7, air), -d - 4.08)
    cam.rotateZ(-0.041 * lean + 0.012 * air * Math.cos(t * 1.36))
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
    for (let i = 0; i < 2; i++) this.view[i].copy(this.gifts[i].g.position).project(cam)
  }
}
