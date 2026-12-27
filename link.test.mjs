import test from 'node:test'
import assert from 'node:assert/strict'
import { GUEST } from './flight.ts'
import { SAMPLES, readCard, worldCode } from './worlds/recipe.ts'
import { openCode } from './finale/album.ts'
import { findCode, threadLink } from './link.ts'
import { Quality } from './quality.ts'

const at = (url) => new URL(url)
const island = worldCode(readCard(SAMPLES[0]).world)
const flown = worldCode(readCard(SAMPLES[0]).world, Array(24).fill(0.4))

test('A link carries every code format and drops test switches', () => {
  for (const code of [GUEST, island, flown]) {
    const link = threadLink(code, at('https://example.com/play/index.html?mute&lang=ru&v=7&stage=2#old'))
    assert.equal(link, 'https://example.com/play/index.html?v=7#thread=' + code)
    assert.equal(findCode(new URL(link).hash), code)
    assert.equal(findCode(link), code)
    assert.equal(findCode('Лети за мной: ' + link + ' !'), code)
    assert.equal(findCode('  ' + code + '\n'), code)
    assert.ok(openCode(findCode(link)))
  }
  assert.equal(threadLink(GUEST, at('file:///tmp/one-more.html')), '')
  assert.equal(threadLink('', at('https://example.com/')), '')
})
test('Damaged links do not open a flight', () => {
  for (const text of [
    '',
    '#thread=',
    'https://example.com/',
    '#thread=' + GUEST.slice(0, -1),
    '#thread=' + GUEST + 'A',
  ])
    assert.equal(openCode(findCode(text)), null, text)
})

// fps(scale) models what the device can show at a given resolution.
const run = (q, fps, seconds) => {
  for (let i = 0; i < seconds; i++) q.sample(fps(q.scale))
  return q.scale
}
test('A capped display keeps the sharp picture', () => {
  for (const cap of [17, 30, 40])
    assert.equal(
      run(new Quality(), () => cap, 60),
      1,
    )
})
test('A slow GPU settles on the first scale that is fast enough', () => {
  const vsync = (ms) => (s) => 60 / Math.ceil((ms * s * s) / 16.7)
  assert.equal(run(new Quality(), vsync(12), 60), 1)
  const middle = run(new Quality(), vsync(22), 60)
  assert.ok(middle < 1 && middle > 0.8, String(middle))
  const weak = run(new Quality(), vsync(60), 60)
  assert.ok(weak < 0.68, String(weak))
})
test('A further slowdown after a cap starts a new search', () => {
  const q = new Quality()
  run(q, () => 30, 30)
  assert.equal(q.scale, 1)
  assert.ok(run(q, (s) => 14 / (s * s), 30) < 0.7)
})
