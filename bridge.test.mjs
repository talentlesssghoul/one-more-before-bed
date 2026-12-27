import assert from 'node:assert/strict'
import test from 'node:test'
import { embedded, readVisit } from './bridge.ts'

const mine = { tags: ['books'], skin: 'nightbook', taste: { artists: [{ n: 'Прибой' }] } }
const theirs = { tags: ['vinyl', 'hike'], skin: 'vhs', taste: {} }
const hello = { iznanka: 1, type: 'cards', mine }

test('one card gives one island, two cards give a pair', () => {
  const alone = readVisit(hello)
  assert.ok(alone.mine)
  assert.equal(alone.pair, false)
  assert.equal(alone.theirs, null)
  const both = readVisit({ ...hello, theirs })
  assert.ok(both.pair && both.mine && both.theirs)
  assert.notDeepEqual(both.mine.world, both.theirs.world)
})
test('an empty card is reported, never replaced with a made-up one', () => {
  const visit = readVisit({ ...hello, theirs: { tags: [], taste: {} } })
  assert.equal(visit.pair, true)
  assert.equal(visit.theirs, null)
})
test('names, ids and links on a card change nothing', () => {
  const plain = readVisit(hello).mine
  const noisy = readVisit({ ...hello, mine: { ...mine, name: 'Космос', pid: 'море', url: 'https://books.test' } }).mine
  assert.deepEqual(plain, noisy)
})
test('other messages are ignored', () => {
  for (const x of [null, 1, 'cards', [], {}, { ...hello, iznanka: 2 }, { ...hello, type: 'x' }, { ...hello, mine: [] }])
    assert.equal(readVisit(x), null)
})
test('the bridge exists only inside a frame that asked for it', () => {
  assert.equal(embedded('?in=iznanka', true), true)
  assert.equal(embedded('?in=iznanka', false), false)
  assert.equal(embedded('?mute', true), false)
})
