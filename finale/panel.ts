import { clamp, smooth, type Flight } from '../flight'
import type { Hud } from '../hud'
import { worldCode, SKY } from '../worlds/recipe'
import type { Thing } from '../worlds/recipe'
import type { Album } from './album'
import { short as brief } from '../worlds/things'
import { Words } from './language'
const paper = '#fff2d7',
  coral = '#ff9287',
  gold = '#ffd18d',
  ice = '#91f6ff'

export function erase(h: Hud) {
  h.ctx.clearRect(0, 0, h.w, h.h)
  h.buttons = []
}
export function islandHud(h: Hud, game: Flight, a: Album, words: Words, opacity: number, embedded = false, near?: Thing[]) {
  erase(h)
  const { w, h: height, ctx: c } = h
  const s = words.s.bind(words)
  const portrait = w / height < 0.982
  const scale = portrait
    ? clamp(Math.min(w / 390, height / 735), 0.707, 1.65)
    : clamp(Math.min(w / 1270, height / 737), 0.515, 1.52)
  const tiny = height < 480 && !portrait
  const short = height < 640 && portrait
  const p = a.page,
    world = p.session.world
  const heading = words.name(world),
    v = p.kind === 'visitor',
    pair = p.kind === 'pair'
  const local = p === a.own,
    more = p.kind === 'sample'
  c.save()
  c.globalAlpha = opacity
  if (portrait) {
    h.shade(0, 0, 0, height, [
      [0, '#12051bca'],
      [0.25, '#10051b00'],
      [0.54, '#15092106'],
      [0.697, '#150921bd'],
      [1, '#10051bed'],
    ])
  } else
    h.shade(0, 0, w * 0.56, 0, [
      [0, '#100724ef'],
      [0.47, '#160d29cb'],
      [1, '#12082700'],
    ])
  const left = portrait ? w * 0.058 : w * 0.061,
    span = portrait ? w * 0.884 : w * 0.374
  const cx = left + span * 0.5
  const headY = Math.max(26, (h.mobile ? 37 : 46) * h.scale)
  const backLabel = game.phase === 'end' ? s('к находкам', 'keepsakes') : s('в комнату', 'room')
  const bw = Math.max(112, 146 * scale)
  h.link('room', '‹   ' + backLabel, left + bw / 2, headY, bw, Math.max(13, 16 * scale))
  if (!h.preview) h.tools(game)
  const tagY = portrait ? Math.max(headY + 36 * scale + 5, height * 0.119) : height * 0.212
  const big = portrait ? Math.min(w * 0.095, height * 0.058) : Math.min(w * 0.066, height * 0.108)
  if (more) {
    const dx = (portrait ? 93 : 100) * scale
    h.link('prev', '‹', cx - dx, tagY, Math.max(34, 38 * scale), Math.max(19, 25 * scale))
    h.link('next', '›', cx + dx, tagY, Math.max(34, 38 * scale), Math.max(19, 25 * scale))
  }
  const text = words.tag(p)
  const selected = h.button(
    'why',
    s('Откуда взялся остров', 'What shaped this island'),
    cx,
    tagY,
    (more ? 142 : 270) * scale,
    Math.max(29, 34 * scale),
  )
  h.label(
    text + '   ?',
    cx,
    tagY,
    Math.max(11.5, 13.6 * scale),
    selected ? paper : pair || v ? ice : gold,
    'center',
    false,
    span * 0.88,
    1.41 * scale,
  )
  if (portrait) {
    h.label(heading, cx, tagY + big * 1.143, big, paper, 'center', true, span * 1.04, -0.83 * scale)
  } else {
    const pos = heading.indexOf(' ')
    const one = heading.slice(0, pos),
      two = heading.slice(pos + 1)
    h.label(one, cx, height * 0.308, big, paper, 'center', true, span * 1.09, -2 * scale)
    h.label(two, cx, height * 0.416, big * 0.972, coral, 'center', true, span * 1.076, -1.94 * scale)
  }
  const end = p.score !== undefined
  const common = a.common.map((i) => words.themes[i])
  const both = words.things(p.things).filter((t) => t.shared)
  const clue = pair
    ? both.length
      ? s('любите оба', 'You both love') + '  ·  ' + both.slice(0, 2).map((t) => brief(t.text)).join(', ')
      : common.length
      ? s('в небе то, что вас связывает', 'Look up for the thing you share')
      : s('по частичке каждого из вас', 'A little of each of you')
    : v
      ? common.length
        ? s('у вас совпало', 'You share') + '  ·  ' + common.join(', ')
        : s('у друга всё иначе. соедини миры', 'Try combining these two islands')
      : words.row(p)
  const scoreLabel = end ? s('звёзд над островом', 'Stars above the island') + '   ' + p.score + ' / 6' : ''
  const textY = height * (portrait ? (short ? 0.643 : 0.653) : 0.516)
  const px = Math.max(11, scale * (portrait ? 14.8 : 17.8))
  if (near) {
    const line = near.length > 1 ? words.s('твои книги', 'your books') : words.thing(near[0]) + '  ·  ' + near[0].text
    h.label(pair && near.length > 1 ? words.s('ваши книги', 'your books') : line, cx, textY, px, near.some((t) => t.shared) ? ice : gold, 'center', false, span)
  } else h.label(end ? scoreLabel : clue, cx, textY, px, end ? gold : paper, 'center', false, span)
  const y = height * (portrait ? 0.716 : 0.59)
  const chips = span / 3.18
  const gap = (span - chips * 3) / 2
  const ch = Math.min(height * 0.055, Math.max(25, 38 * scale))
  for (const [i, k] of world.motifs.entries()) {
    const x = left + (gap + chips) * i
    const item = words.themes[k]
    const over = h.button(
      'slot' + i,
      s('Изменить', 'Change') + ' · ' + item,
      x + chips / 2,
      y,
      chips,
      Math.max(32, ch),
    )
    h.round(x, y - ch * 0.5, chips, ch, 0.5 * ch, over ? '#724151' : '#1d1230ce')
    c.lineWidth = Math.max(1, scale)
    c.strokeStyle = over ? '#ffe6ca' : '#ffdfb74f'
    c.stroke()
    const active = pair && a.common.includes(k)
    const dot = x + chips * 0.147
    h.spark(dot, y, ch * 0.136, active ? ice : SKY[world.skin])
    h.label(
      item,
      x + chips * 0.556,
      y,
      Math.max(11.5, scale * (portrait ? 13.75 : 15.88)),
      active ? ice : paper,
      'center',
      false,
      chips * 0.716,
    )
  }
  const primary = p.session.trail
    ? s('за нитью', 'Follow thread')
    : end
      ? s('ещё раз', 'Fly again')
      : s('лететь', 'Fly')
  const second = v
    ? s('наш остров', 'Our island')
    : !local
      ? s('к себе', 'My island')
      : embedded
        ? s('за Хикари', 'Follow Hikari')
        : s('моя анкета', 'My profile')
  const bh = Math.min(height * 0.087, Math.max(33, scale * (portrait ? 52 : 56)))
  const by = height * (portrait ? 0.808 : 0.697)
  const gap2 = Math.min(14, 12 * scale)
  const edge = (span - gap2) / 2
  h.action('fly', primary, left + edge * 0.5, by, edge, bh, !v)
  h.action(v ? 'together' : local ? (embedded ? 'room' : 'edit') : 'mine', second, left + span - edge * 0.5, by, edge, bh, v)
  const links = height * (portrait ? 0.9 : 0.801)
  const font = Math.max(11, scale * (portrait ? 13.6 : 15.4))
  if (local && a.guest) {
    h.link('send', s('открытка', 'Postcard'), cx - span * 0.34, links, span * 0.3, font, end)
    h.link('combine', s('наш остров', 'Our island'), cx, links, span * 0.35, font, true)
    h.link('receive', s('в гости', 'Visit'), cx + span * 0.34, links, span * 0.3, font)
  } else {
    h.link(
      'send',
      end ? s('нить и музыка', 'Thread & music') : s('открытка и музыка', 'Card & music'),
      cx - span * 0.25,
      links,
      span * 0.47,
      font,
      end,
    )
    h.spark(cx, links, 5 * scale, gold)
    h.link(
      pair ? 'together' : v ? 'mine' : 'receive',
      pair
        ? s('к другу', 'Back to friend')
        : v
          ? s('к себе', 'My island')
          : s('открыть мир', 'Open island'),
      cx + span * 0.25,
      links,
      span * 0.47,
      font,
      v || pair,
    )
  }
  if (!tiny && !short) {
    const tip = p.things?.length
      ? s('потяни, чтобы повернуть. нажми на вещь', 'Drag to turn. Tap a thing')
      : s('потяни, чтобы повернуть', 'Drag to turn')
    const code = worldCode(world)
    if (!portrait) {
      h.label(
        tip,
        w * 0.93,
        height * 0.94,
        Math.max(12, 14 * scale),
        '#fff1dbcb',
        'right',
        false,
        w * 0.335,
      )
      h.label(
        code,
        left,
        height * 0.94,
        Math.max(11, 12 * scale),
        '#ffefcfa1',
        'left',
        false,
        span,
        2 * scale,
      )
    } else h.label(tip, cx, height * 0.965, 12 * scale, '#f8dec1a6')
  }
  c.restore()
  h.sync()
}

export function flightHud(h: Hud, g: Flight, guest: boolean) {
  erase(h)
  const { w, h: height, ctx: c, scale: s } = h
  const portrait = w < height
  h.shade(0, 0, 0, height, [
    [0, '#10061fbf'],
    [0.19, '#14081900'],
    [0.68, '#14081900'],
    [1, '#100822a6'],
  ])
  if (!h.preview) h.tools(g)
  const i = g.lastHit > g.lastMiss,
    t = g.time - Math.max(g.lastHit, g.lastMiss)
  const top = Math.max(26, (h.mobile ? 37 : 46) * s)
  const count = Math.max(31, 50 * s)
  h.label(g.total + ' / 6', count, top, Math.max(15, 19 * s), paper)
  for (let k = 0; k < 6; k++) {
    const state = g.results[k]
    const x = count + Math.max(32, 46 * s) + k * Math.min(25 * s, w * 0.045)
    const r = Math.max(4, 6.1 * s)
    c.fillStyle = state === 0 ? '#f65271' : state ? '#ffcc65' : '#ffeecc40'
    c.strokeStyle = state === 0 ? '#ffb2b9' : '#fff3d8'
    c.lineWidth = 1
    c.beginPath()
    c.arc(x, top, r, 0, Math.PI * 2)
    c.fill()
    c.stroke()
  }
  if (t < 0.72) {
    c.globalAlpha = 1 - smooth((t - 0.33) / 0.37)
    h.label(
      i ? (g.lastPerfect ? h.words.perfect : h.words.hit) : h.words.miss,
      w * 0.5,
      height * 0.236,
      35 * s,
      i ? gold : coral,
      'center',
      true,
      w * 0.7,
    )
    c.globalAlpha = 1
  }
  if (g.phase === 'fly' && g.time < 2.42)
    h.label(
      guest
        ? h.lang === 'ru'
          ? 'лети за голубой нитью'
          : 'Follow the blue thread'
        : h.touch
          ? h.words.touch
          : h.words.steer,
      w * 0.5,
      height * 0.884,
      (portrait ? 16 : 19) * s,
      guest ? ice : paper,
      'center',
      false,
      w * 0.9,
    )
  h.sync()
}
