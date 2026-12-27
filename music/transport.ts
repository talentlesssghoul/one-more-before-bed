import type { Flight } from '../flight'
import type { Recipe } from '../worlds/recipe'
import { compose, type Note, type Piece } from '#score'

// Sequencer shared by the speakers and the offline bounce. A frame may
// cover a window spanning the loop seam. Each onset belongs to one window.
export function windowNotes(piece: Piece, start: number, end: number, emit: (n: Note, t: number) => void) {
  const { notes, repeat } = piece
  if (!notes.length || end <= start || end <= 0) return
  let epoch = repeat ? Math.floor(Math.max(0, start) / repeat) * repeat : 0
  do {
    let lo = 0,
      hi = notes.length
    while (lo < hi) {
      const m = (lo + hi) >>> 1
      if (notes[m].at + epoch < start) lo = m + 1
      else hi = m
    }
    for (let j = lo; j < notes.length && notes[j].at + epoch < end; j++) {
      emit(notes[j], notes[j].at + epoch)
    }
    if (!repeat) return
    epoch += repeat
  } while (epoch < end)
}

export class Transport {
  private section = ''
  private world?: Recipe
  private game?: Flight
  private piece: Piece = { notes: [], repeat: 0 }
  private cut = 0
  private origin = 0
  private previous = 0
  get clock() {
    return this.previous
  }
  reset() {
    this.section = ''
  }
  tick(
    now: number,
    look: number,
    emit: (n: Note, time: number) => void,
    game?: Flight,
    world?: Recipe,
    duet = false,
  ) {
    const t = game?.phase === 'fly' ? game.distance / game.velocity : game?.clock
    const id = game
      ? [game.phase, game.world, game.velocity, game.selected, game.linked, duet].join(':')
      : 'island' + duet
    if (
      this.section !== id ||
      this.world !== world ||
      this.game !== game ||
      (t !== undefined && t < this.previous - 0.01)
    ) {
      this.world = world
      this.section = id
      this.game = game
      this.piece = compose(game, world, duet)
      this.origin = now - (t ?? 0)
      this.cut = Math.max(0, (t ?? 0) - 0.066)
    }
    const clock = t ?? now - this.origin
    this.previous = clock
    // Keep frames that stutter from queuing stale notes or drifting away
    // from gate collisions. Keep the suspended audio clock for island loops.
    const end = clock + look
    windowNotes(this.piece, Math.max(clock - 0.078, this.cut), end, (n, at) =>
      emit(n, now + Math.max(0, at - clock)),
    )
    this.cut = Math.max(this.cut, end)
  }
}
