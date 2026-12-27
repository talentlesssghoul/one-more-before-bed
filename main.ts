import './type.css'
import { Flight, STEP, LIMIT, GUEST, clamp, encode, decode, smooth } from './flight'
import { chapters } from './story'
import { Glass } from './glass'
import { Journey } from './journey'
import { Hud } from './hud'
import { Piano, demoScore } from './piano'
import { Room } from './room'
import { makeCard } from './postcard'
import { Islands } from './finale/islands'
import { begin } from './worlds/ride'
import { openCode, type Page } from './finale/album'
import { readInvite } from './finale/paper'
import { canShare, findCode, shareLink, threadLink } from './link'
import { Quality } from './quality'
import { embedded, meet, tell } from './bridge'
import { veils } from './light/seam'

const param = new URLSearchParams(location.search)
const hud = new Hud(),
  game = new Flight(),
  piano = new Piano()
const loader = document.getElementById('loading')!
const canvas = document.getElementById('game') as HTMLCanvasElement
const dialog = document.getElementById('paper') as HTMLDialogElement
const announce = document.getElementById('announce')!
const quiet = param.has('mute')
const review = param.has('review') && quiet
const inside = embedded(location.search, window.parent !== window)
const scripted = review && param.has('frame')
hud.preview = scripted && !param.has('ui')
const style = () => (hud.lang === 'ru' ? 'Ещё одну и спать' : 'One More Before Bed')
const num = (key: string, otherwise: number) =>
  param.has(key) && Number.isFinite(Number(param.get(key))) ? Number(param.get(key)) : otherwise
function read(k: string) {
  try {
    return localStorage.getItem('hik1.' + k)
  } catch {
    return null
  }
}
function save(k: string, v: string) {
  try {
    localStorage.setItem('hik1.' + k, v)
  } catch {
    /* Private windows can play without storage. */
  }
}
const stored = read('lang')
if (!param.has('lang') && (stored === 'ru' || stored === 'en')) hud.lang = stored
document.documentElement.lang = hud.lang
document.title = style() + ' · ' + hud.words.brand
hud.sound = !quiet && read('mute') !== 'yes'
piano.muted = !hud.sound
hud.best = clamp(Number(read('best')) || 0, 0, 30)
game.relaxed = param.has('slow') || (!review && read('pace') === 'slow')
const sent = findCode(location.hash.replace(/^#(?:(?:thread|world)=)?/, ''))
game.echo = decode(param.has('bonya') ? GUEST : sent)
hud.invited = !!game.echo && !param.has('bonya')
game.bot = param.has('bot')
if (review) game.demoRoute = Math.floor(clamp(num('route', game.demoRoute), 0, 31))
game.practice = game.bot || review
let glass: Glass, room: Room, journey: Journey | undefined, islands: Islands
let mouse = 0,
  cursor = 0,
  acc = 0,
  prev = 0,
  request = 0,
  visible = true,
  count = 0
let started = 0,
  frameRate = 0,
  ticks = 0
const quality = new Quality()
let controls = false,
  blocked = false
const held = new Set<string>()
let drag: { id: number; x: number; base: number } | null = null
const normalise = (clientX: number) => clamp((2 * clientX) / hud.w - 1, -1, 1)
function resize() {
  const w = review ? clamp(num('width', innerWidth), 220, 2560) : Math.max(1, innerWidth)
  const h = review ? clamp(num('height', innerHeight), 220, 2560) : Math.max(1, innerHeight)
  const ratio = review ? clamp(num('dpr', 1.25), 0.65, 2) : Math.min(2, devicePixelRatio || 1)
  for (const el of [canvas, hud.canvas, hud.overlay]) {
    el.style.width = w + 'px'
    el.style.height = h + 'px'
  }
  hud.resize(w, h, ratio)
  hud.oldKey = '!'
  glass.economy = quality.scale < 0.815
  glass.resize(w, h, ratio * quality.scale)
}
function resetKeys() {
  held.clear()
  game.direction = 0
  drag = null
}
function resetClock() {
  resetKeys()
  prev = started = performance.now()
  count = 0
  acc = 0
}
function enterIsland(page?: Page, viaPrize = false) {
  if (game.phase !== 'home' && game.phase !== 'end') return
  journey?.dispose()
  journey = undefined
  controls = true
  islands.enter(page, viaPrize)
}
function goHome() {
  resetKeys()
  game.paused = false
  game.bot = false
  game.practice = review
  game.trips = []
  islands.clearPrize()
  game.set('home')
  game.prepare(0)
  hud.keyChoice = -1
  hud.hover = ''
  game.total = 0
  journey?.dispose()
  journey = undefined
}
function pause(on: boolean) {
  if (on && ['home', 'end'].includes(game.phase)) return
  game.paused = on
  resetKeys()
  hud.hover = ''
  if (on) piano.quiet()
  else void piano.arm()
  prev = performance.now()
}
function card() {
  try {
    glass.resize(1380, 828, 1)
    room.pose(game, glass.camera, 0)
    islands.desk(true)
    glass.draw(room.scene)
    return makeCard(hud, canvas, game)
  } finally {
    resize()
    render()
  }
}
function openPaper(which: 'info' | 'join' | 'code', dropped?: File) {
  const input = dialog.querySelector('textarea')!,
    result = dialog.querySelector('output')!
  const yes = dialog.querySelector<HTMLButtonElement>('#confirm')!,
    no = dialog.querySelector<HTMLButtonElement>('#dismiss')!
  const extra = dialog.querySelector<HTMLButtonElement>('#extra')!
  const l = hud.words,
    info = which === 'info',
    join = which === 'join',
    loaded = !!game.echo
  const code = which === 'code' ? encode(game.trips) : ''
  const link = threadLink(code)
  const sheet = !!link && canShare()
  dialog.querySelector('h2')!.textContent = info ? l.about : join ? l.friend : l.your
  dialog.querySelector('p')!.textContent = info
    ? l.info + ' ' + l.rights
    : join
      ? loaded
        ? l.removeInfo
        : l.paste
      : link
        ? l.linkInfo
        : l.sendInfo
  input.hidden = info || (join && loaded)
  input.readOnly = !join
  input.value = link || code
  result.textContent = ''
  yes.textContent = info ? l.demo : join ? (loaded ? l.remove : l.pair) : sheet ? l.shareLink : link ? l.copyLink : l.copy
  no.textContent = l.close
  const photo = dialog.querySelector<HTMLButtonElement>('#import')!
  const file = dialog.querySelector<HTMLInputElement>('#postcard')!
  file.value = ''
  photo.hidden = !join || loaded
  photo.textContent = l.openCard
  photo.onclick = () => file.click()
  const open = (raw: string) => {
    const value = findCode(raw)
    const thread = decode(value)
    if (thread) {
      game.echo = thread
      hud.invited = true
      dialog.close()
      drawUi()
      return true
    }
    const page = openCode(value)
    if (page) {
      dialog.close()
      enterIsland(page)
      return true
    }
    return false
  }
  const receive = async (picked?: File) => {
    if (!picked) return
    const code = await readInvite(picked).catch(() => null)
    if (!dialog.open || (!dropped && file.files?.[0] !== picked)) return
    file.value = ''
    if (!code || !open(code)) result.textContent = l.badCard
  }
  file.onchange = () => receive(file.files?.[0])
  extra.hidden = info || (join && loaded)
  extra.textContent = join ? l.example : l.extra
  extra.onclick = () => {
    if (join) {
      game.echo = decode(GUEST)
      hud.invited = false
      dialog.close()
      drawUi()
      return
    }
    const a = document.createElement('a')
    a.href = card()
    a.download = 'iznanka-0604.png'
    a.click()
  }
  yes.onclick = async () => {
    if (info) {
      dialog.close()
      goHome()
      game.bot = true
      game.start()
      game.practice = true
    } else if (join) {
      if (loaded) {
        game.echo = null
        dialog.close()
        drawUi()
        return
      }
      if (!open(input.value.trim())) {
        result.textContent = l.invalid
        input.focus()
      }
    } else {
      if (sheet && (await shareLink(style(), l.shareText, link))) return
      input.focus()
      input.select()
      try {
        await navigator.clipboard.writeText(input.value)
        result.textContent = link ? l.copiedLink : l.copied
      } catch {
        result.textContent = l.copyError
      }
    }
  }
  input.onkeydown = (e) => {
    if (e.key === 'Enter' && join && !loaded) {
      e.preventDefault()
      e.stopPropagation()
      yes.click()
    }
  }
  no.onclick = () => dialog.close()
  dialog.showModal()
  if (!input.hidden) {
    input.focus()
    input.select()
  }
  if (dropped) void receive(dropped)
}
function activate(id: string) {
  if (blocked || dialog.open || islands.paused) return
  if (!(id === 'sound' && hud.sound)) void piano.arm()
  if (islands.active && id !== 'sound' && id !== 'lang') {
    islands.action(id)
    if (!islands.active) render()
    return
  }
  switch (id) {
    case 'charm':
    case 'island':
      enterIsland(undefined, id === 'charm')
      return
    case 'sound':
      hud.sound = !hud.sound
      piano.muted = !hud.sound || quiet
      if (!quiet) save('mute', hud.sound ? 'no' : 'yes')
      if (!hud.sound) piano.quiet()
      else void piano.arm()
      break
    case 'lang':
      hud.lang = hud.lang === 'en' ? 'ru' : 'en'
      document.documentElement.lang = hud.lang
      document.title = style() + ' · ' + hud.words.brand
      if (!review) save('lang', hud.lang)
      islands.relabel()
      break
    case 'start':
    case 'again':
      islands.clearPrize()
      game.bot = false
      controls = true
      game.start()
      game.practice = review
      break
    case 'manual':
      game.bot = false
      game.practice = true
      controls = true
      break
    case 'pick0':
    case 'pick1':
      if (!game.paused && game.phase === 'choose') {
        game.bot = false
        game.pick(Number(id.at(-1)))
      }
      break
    case 'pause':
      pause(true)
      break
    case 'resume':
      pause(false)
      break
    case 'home':
      goHome()
      break
    case 'restart':
      game.bot = false
      game.retry()
      pause(false)
      break
    case 'speed':
      game.relaxed = !game.relaxed
      if (!review) save('pace', game.relaxed ? 'slow' : 'normal')
      break
    case 'info':
    case 'join':
    case 'code':
      openPaper(id)
      break
  }
  drawUi()
}
hud.click = activate
function direction() {
  game.direction =
    Number(held.has('ArrowRight') || held.has('KeyD')) - Number(held.has('ArrowLeft') || held.has('KeyA'))
}
function controlsOn() {
  addEventListener('dragover', (e) => {
    if (e.dataTransfer?.types.includes('Files')) e.preventDefault()
  })
  addEventListener('drop', (e) => {
    if (!e.dataTransfer?.types.includes('Files')) return
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (!file || dialog.open) return
    if (islands.active) {
      islands.drop(file)
      return
    }
    if (game.phase === 'home') {
      if (file.name.toLowerCase().endsWith('.json')) {
        enterIsland()
        islands.drop(file)
      } else openPaper('join', file)
    }
  })
  addEventListener('keydown', (e) => {
    if (dialog.open || blocked || e.altKey || e.ctrlKey || e.metaKey) return
    if (islands.active) {
      islands.keyboard(e)
      return
    }
    const key = e.code
    if ((key === 'Enter' || key === 'Space') && e.target instanceof HTMLButtonElement) return
    if (
      ![
        'ArrowLeft',
        'KeyA',
        'ArrowRight',
        'KeyD',
        'Space',
        'Enter',
        'Escape',
        'KeyP',
        'Digit1',
        'Digit2',
        'KeyM',
      ].includes(key)
    )
      return
    e.preventDefault()
    if (key === 'KeyM' && !e.repeat && !game.paused) {
      activate('sound')
      return
    }
    if ((key === 'Escape' || key === 'KeyP') && !e.repeat) {
      if (game.phase === 'end') goHome()
      else if (game.phase !== 'home') activate(game.paused ? 'resume' : 'pause')
      return
    }
    if (key === 'Space' || key === 'Enter') {
      if (e.repeat) return
      if (game.paused) activate('resume')
      else if (game.phase === 'end') activate('island')
      else if (game.phase === 'home') activate('start')
      else if (game.phase === 'choose') activate('pick' + Math.max(0, hud.keyChoice))
      return
    }
    if (game.paused) return
    if (key.startsWith('Digit')) {
      if (!e.repeat && game.phase === 'choose') activate(key === 'Digit1' ? 'pick0' : 'pick1')
      return
    }
    held.add(key)
    direction()
    if (game.phase === 'fly' && !e.repeat)
      game.target = clamp(game.target + game.direction * 0.39, -LIMIT, LIMIT)
    if (game.direction && game.phase === 'choose') hud.keyChoice = game.direction < 0 ? 0 : 1
  })
  addEventListener('keyup', (e) => {
    if (islands.active) {
      islands.keyboard(e)
      return
    }
    held.delete(e.code)
    direction()
  })
  const steer = () => game.phase === 'fly' && !game.paused && !dialog.open && !game.bot
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || drag || game.paused || dialog.open || blocked || islands.active) return
    controls = true
    if (game.phase === 'fly' || game.phase === 'cast') {
      drag = { id: e.pointerId, x: e.clientX, base: game.target }
      canvas.setPointerCapture(e.pointerId)
      if (e.pointerType === 'mouse' && steer()) game.target = clamp(cursor * LIMIT * 1.39, -LIMIT, LIMIT)
    }
  })
  addEventListener('pointermove', (e) => {
    if (islands.active) return
    cursor = normalise(e.clientX)
    if (!steer()) return
    if (e.pointerType === 'mouse') {
      controls = true
      game.target = clamp(cursor * LIMIT * 1.39, -LIMIT, LIMIT)
    } else if (drag && drag.id === e.pointerId) {
      game.target = clamp(drag.base + ((e.clientX - drag.x) * 9.5) / hud.w, -LIMIT, LIMIT)
      if (Math.abs(game.target) === LIMIT) {
        drag.x = e.clientX
        drag.base = game.target
      }
    }
  })
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(event, (e) => {
      if (drag?.id === (e as PointerEvent).pointerId) drag = null
    })
  }
  addEventListener('blur', () => {
    resetKeys()
    if (islands.active) islands.blur(review)
    if (!review && !game.bot && game.phase !== 'home' && game.phase !== 'end') pause(true)
    piano.quiet()
  })
  addEventListener('focus', () => {
    if (!game.paused && controls && !islands.paused && !dialog.open) void piano.arm()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (islands.active) islands.blur(review)
      piano.quiet()
      if (!review && game.phase !== 'home' && game.phase !== 'end') pause(true)
    }
    visible = !document.hidden
    prev = performance.now()
  })
  addEventListener('resize', () => {
    resize()
    render()
  })
  // Pasting a friend's link into the same tab changes only the hash.
  addEventListener('hashchange', () => {
    if (openCode(findCode(location.hash))) location.reload()
  })
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    if (islands.active) islands.blur(false)
    else pause(true)
    blocked = true
    loader.hidden = false
  })
  canvas.addEventListener('webglcontextrestored', () => {
    blocked = false
    resize()
    render()
    loader.hidden = true
  })
}
function scene() {
  if (journey?.index !== game.world) {
    journey?.dispose()
    journey = new Journey(game.world)
  }
  return journey
}
const worldPhase = () => !['home', 'dive', 'return', 'end'].includes(game.phase)
game.onEvent = (ev) => {
  if (ev === 'choose') {
    hud.keyChoice = -1
    resetKeys()
    announce.textContent = chapters[game.world][hud.lang].slice(0, 2).join('. ')
    piano.reset()
  }
  if (ev === 'fly') announce.textContent = hud.words.steer
  if (ev === 'reply') {
    hud.sixth = -1
    announce.textContent = hud.words.ending.join(' ') + ' ' + hud.words.question
    if (!game.bot && !game.practice && game.total > hud.best) {
      hud.best = game.total
      save('best', String(hud.best))
    }
  }
  piano.event(ev, game)
}
function drawUi() {
  if (islands.active) {
    islands.draw()
    return
  }
  hud.render(game, journey?.view ?? [])
}
function render() {
  if (islands.active) {
    islands.draw()
    return
  }
  const cam = glass.camera
  if (worldPhase()) {
    const level = scene()
    const over = hud.hover.startsWith('pick') ? Number(hud.hover.slice(-1)) : hud.keyChoice
    level.pose(game, cam, mouse, over)
    const fade =
      game.phase === 'cross'
        ? smooth((game.clock - 0.58) / 0.56)
        : game.phase === 'choose'
          ? smooth(game.clock / 0.52) - 1
          : 0
    glass.draw(level.scene, fade, veils[game.world + Number(game.phase === 'cross')])
  } else {
    const fade =
      game.phase === 'dive'
        ? smooth((game.clock - 0.66) / 0.37)
        : game.phase === 'return'
          ? smooth(game.clock / 0.65) - 1
          : 0
    room.pose(game, cam, mouse)
    islands.desk()
    glass.draw(room.scene, fade, veils[game.phase === 'dive' ? 0 : 5])
  }
  drawUi()
}
function frame(now: number) {
  const dt = Math.min(0.075, Math.max(0, (now - prev) / 1000))
  prev = now
  if (!blocked && visible && !dialog.open && !islands.paused) {
    if (!game.paused) {
      acc += dt
      while (acc >= STEP) {
        if (islands.active) islands.step()
        else game.step()
        ticks++
        acc -= STEP
      }
      mouse += (cursor - mouse) * (1 - Math.exp(-6.4 * dt))
      if (islands.active) islands.updateMusic()
      else piano.music(game)
      render()
      count++
      if (now - started > 1100) {
        frameRate = Math.round((count * 1000) / (now - started))
        started = now
        count = 0
        if (!review && quality.sample(frameRate)) resize()
      }
    } else drawUi()
  }
  request = requestAnimationFrame(frame)
}
function state() {
  return {
    phase: islands.active ? islands.phase : game.phase,
    storyPhase: game.phase,
    chapter: islands.active ? 6 : game.world + 1,
    stars: hud.sixth,
    world: game.world + 1,
    t: game.time,
    seconds: game.clock,
    x: game.x,
    d: game.distance,
    target: game.target,
    score: game.total,
    perfect: game.perfect,
    chain: game.chain,
    paused: game.paused,
    slow: game.relaxed,
    choices: game.trips.map((t) => t.pick),
    echo: !!game.echo,
    matches: game.matches,
    lang: hud.lang,
    muted: piano.muted,
    code: game.phase === 'end' ? encode(game.trips) : '',
    auto: game.bot,
    stageRings: game.results,
    practice: game.practice,
  }
}
function seek(seconds: number) {
  const target = Math.round(clamp(seconds, 0, 240) / STEP)
  if (ticks > target) throw Error('Review frames must run forward')
  while (ticks < target) {
    if (islands.active) islands.step()
    else game.step()
    ticks++
  }
  render()
}
async function init() {
  glass = new Glass(canvas)
  room = new Room()
  islands = new Islands(glass, hud, piano, game, room, resetClock, resize)
  resize()
  await Promise.all([
    document.fonts.load('italic 600 40px Story', 'AЯ'),
    document.fonts.load('500 22px Round', 'AЯ'),
  ])
  if (param.has('stage')) {
    const w = Math.floor(clamp(num('stage', 1), 1, 5)) - 1
    game.practice = true
    game.trips = Array.from({ length: w }, () => ({ pick: 0, trace: Array(24).fill(0) }))
    game.choose(w)
    game.clock = 0.51
  }
  if (scripted) {
    game.bot = true
    seek(num('frame', 0))
  } else render()
  controlsOn()
  const visit = inside ? await meet() : null
  if (visit) {
    if (visit.quiet) {
      hud.sound = false
      piano.muted = true
    }
    if (visit.mine) islands.welcome(visit.mine, visit.theirs)
    if (!visit.mine || (visit.pair && !visit.theirs)) tell('empty')
  }
  const invite = openCode(sent)
  if (game.phase === 'home' && !game.echo && (invite || param.has('island')))
    enterIsland(invite ?? undefined)
  Object.assign(window, {
    __island: () => (islands.active ? islands.state() : null),
    __game: state,
    __buttons: () => hud.buttons,
    __perf: () => ({
      ...glass.stats,
      frameRate,
      scale: quality.scale,
      ticks,
      geometries: glass.renderer.info.memory.geometries,
      programs: glass.renderer.info.programs?.length,
    }),
  })
  if (scripted) {
    const capture = document.createElement('canvas')
    capture.width = canvas.width
    capture.height = canvas.height
    const c = capture.getContext('2d')!
    Object.assign(window, {
      __score: async (length: number, code = '', at = 0, film = false) => {
        const entry = openCode(code)?.session
        const w = entry?.world
        const pcm = await demoScore(
          length,
          w ? { world: w, at, flight: begin(w, true), duet: !!entry?.trail } : undefined,
          game.demoRoute,
          film,
        )
        Object.assign(window, { __pcm: pcm })
        return true
      },
      __card: card,
      __islandCard: () => (islands.active ? islands.picture() : null),
      __pilot: () => {
        if (islands.active && !islands.ride) islands.play(true)
      },
      __seek: seek,
      __frame: (seconds: number, clean = false, quality = 0.91) => {
        seek(seconds)
        c.drawImage(canvas, 0, 0)
        if (!clean) c.drawImage(hud.canvas, 0, 0, capture.width, capture.height)
        return capture.toDataURL('image/jpeg', quality)
      },
    })
  }
  loader.hidden = true
  document.body.dataset.ready = '1'
  if (inside) tell('shown')
  if (!scripted) {
    started = prev = performance.now()
    request = requestAnimationFrame(frame)
  }
}
addEventListener('pagehide', () => {
  cancelAnimationFrame(request)
  piano.quiet()
})
addEventListener('pageshow', (e) => {
  if (e.persisted && !scripted) {
    prev = performance.now()
    request = requestAnimationFrame(frame)
  }
})
init().catch((e) => {
  loader.textContent = hud.words.notouch
  if (inside) tell('failed')
  console.error(e)
})
