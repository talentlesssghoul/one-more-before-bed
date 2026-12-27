import * as T from 'three'
import { rng } from '../flight'

// A single seamless random field with mipmaps supplies all five skies.
// Coordinates live in world space. A camera turn changes the view through
// the atmosphere instead of dragging a painted horizon with the screen.
let field: T.DataTexture
export function cloudField() {
  if (!field) {
    const r = rng(7746),
      bytes = new Uint8Array(256 * 256 * 4)
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(r() * 256)
    field = new T.DataTexture(bytes, 256, 256)
    field.wrapS = field.wrapT = T.RepeatWrapping
    field.minFilter = T.LinearMipmapLinearFilter
    field.magFilter = T.LinearFilter
    field.generateMipmaps = true
    field.needsUpdate = true
    field.userData.keep = true
  }
  return field
}
export const weather = `
uniform sampler2D field;
uniform float minute;
float mist(vec2 p){
  vec2 f=fract(p);
  return texture2D(field,(floor(p)+.5+f*f*(3.-2.*f))/256.).r;
}
float billows(vec2 p){
  const mat2 twist=mat2(1.673,1.246,-1.246,1.673);
  float a=.522*mist(p);
  p=twist*p+vec2(.33,.17);
  a+=.268*mist(p);p=twist*p;
  a+=.136*mist(p);p=twist*p;
  a+=.074*mist(p);
  return a;
}
float constellations(vec2 p){
  vec2 cell=floor(p);
  vec3 spark=texture2D(field,(cell+.5)/256.).yzw;
  float d=length(fract(p)-.15-.7*spark.xy);
  float size=.027+spark.x*spark.x*.126;
  float fade=.69+.27*sin(minute*1.03+spark.z*867.);
  return smoothstep(.88,1.,spark.z)*fade*(1.-smoothstep(.005,size,d));
}
vec3 milkyWay(vec2 p,vec3 tint){
  float t=minute*.021;
  vec2 q=vec2(1.1*p.x-.52*p.y,.67*p.x+1.86*p.y);
  float n=billows(q*4.12+vec2(t,.04));
  float band=exp(-abs(q.y-.136-.4*(n-.5)) * 3.91);
  float gas=billows(q*11.5+vec2(.42*t,n)*1.8);
  float filaments=band*smoothstep(.16,.83,n+.53*gas-.221);
  vec3 glint=vec3(.911,.771,.956)*constellations(p*81.)+
       vec3(.423,.627,.997)*constellations(p*142.)*.426;
  return mix(tint,vec3(.069,.248,.503),smoothstep(.268,.667,gas))*
      filaments*(.38+gas)+glint*(.46+filaments);
}
vec3 clouds(vec2 p,vec3 col,vec3 bright){
  vec2 q=p*vec2(3.2,13.1);
  float t=minute*.039;
  float gas=billows(q+vec2(t,0.));
  float wisp=billows(2.22*q+vec2(t,gas));
  float density=smoothstep(.49,.75,gas+.27*wisp-.112);
  float rim=1.-smoothstep(.005,.088,abs(gas+.27*wisp-.71));
  float amount=density*(.117+.49*smoothstep(.04,.61,p.y));
  return mix(col,bright,amount)+bright*rim*.069;
}
`

export const skydome =
  weather +
  `
varying vec3 ray;
uniform vec3 topCol,edge,bottom;
void main(){
  vec3 d=normalize(ray);
  float y=d.y;
  vec2 p=d.xy/max(.35,-d.z);
  vec3 c=mix(edge,topCol,smoothstep(-.065,.58,y));
  c=mix(c,bottom,smoothstep(.0,.46,-y));
  #if SETTING == 0
    c+=milkyWay(p+vec2(0.,.12),vec3(.474,.082,.28))*.53;
    c+=vec3(.48,.084,.43)*exp(-abs(y)*17.9);
    float area=abs(p.x);
    float spires=mist(vec2(floor(area*48.)*.97,186.))*.29-.159;
    c=mix(c,vec3(.019,.004,.04),.86*step(y,spires));
    vec2 neon=fract(p*vec2(236.,184.));
    c+=vec3(.12,.37,.94)*step(y,spires)*step(.78,mist(floor(p*183.)))*step(neon.y,.61)*step(neon.x,.38);
  #elif SETTING == 1
    float n=billows(vec2((p.x+.35*y)*8.+minute*.039,y*1.7));
    float rays=pow(n,3.6)*(.32+smoothstep(-.46,.48,y));
    c+=vec3(.023,.44,.389)*rays;
    c+=vec3(.007,.104,.186)*exp(-length(p-vec2(.14,.3))*3.6);
  #elif SETTING == 2
    float warm=exp(-length(p-vec2(.491,.27))*3.81);
    c=mix(c,vec3(.176,.088,.273),smoothstep(.104,.39,y)*.59);
    c=clouds(p,c,vec3(.992,.436,.37));
    c+=vec3(.923,.524,.266)*warm+vec3(.737,.468,.299)*smoothstep(.863,.89,warm);
    for(int i=1;i<=3;i++){
      float a=float(i);
      float h=.095*mist(vec2(p.x*4.+a*2.,a))+.067*mist(vec2(p.x*12.,a))-.039*a-.128;
      c=mix(c,mix(vec3(.754,.203,.238),vec3(.163,.106,.209),a*.25),smoothstep(.0,.01,h-y)*.64);
    }
  #elif SETTING == 3
    c*=vec3(.518,.631,.783);
    c+=milkyWay(p+vec2(-.169,.121),vec3(.51,.071,.319));
    c+=vec3(.19,.054,.203)*exp(-length(p*vec2(2.18,4.12))*1.76);
  #elif SETTING == 4
    vec2 sun=p-vec2(-.157,.127);
    float rad=length(sun);
    float flare=exp(-rad*4.1);
    c=mix(c,vec3(.109,.053,.238),.92*smoothstep(.0,.391,y));
    c=clouds(p,c,vec3(1.,.394,.259));
    c+=vec3(1.26,.514,.152)*flare;
    c+=vec3(2.2,2.16,1.26)*(1.-smoothstep(.109,.112,rad));
    c+=vec3(.281,.114,.043)*exp(-abs(sun.y)*191.)*exp(-abs(sun.x)*2.);
    for(int i=1;i<=3;i++){
      float layer=float(i);
      float h=.047*mist(vec2(p.x*8.,layer*19.))+.024*mist(vec2(p.x*23.,layer))
         +.126*sin(p.x*5.+layer*.76)*sin(p.x*6.8-layer)-.012-.082*layer;
      c=mix(c,mix(vec3(.625,.154,.216),vec3(.076,.022,.182),layer*.23),.87*smoothstep(.0,.006,h-y));
    }
  #else
    c=clouds(p,c,edge*.79+vec3(.119,.043,.18));
    c+=vec3(.791,.618,1.)*constellations(p*58.)*.406;
  #endif
  gl_FragColor=vec4(c,1.);
}`
