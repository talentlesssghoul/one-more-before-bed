import { weave, unweave, CARD_H, CARD_W, stitchX, stitchY } from './flight'
import type { Hud } from './hud'
import { encode, LIMIT, type Flight } from './flight'
import { chapters } from './story'

// Typeset at a fixed size, even on a narrow phone. The two traces are drawn
// from the same positions that drive the companion in the next flight.
export function makeCard(hud: Hud, scene: HTMLCanvasElement, g: Flight) {
  const canvas = document.createElement('canvas')
  canvas.width = CARD_W
  canvas.height = CARD_H
  const c = canvas.getContext('2d')!
  const words = hud.words
  c.fillStyle = '#fff1d9'
  c.fillRect(0, 0, CARD_W, CARD_H)
  c.drawImage(scene, 30, 30, 1380, 828)
  const shade = c.createLinearGradient(30, 0, 900, 0)
  shade.addColorStop(0, '#1a0e2cef')
  shade.addColorStop(1, '#25163500')
  c.fillStyle = shade
  c.fillRect(30, 30, 920, 828)
  c.font = '500 22px Round'
  c.fillStyle = '#ffdeae'
  c.fillText(words.brand + '    /    02:17  /  06:04', 96, 117)
  c.font = 'italic 600 96px Story'
  c.fillStyle = '#fff2da'
  c.fillText(words.title[0], 94, 316, 564)
  c.fillStyle = '#ff918f'
  c.fillText(words.title[1], 112, 422, 579)
  c.font = '500 29px Round'
  c.fillStyle = '#fff5d8'
  c.fillText(words.score + '    ' + g.total + ' / 30', 96, 727)
  if (g.echo) c.fillText(words.matched + '    ' + g.matches + ' / 5', 96, 775)
  c.textAlign = 'center'
  c.font = 'italic 600 42px Story'
  c.fillStyle = '#451a39'
  c.fillText(g.echo ? words.echoEnd : words.ending[0], 720, 932, 1200)
  for (let i = 0; i < 5; i++) {
    const x = 165 + i * 277
    c.fillStyle = '#734961'
    c.font = '500 18px Round'
    c.fillText(chapters[i].time, x, 990)
    for (const [trip, color] of [
      [g.echo?.[i], '#228595'],
      [g.trips[i], '#d52e4a'],
    ] as const) {
      if (!trip) continue
      c.lineWidth = 4.5
      c.lineJoin = 'round'
      c.strokeStyle = color
      c.beginPath()
      for (let j = 0; j < trip.trace.length; j++) {
        const px = x - 112 + (j * 224) / (trip.trace.length - 1)
        const py = 1060 - (40 * trip.trace[j]) / LIMIT
        if (j === 0) c.moveTo(px, py)
        else c.lineTo(px, py)
      }
      c.stroke()
    }
    c.fillStyle = '#38152d'
    c.font = '500 25px Round'
    c.fillText(chapters[i][hud.lang][2 + g.trips[i].pick], x, 1154, 259)
  }
  c.strokeStyle = '#dfb597'
  c.lineWidth = 1.5
  c.setLineDash([7, 11])
  c.beginPath()
  c.moveTo(50, 1199)
  c.lineTo(1390, 1199)
  c.stroke()
  const code = encode(g.trips)
  weave(code).forEach((byte, i) => {
    for (let j = 0; j < 6; j++) {
      const bit = byte & (1 << j)
      c.fillStyle = bit ? (i % 3 === 1 ? '#bd364a' : '#492651') : '#ebd3b6'
      c.beginPath()
      c.arc(stitchX(i), stitchY(j), bit ? 5.1 : 3.7, 0, Math.PI * 2)
      c.fill()
    }
  })
  c.font = '22px monospace'
  c.fillStyle = '#65223e'
  c.fillText(code, 720, 1361, 1330)
  return canvas.toDataURL('image/png')
}

export async function readCard(file: File) {
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 8_000_000) return null
  const bmp = await createImageBitmap(file, { resizeWidth: CARD_W, resizeQuality: 'high' })
  try {
    if (Math.abs(bmp.height - CARD_H) > 5) return null
    const canvas = document.createElement('canvas')
    canvas.width = CARD_W
    canvas.height = CARD_H
    const c = canvas.getContext('2d')!
    c.drawImage(bmp, 0, 0, CARD_W, CARD_H)
    const data = c.getImageData(0, 0, CARD_W, CARD_H).data
    const cols = Array.from({ length: 87 }, (_, i) => {
      let value = 0
      for (let j = 0; j < 6; j++) {
        let sum = 0
        for (let dx = -1; dx <= 1; dx++)
          for (let dy = -1; dy <= 1; dy++) {
            const p = ((stitchY(j) + dy) * CARD_W + stitchX(i) + dx) * 4
            sum += data[p] + data[p + 1] + data[p + 2]
          }
        if (sum < 440 * 9) value |= 1 << j
      }
      return value
    })
    return unweave(cols)
  } finally {
    bmp.close()
  }
}
