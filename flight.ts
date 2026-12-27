// The same fixed clock drives collisions, the pilot, and the postcard decoder.
export const WORLDS = 5
export const RINGS = 6
export const STEP = 1 / 120
export const LAST = 119
// A fictional guest. A run of the steering controller with the book in both worlds.
export const GUEST = 'H1JiIiHVDMiR3nMuIh4iHZVQzaZvdyphFeIiIq7qZURR4nMuHeIiIq7lmQhW7plfLh3iIrMcibNpUQzWZh3'
export const LIMIT = 3.2
export const CAST = 1.24
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export function smooth(t: number) {
  t = clamp(t)
  return t * t * (3 - 2 * t)
}
export function rng(s: number) {
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0
    return s / 4294967296
  }
}
export type Phase = 'home' | 'dive' | 'choose' | 'cast' | 'fly' | 'cross' | 'return' | 'end'
export type Passage = { pick: number; trace: number[] }
export type Gate = { d: number; x: number; amp: number; freq: number; phase: number }
export type Signal =
  | 'throw'
  | 'hook'
  | 'hit'
  | 'miss'
  | 'portal'
  | 'home'
  | 'reply'
  | 'dive'
  | 'choose'
  | 'fly'
export const heightAt = (d: number, w: number) =>
  0.42 + 0.82 * Math.sin(d * 0.073 + w * 0.67) * smooth(d / 13) + 0.27 * Math.sin(d * 0.19)
const lines = [
  [0, 1.72, 2.4, 0.2, -2.12, -0.25],
  [-1.1, -2.12, 0.82, 2.4, 0.9, -1.9],
  [1.74, 0.26, -2.35, -0.1, 2.4, -0.5],
  [-1.92, 1.12, 2.36, -1.6, 0.86, -2.1],
  [1.65, -2.2, 1.9, -1.24, -2.34, 1.6],
]
export function course(world: number, pick: number): Gate[] {
  return lines[world].map((x, k) => ({
    d: 22 + k * 16,
    x: x * (pick ? -1 : 1),
    amp: world === 0 ? 0 : (world === 1 ? 0.27 : world === 2 ? 0.4 : 0.58) * (k % 3 === 0 ? 0.6 : 1),
    freq: 1.15 + world * 0.2,
    phase: 1.4 * k + world,
  }))
}
export const center = (g: Gate, clock: number) => g.x + g.amp * Math.sin(clock * g.freq + g.phase)
export const radius = (w: number) => 1.27 - 0.061 * w
export const speed = (w: number) => 11.2 + w * 1.25

// A compact, versioned, anonymous replay. 24 equidistant samples per passage,
// independent of frame rate, aspect ratio and language. Two 4-bit positions per byte.
const samples = 24
export const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
export function encode(trips: Passage[]) {
  if (trips.length !== WORLDS || trips.some((t) => t.trace.length !== samples)) return ''
  let out = 'H1' + alphabet[trips.reduce((mask, t, i) => mask | (t.pick << i), 0)]
  let bits = 0,
    n = 0
  for (const p of trips)
    for (const x of p.trace) {
      bits = (bits << 4) | Math.round(clamp((x / LIMIT) * 0.5 + 0.5) * 15)
      n += 4
      if (n >= 6) {
        n -= 6
        out += alphabet[(bits >> n) & 63]
      }
    }
  return out
}
export function decode(code: string): Passage[] | null {
  if (!/^H1[A-Za-z0-9_-]{81}$/.test(code)) return null
  const mask = alphabet.indexOf(code[2])
  if (mask > 31) return null
  let bits = 0,
    n = 0,
    i = 3
  return Array.from({ length: WORLDS }, (_, j) => ({
    pick: (mask >> j) & 1,
    trace: Array.from({ length: samples }, () => {
      if (n < 4) {
        bits = (bits << 6) | alphabet.indexOf(code[i++])
        n += 6
      }
      n -= 4
      return (((bits >> n) & 15) / 7.5 - 1) * LIMIT
    }),
  }))
}
export function echoX(trip: Passage, d: number) {
  const f = clamp(d / LAST) * (samples - 1),
    a = Math.floor(f)
  return mix(trip.trace[a], trip.trace[Math.min(samples - 1, a + 1)], smooth(f - a))
}

export class Flight {
  world = 0
  phase: Phase = 'home'
  clock = 0
  time = 0
  x = 0
  dx = 0
  distance = 0
  target = 0
  direction = 0
  selected = -1
  gates = course(0, 0)
  results: number[] = []
  trips: Passage[] = []
  total = 0
  chain = 0
  best = 0
  lastHit = -5
  lastMiss = -5
  lastPerfect = false
  perfect = 0
  echo: Passage[] | null = null
  relaxed = false
  paused = false
  bot = false
  demoRoute = 0b10100
  practice = false
  saved = { total: 0, chain: 0, best: 0, perfect: 0 }
  onEvent: (s: Signal) => void = () => {}
  set(phase: Phase) {
    this.phase = phase
    this.clock = 0
  }
  start() {
    this.trips = []
    this.chain = this.total = this.best = this.perfect = 0
    this.paused = false
    this.practice = false
    this.prepare(0)
    this.set('dive')
    this.onEvent('dive')
  }
  prepare(w: number) {
    this.saved = { total: this.total, chain: this.chain, best: this.best, perfect: this.perfect }
    this.world = w
    this.x = this.dx = this.target = this.direction = this.distance = 0
    this.results = []
    this.gates = course(w, 0)
    this.selected = -1
    this.lastHit = this.lastMiss = -5
  }
  choose(w: number) {
    this.prepare(w)
    this.set('choose')
    this.onEvent('choose')
  }
  retry() {
    if (this.trips.length > this.world) this.trips.length = this.world
    Object.assign(this, this.saved)
    this.paused = false
    this.choose(this.world)
  }
  pick(side: number) {
    if (this.phase !== 'choose' || this.paused || !(side === 0 || side === 1)) return
    this.selected = side
    this.gates = course(this.world, side)
    this.trips.push({ pick: side, trace: [0] })
    this.set('cast')
    this.onEvent('throw')
  }
  get trip() {
    return this.trips[this.trips.length - 1]
  }
  get velocity() {
    return speed(this.world) * (this.relaxed ? 0.7 : 1)
  }
  get progress() {
    return clamp(this.distance / LAST)
  }
  get y() {
    return heightAt(this.distance, this.world)
  }
  get success() {
    return this.results.reduce((a, b) => a + (b > 0 ? 1 : 0), 0)
  }
  get samePage() {
    return this.trips[2]?.pick === 0 && this.trips[3]?.pick === 1
  }
  get linked() {
    return this.echo?.[this.world]?.pick === this.selected
  }
  get matches() {
    return this.trips.reduce((n, p, i) => n + Number(this.echo?.[i]?.pick === p.pick), 0)
  }
  step(dt = STEP) {
    if (this.paused) return
    const before = this.clock
    this.time += dt
    this.clock += dt
    switch (this.phase) {
      case 'home':
        if (this.bot && this.clock >= 2.35) this.start()
        break
      case 'dive':
        if (this.clock >= 1.03) this.choose(0)
        break
      case 'choose':
        if (this.bot && this.clock >= 2.18) this.pick((this.demoRoute >> this.world) & 1)
        break
      case 'cast':
        if (before < 0.71 && this.clock >= 0.71) this.onEvent('hook')
        if (this.clock >= CAST) {
          this.set('fly')
          this.onEvent('fly')
        }
        break
      case 'fly':
        this.steer(dt)
        break
      case 'cross':
        if (this.clock > 1.14) {
          if (this.world + 1 < WORLDS) this.choose(this.world + 1)
          else {
            this.set('return')
            this.onEvent('home')
          }
        }
        break
      case 'return':
        if (this.clock >= 2.8) {
          this.set('end')
          this.onEvent('reply')
        }
        break
    }
  }
  steer(dt: number) {
    const old = this.distance,
      oldX = this.x
    const v = this.velocity
    this.distance = Math.min(LAST, this.distance + v * dt)
    const gate = this.gates[this.results.length]
    if (this.bot) {
      if (gate) {
        const f = clamp(1 - (gate.d - this.distance) / 14)
        const past = this.gates[this.results.length - 1]
        this.target = mix(past ? center(past, past.d / v) : 0, center(gate, gate.d / v), smooth(f * 1.45))
      } else this.target = 0
    } else if (this.direction) this.target = clamp(this.target + this.direction * dt * 8.65, -LIMIT, LIMIT)
    this.dx += (114 * (this.target - this.x) - 19 * this.dx) * dt
    this.x = clamp(this.x + this.dx * dt, -LIMIT, LIMIT)
    if (gate && this.distance >= gate.d) {
      const t = (gate.d - old) / (this.distance - old)
      const error = Math.abs(mix(oldX, this.x, t) - center(gate, this.clock - dt + t * dt))
      const hit = error <= radius(this.world)
      this.lastPerfect = error <= 0.44
      this.results.push(hit ? (this.lastPerfect ? 2 : 1) : 0)
      if (hit) {
        this.total++
        this.chain++
        this.best = Math.max(this.best, this.chain)
        if (this.lastPerfect) this.perfect++
        this.lastHit = this.time
        this.onEvent('hit')
      } else {
        this.chain = 0
        this.lastMiss = this.time
        this.onEvent('miss')
      }
    }
    const trace = this.trip.trace
    const d = (trace.length * LAST) / (samples - 1)
    if (trace.length < samples && this.distance >= d)
      trace.push(mix(oldX, this.x, clamp((d - old) / (this.distance - old))))
    if (this.distance >= LAST) {
      this.set('cross')
      this.onEvent('portal')
    }
  }
}

// The six rows on the postcard are a machine-readable copy of the thread.
// Indigo marks set a bit. The first and last columns calibrate orientation.
// Two check columns reject misread stitches after image editing.
export const CARD_W = 1440,
  CARD_H = 1400
const marker = [45, 18]
function checks(data: number[]) {
  const a = data.reduce((n, d) => n + d, 0) % 64
  const b = data.reduce((n, d, i) => n + (i + 1) * d, 0) % 64
  return [a, b]
}
export function weave(code: string) {
  if (!decode(code)) throw Error('Incomplete thread')
  const data = Array.from(code, (c) => alphabet.indexOf(c))
  return [marker[0], ...data, ...checks(data), marker[1]]
}
export function unweave(values: number[]) {
  if (values.length !== 87 || values[0] !== marker[0] || values[86] !== marker[1]) return null
  const symbols = values.slice(1, 84)
  if (checks(symbols).some((v, i) => v !== values[84 + i])) return null
  const code = symbols.map((x) => alphabet[x]).join('')
  return decode(code) ? code : null
}
export const stitchX = (i: number) => 75 + 15 * i
export const stitchY = (i: number) => 1235 + 13 * i
