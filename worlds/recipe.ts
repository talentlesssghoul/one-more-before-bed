// An opt-in adapter. Only enum choices and small layout numbers may cross
// the boundary from a card to a scene. Ignore identity, URLs and free text.
export const themes = [
  'книги',
  'пластинки',
  'сад',
  'космос',
  'поезда',
  'горы',
  'кино',
  'игры',
  'море',
] as const
export const englishThemes = [
  'books',
  'vinyl',
  'gardens',
  'space',
  'trains',
  'mountains',
  'film',
  'games',
  'sea',
] as const
export const matter = [
  'на страницах',
  'на пластинке',
  'в саду',
  'на луне',
  'на мосту',
  'на вершине',
  'на плёнке',
  'на приставке',
  'на рифе',
]
export const landmarks = [
  'выросла библиотека',
  'играет граммофон',
  'цветёт вишня',
  'открылась обсерватория',
  'идёт электричка',
  'стоит домик',
  'крутится кино',
  'мигает автомат',
  'горит маяк',
]
export const visitors = [
  'кружат книги',
  'кружатся пластинки',
  'летят ромашки',
  'плывут планеты',
  'мелькают билеты',
  'летят фонари',
  'летают снимки',
  'сыплются пиксели',
  'плывут рыбки',
]
const nouns = [
  'библиотека',
  'пластинка',
  'сад',
  'планета',
  'станция',
  'перевал',
  'кинозал',
  'аркада',
  'лагуна',
]
const endings = [
  'на полях',
  'на стороне Б',
  'в цвету',
  'на орбите',
  'у платформы',
  'в облаках',
  'на плёнке',
  'на паузе',
  'приливов',
]
export const skins = ['вишня', 'полночь', 'бирюза', 'сумерки', 'неон', 'снег']
export const moods = ['тихо', 'в такт', 'быстрее']
export type Triad = [number, number, number]
export type Recipe = { motifs: Triad; skin: number; layout: number; pace: number }
export type Shared = { world: Recipe; trail?: number[] }
export const title = (w: Recipe) => nouns[w.motifs[0]] + ' ' + endings[w.motifs[1]]
export const SKY = ['#fc8966', '#c58ef9', '#49ebdf', '#ffae62', '#fe64ba', '#8cd6ff']
export const SAMPLES = [
  {
    tags: ['books', 'vinyl', 'shoegaze'],
    skin: 'ukiyo',
    taste: {
      books: [{ n: 'Гордость и предубеждение' }],
      artists: [{ n: 'Морской прибой' }],
      style: ['vintage'],
    },
  },
  {
    tags: ['vinyl', 'hike', 'band'],
    skin: 'nightbook',
    taste: { artists: [{ n: 'Ночное солнце' }], books: [{ n: 'Атлас звёзд' }] },
  },
  {
    tags: ['park', 'filmcam', 'art'],
    skin: 'chocolace',
    taste: { films: [{ n: 'Весна в саду' }], books: [{ n: 'Ночной поезд' }] },
  },
  {
    tags: ['cyber', 'gamer', 'rave', 'filmcam'],
    skin: 'netrun',
    taste: { films: [{ n: 'Ночной кинозал' }, { n: 'Свет в окне' }], books: [{ n: 'Океан' }] },
  },
  {
    tags: ['snow', 'hike', 'filmcam', 'park'],
    skin: 'paper',
    taste: { books: [{ n: 'В горах' }], films: [{ n: 'Вишнёвый сад' }] },
  },
  {
    tags: ['shoegaze', 'urbex'],
    skin: 'express',
    taste: { films: [{ n: 'Последний поезд' }, { n: 'На краю моря' }], artists: [{ n: 'Вокзал' }] },
  },
  {
    tags: ['books', 'urbex', 'sea'],
    skin: 'ukiyo',
    taste: { books: [{ n: 'Старик и море' }, { n: 'Тихий океан' }], films: [{ n: 'Ночной экспресс' }] },
  },
  {
    tags: ['techno', 'cyber', 'gamer', 'filmcam'],
    skin: 'netrun',
    taste: { films: [{ n: 'Большой космос' }, { n: 'Немое кино' }], games: [{ n: 'Аркада' }] },
  },
  {
    tags: ['hike', 'climb', 'space'],
    skin: 'kosmo',
    taste: {
      books: [{ n: 'Лунный атлас' }, { n: 'Звездный свет' }, { n: 'В горах' }],
      films: [{ n: 'Океан' }],
    },
  },
] as const

const tags = [
  'books darkacad fanfic textrp archive thrift manga museum roleplay bl minimal',
  'vinyl punk metal postpunk rock shoegaze grunge jrock band kpop indie emo goth rap dj rave techno phonk hyperpop visualkei opium hardcore musical dance bar squat alt mallgoth indiesleaze',
  'park artlove boho art hippie diy beads knit lace kawaii yoga pilates craft flower plants tattoo furry gyaru drainkawaii creepycute',
  'space cosmos astronomy stars witch witchy tarot newromantic larp 3d allblack',
  'rail trains travel urbex autoquest drift skate bike run western vintage downtown oversize',
  'hike climb snow mountain mountains ski gym archery airsoft fight military',
  'film filmcam cinema anime cosplay theatre animation voice dorama lakorn horror truecrime ghoul',
  'gamer mobilegame arcade cyber y2k boardgames dnd code techwear y2kgrunge game games',
  'sea ocean swimming swim fishing diving fish water',
].map((x) => x.split(' '))
const skinGroups = [
  'chocolace higanbana scrapbook toploader meadow pink spring maid needy bigtop',
  'nightbook kosmo arcana darkhour vitrazh navy witch grimoire kosuha chelka sklep bankai',
  'teal aquarium sea ice blue mint ukiyo asya vk y2k benzin',
  'express diary film stairwell casefile episode beige sepia talentless cassette bounty nindo bestiary',
  'netrun tvmidnight liquidchrome callingcard savegame setlist neon vhs wired streetart telek',
  'snow winter paper minimal inkspiral light blessed notebook xerox negative manga flashsheet',
].map((x) => x.split(' '))
const skinMotifs: Record<string, number> = {
  nightbook: 0,
  fichead: 0,
  inkspiral: 0,
  chocolace: 2,
  meadow: 2,
  higanbana: 2,
  kosmo: 3,
  arcana: 3,
  express: 4,
  episode: 6,
  tvmidnight: 6,
  setlist: 1,
  cassette: 1,
  chelka: 1,
  kosuha: 1,
  notebook: 0,
  grimoire: 0,
  manga: 0,
  bestiary: 0,
  bankai: 3,
  streetart: 4,
  nindo: 5,
  bounty: 4,
  vhs: 6,
  negative: 6,
  telek: 6,
  wired: 7,
  needy: 7,
  netrun: 7,
  savegame: 7,
}
const words = [
  /книг|библиоте|роман|томик|литератур|остен|джейн|достоев|аустен|austen|library|book|novel|page|poetry|pride and prejudice|house of leaves|гордость и предубеждение|дом листьев/,
  /пластин|песн|музык|роял|винил|пиани|гитар|оркестр|вальс|piano|vinyl|song|rock|music|guitar|records?\b|shoegaze/,
  /клубни|цвет[оыау]|сад|весн|яблон|лес[ау ]|лес$|рисова|рисую|скетч|живопис|акварел|бисер|вязани|садовод|цветы|растен|ферм|деревн|парк|garden|forest|flower|tree|berry|stardew|plant|bloom|farm/,
  /орбит|астрон|планет|галак|звезд|косм|лун|ракет|солярис|звёзд|space|saturn|orbit|star |interstellar|planet|moon|outer wilds|solar|cosmo/,
  /поезд|экспресс|метро|железн|вагон|станци|платформ|шпал|дорог|rail|train|express|metro|travel|пять сантиметров/,
  /гор[ауы]|горах|вершин|лыж|снег|снеж|ледник|поход|алтай|гимала|альп|everest|mountain|winter|snow|climb|hike|peak|alpine/,
  /фильм|камер|кино|пленк|фотог|проектор|режиссер|фото|cinema|camera|films?|photo|movie/,
  /пиксел|игр[аыоу]|аркад|кибер|неон|retro|neon|arcade|pixel|game|cyber/,
  /рыб|океан|мор[еясю]|корал|прибо|волн|аквари|вод[аоы]|дайв|подвод|маяк|лагун|река|озер|water|sea\b|ocean|fish|blue|aqua|subnautica|tide|wave|lake/,
]
const byField: Record<string, number> = {
  books: 0,
  comics: 0,
  manga: 0,
  artists: 1,
  films: 6,
  anime: 6,
  games: 7,
  toons: 6,
}
const presets = [3, 8, 6, 4, 7, 5]
function items(x: unknown) {
  return Array.isArray(x) ? x.slice(0, 24) : []
}
function obj(x: unknown): Record<string, unknown> {
  if (!x || typeof x !== 'object' || Array.isArray(x)) return {}
  return x as Record<string, unknown>
}
function clean(x: unknown) {
  return typeof x === 'string' ? x.slice(0, 128).trim().toLowerCase().replaceAll('ё', 'е') : ''
}
export type Reading = { world: Recipe; why: string[]; things: Thing[] }
// Named favourites stand on the island as objects. They live only in memory:
// never put a title in a code, a postcard, a link or storage.
export type ThingKind = 'book' | 'record' | 'poster' | 'arcade' | 'song'
export type Thing = { kind: ThingKind; text: string; by?: string; shared?: boolean }
const objects: Record<string, ThingKind> = {
  books: 'book',
  comics: 'book',
  manga: 'book',
  artists: 'record',
  films: 'poster',
  anime: 'poster',
  toons: 'poster',
  games: 'arcade',
}
export function label(x: unknown) {
  if (typeof x !== 'string') return ''
  const s = x
    .slice(0, 128)
    .replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}\s]+/gu, ' ')
    .trim()
  if (/:\/\/|www\.|^@|\+?\d[\d ()-]{8,}/i.test(s)) return ''
  const letters = [...s]
  return letters.length > 48 ? letters.slice(0, 47).join('').trimEnd() + '…' : s
}
const same = (t: Thing) => t.kind + clean(t.text)
// Both people's things for the shared island. What they have in common comes first.
export function gather(mine: Thing[] = [], theirs: Thing[] = []): Thing[] {
  const other = new Set(theirs.map(same)),
    common = new Set(mine.map(same).filter((k) => other.has(k)))
  const left = mine.filter((t) => !common.has(same(t))),
    right = theirs.filter((t) => !common.has(same(t)))
  const all: Thing[] = mine
    .filter((t) => common.has(same(t)))
    .map((t) => ({ ...t, shared: true }))
  for (let i = 0; i < Math.max(left.length, right.length); i++)
    for (const t of [left[i], right[i]]) if (t) all.push(t)
  return all
}
const sections: Record<string, string> = {
  books: 'книги',
  comics: 'комиксы',
  manga: 'манга',
  artists: 'музыка',
  films: 'фильмы',
  anime: 'аниме',
  games: 'игры',
  toons: 'мультфильмы',
}
export function fromCard(input: unknown): Recipe | null {
  return readCard(input)?.world ?? null
}
export function readCard(input: unknown, priorities: number[] = []): Reading | null {
  const card = obj(input),
    taste = obj(card.taste)
  const points = Array<number>(9).fill(0)
  const notes = new Set<string>()
  let fast = false,
    calm = false
  const causes = points.map(() => new Set<string>())
  const things: Thing[] = []
  // A word in a title is a hint. Three novels with a flower in the name are still
  // novels, so each theme gets that hint once, however many titles repeat it.
  const hinted = new Set<number>()
  function signal(k: number, n: number, reason: string) {
    points[k] += n
    causes[k].add(reason)
  }
  function match(title: unknown, reason: string) {
    const key = clean(title)
    if (!key || key.includes('://') || notes.has(key)) return
    notes.add(key)
    for (let i = 0; i < words.length; i++) 
      if (words[i].test(key)) {
        signal(i, hinted.has(i) ? 0 : 7, reason)
        hinted.add(i)
      }
  }
  const interests = new Set(items(card.tags).map(clean))
  const ids = new Set([...interests, ...items(taste.style).map(clean)])
  for (const tag of ids) {
    const k = tags.findIndex((row) => row.includes(tag))
    if (k !== -1) signal(k, tag === tags[k][0] ? 6 : 3, interests.has(tag) ? 'интересы' : 'стиль')
    if (['rave', 'techno', 'run', 'hyperpop', 'phonk', 'punk', 'metal', 'drift', 'dance'].includes(tag))
      fast = true
    if (['shoegaze', 'knit', 'yoga', 'darkacad', 'hike', 'indie'].includes(tag)) calm = true
  }
  for (const [field, k] of Object.entries(byField)) {
    const names = new Set<string>()
    for (const entry of items(taste[field])) {
      const name = clean(obj(entry).n ?? entry)
      if (!name || name.includes('://') || names.has(name)) continue
      names.add(name)
      const text = label(obj(entry).n ?? entry)
      if (text) things.push({ kind: objects[field], text })
      match(name, sections[field])
    }
    if (names.size) signal(k, Math.min(10, 1 + 2 * names.size), sections[field])
  }
  const song = obj(taste.anthem)
  const anthem = clean(song.n)
  if (anthem && !anthem.includes('://')) {
    signal(1, 4, 'песня анкеты')
    match(anthem, 'песня анкеты')
    const text = label(song.n),
      by = label(song.a)
    if (text) things.push({ kind: 'song', text, ...(by ? { by } : {}) })
  }
  const skinName = clean(card.skin).split(':')[0]
  const specified = skinGroups.findIndex((row) => row.includes(skinName))
  if (Object.hasOwn(skinMotifs, skinName)) signal(skinMotifs[skinName], 3, 'оформление')
  if (!points.some(Boolean) && specified < 0) return null
  const priority = (i: number) => (priorities.includes(i) ? priorities.indexOf(i) : 9)
  const order = points
    .map((_, k) => k)
    .sort((a, b) => points[b] - points[a] || priority(a) - priority(b) || a - b)
  const motifs = order.filter((i) => points[i]).slice(0, 3)
  const skin = specified >= 0 ? specified : [3, 1, 0, 1, 3, 5, 3, 4, 2][motifs[0]]
  for (const k of [presets[skin], ...order]) if (motifs.length < 3 && !motifs.includes(k)) motifs.push(k)
  // Only coarse, bounded scores contribute to the layout. Never hash a name.
  const world = {
    motifs: motifs as Triad,
    skin,
    pace: fast ? 2 : calm ? 0 : 1,
    layout: points.reduce((a, x, i) => a + Math.min(24, x) * (13 + i * 17), skin * 5) % 32,
  }
  return { world, things, why: motifs.map((k) => [...causes[k]].sort().join(', ') || 'добавили для композиции') }
}
export function seed(w: Recipe) {
  let n = 1
  for (const digit of [...w.motifs, w.skin, w.pace, w.layout]) n = n * 32 + digit
  return n
}
export function withTheme(w: Recipe, slot: number, value: number) {
  const motifs = [...w.motifs] as Triad
  const i = motifs.indexOf(value)
  if (i !== -1) motifs[i] = motifs[slot]
  motifs[slot] = value
  return { ...w, motifs }
}
function noise(x: number) {
  let z = Math.imul(x ^ (x >>> 16), 0x7feb352d)
  z = Math.imul(z ^ (z >>> 15), 0x846ca68b)
  return ((z ^ (z >>> 16)) >>> 0) / 4294967296
}
export function route(w: Recipe) {
  const [base, building, flock] = w.motifs,
    k = seed(w)
  let last = 0
  return Array.from({ length: 6 }, (_, i) => {
    const rhythm = (flock % 3) * 0.13 + w.pace * 0.16
    const sign = i === 0 ? 1 : noise(k + i * 81) > 0.48 ? 1 : -1
    let goal = (i === 0 ? 0.36 + 0.08 * (base % 4) : 1.12 + 1.22 * noise(k + i * 937)) * sign
    if (i > 0 && Math.abs(goal - last) < 0.85) goal = -goal
    goal = Math.max(last - 3.5, Math.min(last + 3.5, goal))
    last = goal
    return {
      d: 22 + i * 16,
      x: goal,
      amp: i === 0 ? 0 : 0.14 + rhythm * 0.38,
      freq: 1.05 + rhythm,
      phase: building * 0.412 + i * 1.7,
    }
  })
}
const abc = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
const check = (vals: number[]) => vals.reduce((a, x) => ((a * 7) ^ x) & 31, 17)
export function worldCode(world: Recipe, trace?: number[]) {
  const digits = [...world.motifs, world.skin, world.pace, world.layout]
  if (trace?.length === 24)
    for (const x of trace) digits.push(Math.round(Math.max(0, Math.min(1, x / 6.4 + 0.5)) * 31))
  return 'W2' + [...digits, check(digits)].map((n) => abc[n]).join('')
}
export function parseWorld(value: string): Shared | null {
  const code = value.trim().toUpperCase()
  if (!code.startsWith('W2') || ![9, 33].includes(code.length)) return null
  const values = [...code.slice(2)].map((x) => abc.indexOf(x))
  const end = values.pop()
  if (values.includes(-1) || end !== check(values)) return null
  const motifs = values.slice(0, 3) as Triad
  if (new Set(motifs).size !== 3 || Math.max(...motifs) > 8 || values[3] > 5 || values[4] > 2) return null
  const world = { motifs, skin: values[3], pace: values[4], layout: values[5] }
  return values.length === 30
    ? { world, trail: values.slice(6).map((x) => (x / 31 - 0.5) * 6.4) }
    : { world }
}
export const W = 1200,
  H = 1400
export function marks(code: string) {
  if (!parseWorld(code)) throw Error('Missing world')
  const a = [...code].map((c) => abc.indexOf(c))
  return [
    21,
    a.length === 9 ? 3 : 28,
    ...a,
    ...Array.from({ length: 33 - a.length }, (_, i) => a[i % a.length] ^ ((i * 17 + 9) & 31)),
    10,
  ]
}
export function interpret(chips: number[]) {
  if (chips.length !== 36 || chips[0] !== 21 || chips[35] !== 10 || ![3, 28].includes(chips[1])) return null
  const n = chips[1] === 3 ? 9 : 33
  const code = chips
    .slice(2, 2 + n)
    .map((c) => abc[c])
    .join('')
  return parseWorld(code) && marks(code).every((v, i) => v === chips[i]) ? code : null
}

export function fromAnswers(values: string[]) {
  return readAnswers(values)?.world ?? null
}
export function readAnswers(values: string[]) {
  const [tastes, books, films, games, artists] = values
  const priorities: number[] = []
  const tags = new Set<string>()
  for (const x of clean(tastes).split(/[,;\n]/)) {
    const t = x.trim()
    let matched = false
    for (let i = 0; i < words.length; i++)
      if (words[i].test(t) || themes[i] === t || englishThemes[i] === t) {
        matched = true
        priorities.push(i)
        tags.add(['books', 'vinyl', 'park', 'space', 'rail', 'hike', 'film', 'gamer', 'sea'][i])
      }
    // A canonical theme name can itself be a tag. Count it only once in either language.
    if (!matched && t) tags.add(tagsByRu.get(t) ?? t)
  }
  const list = (s = '') =>
    s
      .split(/[,;\n]/)
      .map((n) => ({ n: n.trim() }))
      .filter((a) => a.n)
  return readCard(
    {
      tags: [...tags],
      taste: { books: list(books), films: list(films), games: list(games), artists: list(artists) },
    },
    priorities,
  )
}
const tagsByRu = new Map(
  Object.entries({
    инди: 'indie',
    шугейз: 'shoegaze',
    рейв: 'rave',
    техно: 'techno',
    танцы: 'dance',
    рок: 'rock',
    манга: 'manga',
    аниме: 'anime',
    рисование: 'art',
    рисую: 'art',
    сноуборд: 'snow',
    космос: 'space',
    винил: 'vinyl',
    путешествия: 'travel',
    настолки: 'boardgames',
    клубника: 'park',
    фотография: 'filmcam',
    плавание: 'swim',
    искусство: 'artlove',
    программирование: 'code',
    код: 'code',
    эмо: 'emo',
    гот: 'goth',
    панк: 'punk',
    метал: 'metal',
    гранж: 'grunge',
    хардкор: 'hardcore',
    хиппи: 'hippie',
    фанфики: 'fanfic',
    фонк: 'phonk',
    сноубординг: 'snow',
    бег: 'run',
    скейт: 'skate',
    настольные: 'boardgames',
    спорт: 'gym',
    йога: 'yoga',
    вязание: 'knit',
    танцую: 'dance',
    дорамы: 'dorama',
    гейминг: 'gamer',
    косплей: 'cosplay',
    путешествовать: 'travel',
    кассеты: 'vinyl',
    электричка: 'rail',
    живопись: 'art',
    хоррор: 'horror',
    велосипед: 'bike',
    скалолазание: 'climb',
    днд: 'dnd',
    серфинг: 'water',
    кошки: 'park',
    котики: 'park',
  }),
)

// An unordered pair gets the same third island on both phones. Give each
// player a distinct object and put a common motif in the sky, if there is one.
export function together(left: Recipe, right: Recipe): Recipe {
  const [a, b] = seed(left) <= seed(right) ? [left, right] : [right, left]
  const same = a.motifs.filter((k) => b.motifs.includes(k))
  const onlyA = a.motifs.filter((k) => !same.includes(k))
  const onlyB = b.motifs.filter((k) => !same.includes(k))
  const base = onlyA[0] ?? a.motifs[0]
  const hero = onlyB[0] ?? b.motifs.find((k) => k !== base)!
  const flock = [...same, ...a.motifs, ...b.motifs].find((k) => k !== base && k !== hero)!
  const mix = Math.round(noise(seed(a) ^ Math.imul(seed(b), 11)) * 32767)
  let layout = mix % 32
  while (layout === a.layout || layout === b.layout) layout = (layout + 1) % 32
  return {
    motifs: [base, hero, flock],
    skin: mix & 32 ? b.skin : a.skin,
    pace: Math.min(a.pace, b.pace),
    layout,
  }
}
