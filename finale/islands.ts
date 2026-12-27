import { clamp, LIMIT, STEP, smooth, type Flight } from '../flight'
import { Room } from '../room'
import type { Glass } from '../glass'
import type { Hud } from '../hud'
import type { Piano } from '../piano'
import { Globe } from '../worlds/scene'
import { begin, Ride } from '../worlds/ride'
import { SAMPLES, worldCode } from '../worlds/recipe'
import { postcard } from '../worlds/print'
import { Album, example, fromStory, pageCode, type Page } from './album'
import { Departure, LIFT, Orbit } from './arrival'
import { erase, islandHud, flightHud } from './panel'
import { Words } from './language'
import { Paper } from './paper'
import { Charm } from './charm'
import { palettes } from '../worlds/miniatures'
import type { Reading, Recipe } from '../worlds/recipe'

const islandVeil = (w: Recipe) => {
  const { top, rim, spark } = palettes[w.skin]
  return [top, rim, spark] as const
}
type Contact = { id: number; x: number; y: number; yaw: number; pitch: number; base: number }

export class Islands {
  album = new Album()
  paper = new Paper(this)
  globe?: Globe
  ride?: Ride
  orbit?: Orbit
  gate?: Departure
  private charm?: Charm
  private recent?: Pick<Album, 'page' | 'own' | 'pair' | 'guest'>
  embedded = false
  age = 0
  time = 0
  reward = 1
  private lastStory?: Flight['trips']
  private hold = new Set<string>()
  private touch: Contact | null = null
  private clock = 0
  private reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  private canvas
  private live = document.getElementById('announce')!
  constructor(
    private glass: Glass,
    private hud: Hud,
    private music: Piano,
    private game: Flight,
    private room: Room,
    private reset: () => void,
    private resize: () => void,
  ) {
    this.canvas = glass.renderer.domElement
    this.pointers()
  }
  get active() {
    return this.globe !== undefined
  }
  get words() {
    return new Words(this.hud.lang)
  }
  get scoreWorld() {
    return this.album.page.session.world
  }
  get paused() {
    return this.paper.open
  }
  get phase() {
    return !this.active
      ? 'story'
      : this.paused
        ? this.paper.page
        : this.age < 0
          ? 'lift'
          : (this.ride?.game.phase ?? 'island')
  }
  get ready() {
    return this.active && !this.paused && this.age >= 0
  }
  state() {
    const p = this.album.page
    return {
      phase: this.phase,
      kind: p.kind,
      age: this.age,
      world: p.session.world,
      seed: worldCode(p.session.world),
      code: pageCode(p),
      title: this.words.name(p.session.world),
      home: pageCode(this.album.own),
      guest: !!p.session.trail,
      common: this.album.common,
      score: p.score ?? -1,
      hits: this.ride?.game.total,
      x: this.ride?.game.x,
      auto: this.ride?.game.bot,
      lang: this.hud.lang,
    }
  }
  private resetKeys() {
    this.touch = null
    this.hold.clear()
    if (this.ride) this.ride.game.direction = 0
    if (this.globe) this.globe.drag = false
  }
  freeze() {
    this.resetKeys()
    this.music.quiet()
  }
  thaw() {
    this.reset()
    if (!this.music.muted && !document.hidden && document.hasFocus()) void this.music.arm()
  }
  clearPrize() {
    this.charm?.free()
    this.charm = undefined
    this.recent = undefined
    this.hud.sixth = -1
  }
  desk(exportStory = false) {
    if (!this.charm) return
    if (this.game.phase !== 'end' || exportStory) this.charm.root.visible = false
    else this.charm.pose(this.glass.camera, this.game.time)
  }
  enter(guest?: Page, viaPrize = false) {
    if (this.charm) this.charm.root.visible = false
    if (viaPrize && this.recent) Object.assign(this.album, this.recent)
    const fromEnd = this.game.phase === 'end'
    const first = fromEnd && this.lastStory !== this.game.trips
    if (first) {
      this.album.arrive(this.game.trips)
      this.lastStory = this.game.trips
      this.clearPrize()
      const partner = this.game.echo
      if (partner) {
        const home = this.album.own
        this.album.visit({ ...fromStory(partner), kind: 'visitor' })
        this.album.page = home
      }
    }
    if (guest) this.album.visit(guest)
    const lift = first && !guest && !this.reduce
    if (lift) this.gate ??= new Departure(this.room)
    this.refresh(lift)
    this.music.event('reply', undefined, this.scoreWorld)
  }
  // The app already knows the taste, so the island opens without a form.
  welcome(mine: Reading, theirs: Reading | null) {
    this.embedded = true
    this.album.welcome(mine, theirs)
    this.refresh()
    this.music.event('reply', undefined, this.scoreWorld)
  }
  visit(p: Page) {
    this.album.visit(p)
    this.refresh()
  }
  tryGuest() {
    const sample = example(this.album.own.session.world.motifs[0] === 0 ? 1 : 0)
    const w = sample.session.world
    const g = begin(w, true)
    for (let i = 0; g.phase === 'fly' && i < 2400; i++) g.step()
    this.visit({ session: { world: w, trail: g.trip.trace.slice() }, kind: 'visitor' })
  }
  browse(direction: number) {
    const index =
      ((this.album.page.sample ?? (direction > 0 ? -1 : 0)) + direction + SAMPLES.length) % SAMPLES.length
    this.album.setHome(example(index))
    this.refresh()
  }
  refresh(lift = false) {
    this.resetKeys()
    this.gate?.hide()
    this.globe?.free()
    const p = this.album.page
    this.globe = new Globe(p.session.world, this.words.things(p.things))
    this.globe.still = this.reduce
    this.orbit = new Orbit(this.globe, p.kind === 'pair')
    this.canvas.style.cursor = 'grab'
    this.age = lift ? -LIFT : 0.485
    this.time = 0.59
    this.reward = 1
    this.hud.hover = ''
    this.music.reset()
    this.live.textContent = this.words.name(p.session.world) + '. ' + this.words.row(p)
    this.reset()
    this.draw()
  }
  relabel() {
    this.globe?.dress(this.words.things(this.album.page.things))
  }
  leave() {
    this.resetKeys()
    this.ride?.free()
    this.ride = undefined
    this.globe?.free()
    this.globe = undefined
    this.orbit = undefined
    this.gate?.hide()
    this.canvas.style.cursor = ''
    this.hud.hover = ''
    this.music.reset()
    if (this.game.phase === 'end' && this.recent) {
      this.charm?.free()
      const p = this.recent.page
      this.hud.sixth = p.score ?? 0
      this.charm = new Charm(this.room.scene, p.session.world, this.hud.sixth)
      this.charm.clock = this.game.time - (this.reduce ? 5 : 0)
    }
    this.live.textContent =
      this.game.phase === 'end' ? this.hud.words.question : this.hud.words.title.join(' ')
    this.reset()
  }
  play(auto = false) {
    if (!this.globe || this.paused) return
    this.resetKeys()
    this.gate?.hide()
    this.age = 1
    this.ride?.free()
    this.ride = new Ride(
      this.album.page.session,
      auto,
      this.words.things(this.album.page.things),
    )
    const g = this.ride.game
    if (this.album.page.kind === 'story' && this.game.relaxed) g.relaxed = true
    this.canvas.style.cursor = 'crosshair'
    this.music.reset()
    g.onEvent = (e) => this.music.event(e, g, this.scoreWorld)
    this.music.event('dive', g, this.scoreWorld)
    this.live.textContent = this.hud.words.steer
    this.reset()
    this.draw()
  }
  finish(save = true) {
    if (!this.ride) return
    this.resetKeys()
    const g = this.ride.game
    if (save) {
      this.album.finish(g.total, g.trip.trace)
      this.reward = 0
      this.age = 0
      if (this.game.phase === 'end') {
        const { page, own, pair, guest } = this.album
        this.recent = { page, own, pair, guest }
        this.hud.sixth = g.total
      }
      this.live.textContent = g.total + ' / 6'
    }
    this.ride.free()
    this.ride = undefined
    this.canvas.style.cursor = 'grab'
    this.draw()
  }
  step() {
    if (!this.active || this.paused) return
    this.age += STEP
    this.time += STEP
    this.reward += STEP
    if (this.age < 0) this.game.time += STEP
    if (this.ride) {
      const g = this.ride.game
      if (g.phase === 'cross' && g.clock > 0.96) {
        this.finish()
        return
      }
      g.step(STEP)
    }
  }
  draw() {
    if (!this.globe) return
    const gl = this.glass,
      c = gl.camera,
      h = this.hud
    if (this.age < 0 && this.gate) {
      const fade = this.gate.pose(this.game, c, LIFT + this.age)
      gl.draw(this.room.scene, fade, islandVeil(this.scoreWorld))
      erase(h)
      h.sync()
      return
    }
    this.gate?.hide()
    if (this.ride) {
      const g = this.ride.game
      this.ride.pose(c)
      gl.draw(
        this.ride.scene,
        g.phase === 'cross' ? smooth((g.clock - 0.25) / 0.65) : -smooth((0.46 - g.clock) / 0.46),
        islandVeil(this.scoreWorld),
      )
      flightHud(h, g, !!this.ride.ghost)
      return
    }
    const p = this.album.page
    const u = this.reduce ? 1 : smooth(this.age / 0.78)
    this.globe.musicClock = this.reduce ? 0 : (this.music.clock ?? Math.max(0, this.time - 0.59))
    this.globe.pose(c, this.time)
    const root = this.globe.art.root
    if (u < 1) {
      root.rotation.y += 1.1 * (1 - u)
      root.position.y -= 1.23 * (1 - u)
    }
    root.scale.setScalar(0.52 + u * 0.48)
    this.orbit?.pose(this.time, p.score ?? 0, this.reward)
    gl.draw(this.globe.scene, -(1 - smooth(this.age / 0.5)), islandVeil(p.session.world))
    islandHud(
      h,
      this.game,
      this.album,
      this.words,
      this.reduce ? 1 : smooth((this.age - 0.14) / 0.52),
      this.embedded,
      this.globe.near?.things,
    )
  }
  updateMusic() {
    this.music.music(
      this.ride?.game,
      this.scoreWorld,
      !!this.album.page.session.trail || this.album.page.kind === 'pair',
    )
  }
  picture() {
    const page = this.album.page
    try {
      this.globe!.art.root.scale.setScalar(1)
      this.orbit?.pose(0.549, page.score ?? 0, 1.25)
      return postcard(
        this.glass,
        this.globe!,
        page.session.world,
        page.trace,
        this.words.postcard(page.session.world, !!page.trace),
      )
    } finally {
      this.resize()
      this.draw()
    }
  }
  action(id: string) {
    if (!this.ready) return
    if (id === 'pause') {
      this.paper.pause()
      return
    }
    if (this.ride) return
    switch (id) {
      case 'room':
        this.leave()
        return
      case 'fly':
        this.play()
        return
      case 'why':
      case 'info':
        this.paper.why()
        return
      case 'send':
        this.paper.share()
        return
      case 'receive':
        this.paper.invite()
        return
      case 'edit':
        this.paper.profile()
        return
      case 'prev':
      case 'next':
        this.browse(id === 'prev' ? -1 : 1)
        return
      case 'mine':
        this.album.back()
        this.refresh()
        return
      case 'together':
        this.album.toggle()
        this.refresh()
        return
      case 'combine':
        if (this.album.pair) {
          this.album.page = this.album.pair
          this.refresh()
        }
        return
      case 'slot0':
      case 'slot1':
      case 'slot2':
        this.paper.tune(Number(id.at(-1)))
        return
    }
  }
  drop(file: File) {
    if (this.paper.page === 'invite' || this.paper.page === 'profile')
      void this.paper.load(file, this.paper.page === 'invite' ? 'invite' : 'card')
    else if (this.ready && !this.ride) {
      if (file.name.toLowerCase().endsWith('.json')) this.paper.profile(file)
      else this.paper.invite(file)
    }
  }
  blur(review: boolean) {
    this.resetKeys()
    if (!review && !this.ride?.game.bot) this.paper.pause()
  }
  keyboard(e: KeyboardEvent) {
    if (!this.ready || e.altKey || e.metaKey || e.ctrlKey) return
    const code = e.code
    const arrow = ['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(code)
    if (e.type === 'keyup') {
      this.hold.delete(code)
      this.direction()
      return
    }
    if (arrow) {
      e.preventDefault()
      if (this.ride) {
        this.hold.add(code)
        this.direction()
        const g = this.ride.game
        if (!e.repeat) g.target = clamp(g.target + g.direction * 0.37, -LIMIT, LIMIT)
      } else if (!e.repeat) this.browse(code === 'KeyA' || code === 'ArrowLeft' ? -1 : 1)
    } else if (code === 'Escape' || code === 'KeyP') {
      e.preventDefault()
      if (!e.repeat) {
        if (this.ride) this.paper.pause()
        else if (code === 'Escape') this.hud.click('room')
      }
    } else if (
      !e.repeat &&
      !this.ride &&
      (code === 'Enter' || code === 'Space') &&
      !(e.target instanceof HTMLButtonElement)
    ) {
      e.preventDefault()
      this.hud.click('fly')
    } else if (code === 'KeyM' && !e.repeat) this.hud.click('sound')
  }
  private direction() {
    if (this.ride)
      this.ride.game.direction =
        Number(this.hold.has('ArrowRight') || this.hold.has('KeyD')) -
        Number(this.hold.has('ArrowLeft') || this.hold.has('KeyA'))
  }
  private pointers() {
    const c = this.canvas
    c.addEventListener('pointerdown', (e) => {
      const globe = this.globe
      if (!globe || !this.ready || e.button !== 0 || this.touch) return
      c.setPointerCapture(e.pointerId)
      this.touch = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        yaw: globe.yaw,
        pitch: globe.pitch,
        base: this.ride?.game.target ?? 0,
      }
      globe.drag = true
      this.clock = performance.now()
      if (!this.ride) c.style.cursor = 'grabbing'
    })
    c.addEventListener('pointermove', (e) => {
      const k = this.touch
      if (!this.globe || !this.ready) return
      if (this.ride) {
        const g = this.ride.game
        if (e.pointerType === 'mouse')
          g.target = clamp((e.clientX / this.hud.w - 0.5) * 8.87, -LIMIT, LIMIT)
        else if (k?.id === e.pointerId)
          g.target = clamp(k.base + ((e.clientX - k.x) / this.hud.w) * 9.71, -LIMIT, LIMIT)
      } else if (k && k.id === e.pointerId) {
        this.globe.yaw = k.yaw + ((e.clientX - k.x) / this.hud.w) * 5.43
        this.globe.pitch = clamp(k.pitch + ((e.clientY - k.y) * 1.13) / this.hud.h, 0.061, 0.866)
      }
    })
    const release = (e: PointerEvent) => {
      if (!this.globe || !this.touch || this.touch.id !== e.pointerId) return
      if (!this.ride) {
        c.style.cursor = 'grab'
        const dx = e.clientX - this.touch.x,
          dy = e.clientY - this.touch.y
        if (
          e.type === 'pointerup' &&
          this.ready &&
          performance.now() - this.clock < 360 &&
          Math.hypot(dx, dy) < 7
        ) {
          const globe = this.globe
          const s = globe.touch(
            this.glass.camera,
            (e.clientX / this.hud.w) * 2 - 1,
            1 - (e.clientY / this.hud.h) * 2,
          )
          globe.near = globe.near ? null : s
          if (globe.near) {
            const t = globe.near.things
            this.live.textContent = this.words.thing(t[0]) + ': ' + t.map((x) => x.text).join(', ')
          }
          this.music.event('hit', undefined, this.scoreWorld)
        }
      }
      this.globe.drag = false
      this.touch = null
    }
    c.onpointerup = release
    c.onpointercancel = release
    c.onlostpointercapture = release
  }
}
