import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
export type XYZ = [number, number, number]
export type Paint = string | T.Material
export const v = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
export const tau = Math.PI * 2
export const gold = '#ffb84c',
  cream = '#fff1cc',
  ink = '#23152e',
  red = '#df2142'
export function group(p: T.Object3D, x = 0, y = 0, z = 0) {
  const a = new T.Group()
  p.add(a)
  a.position.set(x, y, z)
  return a
}
const materials = new Map<string, T.Material>(),
  shapes = new Map<string, T.BufferGeometry>()
function cache(key: string, make: () => T.Material) {
  if (!materials.has(key)) {
    const m = make()
    m.userData.keep = true
    materials.set(key, m)
  }
  return materials.get(key)!
}
export function paint(c: Paint): T.Material {
  return typeof c === 'string'
    ? cache(c, () => new T.MeshStandardMaterial({ color: c, roughness: 0.71 }))
    : c
}
export const lit = (col: string, power = 1) =>
  cache(
    col + 'lit' + power,
    () => new T.MeshBasicMaterial({ color: new T.Color(col).multiplyScalar(power) }),
  )
export const metal = (col: string) =>
  cache(col + 'metal', () => new T.MeshStandardMaterial({ color: col, metalness: 0.34, roughness: 0.28 }))
function shape(k: string, make: () => T.BufferGeometry) {
  if (!shapes.has(k)) {
    const g = make()
    g.userData.keep = true
    shapes.set(k, g)
  }
  return shapes.get(k)!
}
export function mesh(p: T.Object3D, geo: T.BufferGeometry, c: Paint, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(geo, paint(c))
  p.add(m)
  m.position.set(x, y, z)
  return m
}
export function box(
  p: T.Object3D,
  c: Paint,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  b = 0,
) {
  if (b > 0)
    return mesh(
      p,
      shape([w, h, d, b].join('/'), () => new RoundedBoxGeometry(w, h, d, 2, b)),
      c,
      x,
      y,
      z,
    )
  const m = mesh(
    p,
    shape('cube', () => new T.BoxGeometry()),
    c,
    x,
    y,
    z,
  )
  m.scale.set(w, h, d)
  return m
}
export function ell(
  p: T.Object3D,
  c: Paint,
  x: number,
  y: number,
  z: number,
  w: number,
  h = w,
  d = w,
  n = 16,
) {
  const m = mesh(
    p,
    shape('s' + n, () => new T.SphereGeometry(1, n, Math.ceil(n * 0.68))),
    c,
    x,
    y,
    z,
  )
  m.scale.set(w, h, d)
  return m
}
export function can(
  p: T.Object3D,
  c: Paint,
  x: number,
  y: number,
  z: number,
  rt: number,
  rb: number,
  h: number,
  n = 28,
) {
  const k = rb > 0 ? rt / rb : 1
  const m = mesh(
    p,
    shape('c' + n + '/' + k, () => new T.CylinderGeometry(k, 1, 1, n)),
    c,
    x,
    y,
    z,
  )
  m.scale.set(rb, h, rb)
  return m
}
export function ring(
  p: T.Object3D,
  c: Paint,
  x: number,
  y: number,
  z: number,
  r: number,
  s: number,
  n = 48,
) {
  const m = mesh(
    p,
    shape('o' + n + '/' + s / r, () => new T.TorusGeometry(1, s / r, 8, n)),
    c,
    x,
    y,
    z,
  )
  m.scale.setScalar(r)
  return m
}
export function pipe(p: T.Object3D, c: Paint, r: number, pts: XYZ[], segments = 24, sides = 7) {
  const path = new T.CatmullRomCurve3(pts.map((a) => v(...a)))
  return mesh(p, new T.TubeGeometry(path, segments, r, sides), c)
}
export function rod(p: T.Object3D, c: Paint, r: number, a: XYZ, b: XYZ, n = 7) {
  const d = v(...b).sub(v(...a)),
    pos = v(...a).addScaledVector(d, 0.5)
  const m = can(p, c, pos.x, pos.y, pos.z, r, r, d.length(), n)
  m.quaternion.setFromUnitVectors(v(0, 1, 0), d.normalize())
  return m
}
export function star(p: T.Object3D, c: Paint, x: number, y: number, z: number, r: number, f = 4) {
  const g = shape('star' + f, () => {
    const s = new T.Shape()
    for (let i = 0; i < 2 * f; i++) {
      const a = (Math.PI * i) / f,
        b = i % 2 ? (f === 4 ? 0.24 : 0.51) : 1
      if (!i) s.moveTo(0, b)
      else s.lineTo(-Math.sin(a) * b, Math.cos(a) * b)
    }
    s.closePath()
    return new T.ExtrudeGeometry(s, {
      depth: 0.09,
      bevelEnabled: true,
      bevelThickness: 0.044,
      bevelSize: 0.035,
      bevelSegments: 1,
    })
  })
  const m = mesh(p, g, c, x, y, z)
  m.scale.setScalar(r)
  return m
}
export function tex(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const a = document.createElement('canvas')
  a.width = w
  a.height = h
  draw(a.getContext('2d')!)
  const t = new T.CanvasTexture(a)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
let disk: T.CanvasTexture
function gradient() {
  if (!disk) {
    disk = tex(96, 96, (c) => {
      const g = c.createRadialGradient(48, 48, 0, 48, 48, 48)
      for (let i = 0; i <= 10; i++)
        g.addColorStop(i / 10, 'rgba(255,255,255,' + Math.pow(1 - (i * i) / 100, 3) + ')')
      c.fillStyle = g
      c.fillRect(0, 0, 96, 96)
    })
    disk.userData.keep = true
  }
  return disk
}
export function glow(
  p: T.Object3D,
  c: string,
  x: number,
  y: number,
  z: number,
  size: number,
  opacity = 0.45,
) {
  const a = new T.Sprite(
    new T.SpriteMaterial({
      map: gradient(),
      color: c,
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      opacity,
    }),
  )
  a.scale.setScalar(size)
  a.position.set(x, y, z)
  p.add(a)
  return a
}
export function shade(p: T.Object3D, x: number, y: number, z: number, w: number, d: number, amount = 0.73) {
  const a = mesh(
    p,
    shape('quad', () => new T.PlaneGeometry()),
    new T.MeshBasicMaterial({
      map: gradient(),
      color: 0x120922,
      transparent: true,
      opacity: amount,
      depthWrite: false,
    }),
    x,
    y,
    z,
  )
  a.scale.set(w, d, 1)
  a.rotation.x = -Math.PI / 2
  return a
}

// Collapse articulated props only below their individual pivots. Bake vertex colours
// and normal matrices, keeping textures, transparency and lights as separate draws.
export function pack(root: T.Group) {
  root.updateWorldMatrix(true, true)
  const inv = root.matrixWorld.clone().invert()
  const sets = new Map<string, T.Mesh<T.BufferGeometry, T.MeshStandardMaterial | T.MeshBasicMaterial>[]>()
  root.traverse((m) => {
    if (!(m instanceof T.Mesh) || m instanceof T.InstancedMesh || !m.visible) return
    const a = m.material
    if (
      (!a.isMeshStandardMaterial && !a.isMeshBasicMaterial) ||
      a.transparent ||
      a.map ||
      a.side !== T.FrontSide ||
      a.vertexColors
    )
      return
    const k = a.isMeshBasicMaterial ? 'emit' : a.metalness > 0.2 ? 'brass' : 'clay'
    if (!sets.has(k)) sets.set(k, [])
    sets.get(k)!.push(m)
  })
  const pt = v(),
    normal = v(),
    mx = new T.Matrix4(),
    nm = new T.Matrix3()
  for (const [key, list] of sets) {
    let count = 0,
      ix = 0
    for (const m of list) {
      count += m.geometry.attributes.position.count
      ix += m.geometry.index?.count ?? m.geometry.attributes.position.count
    }
    const pos = new Float32Array(count * 3),
      norm = new Float32Array(count * 3),
      col = new Float32Array(count * 3)
    const indices = count > 65535 ? new Uint32Array(ix) : new Uint16Array(ix)
    let k = 0,
      j = 0
    for (const m of list) {
      const g = m.geometry,
        a = g.attributes
      mx.multiplyMatrices(inv, m.matrixWorld)
      nm.getNormalMatrix(mx)
      const n = g.index?.count ?? a.position.count
      for (let l = 0; l < n; l++) indices[j++] = k + (g.index ? g.index.getX(l) : l)
      for (let l = 0; l < a.position.count; l++, k++) {
        pt.fromBufferAttribute(a.position, l)
          .applyMatrix4(mx)
          .toArray(pos, k * 3)
        normal
          .fromBufferAttribute(a.normal, l)
          .applyMatrix3(nm)
          .normalize()
          .toArray(norm, k * 3)
        m.material.color.toArray(col, k * 3)
      }
      m.removeFromParent()
      if (!g.userData.keep) g.dispose()
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.BufferAttribute(pos, 3))
    g.setAttribute('normal', new T.BufferAttribute(norm, 3))
    g.setAttribute('color', new T.BufferAttribute(col, 3))
    g.setIndex(new T.BufferAttribute(indices, 1))
    const mat = cache('baked' + key, () =>
      key === 'emit'
        ? new T.MeshBasicMaterial({ vertexColors: true })
        : new T.MeshStandardMaterial({
            vertexColors: true,
            roughness: key === 'brass' ? 0.29 : 0.71,
            metalness: key === 'brass' ? 0.34 : 0,
          }),
    )
    mesh(root, g, mat)
  }
  return root
}
export function dispose(root: T.Object3D) {
  const gone = new Set<unknown>()
  root.traverse((m) => {
    if (m instanceof T.Mesh || m instanceof T.Points || m instanceof T.Sprite || m instanceof T.Line) {
      const g = m.geometry
      if (m instanceof T.InstancedMesh) m.dispose()
      if (!(m instanceof T.Sprite) && !g.userData.keep && !gone.has(g)) {
        g.dispose()
        gone.add(g)
      }
      for (const a of Array.isArray(m.material) ? m.material : [m.material]) {
        if (!a || a.userData.keep || gone.has(a)) continue
        if (a.map && !a.map.userData.keep && !gone.has(a.map)) {
          a.map.dispose()
          gone.add(a.map)
        }
        a.dispose()
        gone.add(a)
      }
    }
  })
  root.removeFromParent()
}
