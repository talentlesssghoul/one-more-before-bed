import { readCard, type Reading } from '#recipe'

// Iznanka opens this file in a sandboxed frame and hands over the taste part of
// one or two cards. Everything is worked out here, on the device: the page has
// no network, and nothing about either person is sent back.
export type Visit = { mine: Reading | null; theirs: Reading | null; pair: boolean; quiet: boolean }
const record = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x)
export function readVisit(data: unknown): Visit | null {
  if (!record(data) || data.iznanka !== 1 || data.type !== 'cards' || !record(data.mine)) return null
  const pair = record(data.theirs)
  return {
    mine: readCard(data.mine),
    theirs: pair ? readCard(data.theirs) : null,
    pair,
    quiet: data.quiet === true,
  }
}
export const embedded = (search: string, framed: boolean) =>
  framed && new URLSearchParams(search).get('in') === 'iznanka'
export type Note = 'ready' | 'shown' | 'empty' | 'failed'
// The frame has an opaque origin, so the parent is recognised by its window.
export function tell(type: Note) {
  parent.postMessage({ iznanka: 1, type }, '*')
}
export function meet(patience = 6000) {
  return new Promise<Visit | null>((done) => {
    const finish = (visit: Visit | null) => {
      clearTimeout(timer)
      removeEventListener('message', listen)
      done(visit)
    }
    const listen = (e: MessageEvent) => {
      const visit = e.source === parent ? readVisit(e.data) : null
      if (visit) finish(visit)
    }
    const timer = setTimeout(() => finish(null), patience)
    addEventListener('message', listen)
    tell('ready')
  })
}
