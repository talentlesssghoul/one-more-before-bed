import test from 'node:test'
import assert from 'node:assert/strict'
import { Flight, encode, GUEST } from '../flight.ts'
import {
  worldCode,
  readAnswers,
  readCard,
  together,
  route,
  marks,
  interpret,
  SAMPLES,
  englishThemes,
  themes,
} from '../worlds/recipe.ts'
import { Album, example, openCode, fromJourney, keepsakeMotif, pageCode } from './album.ts'

function fly(mask, slow = false) {
  const game = new Flight()
  game.bot = true
  game.demoRoute = mask
  game.relaxed = slow
  for (let i = 0; i < 17800 && game.phase !== 'end'; i++) game.step()
  assert.equal(game.phase, 'end')
  assert.equal(game.total, 30)
  return game.trips
}
function bonus(w, slow = false) {
  const game = new Flight()
  game.choose(w.pace + 1)
  game.relaxed = slow || w.pace === 0
  game.pick(0)
  game.gates = route(w)
  game.set('fly')
  game.bot = true
  for (let i = 0; i < 2300 && game.phase === 'fly'; i++) game.step()
  assert.equal(game.phase, 'cross')
  assert.equal(game.total, 6)
  return game.trip.trace
}
test('Every story becomes one distinct island from items actually caught, at either speed', () => {
  const scenes = new Set()
  for (let route = 0; route < 32; route++) {
    const mapped = []
    for (const slow of [false, true]) {
      const trips = fly(route, slow)
      const storyCode = encode(trips)
      const a = new Album()
      a.arrive(trips)
      const w = a.own.session.world
      assert.equal(w.layout, route)
      const tokens = trips.map((p, i) => keepsakeMotif[2 * i + p.pick])
      assert.ok(w.motifs.every((k) => tokens.includes(k)))
      assert.equal(new Set(w.motifs).size, 3)
      assert.deepEqual(openCode(storyCode).session.world, w)
      assert.equal(openCode(storyCode).session.trail, undefined)
      mapped.push(worldCode(w))
      scenes.add(w.motifs.join(''))
      const trace = bonus(w, slow)
      a.finish(6, trace)
      const code = pageCode(a.page)
      assert.equal(code.length, 33)
      assert.equal(interpret(marks(code)), code)
      assert.equal(encode(trips), storyCode)
    }
    assert.equal(mapped[0], mapped[1])
  }
  assert.equal(scenes.size, 32)
})

test('All 1,024 ordered pairs of old cards agree on the destination', () => {
  const cards = Array.from({ length: 32 }, (_, n) => openCode(encode(fly(n, n % 2 === 0))))
  assert.deepEqual(cards[9].session.world, openCode(GUEST).session.world)
  for (const home of cards)
    for (const guest of cards) {
      const a = new Album(),
        b = new Album()
      a.setHome(home)
      b.setHome(guest)
      a.visit(guest)
      b.visit(home)
      a.toggle()
      b.toggle()
      assert.equal(a.page.kind, 'pair')
      assert.equal(pageCode(a.page), pageCode(b.page))
      assert.notEqual(pageCode(a.page), pageCode(home))
      assert.notEqual(pageCode(a.page), pageCode(guest))
    }
})
test('A visitor can fly without overwriting the original trace or the home island', () => {
  const a = new Album()
  a.arrive(fly(10))
  a.finish(6, bonus(a.page.session.world))
  const origin = pageCode(a.own)
  const friend = example(1).session.world
  const theirCode = worldCode(friend, bonus(friend))
  a.visit(openCode(theirCode))
  const original = a.page.session.trail.slice()
  assert.equal(a.page.trace, undefined)
  a.finish(3, new Array(24).fill(-2.5))
  const mine = pageCode(a.page)
  assert.notEqual(mine, theirCode)
  assert.deepEqual(a.page.session.trail, original)
  a.toggle()
  const together = pageCode(a.page)
  a.toggle()
  assert.equal(pageCode(a.page), mine)
  a.toggle()
  assert.equal(pageCode(a.page), together)
  a.edit({ ...friend, skin: 4 })
  a.back()
  assert.equal(pageCode(a.page), origin)
  assert.equal(a.page.score, 6)
})
test('Changing profile keeps the guest, clears old scores and preserves the story', () => {
  const a = new Album()
  a.arrive(fly(19))
  const saved = pageCode(a.page)
  const other = example(1)
  a.visit(other)
  a.back()
  a.finish(6, bonus(a.page.session.world))
  a.answer(readCard(SAMPLES[0]))
  assert.equal(a.guest, other)
  assert.equal(a.page.trace, undefined)
  assert.deepEqual(a.pair.session.world, together(a.page.session.world, other.session.world))
  assert.equal(pageCode(a.pair), 'W283010NY')
  assert.equal(pageCode(a.story).slice(0, 8), saved.slice(0, 8))
  a.arrive(fly(29))
  assert.equal(a.guest, undefined)
  assert.equal(a.pair, undefined)
  assert.equal(a.page.kind, 'story')
  assert.equal(a.personal.kind, 'form')
})
test('Manual interests and JSON produce a public recipe without input text', () => {
  for (const [ru, en] of [
    ['книги, винил, море', 'books, vinyl, sea'],
    ['космос, кино, поезда', 'space, film, trains'],
    ['горы, море, музыка', 'mountains, sea, music'],
  ]) {
    assert.deepEqual(readAnswers([ru]).world.motifs, readAnswers([en]).world.motifs)
  }
  const guest = readCard({
    name: 'private',
    id: 'private',
    tags: ['vinyl'],
    taste: { books: [{ n: 'private' }] },
  })
  const a = new Album()
  a.answer(guest)
  const { things, ...page } = a.page
  assert.deepEqual(things, [{ kind: 'book', text: 'private' }])
  assert.equal(JSON.stringify([page, pageCode(a.page)]).includes('private'), false)
})
test('Bad codes and incomplete sessions cannot make an island or a valid flight', () => {
  for (const raw of ['', GUEST.slice(0, -1), 'H1*', 'W20000000', 'W2018208Z', '<html>', 'W2_bad_00'])
    assert.equal(openCode(raw), null)
  assert.throws(() => fromJourney([]))
  assert.throws(() => fromJourney(Array(5).fill({ pick: 2 })))
  const a = new Album()
  const before = pageCode(a.page)
  assert.throws(() => a.finish(7, Array(24).fill(0)))
  assert.throws(() => a.finish(6, []))
  assert.throws(() => a.finish(6, Array(24).fill(NaN)))
  assert.equal(pageCode(a.page), before)
})

test('Every ordered set of three theme names maps identically across languages', () => {
  let count = 0
  for (let a = 0; a < 9; a++)
    for (let b = 0; b < 9; b++)
      for (let c = 0; c < 9; c++) {
        const wanted = [a, b, c]
        if (new Set(wanted).size !== 3) continue
        const phrase = (labels) => wanted.map((i) => labels[i]).join(', ')
        const ru = readAnswers([phrase(themes)])
        const en = readAnswers([phrase(englishThemes)])
        assert.deepEqual(ru.world.motifs, wanted, phrase(themes))
        assert.deepEqual(en.world, ru.world, phrase(englishThemes))
        count++
      }
  assert.equal(count, 504)
})
