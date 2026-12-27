import * as T from 'three'
import { engraving, chimes } from '../light/halo'
import { Flight, LAST, rng, clamp, heightAt, radius, echoX, smooth, center, mix } from '../flight'
import { hikari } from '../hikari'
import { group, lit, ring, star, ell, glow, metal, pack, pipe, tau, v, dispose, type XYZ } from '../clay'
import { Thread } from '../finds'
import { seed, route, type Recipe, type Shared, type Thing } from './recipe'
import { along, stand } from './things'
import { island, palettes, token, type Tick } from './miniatures'
import { backdrop } from './scene'

export function begin(world: Recipe, pilot = false) {
  const game = new Flight()
  game.choose(world.pace + 1)
  game.relaxed = world.pace === 0
  game.pick(0)
  // One continuous flight in this edition. There is no separate hook selection.
  game.gates = route(world)
  game.set('fly')
  game.bot = pilot
  return game
}
export class Ride {
  scene = new T.Scene()
  cat = hikari(this.scene)
  wake = new Thread(this.scene, '#ff254b', 0.031, 39, 2.27)
  lights = chimes(this.scene, this.wake)
  friend = new Thread(this.scene, '#5affff', 0.028, 81, 2.21)
  comet = group(this.scene)
  rings: T.Group[] = []
  ticks: Tick[] = []
  sparks: T.Mesh[] = []
  breadcrumbs: T.Mesh[] = []
  sky: ReturnType<typeof backdrop>
  ghost?: number[]
  game: Flight
  constructor(shared: Shared, pilot = false, things: Thing[] = []) {
    const w = shared.world,
      scene = this.scene
    this.game = begin(w, pilot)
    this.ghost = shared.trail
    this.cat.bag.visible = true
    const s = seed(w),
      r = rng(s),
      b = palettes[w.skin]
    this.sky = backdrop(scene, w, true)
    const track = group(scene)
    const floor = group(track)
    for (let i = 0; i < 6; i++) {
      const g = group(scene)
      this.rings.push(g)
      const rad = radius(this.game.world) + 0.01
      ring(g, metal('#ff7233'), 0, 0, 0, rad, 0.109, 52)
      ring(g, lit('#ffc149', 2.72), 0, 0, 0.05, rad, 0.082, 52)
      ring(g, lit('#ffe9b5', 2.83), 0, 0, 0.098, rad - 0.026, 0.03, 52)
      ring(g, lit(b.spark, 1.83), 0, 0, 0.038, rad + 0.149, 0.009, 41)
      for (let j = 0; j < 8; j++) {
        const a = (tau * j) / 8
        star(g, lit('#ffea9d', 3), Math.sin(a) * rad, Math.cos(a) * rad, 0.124, j % 2 ? 0.065 : 0.158)
      }
      engraving(g, rad, b.spark)
      pack(g)
    }
    for (let i = 0; i < 17; i++) {
      this.sparks.push(star(scene, lit(i % 2 ? b.spark : '#ffefc1', 2.71), 0, 0, 0, 0.11))
      this.breadcrumbs.push(ell(scene, lit('#ffd183', 1.76), 0, 0, 0, 0.04, 0.04, 0.04, 6))
    }
    this.comet.visible = this.friend.tube.visible = !!this.ghost
    star(this.comet, lit('#8affff', 3.61), 0, 0, 0, 0.313)
    glow(this.comet, '#28fffe', 0, 0, 0, 1.71, 0.49)
    const model = island(scene, w, false)
    model.root.removeFromParent()
    // The preview island is the exact same assembly seen from both sides along the route.
    for (let i = 0; i < 7; i++) {
      const q = model.root.clone(),
        sign = i % 2 ? 1 : -1
      q.position.set(sign * (8.13 + 0.4 * r()), -2.2 + 1.546 * r(), -11 - i * 16)
      const scale = 0.853 + r() * 0.34
      q.rotation.y = -sign * 0.55
      // Distant sets are hidden in the mist. Save triangles on mobile GPUs.
      this.ticks.push(() => {
        const z = -q.position.z - this.game.distance
        q.visible = z < 69 && z > -14
        if (q.visible) q.scale.setScalar(scale * smooth((69 - z) / 13))
      })
      scene.add(q)
    }
    const decor = group(scene)
    const props = w.motifs.map((i) => {
      const f = token(decor, i, b)
      f.removeFromParent()
      return f
    })
    for (let i = 0; i < 51; i++) {
      const sign = i % 2 ? 1 : -1,
        j = Math.min(2, Math.floor(i / 17)),
        d = 2.31 * i + 3
      const o = props[j].clone()
      scene.add(o)
      o.scale.setScalar(0.58 + r() * 1.198)
      const initial = r() * tau,
        x = sign * (4.831 + r() * 1.12),
        y = r() * 3.99 - 0.52,
        fish = w.motifs[j] === 8
      this.ticks.push((t) => {
        const a = initial + t * (0.66 + w.pace * 0.11)
        o.visible = d > this.game.distance - 7 && d < this.game.distance + 53
        if (!o.visible) return
        o.position.set(x + 0.543 * Math.cos(a), y + 0.807 * Math.sin(a), -d + 0.13 * Math.cos(a))
        o.rotation.set(
          0.11 * Math.cos(a + 0.27),
          fish ? (sign < 0 ? 0 : Math.PI) + 0.28 * Math.sin(4 * a) : 0.381 * Math.cos(a),
          fish ? 0.323 * Math.sin(a) : 0.281 * Math.sin(a * 1.651) + initial * 0.12,
        )
      })
    }
    // Named things hang above the route, between the rings and out of their way.
    for (const [i, t] of along(things, 12).entries()) {
      const s = stand(scene, [t], b, false),
        side = i % 2 ? 1 : -1,
        d = 15 + i * 8
      s.root.scale.setScalar(1.12)
      this.ticks.push((time) => {
        const ahead = d - this.game.distance
        s.root.visible = ahead > -6 && ahead < 48
        if (!s.root.visible) return
        s.root.scale.setScalar(1.12 * smooth((48 - ahead) / 10))
        s.root.position.set(
          side * (2.55 + 0.1 * Math.sin(time + i)),
          heightAt(d, this.game.world) + 1.95 + 0.12 * Math.sin(time * 1.1 + i * 2),
          -d,
        )
        s.root.rotation.set(0.05, -side * 0.2 + 0.05 * Math.sin(time + i), 0)
        s.update(time)
      })
    }
    for (const side of [-1, 1]) {
      const rail: XYZ[] = []
      for (let i = 0; i < 25; i++) {
        const z = i * 5.7 - 4
        const y = heightAt(z, this.game.world) - 1.97
        rail.push([side * (3.46 + 0.39 * Math.cos(i)), y, -z])
      }
      pipe(floor, lit(b.spark, 1.771), 0.033, rail, 142, 5)
      for (let i = 0; i < 43; i++) {
        const z = i * 3.03
        const y = heightAt(z, this.game.world) - 2.223
        ell(
          floor,
          i % 2 ? b.roof : b.leaf,
          side * (5.41 + 0.7 * r()),
          y - 0.8,
          -z,
          1.62 + r() * 1.55,
          0.914 + r() * 0.756,
          1.93,
          8,
        )
        star(floor, lit('#fff4bc', 1.7), side * 3.411, y + 0.496, -z, 0.071 + r() * 0.153)
      }
    }
    for (let i = 0; i < 12; i++) {
      const d = 9.183 * i + 6.05,
        twist = group(floor, 0, 1, -d)
      twist.rotation.z = 0.416 * Math.sin(i * 0.893)
      const motif = w.motifs[Math.floor(i / 4)]
      if (motif === 0 || motif === 7 || motif === 6) {
        for (const x of [-6.47, 6.47])
          pipe(
            twist,
            lit(b.spark, 1.74),
            0.063,
            [
              [x, -5, 0],
              [x, 2.32, 0],
              [x * 0.932, 4.65, 0],
              [0, 5.56, 0],
            ],
            26,
          )
      } else if (motif === 3 || motif === 1 || motif === 8) {
        ring(twist, lit(i % 2 ? b.ice : b.spark, 1.57), 0, 0, 0, 6.751, 0.024, 58)
        ring(twist, lit(b.rose, 1.553), 0, 0, -0.19, 6.951, 0.029, 58)
      } else {
        const pts: XYZ[] = []
        for (let j = -9; j <= 9; j++) {
          const a: XYZ = [j * 0.805, 4.86 + 0.014 * j * j, 0]
          pts.push(a)
          ell(twist, lit(j % 2 ? b.spark : '#fff2bc', 2.34), a[0], a[1] - 0.086, 0, 0.071, 0.113, 0.071, 7)
        }
        pipe(twist, b.roof, 0.026, pts)
      }
    }
    for (let k = 0; k < 13; k++) {
      const r = 4.41 - 0.298 * k
      ring(floor, lit(k % 3 ? b.spark : '#fff0cd', 2.881), 0, 0.344, -LAST - 1 - k * 0.735, r, 0.067)
    }
    glow(floor, b.spark, 0, 0.317, -LAST - 6, 11, 0.854)
    pack(floor)
  }
  free() {
    this.sky.free()
    dispose(this.scene)
  }
  pose(cam: T.PerspectiveCamera) {
    const g = this.game,
      t = g.time,
      y = g.y
    const d = g.distance + (g.phase === 'cross' ? 4 * smooth(g.clock / 0.86) : 0)
    const lean = clamp(g.dx / 7, -1, 1),
      narrow = clamp((1.23 - cam.aspect) / 0.68)
    this.sky.update(t, d)
    this.ticks.forEach((fn) => fn(t))
    const a = this.cat.root
    a.position.set(g.x, y + 0.031 * Math.sin(3.61 * t), -d)
    a.scale.setScalar(0.673 - 0.157 * narrow)
    a.rotation.set(-0.174, Math.PI - 0.33 * lean, 0.41 * lean, 'YXZ')
    this.cat.pose(t, 1, lean, 0)
    const anchor = this.cat.bag.localToWorld(v(-0.456, 0.077, -0.157))
    this.wake.update((q, u) => {
      const off = u * 9,
        k = Math.max(0, g.distance - off) / (LAST / 23),
        i = Math.floor(k)
      const trace = g.trip.trace
      const x = mix(trace[i] ?? g.x, trace[i + 1] ?? g.x, k - i)
      q.set(
        x + 0.65 + Math.sin(u * 3.31) * 1.197 + 0.134 * Math.sin(t * 4 + 5 * u),
        heightAt(g.distance - off, g.world) + 0.61 - 0.163 * Math.sin(t + u * 6),
        -d + off,
      )
      q.lerp(anchor, 1 - smooth(u * 5))
    })
    if (this.ghost) {
      const trip = { pick: 0, trace: this.ghost }
      const point = (pt: T.Vector3, x: number) => pt.set(echoX(trip, x), heightAt(x, g.world) + 0.52, -x)
      this.friend.update((pt, u) => {
        point(pt, d + 2.07 + u * 39)
      })
      point(this.comet.position, d + 4.48)
      this.comet.rotation.z = t * 2.53
    }
    for (const [i, ring] of this.rings.entries()) {
      const gate = g.gates[i],
        dd = gate.d - d
      ring.visible = dd > -1.12 && dd < 57
      ring.position.set(center(gate, g.clock), heightAt(gate.d, g.world) + 0.549, -gate.d)
      ring.rotation.z = 0.132 * Math.cos(t * 1.32 + i)
      ring.scale.setScalar(smooth((57 - dd) / 9) * (1 + 0.63 * smooth(-dd / 1.1)))
    }
    const age = t - g.lastHit
    const gate = g.gates[g.results.length]
    this.lights(g, this.rings, y, d)
    this.sparks.forEach((m, i) => {
      m.visible = age < 0.63
      if (!m.visible) return
      const a = i * 2.4,
        r = (1.04 + (i % 3)) * Math.sqrt(age)
      m.position.set(g.x + Math.cos(a) * r, y + 0.39 + Math.sin(a) * r, -d + ((0.21 * i) % 3) - 2 * age)
      m.rotation.z = t * 3 + i
      m.scale.setScalar(0.095 * (1 - age / 0.63))
    })
    this.breadcrumbs.forEach((m, i) => {
      const u = (i + 1) / 18
      const dist = mix(d, gate?.d ?? LAST, u)
      m.visible = dist > d + 1.36 && dist < (gate?.d ?? LAST) - 0.51
      if (m.visible) {
        m.position.set(
          mix(g.x, gate ? center(gate, g.clock) : 0, smooth(u)),
          heightAt(dist, g.world) + 0.488,
          -dist,
        )
        m.scale.setScalar(0.041 + 0.019 * Math.cos(t * 6 - u * 17))
      }
    })
    const x = g.x * (0.66 + 0.22 * narrow)
    cam.fov = 57 + narrow * 9 + Math.max(0, 1 - age * 2.5) * 1.8
    cam.position.set(x, y + 2.177, -d + (4.929 + narrow * 1.665) * Math.max(1, 0.513 / cam.aspect))
    cam.lookAt(x * 0.814, heightAt(d + 4.2, g.world) + 0.68, -d - 4)
    cam.rotateZ(-0.04 * lean)
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
  }
}
