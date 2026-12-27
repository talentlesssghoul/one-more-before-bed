import type { PerspectiveCamera } from 'three'
import { ell, group, star, glow, lit, tau, v } from '../clay'
import { Thread } from '../finds'
import { clamp, mix, smooth, type Flight } from '../flight'
import type { Room } from '../room'
import type { Globe } from '../worlds/scene'

// Use the actual five objects on the desk. Room.pose resets every transform
// before the next frame, including after cancelling a transition.
export const LIFT = 1.64
export class Departure {
  root
  strands: Thread[] = []
  beads
  constructor(private room: Room) {
    this.root = group(room.scene)
    for (let i = 0; i < 5; i++)
      this.strands.push(new Thread(this.root, i % 2 ? '#ffbd74' : '#ff3158', 0.009, 26, 2.24))
    this.beads = Array.from({ length: 45 }, (_, i) =>
      star(this.root, lit(i % 2 ? '#fff9b4' : '#ff8e74', 3), 0, 0, 0, 0.04),
    )
    this.root.visible = false
  }
  pose(g: Flight, c: PerspectiveCamera, seconds: number) {
    this.root.visible = true
    const room = this.room
    room.pose(g, c, 0)
    const cx = room.cat.root.position.x
    const u = clamp(seconds / LIFT)
    const narrow = clamp((1.2 - c.aspect) * 1.65)
    const orbit = smooth(u / 0.74)
    const pull = smooth((u - 0.68) / 0.32)
    const radius = Math.min(1.57, Math.max(0.74, 1.83 * c.aspect)) * (1 - pull)
    const y = 1.23
    room.cat.pose(g.time, 0, 0, 0.44 * Math.sin(5 * u), 0.64)
    for (let i = 0; i < 5; i++) {
      const k = room.items[i * 2 + g.trips[i].pick]
      const lift = smooth((u - i * 0.034) / 0.41)
      // Centre the outer two mementos in the safe width at the plane of the cups.
      const slot = (i - 2) * 0.622
      const turn = slot + 0.079 * Math.sin(5.8 * u) + 1.16 * pull
      const to = v(
        cx + radius * Math.sin(turn),
        y + (1 - pull) * (0.94 * Math.cos(turn) + 0.12 * narrow),
        1.03 + 0.13 * Math.cos(turn + 0.61),
      )
      const start = k.position.clone()
      k.position.lerp(to, lift)
      k.position.y += Math.sin(lift * Math.PI) * 0.199
      start.y = 0.194
      k.scale.multiplyScalar(1 + lift * (0.25 - 0.32 * narrow) - 1.22 * pull * (1 - 0.31 * narrow))
      k.rotation.y += lift * (0.56 * Math.sin(turn + u * 3) + 1.29 * pull)
      k.rotation.z -= lift * 0.29 * Math.cos(turn)
      const strand = this.strands[i]
      strand.tube.visible = lift > 0.002
      if (strand.tube.visible)
        strand.update((q, f) => {
          q.copy(start).lerp(k.position, f)
          q.y -= Math.sin(f * Math.PI) * 0.118
          q.x += 0.17 * Math.sin(f * Math.PI) * Math.sin(7 * u + i)
        })
    }
    this.beads.forEach((s, i) => {
      const a = i * 2.3999 + seconds * 0.83
      const w = (seconds * 1.16 + i * 0.063) % 1
      const r = (1.62 + 0.7 * Math.sin(i)) * Math.sin(w * Math.PI) * orbit
      s.position.set(cx + r * Math.sin(a), 0.41 + w * 2.26, 0.98 + r * Math.cos(a))
      s.scale.setScalar(Math.max(0.0001, 0.032 * orbit * Math.sin(Math.PI * w) * (0.7 + (i % 5) * 0.29)))
      s.rotation.z = seconds * 1.6 + i
    })
    const goal = v(cx, y, 1)
    const gaze = c.getWorldDirection(v()).multiplyScalar(c.position.distanceTo(goal)).add(c.position)
    const zoom = smooth((u - 0.035) / 0.74)
    c.position.lerp(
      v(cx, 1.71, Math.max(mix(5.16, 6.83, narrow), 1.1 + 2.57 / c.aspect) - 0.4 * pull),
      zoom,
    )
    c.lookAt(gaze.lerp(goal, zoom))
    c.rotateZ(0.032 * Math.sin(u * Math.PI))
    c.updateMatrixWorld()
    return 0.89 * smooth((u - 0.828) / 0.172)
  }
  hide() {
    this.root.visible = false
  }
}

// A second orbit marks a meeting. The gold stars remember the rings a player
// caught. Both move with the island when the player rotates the model.
export class Orbit {
  thread
  comet
  stars
  constructor(globe: Globe, paired: boolean) {
    const orbit = group(globe.art.root)
    this.thread = new Thread(orbit, '#55faff', 0.02, 68, 1.97)
    this.comet = group(orbit)
    this.thread.tube.visible = this.comet.visible = paired
    star(this.comet, lit('#80f5ff', 3.2), 0, 0, 0, 0.239)
    glow(this.comet, '#2edcff', 0, 0, 0, 1.5, 0.58)
    this.stars = Array.from({ length: 6 }, () => {
      const base = group(orbit)
      ell(base, lit('#ff9742', 2.27), 0, 0, 0, 0.062, 0.062, 0.062, 9)
      star(base, lit('#ffdd76', 2.8), 0, 0, 0, 0.17, 5)
      glow(base, '#ffbc45', 0, 0, 0.02, 0.91, 0.29)
      return base
    })
  }
  pose(t: number, score: number, since: number) {
    if (this.thread.tube.visible) {
      const a = t * 0.54 + 0.3
      this.thread.update((q, u) => {
        const r = a - u * 2.89
        q.set(3.64 * Math.cos(r), 0.8 - 1.56 * Math.sin(r - 0.6), 2.57 * Math.sin(r))
        if (u === 0) this.comet.position.copy(q)
      })
      this.comet.rotation.z = t * 0.92
    }
    for (const [i, s] of this.stars.entries()) {
      s.visible = i < score
      if (!s.visible) continue
      const a = (i * tau) / 6 + 0.27 * t
      s.position.set(
        3.29 * Math.sin(a),
        2.19 + 0.68 * Math.sin(2 * a) + 0.1 * Math.sin(t * 3 + i),
        2.44 * Math.cos(a),
      )
      s.scale.setScalar(0.002 + smooth((since - i * 0.093) / 0.48) * (0.85 + 0.14 * Math.sin(t * 3.13 + i)))
      s.rotation.z = t * 0.67 + i
    }
  }
}
