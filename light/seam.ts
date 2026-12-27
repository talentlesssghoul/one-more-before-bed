import * as T from 'three'
import { clamp, mix, smooth } from '../flight'

// The far side of every seam: sky, horizon and spark for the five worlds and,
// last, the room at dawn. The tear and the dissolve that follows it share one
// screen-space picture, so the cat never passes through a flat white card.
export type Veil = readonly [high: string, low: string, spark: string]
export const veils: Veil[] = [
  ['#2a1146', '#a8386f', '#ffb9d8'],
  ['#074a6d', '#1fb3b2', '#c4fff4'],
  ['#8a2856', '#ff8f62', '#ffe8b4'],
  ['#17154a', '#7b50b4', '#ffdcff'],
  ['#432b78', '#ff9860', '#ffe3a1'],
  ['#25122f', '#cf6c4c', '#ffdda8'],
]
export const beyond = `
float hash21(vec2 p){
  p=fract(p*vec2(123.34,456.21));
  p+=dot(p,p+45.32);
  return fract(p.x*p.y);
}
vec3 beyond(vec2 q,float aspect,vec3 high,vec3 low,vec3 spark){
  float up=q.y*.5+.5;
  vec3 col=mix(low,high,smoothstep(.08,.94,up));
  vec2 p=q*vec2(aspect,1.);
  float r=length(p);
  float turn=atan(p.y+.12,p.x);
  float rays=.5+.5*sin(turn*11.+sin(turn*5.)*1.3);
  col+=spark*(.3+.17*rays*smoothstep(.03,.42,r))*exp(-r*r*2.4);
  // Three distant banks of cloud. The nearest one has the deepest colour.
  for(int i=0;i<3;i++){
    float k=float(i);
    float x=p.x*(2.1+k*.7)+k*2.3;
    float bank=-.2-k*.23+.075*abs(sin(x*1.7))+.055*abs(sin(x*3.9+1.));
    float inside=smoothstep(.012,-.012,p.y-bank);
    float lip=exp(-max(0.,bank-p.y)*9.);
    col=mix(col,mix(low,high,.24+k*.23)+spark*.17*lip,inside*.82);
  }
  // Eight-tenths of the cells stay empty. The rest hold one round star.
  vec2 cell=p*6.4;
  vec2 id=floor(cell);
  float n=hash21(id);
  vec2 off=vec2(hash21(id+7.1),hash21(id+3.7))*.6+.2;
  float d=length(fract(cell)-off);
  col+=spark*step(.72,n)*smoothstep(-.25,.1,q.y)*smoothstep(.075,.0,d)*(.4+n*.6);
  return col;
}`
const fragment = `
uniform float gap;
uniform float seen;
uniform float clock;
uniform vec2 view;
uniform vec3 high;
uniform vec3 low;
uniform vec3 spark;
varying vec2 at;
${beyond}
float wave(float y){
  return sin(y*3.1+1.7)*.5+sin(y*7.3)*.27+sin(y*17.9+.6)*.13;
}
void main(){
  float tall=mix(2.55,4.7,gap);
  float wide=mix(.1,2.75,gap);
  float u=at.y/tall;
  float body=sqrt(max(0.,1.-u*u));
  float side=at.x<0.?-1.:1.;
  // Cloth frays unevenly on its two sides.
  float edge=wide*pow(body,1.24)+(wave(at.y*1.13+side*4.)*.1+.035)*body;
  float away=abs(at.x+.07*sin(at.y*1.3+clock*.7)*body)-edge;
  if(abs(u)>1.)away=length(vec2(at.x,(abs(u)-1.)*tall));
  float soft=max(fwidth(away),.004);
  float hole=(1.-smoothstep(-soft,soft,away))*step(abs(u),1.);
  vec2 q=gl_FragCoord.xy/view*2.-1.;
  vec3 col=beyond(q,view.x/view.y,high,low,spark);
  // The lit lip, a folded hem and red blanket stitches around the opening.
  col+=spark*1.35*exp(-max(0.,-away)*6.4);
  float hemWidth=.23+.07*wave(at.y*2.);
  float hem=smoothstep(hemWidth+soft,hemWidth-soft,away)*step(abs(u),1.);
  float weave=.84+.16*sin(at.y*58.)*sin((at.x+at.y*.18)*58.);
  vec3 cloth=mix(low,high,.62)*weave*(.42+.9*smoothstep(hemWidth,0.,away))+spark*.2*exp(-away*17.);
  float row=at.y*2.45;
  float slant=away*.62*side;
  float lane=abs(fract(row+slant)-.5)/2.45;
  float lace=smoothstep(.052+soft,.052-soft,lane)*smoothstep(.47,.44,away)*smoothstep(-.12,-.09,away)*step(abs(u),.955);
  float bead=sqrt(max(0.,1.-pow(lane/.056,2.)));
  vec3 thread=vec3(1.,.028,.075)*(.45+1.55*bead);
  col=mix(cloth,col,hole);
  col=mix(col,thread,lace);
  float halo=.4*exp(-max(0.,away)*1.15)*smoothstep(8.6,5.2,length(at));
  float solid=max(max(hole,hem),lace);
  float alpha=solid+(1.-solid)*halo;
  col=mix(spark*mix(vec3(1.),low,.55),col,solid/max(alpha,.001));
  alpha*=seen;
  if(alpha<.012)discard;
  gl_FragColor=vec4(col,alpha);
}`
export class Seam {
  mesh: T.Mesh<T.PlaneGeometry, T.ShaderMaterial>
  constructor(p: T.Object3D, veil: Veil) {
    const [high, low, spark] = veil.map((c) => new T.Color(c))
    const material = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        gap: { value: 0 },
        seen: { value: 0 },
        clock: { value: 0 },
        view: { value: new T.Vector2(1, 1) },
        high: { value: high },
        low: { value: low },
        spark: { value: spark },
      },
      vertexShader: `varying vec2 at;
      void main(){
        at=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader: fragment,
    })
    this.mesh = new T.Mesh(new T.PlaneGeometry(18, 18), material)
    this.mesh.renderOrder = 20
    this.mesh.onBeforeRender = (r) => {
      const target = r.getRenderTarget()
      if (target) material.uniforms.view.value.set(target.width, target.height)
      else r.getDrawingBufferSize(material.uniforms.view.value)
    }
    p.add(this.mesh)
  }
  // It is a sewn line from afar, a door up close and the whole view inside.
  pose(ahead: number, leave: number, t: number) {
    const u = this.mesh.material.uniforms
    this.mesh.visible = ahead < 82
    u.gap.value = mix(smooth((58 - ahead) / 52), 1.3, leave)
    u.seen.value = smooth((82 - ahead) / 22)
    u.clock.value = t
    this.mesh.scale.setScalar(1 + 2.3 * leave * leave)
  }
}

// Short threads of light run past the edges of the view, never across the ring.
export function streaks(p: T.Object3D, color: string) {
  const n = 30
  const material = new T.MeshBasicMaterial({
    color: new T.Color(color).multiplyScalar(1.5),
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
    blending: T.AdditiveBlending,
    fog: false,
  })
  const m = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), material, n)
  m.frustumCulled = false
  m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  p.add(m)
  const o = new T.Object3D()
  return (d: number, y: number, power: number) => {
    m.visible = power > 0.01
    if (!m.visible) return
    material.opacity = 0.34 * clamp(power)
    for (let i = 0; i < n; i++) {
      const run = 46,
        z = (((i * 17.31 - d * 1.85) % run) + run) % run
      const a = i * 2.39996,
        r = 3.1 + ((i * 0.618) % 1) * 2.5
      o.position.set(Math.cos(a) * r * 1.2, y + 0.7 + Math.sin(a) * r, -d - z + 4)
      const near = smooth((run - z) / 14) * smooth(z / 5)
      o.scale.set(0.011 * near, 0.011 * near, (0.9 + 1.7 * ((i * 0.37) % 1)) * near)
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
    }
    m.instanceMatrix.needsUpdate = true
  }
}
