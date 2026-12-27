import * as T from 'three'
import { rng } from './flight'
import { v } from './clay'
import { finish } from './light/lens'
import { veils, type Veil } from './light/seam'
import { cloudField, skydome } from './light/weather'

const vertexShader = `
varying vec2 screenUV;
void main(){
  screenUV = uv;
  gl_Position = vec4(position.xy, 0., 1.);
}`

// Four low-resolution taps, bloom prefilter and a separable tent blur.
// Keep the highlights coloured rather than clipping the neon to white.
const filter = `
uniform sampler2D src;
uniform vec2 delta;
uniform bool extract;
varying vec2 screenUV;
void main(){
  vec3 col;
  if(extract){
    col=vec3(0.);
    for(int i=0;i<4;i++){
      vec2 off=vec2(float(i/2)*2.-1., float(i-2*(i/2))*2.-1.);
      vec3 c=texture2D(src,screenUV+off*delta).rgb;
      float k=max(max(c.r,c.g),c.b);
      col+=c*.25*smoothstep(.76,2.,k);
    }
  }else{
    col=texture2D(src,screenUV).rgb*.227027;
    for(int i=0;i<2;i++){
      vec2 dir=delta*(float(i)*2.-1.);
      col+=texture2D(src,screenUV+dir*1.384615).rgb*.316216;
      col+=texture2D(src,screenUV+dir*3.230769).rgb*.070270;
    }
  }
  gl_FragColor=vec4(col,1.);
}`
export class Glass {
  renderer: T.WebGLRenderer
  camera = new T.PerspectiveCamera(52, 1, 0.085, 275)
  ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  pass = new T.Scene()
  quad = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial())
  frame: T.WebGLRenderTarget
  small: T.WebGLRenderTarget
  tmp: T.WebGLRenderTarget
  air: T.WebGLRenderTarget
  wide: T.WebGLRenderTarget
  economy = false
  filter = new T.ShaderMaterial({
    vertexShader,
    fragmentShader: filter,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      src: { value: null },
      delta: { value: new T.Vector2() },
      extract: { value: false },
    },
  })
  color = new T.ShaderMaterial({
    vertexShader,
    fragmentShader: finish,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      src: { value: null },
      blur: { value: null },
      air: { value: null },
      distanceMap: { value: null },
      clipPlane: { value: new T.Vector2() },
      pixel: { value: new T.Vector2() },
      slope: { value: new T.Vector2() },
      focus: { value: new T.Vector3() },
      economy: { value: false },
      flare: { value: 0 },
      vignette: { value: 0.149 },
      exposure: { value: 1.097 },
      bloom: { value: 0.284 },
      high: { value: new T.Color() },
      low: { value: new T.Color() },
      spark: { value: new T.Color() },
      iris: { value: 1 },
    },
  })
  stats = { calls: 0, triangles: 0, width: 0, height: 0 }
  constructor(canvas: HTMLCanvasElement) {
    const r = (this.renderer = new T.WebGLRenderer({
      canvas,
      alpha: false,
      antialias: false,
      powerPreference: 'high-performance',
    }))
    r.info.autoReset = false
    r.shadowMap.enabled = true
    r.shadowMap.type = T.PCFSoftShadowMap
    this.pass.add(this.quad)
    const gl = r.getContext() as WebGL2RenderingContext
    const hdr = !!gl.getExtension('EXT_color_buffer_float')
    const type = hdr ? T.HalfFloatType : T.UnsignedByteType
    const counts = gl.getInternalformatParameter(
      gl.RENDERBUFFER,
      hdr ? gl.RGBA16F : gl.RGBA8,
      gl.SAMPLES,
    ) as Int32Array
    const samples =
      Array.from(counts)
        .filter((x) => x <= 4)
        .sort((a, b) => b - a)[0] || 0
    this.frame = new T.WebGLRenderTarget(2, 2, {
      type,
      samples,
      depthTexture: new T.DepthTexture(2, 2, T.UnsignedIntType),
    })
    this.air = new T.WebGLRenderTarget(2, 2, { type, depthBuffer: false })
    this.wide = new T.WebGLRenderTarget(2, 2, { type, depthBuffer: false })
    this.small = new T.WebGLRenderTarget(2, 2, { type, depthBuffer: false })
    this.tmp = new T.WebGLRenderTarget(2, 2, { type, depthBuffer: false })
    this.color.uniforms.distanceMap.value = this.frame.depthTexture
    this.color.uniforms.air.value = this.air.texture
    this.color.uniforms.src.value = this.frame.texture
    this.color.uniforms.blur.value = this.small.texture
  }
  resize(w: number, h: number, dpr: number) {
    const scale = Math.min(dpr, Math.sqrt(2330000 / (w * h)))
    const width = Math.round(w * scale),
      height = Math.round(h * scale)
    this.renderer.setSize(width, height, false)
    this.frame.setSize(width, height)
    for (const target of [this.small, this.tmp])
      target.setSize(Math.max(1, Math.floor(width / 4)), Math.max(1, Math.floor(height / 4)))
    for (const target of [this.air, this.wide])
      target.setSize(Math.max(1, Math.floor(width / 10)), Math.max(1, Math.floor(height / 10)))
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    Object.assign(this.stats, { width, height })
  }
  // A positive flare closes the view from its centre, a negative one is clearing.
  draw(scene: T.Scene, flare = 0, veil: Veil = veils[5]) {
    const r = this.renderer
    r.info.reset()
    r.setRenderTarget(this.frame)
    r.render(scene, this.camera)
    this.quad.material = this.filter
    const u = this.filter.uniforms
    u.extract.value = true
    u.src.value = this.frame.texture
    u.delta.value.set(1 / this.frame.width, 1 / this.frame.height)
    r.setRenderTarget(this.small)
    r.render(this.pass, this.ortho)
    u.extract.value = false
    u.src.value = this.small.texture
    u.delta.value.set(1.16 / this.small.width, 0)
    r.setRenderTarget(this.tmp)
    r.render(this.pass, this.ortho)
    u.src.value = this.tmp.texture
    u.delta.value.set(0, 1.16 / this.small.height)
    r.setRenderTarget(this.small)
    r.render(this.pass, this.ortho)
    u.src.value = this.small.texture
    u.delta.value.set(1.54 / this.air.width, 0)
    r.setRenderTarget(this.wide)
    r.render(this.pass, this.ortho)
    u.src.value = this.wide.texture
    u.delta.value.set(0, 1.54 / this.air.height)
    r.setRenderTarget(this.air)
    r.render(this.pass, this.ortho)
    const lens = this.color.uniforms
    const { near, far, fov, aspect } = this.camera
    lens.clipPlane.value.set((near * far) / (far - near), far / (far - near))
    const slope = Math.tan((fov * Math.PI) / 360)
    lens.slope.value.set(slope * aspect, slope)
    const { width, height } = this.frame
    lens.pixel.value.set(1 / width, 1 / height)
    const px = Math.min(width, height) / 940
    const { focus, aperture, radius } = scene.userData
    lens.focus.value.set(focus ?? 22, (aperture ?? 2.97) * px, radius ?? 0.36)
    lens.economy.value = this.economy
    lens.flare.value = Math.abs(flare)
    lens.iris.value = flare < 0 ? -1 : 1
    lens.high.value.set(veil[0])
    lens.low.value.set(veil[1])
    lens.spark.value.set(veil[2])
    this.quad.material = this.color
    r.setRenderTarget(null)
    r.render(this.pass, this.ortho)
    Object.assign(this.stats, { calls: r.info.render.calls, triangles: r.info.render.triangles })
  }
}

export function sky(scene: T.Scene, top: string, edge: string, bottom: string, setting = -1) {
  const m = new T.ShaderMaterial({
    depthWrite: false,
    side: T.BackSide,
    defines: { SETTING: setting },
    uniforms: {
      field: { value: cloudField() },
      minute: { value: 0 },
      topCol: { value: new T.Color(top) },
      edge: { value: new T.Color(edge) },
      bottom: { value: new T.Color(bottom) },
    },
    vertexShader: `varying vec3 ray;
    void main(){
      ray=position;
      vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*ray,1.);
      gl_Position=p.xyww;
    }`,
    fragmentShader: skydome,
  })
  const obj = new T.Mesh(new T.SphereGeometry(4, 32, 18), m)
  obj.renderOrder = 10
  obj.frustumCulled = false
  scene.add(obj)
  return m.uniforms
}

export function lamps(scene: T.Scene, key: string, fill: string, hemi: string, rim: string) {
  const ceiling = new T.HemisphereLight(hemi, '#aa7290', 1.6)
  const sun = new T.DirectionalLight(key, 2.11)
  sun.position.set(-4, 7, 4)
  const rimLight = new T.DirectionalLight(rim, 3.28)
  rimLight.position.set(3, 3, -5)
  const soft = new T.DirectionalLight(fill, 0.84)
  soft.position.set(-5, 1, -1)
  scene.add(ceiling, sun, rimLight, soft)
  return { ceiling, sun, rimLight, soft }
}
export function dots(
  p: T.Object3D,
  seed: number,
  n: number,
  colors: string[],
  size: number,
  extent: T.Vector3,
  glint = false,
) {
  const g = new T.BufferGeometry()
  const a = new Float32Array(n * 3),
    c = new Float32Array(n * 3),
    s = new Float32Array(n)
  const r = rng(seed)
  for (let i = 0; i < n; i++) {
    v((r() - 0.5) * extent.x, (r() - 0.5) * extent.y, (r() - 0.5) * extent.z).toArray(a, i * 3)
    new T.Color(colors[i % colors.length]).multiplyScalar(0.8 + 2 * r()).toArray(c, i * 3)
    s[i] = size * (0.24 + 0.76 * r())
  }
  g.setAttribute('position', new T.BufferAttribute(a, 3))
  g.setAttribute('tint', new T.BufferAttribute(c, 3))
  g.setAttribute('radius', new T.BufferAttribute(s, 1))
  const m = new T.ShaderMaterial({
    uniforms: { clock: { value: 0 }, glint: { value: glint } },
    vertexShader: `
    attribute vec3 tint;
    attribute float radius;
    uniform float clock;
    varying vec3 col;
    void main(){
      vec4 p=modelViewMatrix*vec4(position,1.);
      p.y+=.26*sin(clock*.66+position.x);
      p.x+=.18*cos(clock*.58+position.z);
      gl_Position=projectionMatrix*p;
      gl_PointSize=clamp(radius*1050./max(.1,-p.z),1.35,42.);
      col=tint*(.65+.35*sin(clock*2.+position.z));
    }`,
    fragmentShader: `
    varying vec3 col;
    uniform bool glint;
    void main(){
      vec2 a=abs(2.*gl_PointCoord-1.);
      float r=glint ? pow(sqrt(a.x)+sqrt(a.y),2.) : length(a);
      gl_FragColor=vec4(col,1.-smoothstep(.15,1.,r));
    }`,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  const obj = new T.Points(g, m)
  p.add(obj)
  return obj
}
