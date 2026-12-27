// A flight travels as a postcard, a code or a link. The code sits after the
// hash, so the server that hosts the game never receives it.
const own = [
  'mute',
  'lang',
  'bot',
  'bonya',
  'slow',
  'stage',
  'island',
  'review',
  'ui',
  'frame',
  'route',
  'width',
  'height',
  'dpr',
]
type Place = Pick<Location, 'protocol' | 'origin' | 'pathname' | 'search'>
// A copy opened from disk has no address to give away.
export function threadLink(code: string, at: Place = location) {
  if (!code || !/^https?:$/.test(at.protocol)) return ''
  const query = new URLSearchParams(at.search)
  // Inside the app this address belongs to a frame, not to a page a friend can open.
  if (query.has('in')) return ''
  for (const key of own) query.delete(key)
  const rest = query.toString()
  return at.origin + at.pathname + (rest ? '?' + rest : '') + '#thread=' + code
}
// Accept a bare code, a link, or a whole message with either of them inside.
export function findCode(text: string) {
  const found = /(?:^|[^\w-])(H1[\w-]{81}|[Ww]2(?:[A-Za-z0-9]{31}|[A-Za-z0-9]{7}))(?![\w-])/.exec(text)
  return found ? found[1] : text.trim()
}
export const canShare = () => typeof navigator.share === 'function' && matchMedia('(pointer:coarse)').matches
// True when the system sheet took over, including when the player closed it.
export async function shareLink(title: string, text: string, url: string) {
  try {
    await navigator.share({ title, text, url })
    return true
  } catch (e) {
    return (e as Error).name === 'AbortError'
  }
}
