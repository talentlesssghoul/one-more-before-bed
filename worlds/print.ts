import { H, W, marks, interpret, worldCode, title, themes, skins, type Recipe } from './recipe'
import type { Glass } from '../glass'
import type { Globe } from './scene'

export function postcard(
  visual: Glass,
  globe: Globe,
  w: Recipe,
  trail?: number[],
  copy?: { heading: string; name: string; details: string; footer: string },
) {
  const code = worldCode(w, trail)
  const card = document.createElement('canvas')
  card.width = W
  card.height = H
  const c = card.getContext('2d')!
  const yaw = globe.yaw,
    pitch = globe.pitch
  globe.yaw = -0.197
  globe.pitch = 0.304
  try {
    visual.resize(1132, 887, 1)
    globe.pose(visual.camera, 0.549, true)
    visual.draw(globe.scene)
    c.fillStyle = '#fff1dc'
    c.fillRect(0, 0, W, H)
    c.drawImage(visual.renderer.domElement, 34, 34, 1132, 887)
  } finally {
    globe.yaw = yaw
    globe.pitch = pitch
  }
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillStyle = '#fff4db'
  c.font = '500 23px Round'
  c.letterSpacing = '5px'
  c.fillText(copy?.heading ?? 'ИЗНАНКА     /     МИРЫ', 600, 92)
  c.letterSpacing = '0px'
  c.fillStyle = '#401834'
  c.font = 'italic 600 79px Story'
  c.fillText(copy?.name ?? title(w), 600, 979, 1068)
  c.font = '500 31px Round'
  c.fillStyle = '#864350'
  c.fillText(
    copy?.details ?? w.motifs.map((i) => themes[i]).join('   ·   ') + '   /   ' + skins[w.skin],
    600,
    1067,
    1060,
  )
  c.beginPath()
  c.moveTo(82, 1119)
  c.lineTo(1118, 1119)
  c.strokeStyle = '#ce9c89'
  c.setLineDash([9, 9])
  c.lineWidth = 2
  c.stroke()
  for (const [i, value] of marks(code).entries()) {
    for (let bit = 0; bit < 5; bit++) {
      const mark = value & (1 << bit)
      c.fillStyle = mark ? (i % 3 === 1 ? '#ae263f' : '#482550') : '#e6c6a0'
      c.beginPath()
      c.arc(110 + 28 * i, 1163 + bit * 21, mark ? 8 : 5, 0, 2 * Math.PI)
      c.fill()
    }
  }
  c.fillStyle = '#431636'
  c.font = '28px monospace'
  c.fillText(code, 600, 1306, 1048)
  c.font = '500 23px Round'
  c.fillStyle = '#89554d'
  c.fillText(
    copy?.footer ??
      (trail
        ? 'открой мой мир и лети по голубой нити'
        : 'в игре нажми «открыть мир» и выбери эту картинку'),
    600,
    1353,
  )
  return card.toDataURL('image/png')
}
export async function readImage(file: File) {
  if (!['image/png', 'image/webp', 'image/jpeg'].includes(file.type) || file.size > 8000000) return null
  const pic = await createImageBitmap(file)
  try {
    if (Math.abs(pic.width / pic.height - W / H) > 0.006 || pic.width < 440) return null
    const a = document.createElement('canvas')
    a.width = W
    a.height = H
    const c = a.getContext('2d')!
    c.drawImage(pic, 0, 0, W, H)
    const p = c.getImageData(0, 0, W, H).data
    return interpret(
      Array.from({ length: 36 }, (_, i) => {
        let d = 0
        for (let bit = 0; bit < 5; bit++) {
          let mean = 0
          for (let dx = -2; dx <= 2; dx++)
            for (let dy = -2; dy <= 2; dy++) {
              const j = ((1163 + bit * 21 + dy) * W + 110 + 28 * i + dx) * 4
              mean += p[j] + p[j + 1] + p[j + 2]
            }
          if (mean < 426 * 25) d |= 1 << bit
        }
        return d
      }),
    )
  } finally {
    pic.close()
  }
}
