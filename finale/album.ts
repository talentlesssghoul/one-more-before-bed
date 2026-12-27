import { decode, type Passage } from '#flight'
import { findCode } from '#link'
import {
  parseWorld,
  gather,
  readCard,
  SAMPLES,
  together,
  worldCode,
  type Shared,
  type Recipe,
  type Reading,
  type Thing,
  type Triad,
} from '#recipe'

// Each column in a five-bit route refers to one of the two brass loops.
// Repeated books can play several roles, but use only distinct motifs on screen.
export const keepsakeMotif = [6, 0, 1, 8, 0, 2, 3, 0, 4, 6]
const arrangements = [
  '603',
  '341',
  '384',
  '038',
  '423',
  '142',
  '248',
  '324',
  '416',
  '041',
  '084',
  '480',
  '410',
  '012',
  '846',
  '802',
  '013',
  '361',
  '683',
  '836',
  '132',
  '123',
  '238',
  '280',
  '160',
  '106',
  '608',
  '860',
  '621',
  '216',
  '268',
  '028',
]
export function fromJourney(trips: Pick<Passage, 'pick'>[]): Recipe {
  if (trips.length !== 5 || trips.some((t) => t.pick !== 0 && t.pick !== 1))
    throw Error('Five keepsakes required')
  const layout = trips.reduce((n, t, i) => n | (t.pick << i), 0)
  const motifs = arrangements[layout].split('').map(Number) as Triad
  const skies = [
    3, 1, 2, 1, 0, 5, 0, 1, 3, 5, 2, 3, 3, 2, 0, 2, 2, 1, 3, 1, 1, 0, 4, 2, 4, 5, 2, 3, 0, 0, 1, 2,
  ]
  // H1 records picks, not device speed. Use the same layout and route on both devices.
  return { motifs, layout, pace: 1, skin: skies[layout] }
}
export type Kind = 'sample' | 'story' | 'form' | 'edit' | 'visitor' | 'pair'
export type Page = {
  session: Shared
  kind: Kind
  why?: string[]
  sample?: number
  items?: number[]
  score?: number
  trace?: number[]
  // Titles from a card, for this screen only. pageCode never sees them.
  things?: Thing[]
}
export function example(sample = 0): Page {
  const { world, why, things } = readCard(SAMPLES[sample])!
  return { kind: 'sample', session: { world }, why, sample, things }
}
export function fromStory(trips: Passage[]): Page {
  return {
    kind: 'story',
    session: { world: fromJourney(trips) },
    items: trips.map((p, i) => i * 2 + p.pick),
  }
}
export function openCode(raw: string): Page | null {
  const code = findCode(raw)
  const session = parseWorld(code)
  if (session) return { kind: 'visitor', session }
  const trips = decode(code)
  if (!trips) return null
  return { ...fromStory(trips), kind: 'visitor' }
}
export const pageCode = (p: Page) => worldCode(p.session.world, p.trace)
export class Album {
  own = example()
  story?: Page
  personal?: Page
  guest?: Page
  pair?: Page
  page = this.own
  setHome(p: Page) {
    this.own = p
    if (this.guest) this.visit(this.guest)
    this.page = p
  }
  arrive(trips: Passage[]) {
    this.guest = this.pair = undefined
    this.story = fromStory(trips)
    this.setHome(this.story)
  }
  answer(r: Reading) {
    this.personal = { session: { world: r.world }, why: r.why, kind: 'form', things: r.things }
    this.setHome(this.personal)
  }
  // Two real cards from Iznanka. Their island is marked as a visit, never as mine.
  welcome(mine: Reading, theirs?: Reading | null) {
    this.answer(mine)
    if (!theirs) return
    this.visit({ session: { world: theirs.world }, why: theirs.why, kind: 'visitor', things: theirs.things })
    this.page = this.pair!
  }
  visit(p: Page) {
    this.guest = this.page = p
    this.pair = {
      kind: 'pair',
      session: { world: together(this.own.session.world, p.session.world) },
      things: gather(this.own.things, p.things),
    }
  }
  get common() {
    return this.own.session.world.motifs.filter((m) => this.guest?.session.world.motifs.includes(m))
  }
  toggle() {
    if (this.page === this.guest && this.pair) this.page = this.pair
    else if (this.guest) this.page = this.guest
  }
  back() {
    this.page = this.own
  }
  edit(world: Recipe) {
    const modified: Page = { session: { world }, kind: 'edit', things: this.page.things }
    if (this.page === this.own) {
      this.personal = modified
      this.setHome(modified)
    } else this.page = modified
  }
  finish(total: number, trace: number[]) {
    if (
      trace.length !== 24 ||
      !trace.every(Number.isFinite) ||
      !Number.isInteger(total) ||
      total < 0 ||
      total > 6
    )
      throw Error('Unfinished flight')
    this.page.score = total
    this.page.trace = trace.slice()
  }
}
