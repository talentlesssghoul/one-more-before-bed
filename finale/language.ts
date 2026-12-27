import { type Language, chapters } from '../story'
import {
  themes as ruThemes,
  englishThemes as enThemes,
  skins,
  moods,
  title,
  matter,
  landmarks,
  visitors,
  SAMPLES,
  type Recipe,
  type Thing,
} from '../worlds/recipe'
import { keepsakeMotif, type Page } from './album'
const english = {
  bases: [
    'a storybook',
    'a record',
    'a garden',
    'a moon',
    'a bridge',
    'a peak',
    'a film strip',
    'a console',
    'a reef',
  ],
  buildings: [
    'a library',
    'a gramophone',
    'a cherry tree',
    'an observatory',
    'a little train',
    'a cabin',
    'a projector',
    'an arcade cabinet',
    'a lighthouse',
  ],
  sky: [
    'books',
    'records',
    'daisies',
    'planets',
    'tickets',
    'lanterns',
    'photographs',
    'pixels',
    'goldfish',
  ],
  nouns: ['Library', 'Vinyl', 'Garden', 'Planet', 'Station', 'Summit', 'Cinema', 'Arcade', 'Lagoon'],
  endings: [
    'in the margins',
    'on side B',
    'in bloom',
    'in orbit',
    'by the tracks',
    'in the clouds',
    'on film',
    'on pause',
    'at high tide',
  ],
}
// Translations for the fictional, built-in sheets only. Personal titles never reach this view.
export const sampleTitles = [
  'Pride and Prejudice · Ocean Waves',
  'Night Sun · An Atlas of Stars',
  'Spring in the Garden · The Night Train',
  'Midnight Cinema · A Light in the Window · Ocean',
  'In the Mountains · The Cherry Orchard',
  'The Last Train · By the Sea · The Station',
  'The Old Man and the Sea · The Pacific · Night Express',
  'Deep Space · Silent Film · Arcade',
  'A Lunar Atlas · Starlight · In the Mountains · Ocean',
]
const translated = new Map(
  SAMPLES.flatMap((s, i) => {
    const names = Object.values(s.taste).flatMap((list) =>
      (list as readonly unknown[]).flatMap((x) => (typeof x === 'object' ? [(x as { n: string }).n] : [])),
    )
    const english = sampleTitles[i].split(' · ')
    return names.map((n, j) => [n, english[j]] as const)
  }),
)
const causes: Record<string, string> = {
  интересы: 'interests',
  музыка: 'music',
  книги: 'books',
  фильмы: 'films',
  манга: 'manga',
  мультфильмы: 'animation',
  аниме: 'anime',
  комиксы: 'comics',
  игры: 'games',
  'песня анкеты': 'profile song',
  стиль: 'style',
  оформление: 'profile colours',
  'добавили для композиции': 'added by Hikari',
}
export class Words {
  constructor(public lang: Language) {}
  s(ru: string, en: string) {
    return this.lang === 'ru' ? ru : en
  }
  get themes() {
    return this.lang === 'ru' ? ruThemes : enThemes
  }
  get colors() {
    return this.lang === 'ru' ? skins : ['blossom', 'midnight', 'lagoon', 'sunset', 'neon', 'snow']
  }
  get tempos() {
    return this.lang === 'ru' ? moods : ['gentle', 'steady', 'brisk']
  }
  name(w: Recipe) {
    const [a, b] = w.motifs
    return this.lang === 'ru' ? title(w) : english.nouns[a] + ' ' + english.endings[b]
  }
  things(list: Thing[] = []) {
    return this.lang === 'ru' ? list : list.map((t) => ({ ...t, text: translated.get(t.text) ?? t.text }))
  }
  thing(t: Thing) {
    const kind = {
      book: this.s('книга', 'book'),
      record: this.s('пластинка', 'record'),
      poster: this.s('афиша', 'poster'),
      arcade: this.s('игра', 'game'),
      song: this.s('песня анкеты', 'profile song'),
    }[t.kind]
    return t.shared ? this.s('у вас общее', 'you share this') : kind
  }
  item(i: number) {
    return chapters[i >> 1][this.lang][2 + (i % 2)]
  }
  reason(page: Page, i: number) {
    const k = page.session.world.motifs[i]
    const sources = page.items?.filter((n) => keepsakeMotif[n] === k).map((n) => this.item(n))
    if (sources?.length) return [...new Set(sources)].join(', ')
    const section = page.why?.[i]
    if (section)
      return this.lang === 'ru'
        ? section
        : section
            .split(', ')
            .map((k) => causes[k] ?? 'interests')
            .join(', ')
    if (page.kind === 'pair') return this.s('из ваших миров', 'from the two islands')
    if (page.kind === 'visitor') return this.s('из открытки', 'from the postcard')
    return this.s('твой выбор', 'your choice')
  }
  roles(w: Recipe) {
    const [a, b, c] = w.motifs
    return this.lang === 'ru'
      ? [matter[a], landmarks[b], visitors[c]]
      : [english.bases[a], english.buildings[b], english.sky[c]]
  }
  row(page: Page) {
    const w = page.session.world,
      [a, b, c] = w.motifs
    return this.s(matter[a] + ' ' + landmarks[b] + '. ' + visitors[c] + '.', this.roles(w).join('  ·  '))
  }
  tag(p: Page) {
    switch (p.kind) {
      case 'sample':
        return this.s('ПРИМЕР ', 'SAMPLE ') + ((p.sample ?? 0) + 1) + ' / 9'
      case 'story':
        return this.s('МИР ИЗ ПЯТИ НАХОДОК', 'FIVE KEEPSAKES')
      case 'visitor':
        return this.s('В ГОСТЯХ', 'A FRIEND’S ISLAND')
      case 'pair':
        return this.s('ВАШ ОБЩИЙ МИР', 'YOUR SHARED ISLAND')
      case 'form':
        return this.s('ИЗ ТВОЕЙ АНКЕТЫ', 'FROM YOUR PROFILE')
      default:
        return this.s('ТВОЙ МИР', 'YOUR ISLAND')
    }
  }
  postcard(w: Recipe, withTrail: boolean) {
    return {
      heading: this.s('ИЗНАНКА     /     МИРЫ', 'IZNANKA     /     ISLANDS'),
      name: this.name(w),
      details: w.motifs.map((i) => this.themes[i]).join('   ·   ') + '   /   ' + this.colors[w.skin],
      footer: withTrail
        ? this.s('открой мой мир и лети по голубой нити', 'Open my island and follow the blue thread')
        : this.s(
            'в игре открой эту картинку через «открыть нить»',
            'Choose “Open a thread” and select this picture',
          ),
    }
  }
}
