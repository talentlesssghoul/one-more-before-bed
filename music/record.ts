import type { Recipe } from '../worlds/recipe'
import { islandSong } from './score'
import { Mixer, instruments } from './sampler'

const RATE = 44100
// A portable local stereo recording. Fixed credits are the only metadata.
// No free text, names, postcard traces, browser ID or editing history.
export function wave(left: Float32Array, right: Float32Array) {
  const credits =
    'Edited notes: Salamander Grand Piano by Alexander Holm (CC BY 3.0, https://creativecommons.org/licenses/by/3.0/) and VSCO 2 CE / VCSL (CC0).'
  const comment = credits + '\0' + (credits.length % 2 ? '' : '\0')
  const offset = 64 + comment.length
  const total = left.length * 4
  const buffer = new ArrayBuffer(total + offset)
  const view = new DataView(buffer)
  const text = (at: number, t: string) => {
    for (let i = 0; i < t.length; i++) view.setUint8(at + i, t.charCodeAt(i))
  }
  const word = (at: number, v: number) => view.setUint32(at, v, true)
  text(0, 'RIFF')
  word(4, buffer.byteLength - 8)
  text(8, 'WAVEfmt ')
  word(16, 16)
  view.setUint16(20, 1, true)
  view.setUint16(22, 2, true)
  word(24, RATE)
  word(28, RATE * 4)
  view.setUint16(32, 4, true)
  view.setUint16(34, 16, true)
  text(36, 'LIST')
  word(40, 12 + comment.length)
  text(44, 'INFOICMT')
  word(52, comment.length)
  text(56, comment)
  text(offset - 8, 'data')
  word(offset - 4, total)
  let peak = 0.001,
    sum = 0
  for (let i = 0; i < left.length; i++) {
    peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]))
    sum += left[i] * left[i] + right[i] * right[i]
  }
  if (!Number.isFinite(sum) || sum < 1) throw Error('No signal')
  const level = 32767 * Math.min(0.834 / peak, 0.134 / Math.sqrt(sum / (2 * left.length)))
  for (let i = 0; i < left.length; i++) {
    const gain = level * Math.min(1, (left.length - 1 - i) / (RATE * 0.72))
    view.setInt16(offset + 4 * i, Math.round(gain * left[i]), true)
    view.setInt16(offset + 4 * i + 2, Math.round(gain * right[i]), true)
  }
  return new Blob([buffer], { type: 'audio/wav' })
}

export async function record(world: Recipe, duet: boolean) {
  const take = islandSong(world, duet)
  const ctx = new OfflineAudioContext(2, Math.ceil(RATE * take.repeat), RATE)
  const mix = new Mixer(ctx, await instruments(ctx))
  for (const n of take.notes) mix.put(n, n.at + 0.015)
  const b = await ctx.startRendering()
  return wave(b.getChannelData(0), b.getChannelData(1))
}
