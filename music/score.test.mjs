import test from 'node:test'
import assert from 'node:assert/strict'
import { Flight, STEP, decode, GUEST } from '../flight.ts'
import { compose, cue, memento, reel } from './score.ts'
import { Transport, windowNotes } from './transport.ts'
import { route, SAMPLES, fromCard } from '../worlds/recipe.ts'

function validate({ notes, repeat }) {
  let last = -1
  assert.ok(notes.length > 0)
  for (const n of notes) {
    assert.ok(n.at >= 0 && n.at >= last && (!repeat || n.at < repeat))
    assert.ok(n.gain > 0 && n.gain < 0.5 && Math.abs(n.pan) <= 1)
    assert.ok(Number.isInteger(n.key) && n.key >= 28 && n.key <= 101)
    assert.ok(n.length >= 0.042 && n.length < 4)
    last = n.at
  }
}
function fly(w, slow, world) {
  const g = new Flight()
  g.choose(w)
  g.relaxed = slow
  g.pick(0)
  if (world) g.gates = route(world)
  g.set('fly')
  return g
}
const worlds = SAMPLES.map(fromCard)
test('Six barlines follow the six collisions at either pace, including island flights', () => {
  for (const slow of [false, true]) {
    for (const w of [0, 1, 2, 3, 4, ...worlds]) {
      const island = typeof w !== 'number' ? w : undefined
      const g = fly(island ? island.pace + 1 : w, slow, island)
      const piece = compose(g, island)
      validate(piece)
      for (const gate of g.gates) {
        assert.ok(piece.notes.some((n) => n.at === gate.d / g.velocity))
        g.results.push(2)
        g.lastPerfect = true
        g.chain++
        const hit = cue('hit', g, island)
        assert.ok(hit[0].at === 0 && hit[0].voice === 'piano')
        assert.ok(hit.some((n) => n.voice === 'glock'))
        assert.ok(cue('miss', g, island).every((n) => n.voice !== 'glock'))
      }
    }
  }
})
test('All 32 keepsake choices sing different replies; the guest adds a second line', () => {
  const variants = Array.from({ length: 32 }, (_, i) => JSON.stringify(memento(i)))
  assert.equal(new Set(variants).size, 32)
  const g = fly(0, false)
  const guest = decode(GUEST)
  g.selected = guest[0].pick
  const length = compose(g).notes.length
  g.echo = guest
  assert.equal(compose(g).notes.length - length, 12)
  for (const phase of ['home', 'return', 'end']) {
    g.set(phase)
    validate(compose(g))
  }
})
test('Motifs, colour, pace and layout affect the island score, deterministically', () => {
  const world = { motifs: [0, 1, 2], skin: 2, layout: 0, pace: 1 }
  const first = compose(undefined, world)
  validate(first)
  assert.deepEqual(first, compose(undefined, { ...world }))
  for (const patch of [
    { motifs: [8, 1, 2] },
    { motifs: [0, 5, 2] },
    { motifs: [0, 1, 8] },
    { layout: 1 },
    { skin: 5 },
    { pace: 0 },
  ]) {
    assert.notDeepEqual(first, compose(undefined, { ...world, ...patch }))
  }
  for (let i = 0; i < 9; i++)
    for (const layout of [0, 15, 31]) {
      const w = { motifs: [i, (i + 3) % 9, (i + 5) % 9], skin: i % 6, pace: i % 3, layout }
      validate(compose(undefined, w, true))
      validate(compose(fly(w.pace + 1, w.pace === 0, w), w, true))
    }
})
test('No lost or doubled notes through loop seams or repeated real-time schedule calls', () => {
  const piece = compose(undefined, worlds[0])
  const events = []
  for (let t = 0; t < 2 * piece.repeat; t += 0.063)
    windowNotes(piece, t, Math.min(t + 0.063, 2 * piece.repeat), (n, at) => events.push([at, n.voice]))
  assert.equal(events.length, piece.notes.length * 2)
  const g = fly(2, false),
    cursor = new Transport(),
    seen = []
  const emit = (n) => seen.push(n)
  while (g.phase === 'fly') {
    cursor.tick(g.time, 0.115, emit, g)
    cursor.tick(g.time, 0.115, emit, g)
    for (let i = 0; i < 5; i++) g.step(STEP)
  }
  assert.deepEqual(seen, compose(fly(2, false)).notes)
})
test('Changing speed mid-bar keeps the next downbeat at the next gate', () => {
  const g = fly(4, false),
    tr = new Transport()
  const starts = []
  for (let i = 0; i < 380; i++) g.step(STEP)
  tr.tick(8, 0.115, () => {}, g)
  g.relaxed = true
  const when = 8 + (g.gates[g.results.length].d - g.distance) / g.velocity
  for (let now = 8; now < when + 0.1; now += STEP) {
    tr.tick(now, 0.115, (_, at) => starts.push(at), g)
    g.step(STEP)
  }
  assert.ok(starts.some((at) => Math.abs(at - when) < 1e-7))
})
test('Trailer has one continuous, finite arrangement with headroom for the last decay', () => {
  const film = reel()
  validate(film)
  assert.equal(film.repeat, 0)
  assert.ok(film.notes.at(-1).at > 37)
  assert.ok(film.notes.every((n) => n.at + n.length < 40))
  assert.ok(new Set(film.notes.map((n) => n.voice)).size >= 14)
})

test('Each theme has its own piano note in the opening bar, and each layout its own harp reply', () => {
  const signature = (w) => {
    const track = compose(undefined, w)
    const bar = (track.repeat - 3.46) / 12
    const signature = track.notes.filter(
      (n) =>
        (n.at < bar - 0.001 && n.voice === 'piano' && n.key > 50 && n.gain > 0.25) ||
        (n.at >= bar - 0.001 && n.at < bar * 2 - 0.001 && n.voice === 'harp'),
    )
    assert.equal(signature.length, 8)
    return signature.map((n) => n.key).join('.')
  }
  const base = { motifs: [0, 1, 2], skin: 1, pace: 2, layout: 0 }
  const seen = new Set()
  for (let j = 0; j < 9; j++)
    for (let k = 0; k < 9; k++)
      for (let l = 0; l < 9; l++) {
        if (j === k || k === l || j === l) continue
        seen.add(signature({ ...base, motifs: [j, k, l] }))
      }
  assert.equal(seen.size, 504)
  assert.equal(new Set(Array.from({ length: 32 }, (_, layout) => signature({ ...base, layout }))).size, 32)
  assert.notDeepEqual(compose(undefined, base, true), compose(undefined, base))
})
test('Movie downbeats coincide with the flight accents', () => {
  const song = reel().notes
  for (const f of [120, 160, 200, 240, 280, 320, 1000]) {
    assert.ok(
      song.some((n) => n.voice === 'glock' && Math.abs(n.at - f / 30) < 1e-6),
      String(f),
    )
  }
})

test('A complete pickup bar spans the runway to the first ring including a slow island', () => {
  for (const slow of [true, false]) {
    for (let w = 0; w < 5; w++) {
      const g = fly(w, slow)
      const elapsed = g.gates[0].d / g.velocity
      const leading = compose(g).notes.filter((n) => n.at <= elapsed)
      assert.ok(leading.some((n) => Math.abs(n.at - 6 / g.velocity) < 1e-8))
      for (let j = 1; j < leading.length; j++) {
        assert.ok(leading[j].at - leading[j - 1].at < 0.4)
      }
    }
  }
})
