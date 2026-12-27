// Lower the resolution only while it buys frames. A phone in low power mode or
// a throttled display holds every page at 30 fps: there a softer picture gains
// nothing, so the sharp one comes back.
const LOW = 43
const STEP_DOWN = 0.845
const FLOOR = 0.68
export class Quality {
  scale = 1
  private low = 0
  private from: { scale: number; fps: number } | null = null
  private cap = 0
  /** Feed one reading a second. Returns true when the scale has changed. */
  sample(fps: number) {
    if (fps >= LOW) {
      this.low = 0
      this.from = null
      this.cap = 0
      return false
    }
    if (this.cap && fps > this.cap * 0.75) return false
    this.cap = 0
    if (++this.low < 2) return false
    this.low = 0
    if (this.scale > FLOOR) {
      this.from ??= { scale: this.scale, fps }
      this.scale *= STEP_DOWN
      return true
    }
    const { from } = this
    this.from = null
    if (!from || fps >= from.fps * 1.15) return false
    this.cap = fps
    this.scale = from.scale
    return true
  }
}
