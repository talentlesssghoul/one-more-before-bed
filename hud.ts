import type { Vector3 } from 'three'
import { Flight, RINGS, WORLDS, clamp, smooth } from './flight'
import { chapters, language, story } from './story'
import { anchor } from './finale/charm'
export type Rect = { id: string; label: string; x: number; y: number; w: number; h: number }
const paper = '#fff3d8',
  rose = '#ff7980',
  gold = '#ffcc7b',
  night = '#200e27',
  red = '#df2344'
const tau = Math.PI * 2
export class Hud {
  preview = false
  lang = language()
  buttons: Rect[] = []
  canvas = document.getElementById('hud') as HTMLCanvasElement
  ctx = this.canvas.getContext('2d')!
  overlay = document.getElementById('controls')!
  hover = ''
  focus = ''
  keyChoice = -1
  sound = true
  best = 0
  sixth = -1
  invited = false
  w = 1
  h = 1
  scale = 1
  ratio = 1
  mobile = false
  touch = matchMedia('(pointer:coarse)').matches
  click: (id: string) => void = () => {}
  oldKey = ''
  get words() {
    return story[this.lang]
  }
  resize(width: number, height: number, dpr: number) {
    this.ratio = dpr
    this.w = width
    this.h = height
    this.canvas.width = Math.round(width * dpr)
    this.canvas.height = Math.round(height * dpr)
    this.mobile = width / height < 1.045
    this.scale = this.mobile
      ? clamp(Math.min(width / 393, height / 724), 0.7, 1.62)
      : clamp(Math.min(width / 1210, height / 734), 0.52, 1.74)
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
  label(
    value: string,
    x: number,
    y: number,
    size: number,
    color = paper,
    align: CanvasTextAlign = 'center',
    italic = false,
    max = Infinity,
    spacing = 0,
  ) {
    const c = this.ctx
    c.font =
      (italic ? 'italic 600 ' : '500 ') + size + 'px ' + (italic ? 'Story,serif' : 'Round,sans-serif')
    c.textAlign = align
    c.textBaseline = 'middle'
    c.letterSpacing = spacing + 'px'
    c.fillStyle = color
    if (max < Infinity) c.fillText(value, x, y, max)
    else c.fillText(value, x, y)
    c.letterSpacing = '0px'
  }
  spark(x: number, y: number, r: number, color = gold) {
    const c = this.ctx
    c.fillStyle = color
    c.beginPath()
    c.moveTo(x, y - r)
    for (let i = 0; i < 4; i++) {
      const a = (tau * i) / 4
      c.quadraticCurveTo(x, y, x + r * Math.cos(a), y + r * Math.sin(a))
    }
    c.fill()
  }
  round(x: number, y: number, w: number, h: number, r: number, fill: string) {
    const c = this.ctx
    c.fillStyle = fill
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fill()
  }
  shade(x0: number, y0: number, x1: number, y1: number, stops: [number, string][]) {
    const c = this.ctx
    const g = c.createLinearGradient(x0, y0, x1, y1)
    for (const [at, color] of stops) g.addColorStop(at, color)
    c.fillStyle = g
    c.fillRect(0, 0, this.w, this.h)
  }
  button(id: string, label: string, x: number, y: number, w: number, h: number) {
    this.buttons.push({ id, label, x: x - w / 2, y: y - h / 2, w, h })
    return this.hover === id || this.focus === id
  }
  action(id: string, label: string, x: number, y: number, w: number, h: number, solid = true) {
    const c = this.ctx
    const over = this.button(id, label, x, y, w, Math.max(h, 36))
    c.save()
    c.translate(x, y)
    if (over) c.scale(1.033, 1.033)
    if (solid) {
      this.round(-w / 2, -h / 2 + h * 0.084, w, h, h * 0.34, '#790f32')
      this.round(-w / 2, -h / 2, w, h, h * 0.34, over ? '#fc5363' : red)
      c.strokeStyle = '#ffb39a91'
      c.lineWidth = 1
      c.stroke()
      this.label(label, -h * 0.24, 0, h * 0.344, '#fff6e3', 'center', false, w - h * 1.58)
      c.lineWidth = h * 0.041
      c.strokeStyle = paper
      c.lineCap = 'round'
      c.lineJoin = 'round'
      c.beginPath()
      const a = w / 2 - 0.478 * h
      c.moveTo(a - 0.336 * h, 0)
      c.lineTo(a, 0)
      c.moveTo(a - h * 0.142, -h * 0.147)
      c.lineTo(a, 0)
      c.lineTo(a - h * 0.142, h * 0.147)
      c.stroke()
    } else {
      this.round(-w / 2, -h / 2, w, h, h * 0.31, over ? '#492641' : '#23142ddd')
      c.strokeStyle = '#ffe4c396'
      c.lineWidth = 0.83
      c.stroke()
      this.label(label, 0, 0.3, h * 0.362, paper, 'center', false, w - 13)
    }
    c.restore()
  }
  link(id: string, text: string, x: number, y: number, w: number, size: number, bright = false) {
    const hover = this.button(id, text, x, y, w, Math.max(34, size * 2.45))
    this.label(text, x, y, size, bright ? '#9df4ec' : hover ? gold : paper, 'center', false, w - 4)
    if (hover) {
      this.ctx.fillStyle = gold
      this.ctx.fillRect(x - w * 0.4, y + size * 0.84, w * 0.8, 1)
    }
  }
  tool(id: string, x: number, y: number, d: number) {
    const c = this.ctx,
      s = this.words
    const over = this.button(
      id,
      id === 'lang'
        ? this.lang === 'ru'
          ? 'English'
          : 'Русский'
        : id === 'sound'
          ? s.sound + ' ' + (this.sound ? s.on : s.off)
          : id === 'pause'
            ? s.pause
            : s.about,
      x,
      y,
      Math.max(36, d),
      Math.max(36, d),
    )
    c.save()
    c.translate(x, y)
    c.scale(d / 44, d / 44)
    this.round(-21, -21, 42, 42, 21, over ? '#642843' : '#180d25be')
    c.lineWidth = 1.17
    c.strokeStyle = '#ffebca66'
    c.stroke()
    c.fillStyle = paper
    c.strokeStyle = paper
    c.lineWidth = 2.15
    c.lineJoin = 'round'
    c.lineCap = 'round'
    if (id === 'sound') {
      c.beginPath()
      c.moveTo(-10, 3)
      c.lineTo(-7, 3)
      c.lineTo(-1, 8)
      c.lineTo(-1, -8)
      c.lineTo(-7, -3)
      c.lineTo(-10, -3)
      c.closePath()
      c.fill()
      c.beginPath()
      if (this.sound) {
        c.arc(-2, 0, 8, -0.66, 0.66)
        c.moveTo(8, -8)
        c.arc(-2, 0, 13, -0.67, 0.67)
      } else {
        c.moveTo(4, -3)
        c.lineTo(10, 3)
        c.moveTo(4, 3)
        c.lineTo(10, -3)
      }
      c.stroke()
    } else if (id === 'pause') {
      this.round(-7, -8, 4.9, 16, 1.8, paper)
      this.round(2.1, -8, 4.9, 16, 1.8, paper)
    } else if (id === 'lang') this.label(this.lang === 'ru' ? 'EN' : 'RU', 0, 0.62, 14)
    else this.label('?', 0, -1, 23, paper, 'center', true)
    c.restore()
  }
  tools(g: Flight) {
    const s = this.scale,
      m = this.mobile
    const d = clamp(42 * s, 33, 58)
    const y = Math.max(26, (m ? 37 : 46) * s)
    const x = this.w - Math.max(27, (m ? 36 : 48) * s)
    this.tool(g.phase === 'home' || g.phase === 'end' ? 'info' : 'pause', x, y, d)
    this.tool('sound', x - d - 9, y, d)
    if (g.phase !== 'fly' && g.phase !== 'cast') this.tool('lang', x - 2 * (d + 9), y, d)
  }
  intro(g: Flight, end: boolean) {
    const c = this.ctx,
      l = this.words,
      w = this.w,
      h = this.h,
      m = this.mobile,
      s = this.scale
    const tiny = h < 480,
      mid = m && w / h > 0.69
    const x = m ? w * 0.5 : w * 0.068
    const align = m ? 'center' : 'left'
    const span = m ? w * 0.89 : w * 0.395
    if (!m)
      this.shade(0, 0, w * 0.62, 0, [
        [0, '#100720ed'],
        [0.49, '#160922c5'],
        [0.76, '#170c2046'],
        [1, '#15082600'],
      ])
    else {
      this.shade(0, 0, 0, h * 0.53, [
        [0, '#130722eb'],
        [0.48, '#170924ae'],
        [1, '#15072000'],
      ])
      this.shade(0, h, 0, h * 0.384, [
        [0, '#140721fa'],
        [0.25, '#190826da'],
        [0.52, '#17092521'],
        [1, '#15072000'],
      ])
    }
    const top = Math.max(26, (m ? 37 : 46) * s)
    const brandX = m ? 20 * s : x
    this.spark(brandX + 8 * s, top, 10 * s, rose)
    this.label(
      l.brand + '    /    ' + (end ? (this.sixth < 0 ? '06:04' : '06:05') : l.time),
      brandX + 28 * s,
      top,
      Math.max(11, 13.6 * s),
      paper,
      'left',
      false,
      w * 0.35,
      1.88 * s,
    )
    if (end) {
      if (this.sixth >= 0) {
        const { x: ax, y: ay, r } = anchor(w / h)
        this.button('charm', l.returnWorld + ' · 06:05', ax * w, ay * h, r * h * 2, r * h * 2)
      }
      const run = g.echo
        ? l.matched + ' ' + g.matches + '/5'
        : g.total === WORLDS * RINGS
          ? l.all
          : l.perfect + '  ' + g.perfect
      const title = g.echo ? l.echoEnd : l.ending[0]
      const line =
        !g.echo && g.samePage
          ? l.secret
          : g.echo
            ? (g.trips[2]?.pick === 0 && g.echo[2]?.pick === 0) ||
              (g.trips[3]?.pick === 1 && g.echo[3]?.pick === 1)
              ? l.closely
              : l.echoLines[g.matches]
            : l.ending[1]
      const y = m ? h * (mid ? 0.205 : 0.19) : h * 0.258
      this.label(l.epilogue, x, y - (m ? 40 : 58) * s, 13 * s, gold, align, false, span, 2 * s)
      this.label(title, x, y, (m ? 37 : 54) * s, paper, align, true, span)
      this.label(line, x, y + (m ? 42 : 57) * s, (m ? 16 : 19) * s, paper, align, false, span)
      if (!m || !mid)
        this.label(
          g.echo ? l.echoReply : l.ending[2],
          x,
          y + (m ? 66 : 85) * s,
          (m ? 15 : 18) * s,
          '#ffd0ab',
          align,
          false,
          span,
        )
      const bar = m ? y + (mid ? 76 : 99) * s : h * 0.47
      this.label(
        g.total + ' / ' + WORLDS * RINGS + '   ' + l.score + '      ·      ' + run,
        x,
        bar,
        (m ? 14 : 16) * s,
        gold,
        align,
        false,
        span,
        0.89 * s,
      )
      const block = Math.min(span, 400 * s)
      const x0 = m ? x - block / 2 : x
      const by = m ? h - (mid ? 94 : 108) * s : h * 0.7
      const topLine = by - (m ? 63 : 70) * s
      const actionWidth = (block - 12 * s) * 0.5
      this.label(
        this.sixth < 0 ? l.question : l.stars + '   ' + this.sixth + ' / 6',
        x,
        topLine,
        (m ? 26 : 31) * s,
        paper,
        align,
        true,
        span,
      )
      this.action(
        'island',
        this.sixth < 0 ? l.mine : l.returnWorld,
        x0 + actionWidth * 0.5,
        by,
        actionWidth,
        53 * s,
      )
      this.action('code', l.send, x0 + block - actionWidth * 0.5, by, actionWidth, 53 * s, false)
      const footer = m ? h - (mid ? 28 : 43) * s : Math.min(h - 24, by + 66 * s)
      this.link('again', l.replay, x0 + actionWidth * 0.5, footer, actionWidth, Math.max(11, 15 * s))
      this.link('home', l.home, x0 + block - actionWidth * 0.5, footer, actionWidth, Math.max(11, 15 * s))
      return
    }
    const titleY = m ? h * (mid ? 0.182 : 0.18) : h * 0.31
    const sz = m ? Math.min(w * 0.143, h * 0.084) : Math.min((this.lang === 'en' ? 90 : 96) * s, h * 0.143)
    this.label(l.title[0], x, titleY, sz, paper, align, true, span)
    this.label(l.title[1], x + (m ? 0 : 17 * s), titleY + sz * 0.972, sz, '#ff9b94', align, true, span)
    const underlineY = titleY + 1.64 * sz
    const aw = Math.min(span * 0.8, (this.lang === 'en' ? 3.59 : 2.79) * sz)
    const xx = m ? x - aw * 0.5 : x + 23 * s
    c.beginPath()
    c.moveTo(xx, underlineY)
    c.quadraticCurveTo(xx + aw * 0.43, underlineY - 0.149 * sz, xx + aw, underlineY)
    c.lineWidth = Math.max(1.35, 2.22 * s)
    c.lineCap = 'round'
    c.strokeStyle = '#f24757'
    c.stroke()
    this.spark(xx + aw + 9 * s, underlineY, 8.84 * s)
    const lower = m ? h - (mid ? 176 : 202) * s : titleY + 2.14 * sz
    const lineH = m ? 22 : 26
    const line = g.echo && this.invited ? l.invited : l.line
    this.label(line[0], x, lower, (m ? 16 : 19) * s, paper, align, false, span)
    this.label(line[1], x, lower + lineH * s, (m ? 16 : 19) * s, paper, align, false, span)
    const by = lower + (m ? 83 : 94) * s
    const block = Math.min(span, 402 * s)
    const startX = m ? x - block / 2 : x
    const firstW = block * 0.547
    this.action('start', g.echo ? l.duet : l.start, startX + firstW * 0.5, by, firstW, 56 * s)
    const other = block - firstW - 13 * s
    this.action('island', l.world, startX + block - other * 0.5, by, other, 56 * s, false)
    const linksY = m ? h - (mid ? 26 : 46) * s : Math.min(h - 34 * s, by + (tiny ? 66 : 69) * s)
    const centerX = m ? x : x + block * 0.5
    this.link(
      'speed',
      g.relaxed ? l.slow : l.normal,
      centerX - 77 * s,
      linksY,
      150 * s,
      14.7 * s,
      g.relaxed,
    )
    this.spark(centerX + 2 * s, linksY, 4.2 * s)
    this.link('join', g.echo ? l.friend : l.join, centerX + 81 * s, linksY, 147 * s, 14.7 * s, !!g.echo)
    if (this.best && !m && h - 91 * s > linksY)
      this.label(
        l.record + '   ' + this.best + '/30',
        x,
        h - 34 * s,
        13 * s,
        '#f5ceb3',
        'left',
        false,
        span,
        1 * s,
      )
  }
  choices(g: Flight, view: Vector3[]) {
    const { w, h, scale: s, mobile: m } = this,
      l = this.words
    const cap = chapters[g.world],
      a = cap[this.lang]
    const y = m ? 0.201 * h : 0.154 * h
    this.shade(0, 0, 0, h * 0.481, [
      [0, '#0f091ee8'],
      [0.417, '#110a25a1'],
      [1, '#19091500'],
    ])
    this.shade(0, h, 0, h * 0.682, [
      [0, '#1b0a24d9'],
      [1, '#1c082400'],
    ])
    const ty = Math.max(26, (m ? 37 : 46) * s)
    this.label(
      '0' + (g.world + 1) + ' / 05    ·    ' + cap.time,
      (m ? 23 : 46) * s,
      ty,
      Math.max(11, 14 * s),
      paper,
      'left',
      false,
      m ? w * 0.43 : w * 0.21,
      1.48 * s,
    )
    this.label(a[0], w * 0.5, y, (m ? 36 : 49) * s, paper, 'center', true, m ? w * 0.87 : w * 0.59)
    this.label(
      a[1],
      w * 0.5,
      y + (m ? 42 : 48) * s,
      (m ? 14.3 : 17) * s,
      paper,
      'center',
      false,
      w * (m ? 0.9 : 0.67),
    )
    for (const [i, pt] of view.entries()) {
      const rawX = (pt.x + 1) * w * 0.5,
        rawY = (1 - pt.y) * h * 0.5
      const id = 'pick' + i
      const cx = clamp(rawX, (m ? 0.206 : 0.143) * w, (m ? 0.794 : 0.857) * w)
      const pickH = Math.min(h * 0.417, (m ? 249 : 303) * s)
      const over =
        this.button(
          id,
          a[2 + i],
          cx,
          rawY - 0.04 * pickH,
          Math.min(w * (m ? 0.409 : 0.262), 294 * s),
          pickH * 1.138,
        ) || i === this.keyChoice
      const text = a[2 + i]
      const bw = Math.min((m ? 146 : 193) * s, w * (m ? 0.38 : 0.218))
      const yy = rawY + (m ? 0.385 : 0.419) * pickH
      this.round(cx - bw * 0.5, yy - 18 * s, bw, 36 * s, 11 * s, over ? red : '#1e102beb')
      this.ctx.strokeStyle = over ? paper : '#f3ca877f'
      this.ctx.lineWidth = 1
      this.ctx.stroke()
      if (!m) this.label(String(i + 1), cx - bw * 0.37, yy + 1, 14 * s, gold)
      this.label(
        text,
        cx + (m ? 0 : 11 * s),
        yy + 0.5,
        (m ? 14 : 16) * s,
        paper,
        'center',
        false,
        bw * (m ? 0.893 : 0.711),
      )
      if (g.echo?.[g.world]?.pick === i) this.spark(cx + bw * 0.42, yy - 18 * s, 11 * s, '#70fff6')
    }
    this.label(
      g.echo ? l.echoHint : l.choose,
      w * 0.5,
      h - (m ? (g.bot && !this.preview ? 81 : 64) : 41) * s,
      18 * s,
      paper,
      'center',
      false,
      0.89 * w,
    )
  }
  flight(g: Flight) {
    const { w, h, scale: s, mobile: m } = this,
      l = this.words,
      c = this.ctx
    const x = (m ? 23 : 43) * s,
      ty = Math.max(26, (m ? 37 : 46) * s)
    this.shade(0, 0, 0, h * 0.199, [
      [0, '#130923ba'],
      [0.721, '#12071a24'],
      [1, '#12071a00'],
    ])
    this.label(g.total + ' / 30', x, ty, 21 * s, paper, 'left')
    for (let i = 0; i < RINGS; i++) {
      const state = g.results[i],
        cx = x + (96 + 19.1 * i) * s
      c.strokeStyle = state === 0 ? '#f47780' : state ? gold : '#fff3dec4'
      c.lineWidth = 1.84 * s
      c.beginPath()
      c.arc(cx, ty, 5 * s, 0, tau)
      c.stroke()
      if (state === 2) this.spark(cx, ty, 5.7 * s)
      if (state === 0) {
        c.beginPath()
        c.moveTo(cx - 4 * s, ty - 4 * s)
        c.lineTo(cx + 4 * s, ty + 4 * s)
        c.stroke()
      }
    }
    const hint = g.world === 0 && g.results.length === 0
    if (hint) {
      this.shade(0, h, 0, h * 0.72, [
        [0, '#170921e0'],
        [1, '#21082000'],
      ])
      const line = h - (g.bot && m && !this.preview ? 53 : 0) * s
      this.label(l.steer, w * 0.5, line - 76 * s, 20 * s, paper, 'center', false, w * 0.91)
      this.label(
        this.touch ? l.touch : l.mouse,
        w * 0.5,
        line - 45 * s,
        15.5 * s,
        gold,
        'center',
        false,
        w * 0.91,
      )
    }
    const hit = g.lastHit > g.lastMiss
    const age = g.time - Math.max(g.lastHit, g.lastMiss)
    if (age < 0.73) {
      c.save()
      c.globalAlpha = 1 - smooth((age - 0.4) / 0.33)
      c.shadowBlur = 9 * s
      c.shadowColor = night
      const msg = hit
        ? g.chain >= 3
          ? g.chain + ' ' + l.streak
          : g.lastPerfect
            ? l.perfect
            : l.hit
        : l.miss
      const cy = h * 0.24 - 14 * s * age
      const shade = c.createRadialGradient(w * 0.5, cy, 4 * s, w * 0.5, cy, 121 * s)
      shade.addColorStop(0, '#160b2ba5')
      shade.addColorStop(0.56, '#160a287b')
      shade.addColorStop(1, '#160a2800')
      c.save()
      c.shadowBlur = 0
      c.translate(w * 0.5, cy)
      c.scale(1, 0.31)
      c.translate(-w * 0.5, -cy)
      c.fillStyle = shade
      c.fillRect(w * 0.5 - 123 * s, cy - 123 * s, 246 * s, 246 * s)
      c.restore()
      this.label(msg, w * 0.5, cy, 27 * s, hit ? paper : '#ff909c', 'center', true, w * 0.5)
      c.restore()
    }
    if (g.phase === 'cross' && g.clock < 0.86) {
      this.label(
        (g.linked || (g.world === 3 && g.samePage) ? l.same : l.found) +
          '   ·   ' +
          chapters[g.world][this.lang][2 + g.selected],
        w * 0.5,
        h * 0.81,
        24 * s,
        paper,
        'center',
        false,
        w * 0.86,
      )
    }
  }
  render(g: Flight, view: Vector3[]) {
    const c = this.ctx,
      l = this.words,
      { w, h, scale: s } = this
    c.clearRect(0, 0, w, h)
    this.buttons = []
    if (g.paused) {
      this.shade(0, 0, 0, h, [
        [0, '#100a22c9'],
        [1, '#140a1bf2'],
      ])
      this.label(l.paused, w * 0.5, h * 0.5 - 132 * s, 49 * s, paper, 'center', true, w * 0.85)
      const labels = [l.resume, l.restart, g.relaxed ? l.slow : l.normal, l.home]
      ;['resume', 'restart', 'speed', 'home'].forEach((id, i) =>
        this.action(id, labels[i], w * 0.5, h * 0.5 + (-52 + 59 * i) * s, 241 * s, 48 * s, i === 0),
      )
    } else {
      if (g.phase === 'home' || g.phase === 'end') this.intro(g, g.phase === 'end')
      if (g.phase === 'choose') this.choices(g, view)
      if (g.phase === 'fly' || g.phase === 'cross') this.flight(g)
      if (g.phase !== 'dive' && g.phase !== 'return' && !this.preview) this.tools(g)
      if (g.bot && !['home', 'end', 'dive', 'return'].includes(g.phase) && !this.preview)
        this.action(
          'manual',
          l.titlePlay,
          this.mobile ? w * 0.5 : w - 112 * s,
          this.mobile ? h - 30 * s : h - 48 * s,
          179 * s,
          42 * s,
          false,
        )
    }
    this.sync()
  }
  sync() {
    const key = this.buttons.map(({ id, label }) => id + '|' + label).join('/')
    const rebuild = key !== this.oldKey
    if (rebuild) {
      this.overlay.replaceChildren()
      this.oldKey = key
      this.focus = ''
    }
    for (const [i, b] of this.buttons.entries()) {
      const el = rebuild
        ? document.createElement('button')
        : (this.overlay.children[i] as HTMLButtonElement)
      if (rebuild) {
        el.id = 'btn-' + b.id
        el.setAttribute('aria-label', b.label)
        el.onclick = () => this.click(b.id)
        el.onpointerenter = () => {
          this.hover = b.id
        }
        el.onpointerleave = () => {
          if (this.hover === b.id) this.hover = ''
        }
        el.onfocus = () => {
          this.focus = b.id
        }
        el.onblur = () => {
          if (this.focus === b.id) this.focus = ''
        }
        this.overlay.append(el)
      }
      if (rebuild || b.id.startsWith('pick')) {
        Object.assign(el.style, {
          left: b.x + 'px',
          top: b.y + 'px',
          width: b.w + 'px',
          height: b.h + 'px',
        })
      }
    }
  }
}
