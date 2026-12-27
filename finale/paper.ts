import './paper.css'
import { record } from '../music/record'
import { readAnswers, readCard, SAMPLES, SKY, withTheme, worldCode, type Recipe } from '../worlds/recipe'
import { readImage } from '../worlds/print'
import { readCard as readJourney } from '../postcard'
import { openCode, pageCode } from './album'
import { sampleTitles } from './language'
import type { Islands } from './islands'
import { canShare, shareLink, threadLink } from '../link'

function make<K extends keyof HTMLElementTagNameMap>(parent: HTMLElement, k: K, text = '', id = '') {
  const x = document.createElement(k)
  if (text) x.textContent = text
  if (id) x.id = id
  parent.appendChild(x)
  return x
}
export async function readInvite(file: File) {
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 8000000) return null
  // The two printed formats have different aspect ratios and dot patterns.
  const world = await readImage(file).catch(() => null)
  return world ?? (await readJourney(file).catch(() => null))
}

export class Paper {
  dialog = make(document.body, 'dialog', '', 'folio')
  page = ''
  private serial = 0
  private track = ''
  private rendering = false
  private releaseTrack() {
    this.dialog.querySelector('audio')?.pause()
    if (this.track) URL.revokeObjectURL(this.track)
    this.track = ''
  }
  private buttons!: HTMLDivElement
  private notice!: HTMLOutputElement
  constructor(private app: Islands) {
    this.dialog.setAttribute('aria-labelledby', 'folioTitle')
    this.dialog.oncancel = (e) => {
      e.preventDefault()
      this.close()
    }
    this.dialog.onclick = (e) => {
      if (e.target !== this.dialog) return
      const b = this.dialog.getBoundingClientRect()
      if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) this.close()
    }
  }
  get open() {
    return this.dialog.open
  }
  get l() {
    return this.app.words
  }
  s(ru: string, en: string) {
    return this.l.s(ru, en)
  }
  close() {
    this.serial++
    this.page = ''
    this.releaseTrack()
    if (this.open) this.dialog.close()
    this.dialog.replaceChildren()
    this.app.thaw()
  }
  private begin(key: string, title: string, copy: string) {
    this.releaseTrack()
    if (this.open) this.dialog.close()
    this.app.freeze()
    this.serial++
    const d = this.dialog
    d.replaceChildren()
    this.page = key
    make(d, 'span', this.s('Изнанка   /   06:05', 'Iznanka   /   06:05')).className = 'over'
    make(d, 'h2', title, 'folioTitle')
    make(d, 'p', copy)
    this.notice = document.createElement('output')
    this.notice.setAttribute('role', 'status')
    this.buttons = document.createElement('div')
    this.buttons.className = 'actions'
    return d
  }
  private button(id: string, title: string, fn: () => void, primary = false) {
    const b = make(this.buttons, 'button', title, id)
    b.type = 'button'
    b.onclick = fn
    if (primary) b.className = 'main'
    return b
  }
  private show(extraClose = true) {
    if (extraClose)
      this.button('sheetClose', this.s('закрыть', 'Close'), () => this.close()).className = 'close'
    this.dialog.append(this.buttons, this.notice)
    this.dialog.showModal()
    this.dialog.scrollTop = 0
  }
  private field(root: HTMLElement, id: string, label: string, hint: string) {
    const node = make(root, 'label', label)
    const value = make(node, 'input', '', id)
    value.maxLength = 128
    value.autocomplete = 'off'
    value.spellcheck = false
    value.placeholder = hint
    return value
  }
  private picker(d: HTMLElement, mode: 'card' | 'invite', primary = false) {
    const file = make(d, 'input', '', 'islandFile')
    file.type = 'file'
    file.hidden = true
    file.accept = mode === 'card' ? 'application/json,.json' : 'image/png,image/webp,image/jpeg'
    file.onchange = () => {
      if (file.files?.[0]) void this.load(file.files[0], mode)
    }
    this.button(
      'chooseFile',
      mode === 'card' ? this.s('свой JSON', 'Load JSON') : this.s('выбрать картинку', 'Open picture'),
      () => {
        file.value = ''
        file.click()
      },
      primary,
    )
  }
  async load(file: File, mode: 'card' | 'invite') {
    const request = ++this.serial
    const valid = () => this.serial === request && this.open
    try {
      if (mode === 'card') {
        if (file.size > 131072) {
          this.notice.textContent = this.s(
            'нужна одна анкета до 128 КБ.',
            'Choose a single profile up to 128 KB.',
          )
          return
        }
        const reading = readCard(JSON.parse(await file.text()))
        if (!valid()) return
        if (!reading) {
          this.notice.textContent = this.s(
            'не нашёл знакомых тем. попробуй вписать интересы.',
            'No matching themes yet. Try entering interests.',
          )
          return
        }
        this.close()
        this.app.album.answer(reading)
        this.app.refresh()
      } else {
        const code = await readInvite(file)
        if (!valid()) return
        if (code) this.visit(code)
        else
          this.notice.textContent = this.s(
            'не читаю узор. выбери исходную картинку или введи код.',
            'Try the original picture or the code printed on it.',
          )
      }
    } catch {
      if (valid())
        this.notice.textContent = this.s(
          'не получилось прочесть файл. проверь формат.',
          'Could not read this file. Check its format.',
        )
    }
  }
  private visit(raw: string) {
    const page = openCode(raw)
    if (!page) {
      this.notice.textContent = this.s(
        'нужна целая ссылка или код W2 либо H1.',
        'Paste the whole link, or a complete W2 or H1 code.',
      )
      return
    }
    this.close()
    this.app.visit(page)
  }
  invite(file?: File) {
    const root = this.begin(
      'invite',
      this.s('в гости к другу', 'Visit a friend'),
      this.s(
        'перетащи открытку сюда или вставь ссылку или код под узором. если друг уже летал, за ним останется голубая нить.',
        'Open a postcard or paste a link or the code printed below its dots. A blue thread marks a friend’s island flight.',
      ),
    )
    const value = this.field(root, 'ticketCode', this.s('ссылка или код', 'Link or code'), 'W2…  /  H1…')
    value.maxLength = 2000
    value.onkeydown = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault()
        e.stopPropagation()
        this.visit(value.value)
      }
    }
    this.picker(root, 'invite', true)
    this.button('openText', this.s('открыть', 'Open'), () => this.visit(value.value))
    if (this.app.album.guest)
      this.button('lastFriend', this.s('последний гость', 'Last visitor'), () => {
        this.close()
        this.app.album.page = this.app.album.guest!
        this.app.refresh()
      })
    this.button('tryFriend', this.s('пример с нитью', 'Try an example'), () => {
      this.close()
      this.app.tryGuest()
    })
    this.show()
    if (file) void this.load(file, 'invite')
  }
  profile(file?: File) {
    const a = this.app.album
    const d = this.begin(
      'profile',
      this.s('что ты любишь?', 'What do you love?'),
      this.s(
        'хватит двух увлечений. Хикари соберёт из них мир. ответы останутся на этом устройстве.',
        'A couple of interests are enough for Hikari to build an island. Your answers stay on this device.',
      ),
    )
    const f = make(d, 'form', '', 'answers')
    const interests = this.field(
      f,
      'interests',
      this.s('интересы через запятую', 'Interests, separated by commas'),
      this.s('книги, винил, море', 'books, vinyl, sea'),
    )
    const more = make(f, 'details', '', 'favourites')
    make(more, 'summary', this.s('добавить любимые вещи', 'Add a few favourites'))
    const grid = make(more, 'fieldset')
    grid.className = 'grid'
    const books = this.field(
      grid,
      'books',
      this.s('книга', 'Book'),
      this.s('Старик и море', 'The Old Man and the Sea'),
    )
    const films = this.field(
      grid,
      'films',
      this.s('фильм или сериал', 'Film or series'),
      this.s('Ночной экспресс', 'Midnight Express'),
    )
    const games = this.field(grid, 'games', this.s('игра', 'Game'), this.s('игра про ферму', 'a farm game'))
    const artists = this.field(
      grid,
      'artists',
      this.s('музыка', 'Music'),
      this.s('ночной вальс', 'piano waltzes'),
    )
    f.onsubmit = (e) => {
      e.preventDefault()
      const r = readAnswers([interests, books, films, games, artists].map((x) => x.value))
      if (!r) {
        this.notice.textContent = this.s(
          'пока не узнал тему. попробуй «море, винил» или добавь любимую книгу.',
          'Try “sea, vinyl” or add a favourite book.',
        )
        return
      }
      this.close()
      a.answer(r)
      this.app.refresh()
    }
    this.button('makeWorld', this.s('создать мир', 'Make my island'), () => f.requestSubmit(), true)
    const submit = document.createElement('button')
    submit.type = 'submit'
    submit.hidden = true
    f.append(submit)
    this.picker(d, 'card')
    this.button('hand', this.s('собрать вручную', 'Choose details'), () => this.tune())
    if (a.story && a.story !== a.page)
      this.button('fromStory', this.s('из пяти находок', 'My five keepsakes'), () => {
        this.close()
        a.setHome(a.story!)
        this.app.refresh()
      })
    if (a.personal && a.personal !== a.page)
      this.button('fromLast', this.s('мой прошлый мир', 'Previous island'), () => {
        this.close()
        a.setHome(a.personal!)
        this.app.refresh()
      })
    this.show()
    if (file) void this.load(file, 'card')
  }
  tune(slot = -1) {
    const a = this.app.album
    let w: Recipe = { ...a.page.session.world }
    const d = this.begin(
      'tune',
      this.s('мастерская', 'Island workshop'),
      this.s(
        'поменяй темы местами. вместе с островом изменится маршрут.',
        'Swap the themes around. The flight follows your choices.',
      ),
    )
    const select = (id: string, label: string, options: readonly string[], key: number) => {
      const ctrl = make(make(d, 'label', label), 'select', '', id)
      for (const [i, v] of options.entries()) ctrl.add(new Option(v, String(i)))
      ctrl.value = String(key)
      return ctrl
    }
    const labels =
      this.l.lang === 'ru'
        ? ['на чём стоит остров', 'что в центре', 'кто летает вокруг']
        : ['Foundation', 'Landmark', 'In the air']
    const roles = labels.map((label, i) => select('motif' + i, label, this.l.themes, w.motifs[i]))
    for (const [i, c] of roles.entries())
      c.onchange = () => {
        w = withTheme(w, i, Number(c.value))
        roles.forEach((x, j) => (x.value = String(w.motifs[j])))
      }
    const pace = select('tempo', this.s('скорость полёта', 'Flight speed'), this.l.tempos, w.pace)
    pace.onchange = () => (w.pace = Number(pace.value))
    const swatches = make(d, 'div')
    swatches.className = 'choices'
    const paint = () =>
      Array.from(swatches.children).forEach((b, i) => b.setAttribute('aria-pressed', String(w.skin === i)))
    for (const [i, color] of SKY.entries()) {
      const b = make(swatches, 'button', '', 'sky' + i)
      b.style.backgroundColor = color
      b.title = this.l.colors[i]
      b.setAttribute('aria-label', b.title)
      b.onclick = () => {
        w.skin = i
        paint()
      }
    }
    paint()
    const apply = () => {
      this.close()
      if (worldCode(w) !== worldCode(a.page.session.world)) {
        a.edit(w)
        this.app.refresh()
      }
    }
    this.button('setTheme', this.s('готово', 'Apply'), apply, true)
    this.button('reroll', this.s('новый маршрут', 'New route'), () => {
      w.layout = (w.layout + 11) % 32
      apply()
    })
    this.show()
    if (slot >= 0) roles[slot]?.focus()
  }
  share() {
    const p = this.app.album.page
    const png = this.app.picture()
    const value = pageCode(p)
    const d = this.begin(
      'share',
      p.trace ? this.s('передай нить', 'Pass the thread') : this.s('твой остров', 'Your island'),
      p.trace
        ? this.s(
            'узор хранит мир и твой полёт. друг сможет лететь рядом.',
            'The dots hold the island and your flight. A friend can follow your trail.',
          )
        : this.s(
            'на открытке видны три темы и сам мир. полети, чтобы добавить свою нить.',
            'The picture shows the island and its themes. Fly to leave your thread.',
          ),
    )
    const image = make(d, 'img', '', 'islandPhoto')
    image.alt = this.l.name(p.session.world)
    image.src = png
    const input = this.field(d, 'ticketCode', this.s('код мира', 'Island code'), 'W2…')
    input.readOnly = true
    input.value = value
    this.button(
      'saveCard',
      this.s('скачать PNG', 'Save PNG'),
      () => {
        const link = document.createElement('a')
        link.href = png
        link.download = 'iznanka-' + value.slice(0, 8) + '.png'
        link.click()
      },
      true,
    )
    const music = this.button('makeTrack', this.s('музыка острова', 'Island music'), async () => {
      const serial = this.serial
      if (this.rendering) {
        this.notice.textContent = this.s(
          'Предыдущая запись ещё готовится. Попробуй через пару секунд.',
          'Another recording is finishing. Try again in a moment.',
        )
        return
      }
      this.rendering = true
      music.disabled = true
      music.textContent = this.s('записываю…', 'Recording…')
      try {
        const track = await record(p.session.world, p.kind === 'pair' || !!p.session.trail)
        if (!this.open || this.serial !== serial) return
        this.track = URL.createObjectURL(track)
        const link = make(this.buttons, 'a', this.s('скачать WAV', 'Save WAV'), 'saveTrack')
        link.href = this.track
        link.download = 'iznanka-' + worldCode(p.session.world) + '.wav'
        music.replaceWith(link)
        link.focus()
        if (!new URLSearchParams(location.search).has('mute')) {
          const audio = make(d, 'audio')
          audio.controls = true
          audio.preload = 'metadata'
          audio.src = this.track
        }
        this.notice.textContent = this.s(
          'Три темы острова звучат в первых трёх нотах.',
          'The first three notes come from your three themes.',
        )
      } catch {
        if (this.open && this.serial === serial) {
          music.disabled = false
          music.textContent = this.s('повторить запись', 'Retry recording')
          this.notice.textContent = this.s(
            'Браузеру не удалось записать музыку. Открытка доступна.',
            'The browser could not record this track. You can still save the picture.',
          )
        }
      } finally {
        this.rendering = false
      }
    })
    const link = threadLink(value)
    if (link)
      this.button(
        'passLink',
        canShare()
          ? this.s('отправить другу', 'Send to a friend')
          : this.s('скопировать ссылку', 'Copy link'),
        async () => {
          const text = this.s('загляни на мой остров.', 'Come and see my island.')
          if (canShare() && (await shareLink(this.l.name(p.session.world), text, link))) return
          try {
            await navigator.clipboard.writeText(link)
            this.notice.textContent = this.s('ссылка скопирована', 'Link copied')
          } catch {
            input.value = link
            input.focus()
            input.select()
            this.notice.textContent = this.s(
              'выдели и скопируй ссылку вручную',
              'Select the link to copy it manually',
            )
          }
        },
      )
    else
      this.button('copyCode', this.s('скопировать код', 'Copy code'), async () => {
        input.focus()
        input.select()
        try {
          await navigator.clipboard.writeText(value)
          this.notice.textContent = this.s('код скопирован', 'Code copied')
        } catch {
          this.notice.textContent = this.s(
            'выдели и скопируй код вручную',
            'Select the code to copy it manually',
          )
        }
      })
    this.show()
  }
  why() {
    const a = this.app.album,
      p = a.page,
      w = p.session.world
    const joined = p.kind === 'pair'
    const text =
      p.kind === 'sample'
        ? this.s(
            'это вымышленная анкета. в своей попробуй назвать пару любимых вещей.',
            'This is a fictional profile. Try entering two things you love.',
          )
        : p.items
          ? this.s(
              'Хикари забрал в дорогу пять вещей. из них сложились этот мир, небо и маршрут.',
              'Hikari brought back five keepsakes. They shape this island, its sky and its flight.',
            )
          : joined
            ? this.s(
                'взяли по детали из двух миров. когда есть общая тема, ищи её в небе.',
                'Each island lends a detail. Look up to spot what you share.',
              )
            : p.kind === 'visitor'
              ? this.s(
                  'на картинке есть остров и три темы. нажми «наш остров», чтобы соединить их со своими.',
                  'The picture carries three themes. Choose “Our island” to mix them with yours.',
                )
              : this.s(
                  'Хикари ищет знакомые слова, учитывает разделы избранного и дополняет пейзаж. любую деталь можно заменить.',
                  'Hikari looks for familiar words and categories, then fills in missing details. You can replace any theme.',
                )
    const root = this.begin('why', this.s('из чего этот мир?', 'Inside this island'), text)
    const dl = make(root, 'dl')
    const row = (a: string, b: string) => {
      make(dl, 'dt', a)
      make(dl, 'dd', b)
    }
    this.l.roles(w).forEach((r, i) => row(this.l.themes[w.motifs[i]] + ' · ' + r, this.l.reason(p, i)))
    row(
      this.s('музыка', 'Music'),
      this.s(
        'Три темы задают первые три ноты. Цвет меняет тональность. Запись можно забрать вместе с открыткой.',
        'The first three notes follow the three themes. Colour sets the key. Save the music from the postcard.',
      ),
    )
    if (p.items) row(this.s('находки', 'Keepsakes'), p.items.map((i) => this.l.item(i)).join('  ·  '))
    if (p.kind === 'sample')
      row(
        this.s('в избранном', 'Favourites'),
        this.l.lang === 'en'
          ? sampleTitles[p.sample!]
          : Object.values(SAMPLES[p.sample!].taste)
              .flatMap((xs) =>
                (xs as unknown[]).map((x) =>
                  typeof x === 'object' && x ? '«' + (x as { n: string }).n + '»' : '',
                ),
              )
              .filter(Boolean)
              .join(', '),
      )
    const named = this.l.things(p.things)
    if (named.length && p.kind !== 'sample')
      row(
        this.s('вещи вокруг острова', 'Things around the island'),
        named
          .slice(0, 12)
          .map((t) => '«' + t.text + '»')
          .join(', '),
      )
    const both = named.filter((t) => t.shared)
    if (both.length)
      row(this.s('любите оба', 'You both love'), both.map((t) => '«' + t.text + '»').join(', '))
    if (joined && a.common.length)
      row(this.s('совпало', 'In common'), a.common.map((i) => this.l.themes[i]).join('  ·  '))
    this.button('tune', this.s('мастерская', 'Workshop'), () => this.tune(), true)
    this.button('watch', this.s('показать полёт', 'Watch a flight'), () => {
      this.close()
      this.app.play(true)
    })
    this.button('gallery', this.s('примеры', 'Examples'), () => {
      this.close()
      this.app.browse(1)
    })
    this.show()
  }
  pause() {
    if (!this.app.ride || this.open) return
    this.begin(
      'pause',
      this.s('передохнём', 'A little pause'),
      this.s(
        'веди Хикари пальцем, мышью или стрелками. пойманные кольца станут звёздами.',
        'Use one finger, the mouse or arrow keys. Every ring you catch becomes a star.',
      ),
    )
    this.button('keepGoing', this.s('продолжить', 'Resume'), () => this.close(), true)
    this.button('retry', this.s('сначала', 'Restart'), () => {
      this.close()
      this.app.play()
    })
    this.button('stopFlying', this.s('к острову', 'To my island'), () => {
      this.close()
      this.app.finish(false)
    })
    this.show(false)
  }
}
