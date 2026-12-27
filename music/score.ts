// «Ключ от утра» · 06:05. All phrases written for Hikari.
// Times within a bar are in twelfths (two groups of six sixteenths).
import type { Flight, Signal } from '../flight'
import type { Recipe } from '../worlds/recipe'
import type { samples } from './bank'

export type Voice = (typeof samples)[number][0] | 'piano'
export type Note = {
  at: number
  voice: Voice
  key: number
  gain: number
  length: number
  pan: number
}
export type Piece = { notes: Note[]; repeat: number }
type Phrase = readonly (readonly [number, number, number])[]

// Low anchor, two open strings, colour, resolution, top. Voicings are
// intentionally open at the bottom, even when one octave moves to cello.
const harmony = {
  D: [38, 45, 54, 62, 64, 69],
  F: [42, 49, 57, 61, 64, 69],
  G: [43, 50, 59, 62, 66, 69],
  A: [33, 45, 52, 59, 61, 67],
  B: [35, 47, 54, 61, 62, 69],
  E: [40, 47, 55, 59, 62, 66],
  S: [33, 45, 52, 59, 62, 69],
  H: [42, 50, 57, 62, 66, 69],
  C: [36, 43, 52, 59, 62, 67],
  J: [43, 50, 58, 62, 64, 67],
} as const
type Chord = keyof typeof harmony
// Ring one through six. A missing downbeat is played by Hikari.
const paths: Chord[][] = [
  ['D', 'H', 'G', 'A', 'B', 'S'],
  ['B', 'F', 'G', 'D', 'E', 'A'],
  ['G', 'D', 'E', 'B', 'G', 'A'],
  ['E', 'B', 'C', 'G', 'J', 'S'],
  ['D', 'F', 'B', 'H', 'G', 'D'],
]
const tune: Phrase[] = [
  [
    [0, 66, 3],
    [4, 69, 1.6],
    [6, 76, 4.8],
    [11, 74, 1],
  ],
  [
    [0, 73, 4],
    [5, 69, 1],
    [6, 71, 3],
    [10, 66, 2],
  ],
  [
    [0, 67, 5],
    [6, 71, 2],
    [8, 74, 2],
    [10, 81, 2],
  ],
  [
    [0, 76, 3],
    [4, 73, 2],
    [6, 71, 5],
  ],
  [
    [0, 74, 3],
    [4, 78, 1.5],
    [6, 81, 3.6],
    [10, 76, 2],
  ],
  [
    [0, 74, 4],
    [5, 73, 1],
    [6, 69, 5],
  ],
  [
    [0, 71, 4],
    [6, 67, 2],
    [8, 69, 2],
    [10, 74, 2],
  ],
  [
    [0, 66, 7],
    [9, 64, 1],
    [10, 62, 1.9],
  ],
  // Sea. The line descends across the bar instead of taking a breath.
  [
    [0, 78, 3],
    [4, 76, 2],
    [6, 74, 4],
    [10, 73, 1.9],
  ],
  [
    [0, 69, 6],
    [7, 73, 2],
    [10, 76, 2],
  ],
  [
    [0, 74, 4],
    [5, 71, 1],
    [6, 69, 4],
    [10, 66, 2],
  ],
  [
    [0, 64, 3.5],
    [4, 66, 2],
    [6, 69, 5.8],
  ],
  [
    [0, 71, 2.6],
    [3, 74, 3],
    [6, 78, 6],
  ],
  [
    [0, 76, 6],
    [7, 71, 2],
    [9, 73, 3],
  ],
  // Garden. Leave air between gestures for the pizzicato.
  [
    [0, 71, 2],
    [3, 74, 1.4],
    [6, 79, 2],
    [9, 78, 1.8],
  ],
  [
    [0, 76, 1.9],
    [3, 74, 2],
    [6, 69, 3.6],
    [10, 66, 1.8],
  ],
  [
    [0, 67, 2],
    [3, 71, 1.5],
    [6, 76, 2],
    [8, 74, 1.8],
    [10, 71, 1.8],
  ],
  [
    [0, 69, 3],
    [4, 66, 1.7],
    [6, 62, 4],
  ],
  [
    [0, 67, 1.7],
    [2, 69, 1.5],
    [4, 71, 1.8],
    [6, 74, 3.6],
    [10, 79, 1.7],
  ],
  [
    [0, 76, 2.6],
    [3, 73, 2.1],
    [6, 69, 5.4],
  ],
  // Orbit. A borrowed G minor, a long suspension, then the sunrise.
  [
    [0, 76, 8],
    [9, 74, 3],
  ],
  [
    [0, 73, 6],
    [6, 69, 6],
  ],
  [
    [0, 67, 9],
    [10, 71, 2],
  ],
  [
    [0, 74, 8],
    [9, 78, 3],
  ],
  [
    [0, 79, 6],
    [6, 82, 4],
    [10, 79, 2],
  ],
  [
    [0, 76, 8],
    [9, 74, 2],
  ],
  [
    [0, 78, 3.5],
    [4, 81, 2],
    [6, 88, 4.6],
    [11, 86, 1],
  ],
  [
    [0, 85, 4],
    [5, 81, 1],
    [6, 83, 4],
    [10, 78, 2],
  ],
  [
    [0, 81, 5],
    [6, 78, 2.9],
    [10, 76, 2],
  ],
  [
    [0, 74, 5.7],
    [6, 69, 3.5],
    [10, 66, 2],
  ],
  [
    [0, 67, 3.7],
    [4, 71, 2],
    [6, 78, 3.7],
    [10, 76, 1.9],
  ],
  [[0, 74, 11]],
]
const phrases = [
  [0, 1, 2, 3, 4, 5],
  [8, 9, 10, 11, 12, 13],
  [14, 15, 16, 17, 18, 19],
  [20, 21, 22, 23, 24, 25],
  [26, 27, 28, 29, 30, 31],
]
const leads: Voice[] = ['piano', 'flute', 'short', 'violin', 'violin']
const motifs: Voice[] = ['piano', 'cello', 'short', 'violin', 'piano', 'horn', 'violin', 'harp', 'flute']
const shift = [0, -2, 2, -1, 1, 3]
const view: Partial<Record<Voice, number>> = {
  piano: 0,
  harp: -0.39,
  cello: 0.23,
  flute: 0.14,
  violin: -0.21,
  short: -0.31,
  horn: 0.4,
  pizz: 0.08,
  glock: 0.25,
  shaker: -0.45,
  shakerUp: -0.53,
  sleigh: 0.52,
  rim: 0.22,
  hat: 0.38,
  cloud: -0.34,
}
const octaves: Partial<Record<Voice, number>> = { cello: -12, horn: -12, glock: 12 }
const tone = (voice: Voice, key: number) => {
  const k = key + (octaves[voice] ?? 0)
  const top =
    voice === 'horn'
      ? 64
      : voice === 'short' || voice === 'harp' || voice === 'flute'
        ? 82
        : voice === 'cello'
          ? 73
          : 90
  return k > top ? k - 12 : k < 59 && voice === 'flute' ? k + 12 : k
}

class Staff {
  notes: Note[] = []
  time: number
  bar: number
  semitones: number
  level: number
  constructor(time = 0, bar = 1.45, semitones = 0, level = 1) {
    this.time = time
    this.bar = bar
    this.semitones = semitones
    this.level = level
  }
  put(voice: Voice, key: number, tick: number, span: number, gain: number, pan = view[voice] ?? 0) {
    this.notes.push({
      at: this.time + (tick * this.bar) / 12,
      voice,
      key: key === 0 ? 60 : key + this.semitones,
      gain: gain * this.level,
      length: (span * this.bar) / 12,
      pan,
    })
  }
  line(index: number, voice: Voice, level: number, transpose = 0, skipFirst = false) {
    const f = tune[index]
    for (const [t, k, d] of f) {
      if (t === 0 && skipFirst) continue
      const pitch = tone(voice, k + transpose)
      const tail = ['piano', 'harp', 'glock'].includes(voice) ? 3.7 : 0.95
      this.put(voice, pitch, t, d + tail, level * (t === 0 ? 1 : t === 6 ? 0.93 : t % 2 ? 0.66 : 0.805))
    }
  }
  roll(chord: Chord, voice: 'harp' | 'piano', pattern: number[], level: number) {
    for (const [i, p] of pattern.entries()) {
      if (p < 0) continue
      const k = harmony[chord][p]
      const note = voice === 'harp' && k < 42 ? k + 12 : k
      const offset = (12 * i) / pattern.length
      const accent = offset === 0 ? 1 : offset === 6 ? 0.84 : offset % 2 === 0 ? 0.713 : 0.527
      this.put(
        voice,
        note,
        offset + (i % 2 ? 0.079 : 0),
        p < 2 ? 10 : 6.65,
        level * accent,
        (view[voice] ?? 0) + (p - 3) * 0.055,
      )
    }
  }
  bow(chord: Chord, level: number, open = false) {
    const c = harmony[chord]
    this.put('cello', c[0] < 41 ? c[0] + 12 : c[0], 0, 13.9, level * 1.08)
    this.put('violin', c[2] < 54 ? c[2] + 12 : c[2], 0.12, 13, level, -0.28)
    if (open) this.put('violin', c[4], 0.27, 13.1, level * 0.71, -0.47)
  }
  pulse(kind: number, n: number, level: number) {
    const down = n === 0 || n === 4
    if (kind === 3) {
      if (down) this.put('drumSoft', 0, 0, 10, level * 0.19)
      return
    }
    const full = kind === 4
    this.put(full && down ? 'drum' : 'drumSoft', 0, 0, 9, level * (down ? 0.222 : 0.158))
    if (full) this.put('drumSoft', 0, 4, 6, level * 0.11)
    if (kind === 1) return
    this.put(kind === 2 ? 'rim' : 'wood', 0, 6, 3, level * (kind === 2 ? 0.128 : 0.16))
    if (n % 2 === 1) this.put('rim', 0, 11, 2, level * 0.068)
    if (kind !== 0) {
      for (const t of [0, 2, 4, 6, 8, 10])
        this.put(t % 4 ? 'shakerUp' : 'shaker', 0, t + 0.036, 2, level * (t % 6 === 0 ? 0.073 : 0.043))
      if (full) this.put(n % 2 === 0 ? 'sleigh' : 'hat', 0, 6, 6, level * 0.059)
    }
  }
  finish(repeat = 0): Piece {
    this.notes.sort((a, b) => a.at - b.at)
    return { notes: this.notes, repeat }
  }
}

function style(w: number, world?: Recipe) {
  if (!world) return w
  return [0, 2, 2, 3, 4, 3, 4, 0, 1][world.motifs[0]]
}
function phrase(w: number, i: number, world?: Recipe) {
  const original = phrases[w][i]
  if (!world) return original
  // Keep the harmony, let layout bits choose five independent replies.
  return world.layout & (1 << i)
    ? [
        [11, 29, 10, 19, 28],
        [4, 1, 18, 0, 16],
        [2, 11, 6, 8, 10],
        [12, 4, 11, 2, 18],
        [0, 9, 8, 1, 2],
      ][w][i]
    : original
}
function flyBar(s: Staff, w: number, i: number, side: number, duet: boolean, world?: Recipe) {
  const c = paths[w][i],
    chord = harmony[c],
    melody = phrase(w, i, world)
  const lead = world ? motifs[world.motifs[1]] : leads[w]
  const peak = i === 4,
    last = i === 5
  s.pulse(
    world ? [0, 4, 2, 3, 4, 3, 1, 2, 1][world.motifs[2]] : w,
    i,
    world?.pace === 0 ? 0.52 : w === 0 ? 0.66 : 0.92,
  )
  if (w === 0) {
    s.roll(c, 'piano', [0, 2, 3, 1, 4, 3], 0.186)
    s.put('pizz', chord[0], 0, 7, 0.191)
    if (i > 1) s.bow(c, 0.084)
    if (i === 2 || peak) s.put('short', chord[3], 6, 3, 0.156)
  } else if (w === 1) {
    s.bow(c, 0.121, true)
    s.roll(c, 'harp', [1, 2, 3, 5, 4, 3], 0.209)
    s.put('piano', chord[0], 0, 11, 0.166, -0.035)
    s.put('piano', chord[4], 6, 5.5, 0.109, 0.27)
  } else if (w === 2) {
    s.put('pizz', chord[0], 0, 6, 0.293)
    s.put('pizz', chord[1], 6, 4, 0.196)
    if (i % 2 === 0) s.put('pizz', chord[1], 10, 2.5, 0.148)
    for (const t of [2, 4, 8, 10])
      s.put('short', chord[t === 4 || t === 10 ? 3 : 4], t + 0.085, 2.62, t < 5 ? 0.11 : 0.097, 0.27)
    s.roll(c, 'piano', [-1, 3, 2, -1, 4, 5], 0.174)
    if (peak || last) s.bow(c, 0.073)
  } else if (w === 3) {
    s.bow(c, 0.136, true)
    s.put('horn', chord[1], 0, 13, 0.125)
    s.roll(c, 'harp', [0, 2, 3, 4, 5, -1], 0.182)
    s.put('piano', chord[0], 0, 12, 0.212)
    if (i === 2 || peak) s.put('cloud', 0, 0, 18, 0.068)
  } else {
    s.bow(c, last ? 0.104 : 0.123, true)
    s.roll(c, 'piano', [0, 1, 2, 3, 2, 4], 0.214)
    s.put('pizz', chord[0], 0, 6.3, 0.209)
    s.put('horn', chord[3], 0, peak || last ? 13 : 8.9, 0.127)
    if (!last) for (const t of [2, 4, 7, 10]) s.put('short', chord[t === 4 ? 4 : 3], t, 2.57, 0.122, 0.19)
    if (i === 0 || last) s.put('cloud', 0, 0, 19, 0.087)
  }
  // The accompaniment carries a soft guide note if the player misses.
  s.line(melody, lead, lead === 'short' ? 0.295 : lead === 'piano' ? 0.312 : 0.226)
  if (w === 4 || w === 2)
    s.line(melody, w === 2 ? 'flute' : 'piano', w === 4 ? 0.18 : 0.087, w === 4 && i < 3 ? -12 : 0)
  if (side === 1 && i % 2 === 0) s.put('harp', chord[5] + 7, 9, 6, 0.123, -0.55)
  if (duet) {
    s.put('flute', chord[5], 3, 3.6, 0.128, 0.57)
    s.put('harp', chord[3] + 12, 7, 6, 0.137, 0.54)
  }
  if (world) {
    const echo = motifs[world.motifs[2]]
    s.put(echo, tone(echo, chord[5]), i % 2 === 0 ? 4 : 9, 4.35, 0.104, 0.455)
  }
}

// Each souvenir changes one pitch in the return, and the corresponding
// instrument steps out of the texture for the moment the object lands.
export function memento(mask: number) {
  return [
    [66, 69],
    [71, 69],
    [74, 76],
    [78, 81],
    [76, 71],
  ].map((pair, i) => pair[(mask >> i) & 1])
}
const fromFlight = (game: Flight) => game.trips.reduce((n, t, i) => n | (t.pick << i), 0)

function desk(mask: number, day: boolean) {
  const s = new Staff(0, day ? 1.86 : 1.83)
  const bars: Chord[] = ['D', 'H', 'G', 'A', 'B', 'F', 'G', 'S', 'E', 'H', 'G', 'D', 'E', 'J', 'S', 'D']
  const song = [0, 1, 2, 3, 4, 9, 10, 5, 6, 7, 2, 11, 12, 24, 5, 31]
  bars.forEach((c, i) => {
    s.time = i * s.bar
    s.level = day ? 0.91 : 0.81
    s.roll(c, 'piano', i % 2 ? [0, -1, 2, 3, -1, 4] : [0, 1, 3, -1, 4, -1], 0.16)
    if (i > 2 || day) s.bow(c, 0.073)
    if (i === 0 && day) {
      for (const [j, key] of memento(mask).entries()) s.put('harp', key, j * 2, 7, 0.19, -0.45 + 0.19 * j)
    } else if (i !== 7 && i !== 15) s.line(song[i], i >= 8 && i < 12 ? 'cello' : 'piano', 0.244)
    else s.put('harp', i === 7 ? 69 : 74, 0, 11, 0.244)
  })
  return s.finish(s.bar * bars.length)
}
function hover(w: number, world?: Recipe, duet = false) {
  const s = new Staff(0, world ? [1.88, 1.53, 1.21][world.pace] : 1.86, world ? shift[world.skin] : 0)
  const voice = world ? motifs[world.motifs[1]] : leads[w]
  for (let i = 0; i < 12; i++) {
    const j = i % 6,
      c = paths[w][j],
      chord = harmony[c]
    s.time = i * s.bar
    s.roll(
      c,
      i % 2 || w === 1 ? 'harp' : 'piano',
      i % 2 ? [1, 2, -1, 4, -1, 3] : [0, -1, 2, 3, -1, 5],
      0.177,
    )
    s.bow(c, i % 3 === 1 ? 0.058 : 0.092)
    if (i % 3 !== 1) s.line(phrase(w, j, world), i < 6 ? voice : 'piano', 0.208)
    if (i % 3 === 1 || duet) {
      const response = world ? motifs[world.motifs[2]] : 'harp'
      s.put(response, tone(response, chord[4]), 2, 5, 0.15, 0.46)
      s.put(response, tone(response, chord[5]), 7, 6, 0.13, 0.38)
    }
    if (world && world.pace > 0 && i >= 3) s.pulse(w, j, world.pace === 1 ? 0.49 : 0.68)
    if (world && world.motifs[0] === 7) s.put('glock', chord[5] + 12, 8, 4, 0.053)
  }
  return s.finish(12 * s.bar)
}

export function compose(game?: Flight, world?: Recipe, duet = false): Piece {
  const w = style(game?.world ?? 0, world)
  if (!game && world) return islandSong(world, duet)
  if (!game || game.phase === 'choose') return hover(w, world, duet)
  if (game.phase === 'home' || game.phase === 'end') return desk(fromFlight(game), game.phase === 'end')
  const s = new Staff(0, 1.2, world ? shift[world.skin] : 0)
  if (game.phase === 'fly') {
    // Pickup starts at launch. Barlines stay at the actual gate positions
    // even if the player toggles slow flight in the middle of a passage.
    s.bar = 16 / game.velocity
    const low = harmony[paths[w][0]]
    s.put('harp', low[1], 0, 6, 0.166)
    s.put('harp', low[2], 1.5, 6, 0.171)
    s.put('piano', low[3], 3, 5, 0.193)
    s.put('cloud', 0, 1.5, 10, 0.044)
    // At metre six one whole bar remains before the first ring. Carry
    // the pickup across it, including the slowest guest route.
    s.time = (game.gates[0].d - 16) / game.velocity
    s.bow(paths[w][0], 0.087, w === 3)
    s.roll(paths[w][0], w === 0 || w === 4 ? 'piano' : 'harp', [1, 2, 3, 5, 4, 3], 0.159)
    s.put('pizz', low[0], 0, 7, 0.153)
    s.put(w === 2 ? 'short' : 'flute', low[5], 6, 4, 0.116)
    s.put('harp', low[4] + 12, 10.5, 4.7, 0.121)
    for (const [i, g] of game.gates.entries()) {
      s.time = g.d / game.velocity
      s.level = (w === 4 ? 1.028 : 0.924) * [0.934, 0.955, 0.986, 0.969, 1.045, 1][i]
      flyBar(s, w, i, game.selected, duet || game.linked, world)
    }
  } else if (game.phase === 'return') {
    s.bar = 2.46
    s.bow('D', 0.113, true)
    s.put('piano', 38, 0, 11, 0.21)
    const keys = memento(fromFlight(game))
    const timbres: Voice[] = ['piano', 'harp', 'short', 'violin', 'flute']
    for (const [i, k] of keys.entries()) {
      s.time = 0.25 + i * 0.347
      s.put(timbres[i], k, 0, 4.3, 0.196, (i - 2) * 0.18)
      s.put('piano', k, 0, 4.56, 0.152)
    }
    s.time = 2.07
    s.put('harp', 74, 0, 5, 0.208)
  }
  return s.finish()
}

function ringTone(s: Staff, pitch: number, perfect: boolean, pan: number, series: number) {
  const bell = pitch < 73 ? pitch + 12 : pitch > 86 ? pitch - 12 : pitch
  s.put('piano', pitch, 0, 8.5, 0.274, pan)
  s.put('glock', bell, 0, 6.9, perfect ? 0.109 : 0.061, pan + 0.06)
  if (perfect) s.put('harp', pitch > 77 ? pitch - 12 : pitch, 0.81, 6.4, 0.137, -pan)
  if (perfect && series > 2) s.put('glock', bell + 12, 2, 4.9, 0.044, -pan * 0.4)
}
export function cue(event: Signal, game?: Flight, world?: Recipe): Note[] {
  const w = style(game?.world ?? 0, world)
  const s = new Staff(0, game ? 16 / game.velocity : 1.29, world ? shift[world.skin] : 0)
  const pan = (game?.x ?? 0) * 0.174
  const i = Math.min(5, Math.max(0, (game?.results.length ?? 1) - 1))
  const k = tune[phrase(w, i, world)][0][1]
  if (event === 'hit') ringTone(s, k, game?.lastPerfect ?? true, pan, game?.chain ?? 0)
  if (event === 'miss') s.put('wood', 0, 0, 3, 0.067, pan)
  if (event === 'throw' || event === 'hook') {
    const c = harmony[paths[w][0]],
      x = game?.selected === 1 ? 0.365 : -0.365
    s.bar = 1.06
    if (event === 'throw') {
      s.put('pizz', c[0], 0, 6, 0.23, x)
      s.put('short', c[3], 0.25, 3, 0.173, x)
      s.put('harp', c[4], 1.65, 5, 0.182, -x)
    } else {
      s.put('rim', 0, 0, 3, 0.091, x)
      s.put('glock', c[5] + 12, 0.09, 9, 0.088, x)
      s.put('harp', c[3], 0.05, 9, 0.214, x)
      s.put('harp', c[2], 1.08, 9, 0.212, x * 0.57)
      s.put('piano', c[1], 2.03, 9, 0.193)
    }
  }
  if (event === 'portal' || event === 'dive' || event === 'reply') {
    s.bar = 1.08
    const crest = event === 'reply' || w === 4
    const chord = harmony[world ? paths[w][0] : crest ? 'D' : 'S']
    s.put('cloud', 0, 0, 16, 0.082)
    s.put('piano', chord[0], 0, 13, 0.19)
    s.put('cello', chord[1], 0.1, 13, 0.131)
    for (const j of [1, 2, 3, 4, 5]) {
      const note = chord[j] + (crest && j > 3 ? 12 : 0)
      s.put('harp', note, (j - 1) * 0.98, 9, 0.19, -0.41 + j * 0.125)
    }
    s.put('glock', chord[5] + 12, 5.3, 8, 0.071, 0.332)
  }
  return s.notes
}

// Film arrangement. At 30 fps every cut is on a dotted quarter (20 frames).
// Turns, a silent breath and the three theme notes line up with the picture.
// This performance has its own cadence, never a splice of gameplay audio.
export function reel(world?: Recipe): Piece {
  const bar = 4 / 3
  const s = new Staff(0, bar)
  function at(n: number, level = 1) {
    s.time = n * bar
    s.level = level
  }
  function flight(n: number, w: number, i: number, accent = false, duet = false) {
    at(n, 0.961)
    flyBar(s, w, i, 0, duet)
    if (accent) ringTone(s, tune[phrases[w][i]][0][1], true, (w - 2) * 0.131, i + 2)
  }
  // 02:17. The window, the hook, the tunnel. The bent hook catches on 3.
  s.roll('D', 'piano', [0, 1, 3, -1, 4, -1], 0.203)
  s.line(0, 'piano', 0.31)
  s.put('harp', 66, 6, 6, 0.133)
  at(1)
  s.roll('H', 'harp', [0, 2, 3, 4, 5, -1], 0.21)
  s.line(1, 'piano', 0.288)
  s.bow('H', 0.109)
  at(2)
  s.roll('G', 'piano', [0, 1, 3, -1, -1, -1], 0.187)
  s.line(2, 'short', 0.208)
  s.put('pizz', 43, 6, 6, 0.276)
  at(3)
  s.put('rim', 0, 0, 3, 0.092)
  s.put('glock', 88, 0, 8, 0.09)
  s.roll('A', 'harp', [0, 2, 3, 4, 5, 4], 0.261)
  s.bow('A', 0.139)
  s.line(3, 'piano', 0.261)
  // Five chapters, five downbeats through the rings.
  flight(4, 0, 4, true)
  flight(5, 1, 2, true)
  flight(6, 2, 1, true)
  flight(7, 3, 0, true)
  flight(8, 4, 2, true)
  flight(9, 4, 3)
  at(10, 0.89)
  s.bow('G', 0.132, true)
  for (const [i, k] of memento(6).entries()) s.put('harp', k, 2 * i, 8, 0.241, (i - 2) * 0.18)
  at(11)
  s.line(5, 'flute', 0.177)
  s.roll('S', 'piano', [0, 2, 3, -1, 4, 5], 0.19)
  at(12)
  s.put('cloud', 0, 0, 17, 0.089)
  s.roll('D', 'harp', [0, 2, 3, 4, 3, 4, 5, -1, -1, -1, -1, -1], 0.202)
  s.bow('D', 0.127, true)
  s.line(0, 'piano', 0.281)
  at(13)
  s.roll('F', 'piano', [0, 2, 3, 4, 5, -1], 0.182)
  s.line(9, 'cello', 0.194)
  at(14)
  s.bow('G', 0.101)
  s.line(10, 'flute', 0.206)
  s.roll('G', 'harp', [1, 2, 3, 5, 4, 3], 0.167)
  // Type three interests. The piano and the second island answer in turn.
  at(15)
  s.put('piano', 45, 0, 11, 0.184)
  for (const j of [0, 2, 4, 6, 8]) s.put('wood', 0, j, 3, 0.079 + j * 0.006)
  at(16)
  s.bow('D', 0.123)
  for (const [j, k] of [62, 64, 81].entries()) {
    s.put('piano', k, j * 4, 7, 0.298, (j - 1) * 0.278)
    s.put('harp', k > 77 ? k - 12 : k, j * 4 + 0.24, 6.35, 0.142)
  }
  at(17)
  s.line(1, 'cello', 0.192)
  s.roll('H', 'piano', [0, 2, 3, -1, 4, -1], 0.172)
  at(18)
  s.bow('G', 0.121, true)
  for (const [j, k] of [64, 69, 62].entries()) {
    s.put('flute', k, j * 4, 5, 0.159, 0.413)
    s.put('piano', k, j * 4, 7, 0.175, 0.193)
  }
  at(19)
  s.roll('S', 'harp', [1, 2, 3, 4, 5, 4], 0.197)
  s.line(5, 'piano', 0.284)
  at(19.5)
  s.put('cloud', 0, 0, 13, 0.087)
  at(20)
  s.bow('D', 0.12, true)
  s.roll('D', 'piano', [0, 1, 3, 2, 4, 3], 0.184)
  s.line(0, world ? motifs[world.motifs[1]] : 'violin', 0.207)
  at(21)
  s.line(1, 'flute', 0.191)
  s.line(1, 'piano', 0.188)
  s.pulse(2, 0, 0.713)
  s.bow('H', 0.094)
  // Two threads and a reprise. The last perfect catch is at bar 25.
  for (let i = 0; i < 4; i++) flight(22 + i, 4, 2 + i, i === 3, true)
  at(23.4)
  ringTone(s, 78, true, -0.24, 1)
  at(23.62)
  s.put('harp', 74, 0, 7, 0.143, 0.23)
  at(26)
  s.bow('G', 0.137, true)
  s.roll('G', 'harp', [1, 2, 3, 4, 5, -1], 0.201)
  s.line(10, 'flute', 0.186)
  at(27)
  s.bow('S', 0.094)
  s.line(5, 'piano', 0.285)
  at(28)
  s.bar = 1.984
  s.put('piano', 38, 0, 12, 0.207)
  s.roll('D', 'harp', [1, 2, 3, 5, -1, -1], 0.182)
  s.put('violin', 66, 0, 12, 0.113)
  s.put('cello', 50, 0, 12, 0.137)
  s.put('piano', 74, 0, 12, 0.292)
  s.put('glock', 86, 5.1, 8, 0.079)
  return s.finish()
}

// A self-contained reprise, also played while you turn the globe. The
// opening three notes spell out the ordered motifs. The five replies come
// from the same layout as the keepsakes. The final chord is allowed to ring.
export function islandSong(world: Recipe, duet = false): Piece {
  const bar = [1.89, 1.546, 1.274][world.pace]
  const s = new Staff(0, bar, shift[world.skin])
  const lead = motifs[world.motifs[1]],
    counter = motifs[world.motifs[2]]
  const pitches = [62, 64, 66, 69, 71, 74, 76, 78, 81]
  const w = style(0, world)
  const keys = memento(world.layout)
  s.put('piano', 38, 0, 12, 0.221)
  s.put('cello', 50, 0, 13, 0.127)
  for (const [j, id] of world.motifs.entries()) {
    const note = pitches[id]
    s.put('piano', note, j * 4, 7, 0.286, (j - 1) * 0.24)
    s.put(motifs[id], tone(motifs[id], note), j * 4 + 0.126, 5.43, 0.127)
  }
  s.time = bar
  s.bow('G', 0.097, true)
  for (const [j, key] of keys.entries()) {
    s.put('harp', key, j * 2, 6, 0.196)
    if (duet) s.put('piano', key - 12, j * 2 + 1, 4, 0.126, 0.37)
  }
  s.time = bar * 2
  s.roll('E', 'harp', [1, 2, 3, 4, -1, 3], 0.196)
  s.line(6, lead, 0.217)
  s.time = bar * 3
  s.roll('S', 'piano', [0, 2, -1, 3, 4, -1], 0.16)
  s.put('cloud', 0, 4, 14, 0.059)
  s.line(5, counter, 0.188)
  for (let k = 0; k < 6; k++) {
    s.time = (k + 4) * bar
    s.level = 0.867 + 0.136 * Math.sin(k * 0.57)
    flyBar(s, w, k, 0, duet, world)
  }
  s.level = 0.94
  s.time = bar * 10
  s.bow('G', 0.117, true)
  s.roll('G', 'harp', [1, 2, 3, 4, 5, 4], 0.207)
  s.line(2, lead, 0.206)
  s.time = bar * 11
  s.put('piano', 33, 0, 11, 0.194)
  s.bow('S', 0.106)
  s.line(5, 'piano', 0.263)
  s.time = bar * 12
  s.bar = 1.855
  s.bow('D', 0.117, true)
  s.put('piano', 38, 0, 12, 0.21)
  s.put('piano', 62, 0, 12, 0.242)
  s.put('harp', 69, 1, 11, 0.181)
  s.put('harp', 74, 2, 11, 0.168)
  s.put('glock', 86, 4, 10, 0.069)
  return s.finish(s.time + 3.46)
}
