import test from 'node:test'
import assert from 'node:assert/strict'
import {
  readCard,
  fromCard,
  fromAnswers,
  together,
  SAMPLES,
  worldCode,
  parseWorld,
  marks,
  interpret,
  withTheme,
  route,
  title,
  seed,
  landmarks,
  gather,
  label,
} from './recipe.ts'
import { Flight, LIMIT, LAST } from '../flight.ts'
function run(w) {
  const g = new Flight()
  g.choose(w.pace + 1)
  g.relaxed = w.pace === 0
  g.pick(0)
  g.gates = route(w)
  g.set('fly')
  g.bot = true
  for (let i = 0; g.phase === 'fly' && i < 2400; i++) g.step()
  assert.equal(g.phase, 'cross')
  assert.equal(g.distance, LAST)
  assert.equal(g.total, 6)
  assert.equal(g.trip.trace.length, 24)
  return g.trip.trace
}
test('the samples cover all foundations and landmarks', () => {
  const worlds = SAMPLES.map(fromCard)
  assert.equal(new Set(worlds.map((w) => w.motifs[0])).size, 9)
  assert.equal(new Set(worlds.map((w) => landmarks[w.motifs[1]])).size, 9)
  assert.equal(new Set(worlds.map(title)).size, 9)
  for (const w of worlds) assert.deepEqual(parseWorld(worldCode(w)), { world: w })
})
test('identifying data, links and non-catalogue text have no influence', () => {
  const card = SAMPLES[0]
  const extra = {
    name: 'Example',
    pid: 'ignore',
    id: 144,
    phone: 'unused',
    gender: 'ignored',
    age: 21,
    city: 'city',
    photo: 'ignored',
    messages: [{ text: 'поезд' }],
    bio: 'океан',
    prompts: [{ a: 'горы' }],
  }
  for (const k of [extra, {}, false, null, [], { tags: ['unknown'], taste: { psy: { mood: 'космос' } } }])
    assert.equal(fromCard(k), null)
  const mix = {
    ...card,
    ...extra,
    taste: {
      ...card.taste,
      moodboard: ['море'],
      note: { tag: 'кино' },
      psy: { type: 'ник' },
      anthem: { url: 'https://example.org' },
      artists: card.taste.artists.map((x) => ({ ...x, img: 'https://example.org', id: 17 })),
    },
  }
  assert.deepEqual(fromCard(mix), fromCard(card))
  assert.deepEqual(fromCard({ ...card, tags: [...card.tags, ...card.tags].reverse() }), fromCard(card))
  assert.equal(fromCard({ taste: { books: [{ n: 'https://example.org/sea' }] } }), null)
  assert.equal(fromCard({ tags: ['__proto__', 'constructor'], skin: 'toString' }), null)
})
test('a single taste actually changes geometry and flight', () => {
  const a = fromAnswers(['книги, винил, море', '', '', '', ''])
  const b = fromAnswers(['книги, винил, космос', '', '', '', ''])
  assert.deepEqual(a.motifs, [0, 1, 8])
  assert.deepEqual(b.motifs, [0, 1, 3])
  assert.notDeepEqual(route(a), route(b))
  assert.deepEqual(withTheme(a, 1, 0).motifs, [1, 0, 8])
  assert.equal(fromAnswers(['', '', '', '', '']), null)
})
test('all 504 ordered triads are reachable in all three tempos', () => {
  const seen = new Set()
  for (let a = 0; a < 9; a++)
    for (let b = 0; b < 9; b++)
      for (let c = 0; c < 9; c++) {
        if (new Set([a, b, c]).size !== 3) continue
        for (let pace = 0; pace < 3; pace++) {
          const w = {
            motifs: [a, b, c],
            pace,
            layout: (19 * a + 3 * b + c) % 32,
            skin: (a + b * 3 + c + pace) % 6,
          }
          const trail = run(w),
            code = worldCode(w, trail)
          assert.equal(code.length, 33)
          const restored = parseWorld(interpret(marks(code)))
          assert.deepEqual(restored.world, w)
          assert.deepEqual(route(restored.world), route(w))
          assert.equal(worldCode(restored.world, restored.trail), code)
          assert.ok(trail.every((x, k) => Math.abs(x - restored.trail[k]) <= LIMIT / 31 + 1e-6))
          seen.add(seed(w))
        }
      }
  assert.equal(seen.size, 1512)
})
test('all 290304 recipe codes round-trip and keep the gates within steering range', () => {
  let count = 0
  for (let a = 0; a < 9; a++)
    for (let b = 0; b < 9; b++)
      for (let c = 0; c < 9; c++) {
        if (new Set([a, b, c]).size !== 3) continue
        for (let pace = 0; pace < 3; pace++)
          for (let skin = 0; skin < 6; skin++)
            for (let layout = 0; layout < 32; layout++) {
              const w = { motifs: [a, b, c], pace, skin, layout },
                code = worldCode(w)
              assert.equal(seed(parseWorld(code).world), seed(w))
              for (const g of route(w)) assert.ok(Math.abs(g.x) + g.amp <= LIMIT)
              count++
            }
      }
  assert.equal(count, 290304)
})
test('reject damaged postcards and unrelated input', () => {
  const w = fromCard(SAMPLES[1])
  for (const v of ['H1', 'W2', 'W2_________', 'javascript:0', '', '<b>hello</b>'])
    assert.equal(parseWorld(v), null)
  for (const trace of [undefined, run(w)]) {
    const c = worldCode(w, trace),
      dots = marks(c)
    assert.equal(interpret(dots), c)
    for (let i = 0; i < 36; i++)
      for (let bit = 0; bit < 5; bit++) {
        const changed = dots.slice()
        changed[i] ^= 1 << bit
        assert.equal(interpret(changed), null)
      }
  }
})

test('only category names are kept for explanations and a tie follows manual input order', () => {
  const x = {
    phone: 'do not include this',
    taste: { books: [{ n: 'Море. Ночной поезд. 3579' }] },
    name: 'hidden',
  }
  const r = readCard(x)
  assert.deepEqual(r.why, ['книги', 'книги', 'книги'])
  // The title itself is kept apart, for the object on this screen, never in the recipe or the reasons.
  assert.deepEqual(r.things, [{ kind: 'book', text: 'Море. Ночной поезд. 3579' }])
  assert.equal(JSON.stringify([r.world, r.why, worldCode(r.world)]).includes('3579'), false)
  assert.equal(JSON.stringify(r).includes('hidden'), false)
  const w = fromAnswers(['море, винил, книги'])
  assert.deepEqual(w.motifs, [8, 1, 0])
  assert.deepEqual(fromAnswers(['космос, кино, поезда']).motifs, [3, 6, 4])
  assert.deepEqual(readCard({ tags: ['vinyl'] }).why, [
    'интересы',
    'добавили для композиции',
    'добавили для композиции',
  ])
})
test('a pair of islands yields a new symmetric world, without a flight or made-up interests', () => {
  const all = SAMPLES.map(fromCard)
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 9; j++)
      for (let k = 0; k < 9; k++) {
        if (new Set([i, j, k]).size !== 3) continue
        const w = { motifs: [i, j, k], skin: i % 6, pace: j % 3, layout: k }
        for (const b of [...all, w]) {
          const both = together(w, b),
            [x, y, z] = both.motifs
          assert.deepEqual(together(b, w), both)
          assert.ok(
            (w.motifs.includes(x) && b.motifs.includes(y)) ||
              (w.motifs.includes(y) && b.motifs.includes(x)),
          )
          assert.notEqual(worldCode(w), worldCode(both))
          assert.notEqual(worldCode(b), worldCode(both))
          assert.equal(new Set(both.motifs).size, 3)
          const shared = w.motifs.filter((q) => b.motifs.includes(q))
          if (shared.length) assert.ok(shared.includes(z))
          else assert.ok(w.motifs.includes(z) || b.motifs.includes(z))
          assert.deepEqual(parseWorld(worldCode(both)), { world: both })
        }
      }
})

test('every card back in Iznanka has its own palette', () => {
  const backs = `ukiyo nightbook chocolace netrun paper express kosmo notebook xerox cassette vhs negative grimoire
    y2k wired needy vk manga benzin flashsheet kosuha bankai nindo bounty maid chelka sklep streetart bigtop bestiary
    telek toploader scrapbook meadow asya blessed vitrazh darkhour tvmidnight callingcard inkspiral talentless`
  const seen = new Set()
  for (const skin of backs.split(/\s+/)) {
    const world = fromCard({ skin })
    assert.ok(world, skin)
    assert.deepEqual(fromCard({ skin: skin + ':night' }), world)
    seen.add(world.skin)
  }
  assert.equal(seen.size, 6)
})

test('named favourites become things with clean labels', () => {
  const { things } = readCard({
    taste: {
      books: [{ n: '  Дом \n листьев ' }, { n: 'https://example.org/x' }],
      artists: ['Прибой'],
      games: [{ n: '@someone' }, { n: '+7 700 123 45 67' }],
      anthem: { n: 'Ночной рейс', a: 'Певица' },
    },
  })
  assert.deepEqual(things, [
    { kind: 'book', text: 'Дом листьев' },
    { kind: 'record', text: 'Прибой' },
    { kind: 'song', text: 'Ночной рейс', by: 'Певица' },
  ])
  assert.equal([...label('я'.repeat(300))].length, 48)
  assert.equal(label('a\u202Eb'), 'a b')
  assert.equal(label('1984'), '1984')
})
test('flowers in three titles do not turn a reader into a gardener', () => {
  const r = readCard({
    tags: ['gamer', 'code'],
    taste: {
      books: ['Сад на крыше', 'Лес за домом', 'Цветы на окне', 'Вишнёвый сад'].map((n) => ({ n })),
      games: [{ n: 'Большая партия' }],
    },
  })
  assert.deepEqual(new Set(r.world.motifs.slice(0, 2)), new Set([0, 7]))
})
test('two people see what they share first, and it is the same list from both sides', () => {
  const a = [{ kind: 'book', text: 'А' }, { kind: 'book', text: 'Ёлка' }]
  const b = [{ kind: 'poster', text: 'А' }, { kind: 'book', text: 'елка' }]
  const all = gather(a, b)
  assert.deepEqual(all[0], { kind: 'book', text: 'Ёлка', shared: true })
  assert.equal(all.length, 3)
  assert.equal(all.filter((t) => t.shared).length, 1)
  assert.equal(gather(b, a)[0].shared, true)
})
