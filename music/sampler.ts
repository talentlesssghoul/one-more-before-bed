import keys from '../piano.mp3?inline'
import ensemble from './ensemble.mp3?inline'
import { samples, trim } from './bank'
import type { Note, Voice } from './score'

type Zone = { key: number; offset: number; time: number; gain: number; audio: AudioBuffer }
type Banks = Map<Voice, Zone[]>
const attacks: Partial<Record<Voice, number>> = { cello: 0.098, violin: 0.128, horn: 0.099, flute: 0.044 }
const decode = async (ctx: BaseAudioContext, file: string) =>
  ctx.decodeAudioData(await (await fetch(file)).arrayBuffer())

// AudioBuffers can be shared between a live context and a silent export.
// Keep one set of notes even when the user opens several different islands.
let cache: Promise<Banks> | undefined
export function instruments(ctx: BaseAudioContext) {
  return (cache ??= load(ctx).catch((error) => {
    cache = undefined
    throw error
  }))
}
async function load(ctx: BaseAudioContext) {
  const [piano, orchestra] = await Promise.all([decode(ctx, keys), decode(ctx, ensemble)])
  if (piano.duration < 22.45) throw Error('Unexpected length of piano samples')
  const banks: Banks = new Map()
  banks.set(
    'piano',
    Array.from({ length: 9 }, (_, i) => ({
      key: 39 + i * 6,
      offset: i * 2.5 + 0.029,
      time: 2.36,
      gain: 1,
      audio: piano,
    })),
  )
  for (const [i, [voice, key, at, ms]] of samples.entries()) {
    if ((at + ms) / 1000 > orchestra.duration) throw Error('Truncated instrument ' + voice)
    if (!banks.has(voice)) banks.set(voice, [])
    banks
      .get(voice)!
      .push({ key, offset: at / 1000, time: ms / 1000, gain: trim[i] ?? 1, audio: orchestra })
  }
  return banks
}

// Small scoring stage. Independent, dark stereo tails make room for the
// attack of the next gate. No feedback, pitch modulation or external IR.
function space(ctx: BaseAudioContext) {
  const rate = ctx.sampleRate
  const ir = ctx.createBuffer(2, Math.ceil(rate * 1.49), rate)
  let state = 7937
  for (let ch = 0; ch < 2; ch++) {
    const data = ir.getChannelData(ch)
    let memory = 0
    for (let i = Math.round(0.022 * rate); i < data.length; i++) {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0
      const noise = state / 2147483648 - 1
      memory = 0.67 * memory + 0.33 * noise
      data[i] = memory * Math.exp((-4.09 * i) / rate)
    }
    for (const [i, t] of [0.017, 0.028, 0.046, 0.065, 0.083].entries()) {
      data[Math.round((t + ((i + ch) % 2) * 0.003) * rate)] = 5.36 / (1 + 0.5 * i)
    }
  }
  const reverb = ctx.createConvolver()
  reverb.buffer = ir
  return reverb
}

export class Mixer {
  private input: GainNode
  private room: GainNode
  constructor(
    private ctx: BaseAudioContext,
    private bank: Banks,
  ) {
    const gain = (this.input = ctx.createGain())
    const wet = (this.room = ctx.createGain())
    const reverb = space(ctx)
    const bus = ctx.createBiquadFilter()
    bus.type = 'highpass'
    bus.frequency.value = 27
    bus.Q.value = 0.695
    wet.gain.value = 0.265
    wet.connect(reverb).connect(bus)
    gain.connect(bus)
    const glue = ctx.createDynamicsCompressor()
    glue.threshold.value = -16
    glue.ratio.value = 2.62
    glue.attack.value = 0.011
    glue.release.value = 0.224
    glue.knee.value = 11
    const volume = ctx.createGain()
    volume.gain.value = 1.53
    bus.connect(glue).connect(volume)
    const limit = ctx.createWaveShaper(),
      curve = new Float32Array(2049)
    for (let i = 0; i < curve.length; i++) {
      const a = i / 1024 - 1
      const capped = 0.6 + 0.268 * Math.tanh((Math.abs(a) - 0.6) / 0.268)
      curve[i] = Math.abs(a) < 0.6 ? a : Math.sign(a) * capped
    }
    limit.curve = curve
    volume.connect(limit).connect(ctx.destination)
  }
  put = (n: Note, at: number) => {
    const ctx = this.ctx
    const list = this.bank.get(n.voice)!
    const zone = list.reduce((best, s) => (Math.abs(s.key - n.key) < Math.abs(best.key - n.key) ? s : best))
    const rate = 2 ** ((n.key - zone.key) / 12),
      length = Math.min(zone.time / rate, n.length)
    const src = ctx.createBufferSource(),
      env = ctx.createGain(),
      pan = ctx.createStereoPanner()
    src.buffer = zone.audio
    src.playbackRate.value = rate
    const legato = attacks[n.voice]
    const attack = Math.min(legato ?? 0.003, length * 0.28)
    const end = at + length
    const level = n.gain * zone.gain
    env.gain.setValueAtTime(0.00001, at)
    env.gain.linearRampToValueAtTime(level, at + attack)
    const hold = legato ? length - Math.min(length * 0.49, 0.236) : length * 0.553
    env.gain.linearRampToValueAtTime(level * (legato ? 0.886 : 0.992), at + hold)
    if (legato) env.gain.linearRampToValueAtTime(level * 0.26, at + (hold + length) * 0.5)
    env.gain.exponentialRampToValueAtTime(0.00001, end)
    pan.pan.value = n.pan
    src.connect(env).connect(pan)
    pan.connect(this.input)
    if (!['pizz', 'drum', 'drumSoft', 'shaker', 'shakerUp'].includes(n.voice)) pan.connect(this.room)
    src.start(at, zone.offset)
    src.stop(end)
  }
}
