import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  Flight,
  encode,
  decode,
  echoX,
  course,
  center,
  radius,
  LAST,
  LIMIT,
  WORLDS,
  RINGS,
  STEP,
  GUEST,
  weave,
  unweave,
  stitchX,
  stitchY,
  CARD_W,
  CARD_H,
} from './flight.ts'

function until(g, phase) {
  for (let i = 0; i < 19000; i++) {
    if (g.phase === phase) return
    g.step()
  }
  assert.fail('Did not reach ' + phase)
}

function play(mask, relaxed = false) {
  const g = new Flight()
  g.relaxed = relaxed
  const events = []
  g.onEvent = (name) => events.push(name)
  g.start()
  for (let i = 0; i < WORLDS; i++) {
    until(g, 'choose')
    assert.equal(g.world, i)
    g.pick((mask >> i) & 1)
    g.bot = true
    until(g, 'cross')
    g.bot = false
    assert.equal(g.distance, LAST)
    assert.equal(g.success, RINGS)
  }
  until(g, 'end')
  return { g, events }
}

test('all 32 routes on both speeds can be completed through the physics loop', () => {
  for (const relaxed of [false, true])
    for (let mask = 0; mask < 32; mask++) {
      const { g, events } = play(mask, relaxed)
      assert.equal(g.total, 30)
      assert.equal(g.perfect, 30)
      assert.equal(g.best, 30)
      assert.equal(events.filter((n) => n === 'hit').length, 30)
      assert.equal(events.filter((n) => n === 'portal').length, 5)
      assert.equal(events.filter((n) => n === 'hook').length, 5)
      assert.equal(events.at(-1), 'reply')
      assert.equal(g.samePage, !(mask & 4) && !!(mask & 8))
      const code = encode(g.trips),
        echo = decode(code)
      assert.equal(code.length, 83)
      assert.equal(encode(echo), code)
      assert.equal(unweave(weave(code)), code)
      g.echo = echo
      assert.equal(g.matches, 5)
      echo.forEach((e, i) => {
        assert.equal(e.pick, (mask >> i) & 1)
        assert.equal(e.trace.length, 24)
        e.trace.forEach((x, k) => assert.ok(Math.abs(x - g.trips[i].trace[k]) <= LIMIT / 15 + 1e-6))
        for (let d = -3; d <= LAST + 2; d += 0.5) assert.ok(Math.abs(echoX(e, d)) <= LIMIT + 1e-6)
      })
    }
})

test('guest thread is the documented demo route, all gates stay within reach', () => {
  assert.equal(encode(play(9).g.trips), GUEST)
  const guest = new Flight()
  guest.demoRoute = 9
  guest.bot = true
  until(guest, 'end')
  assert.equal(encode(guest.trips), GUEST)
  for (let world = 0; world < WORLDS; world++)
    for (const side of [0, 1]) {
      let old = 0
      for (const gate of course(world, side)) {
        assert.ok(gate.d > old && gate.d < LAST)
        assert.ok(Math.abs(gate.x) + gate.amp <= LIMIT)
        assert.ok(Math.abs(center(gate, 5)) <= LIMIT)
        old = gate.d
      }
      assert.ok(radius(world) > 0.95)
    }
})

test('pause and retry do not award points twice, even in the closing shot', () => {
  const g = new Flight()
  g.start()
  until(g, 'choose')
  g.pick(-1)
  g.pick(2)
  assert.equal(g.phase, 'choose')
  g.pick(0)
  g.pick(1)
  assert.equal(g.trips.length, 1)
  g.bot = true
  until(g, 'fly')
  for (let i = 0; i < 640; i++) g.step()
  const before = JSON.stringify(g)
  g.paused = true
  for (let i = 0; i < 1300; i++) g.step()
  g.paused = false
  assert.equal(JSON.stringify(g), before)
  assert.ok(g.total > 0)
  g.retry()
  assert.equal(g.total, 0)
  assert.equal(g.trips.length, 0)
  until(g, 'return')
  g.retry()
  assert.equal(g.total, 24)
  assert.equal(g.trips.length, 4)
  until(g, 'end')
  assert.equal(g.total, 30)
  assert.equal(g.perfect, 30)
  assert.equal(g.trips.length, 5)
  g.start()
  assert.equal(g.trips.length, 0)
  assert.equal(g.best, 0)
})

test('a miss is recorded once, then the trip continues', () => {
  const g = new Flight()
  g.choose(0)
  g.pick(0)
  until(g, 'fly')
  g.direction = 1
  for (let i = 0; i < 260; i++) g.step()
  assert.equal(g.x, LIMIT)
  assert.equal(g.results[0], 0)
  g.direction = -1
  until(g, 'cross')
  assert.equal(g.results.length, 6)
  assert.equal(g.total, g.results.filter(Boolean).length)
  assert.ok(g.total < 6)
  until(g, 'choose')
  assert.equal(g.world, 1)
  assert.equal(g.x, 0)
})

test('fixed steps give identical arrival, hits and code at uneven frame rates', () => {
  const playFrames = (frames) => {
    const g = new Flight()
    g.bot = true
    let acc = 0
    for (let n = 0; n < 18000 && g.phase !== 'end'; n++) {
      acc += frames[n % frames.length]
      while (acc >= STEP) {
        g.step()
        acc -= STEP
      }
    }
    return [encode(g.trips), g.total, g.best, g.phase]
  }
  const baseline = playFrames([1 / 60])
  assert.equal(baseline[0].length, 83)
  for (const dt of [[1 / 120], [1 / 30], [0.065, 0.012, 0.025, 0.031]])
    assert.deepEqual(playFrames(dt), baseline)
})

test('incomplete and malformed codes are rejected', () => {
  assert.equal(encode([]), '')
  assert.equal(encode(Array(5).fill({ pick: 1, trace: [0] })), '')
  for (const code of [
    '',
    GUEST.slice(1),
    GUEST + '!',
    GUEST + 'x',
    GUEST.replace('H1', 'H0'),
    GUEST.replace('H1J', 'H1_'),
    'H1' + '.'.repeat(81),
  ])
    assert.equal(decode(code), null)
  assert.throws(() => weave('partial'))
})

test('all single-dot errors are detected and all dots stay inside the card', () => {
  const dots = weave(GUEST)
  assert.equal(unweave(dots.slice(1)), null)
  for (let i = 0; i < dots.length; i++)
    for (let bit = 0; bit < 6; bit++) {
      const copy = dots.slice()
      copy[i] ^= 1 << bit
      assert.equal(unweave(copy), null)
      assert.ok(stitchX(i) > 5 && stitchX(i) < CARD_W - 5)
      assert.ok(stitchY(bit) > 5 && stitchY(bit) < CARD_H - 5)
    }
})
