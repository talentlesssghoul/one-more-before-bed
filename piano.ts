import { Flight, STEP, type Signal } from './flight'
import type { Recipe } from './worlds/recipe'
import { cue, reel, type Note } from './music/score'
import { Transport } from './music/transport'
import { instruments, Mixer } from './music/sampler'

export class Piano {
  private ctx?: AudioContext
  private mixer?: Mixer
  private ready?: Promise<void>
  private cursor = new Transport()
  private pending?: Note[]
  get clock() {
    return this.muted || !this.mixer || this.ctx?.state !== 'running' ? undefined : this.cursor.clock
  }
  muted = true
  blocked = false
  async arm() {
    if (this.muted || this.blocked || !window.AudioContext) return
    try {
      if (!this.ctx) {
        const ctx = (this.ctx = new AudioContext({ latencyHint: 'interactive' }))
        this.ready = instruments(ctx).then((bank) => {
          this.mixer = new Mixer(ctx, bank)
        })
      }
      if (this.ctx.state !== 'running') await this.ctx.resume()
      await this.ready
    } catch {
      this.blocked = true
    }
  }
  quiet() {
    this.pending = undefined
    if (this.ctx?.state === 'running') void this.ctx.suspend()
  }
  reset() {
    this.cursor.reset()
    this.pending = undefined
  }
  music(game?: Flight, world?: Recipe, duet = false) {
    const ctx = this.ctx
    if (!ctx || !this.mixer || this.muted || ctx.state !== 'running') return
    if (this.pending) {
      this.play(this.pending)
      this.pending = undefined
    }
    this.cursor.tick(ctx.currentTime + 0.008, 0.115, this.mixer.put, game, world, duet)
  }
  private play(notes: Note[]) {
    if (this.muted || this.blocked || !notes.length) return
    const ctx = this.ctx
    if (!ctx || !this.mixer || ctx.state !== 'running') {
      // Only one gesture can survive first-touch decoding.
      this.pending = notes
      return
    }
    const start = ctx.currentTime + 0.007
    for (const n of notes) this.mixer.put(n, start + n.at)
  }
  event(signal: Signal, game?: Flight, world?: Recipe) {
    if (!this.muted && !this.blocked) this.play(cue(signal, game, world))
  }
}

type Encore = { at: number; world: Recipe; flight: Flight; duet?: boolean }
const rate = 48000
// No speaker connection. The walkthrough runs at 120 Hz as in game,
// including the player's notes, the portal, the souvenir reply and encore.
// The film has an additional performance arranged across the picture cuts.
export async function demoScore(seconds: number, encore?: Encore, route?: number, film = false) {
  const mix = new OfflineAudioContext(2, Math.ceil(rate * Math.min(120, Math.max(seconds, 1))), rate)
  const audio = new Mixer(mix, await instruments(mix))
  if (film) {
    for (const n of reel(encore?.world).notes) audio.put(n, n.at)
  } else {
    const g = new Flight(),
      cursor = new Transport()
    let bonus: Flight | undefined,
      ended = false
    g.bot = true
    if (route !== undefined) g.demoRoute = route
    function event(signal: Signal) {
      const notes = cue(signal, bonus ?? g, bonus ? encore?.world : undefined)
      for (const n of notes) audio.put(n, g.time + 0.007 + n.at)
    }
    g.onEvent = event
    while (g.time < mix.length / rate) {
      g.step(STEP)
      if (encore && g.time >= encore.at && g.phase === 'end' && !ended) {
        if (!bonus) {
          bonus = encore.flight
          bonus.onEvent = event
          event('dive')
        }
        bonus.step(STEP)
        if (bonus.phase === 'cross' && bonus.clock > 0.96) ended = true
      }
      if (g.time < seconds - 1.38)
        cursor.tick(
          g.time + 0.008,
          STEP,
          audio.put,
          ended ? undefined : (bonus ?? g),
          bonus ? encore?.world : undefined,
          !!bonus && !!encore?.duet,
        )
    }
  }
  const pcm = await mix.startRendering()
  const left = pcm.getChannelData(0),
    right = pcm.getChannelData(1)
  return (start: number, end: number) => {
    const from = Math.max(0, Math.floor(start * rate)),
      to = Math.min(mix.length, Math.floor(end * rate))
    const raw = new Int16Array(2 * (to - from))
    for (let i = from; i < to; i++) {
      const gain = 32767 * Math.min(1, (mix.length - i) / (rate * 1.31))
      raw[2 * (i - from)] = Math.round(gain * Math.max(-1, Math.min(1, left[i])))
      raw[2 * (i - from) + 1] = Math.round(gain * Math.max(-1, Math.min(1, right[i])))
    }
    const bytes = new Uint8Array(raw.buffer)
    let text = ''
    for (let j = 0; j < bytes.length; j += 16384)
      text += String.fromCharCode(...bytes.subarray(j, j + 16384))
    return btoa(text)
  }
}
