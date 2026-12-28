'use client';

// Morning at a spring pond. Blush petals skim a reflection of young
// leaves, each landing sending out a wake. In October a flock banks
// past a low apricot sun. Keep both scenes clear of the reading column.
import { canopy, mapleTargets } from './botany';
import { pass, screen, uniforms, type Frame } from './gl';
import Scene from './Scene';

const optics = `
float hash(float n){ return fract(sin(n*71.319+51.7)*8713.37); }
float grain(vec2 p){
  return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))))-.5;
}
float mobile(){return 1.-smoothstep(520.,1050.,size.x);}
vec3 paper(){return mix(vec3(.9882),vec3(.0863,.0863,.098),night);}
mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
`;

// The same time and coordinates drive the falling petal, contact,
// floating drift and the reflected wavefront.
const pond = `
float age(float i){return mod(t+2.95+i*3.75,15.)-4.;}
vec2 landing(float i){
  vec2 point=vec2(.84,.286);
  if(i==1.) point=vec2(.145,.69);
  if(i==2.) point=vec2(.87,.79);
  if(i==3.) point=vec2(.183,.24);
  point.x=mix(point.x,point.x<.5?.074:.92,mobile());
  return point*size;
}
vec2 ripple(vec2 delta,float s){
  if(s<=0. || s>=3.8)return vec2(0.);
  delta.y*=2.46;
  float r=length(delta);
  float q=r-(96.-mobile()*44.)*s;
  float a=exp(-q*q/(200.+330.*s)-.55*s)*(1.-smoothstep(2.45,3.8,s));
  return delta/max(1.,r)*sin(q*.245-.8*s)*a*smoothstep(0.,.16,s);
}
`;

const springSky = `#version 300 es
${uniforms}
${optics}
${pond}
uniform sampler2D leaves;
in vec2 uv;
out vec4 color;
void main(){
  vec2 p=uv*size;
  vec2 slope=ripple(p-touch.xy,touch.z*1.5);
  for(int i=0;i<4;i++){
    slope+=ripple(p-landing(float(i)),age(float(i)));
  }
  float wind=sin(p.y*.063+p.x*.009+t*.89)+.45*sin(.156*p.y-.019*p.x-t*1.11)
             +.22*cos(.35*p.y+p.x*.006+t*.58);
  float highlights=wind+.41*cos(p.x*.038-p.y*.08+t*.32);
  vec2 drift=vec2(.012*sin(uv.y*6.+t*.51),.009*sin(t*.67-6.*uv.x));
  vec2 q=uv+drift+vec2(.003,.012)*wind+slope*vec2(.052,.19);
  float x=1.-q.x;
  float a=textureLod(leaves,clamp(vec2(x,q.y)*.52+.064,.02,.473),2.55).a;
  float b=textureLod(leaves,clamp(vec2(x,q.y)*.46+.039,.03,.47)+vec2(.5,0.),3.86).a;
  float c=textureLod(leaves,clamp(vec2(q.x,1.-q.y)*.52+.081,.03,.47),3.7).a;
  float side=smoothstep(.052,.44,abs(uv.x-.5));
  float near=exp(-length(vec2(1.-uv.x,uv.y)*vec2(2.5,1.84)));
  float far=exp(-length(vec2(uv.x,1.-uv.y)*vec2(3.45,2.65)));
  float depth=(near*1.13+far*.86)*side;
  float reflection=clamp((a*.6+b*.4)*near*1.57+c*far*.91,0.,1.);
  float flash=pow(max(0.,highlights*.48),12.);
  // Wind-broken glints. Each passes from a soft blur through sharp focus.
  vec2 cell=p/vec2(79.,43.)+vec2(.03*t,.06*sin(t*.65));
  float seed=dot(floor(cell),vec2(71.,149.));
  vec2 offset=fract(cell)-(.19+.62*vec2(hash(seed),hash(seed+.72)));
  float r=length(offset*vec2(1.25,1.74));
  float f=sin(t*1.38+seed*18.49);
  float glint=exp(-r*r*(80.+66.*f))*smoothstep(.19,1.,f)*hash(seed+1.);
  vec3 jade=mix(vec3(.583,.836,.751),vec3(.107,.246,.234),night);
  vec3 lime=mix(vec3(.897,.969,.721),vec3(.215,.375,.182),night);
  vec3 sun=mix(vec3(1.,1.,.949),vec3(.38,.5,.301),night);
  vec3 surface=mix(lime,jade,smoothstep(.06,.81,reflection+.1*sin(uv.y*9.)));
  surface=mix(surface,sun,.52*(1.-a)*b+.37*flash);
  vec3 rgb=mix(paper(),surface,clamp(depth,0.,1.)*(1.-.33*mobile()));
  float light=slope.y*.154+slope.x*.061;
  rgb+=vec3(.94,1.,.88)*(light+.34*abs(light))*(.39+.76*side);
  rgb+=depth*(flash*.52+glint*.59+grain(gl_FragCoord.xy)*.012);
  color=vec4(rgb,1.);
}`;

const petals = `#version 300 es
${uniforms}
${optics}
${pond}
out vec2 local;
flat out vec3 state;
void main(){
  int id=gl_InstanceID;
  float i=float(id%4);
  float seed=float(id)+.31;
  float s=age(i);
  vec2 target=landing(i);
  float twist=seed*7.13;
  float scale=mix(1.,.62,mobile());
  float hue=hash(seed);
  float radius=scale*(14.+hue*7.);
  float alpha=1.;
  if(id>=4){
    // Smaller petals already caught in each of the eddies.
    target+=vec2(1.,.85)*(turn(twist)*vec2((.21+.79*hash(seed+92.))*min(245.,size.x*.17),0.));
    radius*=.39+.45*hue;
    s=t*.27;
    alpha=.86;
  }
  float air=min(0.,s);
  float lake=max(0.,s);
  vec2 fall=vec2(39.*(sin(2.16*air+twist)-sin(twist))+18.*air,76.*air);
  vec2 drift=vec2(lake*4.+8.*(sin(lake*.69+twist)-sin(twist)),4.*lake+2.*sin(lake*2.));
  vec2 center=target+(fall+drift)*scale;
  if(id<4)alpha=smoothstep(-4.,-2.8,s)*(1.-smoothstep(8.,10.9,s));
  vec2 away=center-touch.xy;
  center+=away*exp(-length(away)*.011-touch.z*2.)*sin(touch.z*4.);
  float roll=twist+air*2.7+lake*.12;
  vec2 u=vec2(gl_VertexID==1||gl_VertexID==3,gl_VertexID>=2)*2.-1.;
  vec2 q=turn(roll)*vec2(u.x*(.93+.21*sin(air*4.+twist)),u.y);
  q.y*=mix(.57,.88,smoothstep(0.,.68,-air));
  float side=smoothstep(.17,.34,abs(center.x/size.x-.5));
  alpha*=mix(.1,1.,side*mix(smoothstep(262.,320.,abs(center.x-.5*size.x)),1.,mobile()))*mix(1.,.68,mobile());
  state=vec3(hue,alpha,roll);
  local=u;
  gl_Position=vec4((2.*(center+radius*q)/size-1.)*vec2(1.,-1.),0.,1.);
}`;

const blush = `#version 300 es
${uniforms}
in vec2 local;
flat in vec3 state;
out vec4 color;
void main(){
  vec2 q=local*vec2(1.54,1.18);
  q.x+=.18*q.y*q.y;
  q.x*=1.+.46*q.y;
  q.y-=.195*exp(-42.*q.x*q.x)*max(0.,-q.y);
  float d=length(q)-.87;
  float blade=1.-smoothstep(-.081,.064,d);
  float shadow=.085*exp(-abs(d)*5.);
  float alpha=state.y*max(blade,shadow);
  float fold=.5+.5*sin(q.x*4.+state.z);
  vec3 pink=mix(vec3(.942,.405,.547),vec3(.999,.826,.876),.27+.58*state.x);
  vec3 rgb=mix(pink,vec3(1.,.969,.952),.54*fold-.16*q.y);
  rgb=mix(vec3(.46,.535,.426),rgb,smoothstep(.0,.39,blade))*(1.-.38*night);
  color=vec4(rgb*alpha,alpha);
}`;

const dusk = `
vec2 sunset(){
  return mix(vec2(.853,.311),vec2(.878,.173),mobile());
}
float sunlight(vec2 uv){
  return length((uv-sunset())*size)/clamp(size.x*.049,22.,94.);
}
`;

const evening = `#version 300 es
${uniforms}
${optics}
${dusk}
in vec2 uv;
out vec4 color;
void main(){
  float r=sunlight(uv);
  float haze=exp(-.29*r);
  float glow=exp(-1.4*max(0.,r-1.));
  float edge=smoothstep(.5,1.03,uv.x)*(1.-smoothstep(.06,1.,uv.y));
  float light=1.-smoothstep(.98,1.018,r);
  float y=(uv.y-sunset().y)*size.y;
  float streak=sin(.21*y+uv.x*5.+.094*t)+.41*sin(.43*y+uv.x*13.-.09*t);
  float cirrus=smoothstep(.0,1.53,streak)*exp(-.0016*(y-27.)*(y-27.));
  vec3 rose=mix(vec3(.957,.68,.575),vec3(.353,.109,.135),night);
  vec3 apricot=mix(vec3(1.,.821,.478),vec3(.648,.223,.077),night);
  vec3 sun=mix(vec3(1.,.998,.938),vec3(1.,.779,.42),night);
  vec3 sky=mix(rose,apricot,.16+.61*haze+.17*streak*cirrus);
  vec3 rgb=mix(paper(),sky,clamp(.42*edge+.61*haze,0.,1.)*(1.-.35*mobile()));
  rgb+=vec3(.12,.076,.034)*glow+edge*grain(gl_FragCoord.xy)*.021;
  rgb=mix(rgb,sun,light*(1.-.28*cirrus)*(1.-.46*mobile()));
  color=vec4(rgb,1.);
}`;

// The centreline rolls like a small murmuration. Every bird travels
// along it independently, banking with the local slope. The wing tips
// trail the shoulder stroke, and the flock parts around a touch.
const flight = `#version 300 es
${uniforms}
${optics}
${dusk}
layout(location=1) in vec2 target;
out vec2 local;
flat out vec3 state;
float path(float x,float z){
  return .035+.079*sin(x*6.9+1.18+t*.35+z*.3)+.063*cos(x*4.1-t*.28)+.34*x;
}
void main(){
  float i=float(gl_InstanceID)+.04;
  float a=hash(i),b=hash(i+19.2),z=hash(i+62.);
  float closeUp=step(624.,i);
  float phase=fract(a+.024*t*(1.+z*.54));
  float x=(phase-.5)*.78;
  float spread=(.026+.056*(.5+.5*sin(9.*x+z*2.-.45*t)))*(1.+1.55*closeUp);
  float jitter=(b+hash(i+4.28)+hash(i+741.)-1.5)*spread;
  float y=path(x,z)+jitter+.009*sin(20.*x+t*.56+z*4.);
  vec2 position=sunset()*size+vec2(x,y)*min(size.x*.62,size.y*.78);
  // The silhouette is briefly visible in the first pass, and can be
  // recalled by tapping the sun even after the scene has come to rest.
  float moment=smoothstep(6.,9.2,t)*(1.-smoothstep(10.1,13.4,t));
  float tap=(1.-smoothstep(1.7,2.7,sunlight(touch.xy/size)))
    *smoothstep(.0,.9,touch.z)*(1.-smoothstep(1.32,2.47,touch.z));
  float gather=max(moment,tap)*(1.-closeUp);
  vec2 aim=target+vec2(cos(t*2.+i),sin(t*2.4+i))*.017;
  vec2 leaf=sunset()*size+turn(-.39+.16*sin(t*.45))*aim*clamp(size.x*.061,24.,114.);
  position=mix(position,leaf,gather);
  vec2 away=position-touch.xy;
  float dist=length(away);
  position+=away/max(1.,dist)*sin(3.14*min(1.,touch.z*.45))*exp(-.008*dist)*89.*(1.-gather);
  float roll=atan((path(x+.006,z)-path(x,z))/.006)*.57+.51*(z-.5);
  float radius=(2.35+z*z*3.07+closeUp*(5.+8.*b))*mix(1.,.56,mobile());
  float beat=(t+gather*min(touch.z,2.5)*step(42.49,t))*(6.+z*4.7)+i*37.;
  float alpha=(.43+.53*z)*smoothstep(.0,.21,phase)*(1.-smoothstep(.8,1.,phase));
  float margin=mix(smoothstep(277.,356.,position.x-.5*size.x),smoothstep(.68,.81,position.x/size.x),mobile());
  alpha=mix(alpha,.95,smoothstep(.8,1.,gather)*.95);
  alpha*=margin*(1.-mobile()*.59);
  state=vec3(beat,alpha,z);
  local=vec2(gl_VertexID==1||gl_VertexID==3,gl_VertexID>=2)*2.-1.;
  gl_Position=vec4(((position+turn(roll)*radius*local)/size*2.-1.)*vec2(1.,-1.),0.,1.);
}`;

const wings = `#version 300 es
${uniforms}
in vec2 local;
flat in vec3 state;
out vec4 color;
void main(){
  float x=abs(local.x);
  float arc=sin(state.x-.72*x)*x*.56-.168*sin(3.14*x);
  float w=.14*(1.-x*x)+.056*exp(-x*x*90.);
  float d=abs(local.y-arc)-w;
  float aa=max(.04,fwidth(d)*.61);
  float alpha=state.y*(1.-smoothstep(-aa,aa,d))*(1.-smoothstep(.77,1.,x));
  vec3 ink=mix(vec3(.17,.122,.157),vec3(.48,.217,.118),1.-state.z);
  ink*=1.-night*.65;
  color=vec4(ink*alpha,alpha);
}`;

function createGrove(gl: WebGL2RenderingContext, autumn: boolean) {
  const sky = pass(gl, screen, autumn ? evening : springSky);
  const detail = pass(gl, autumn ? flight : petals, autumn ? wings : blush);
  const mask = autumn ? null : gl.createTexture();
  const points = autumn ? gl.createBuffer() : null;
  function dispose() {
    sky?.dispose();
    detail?.dispose();
    gl.deleteTexture(mask);
    gl.deleteBuffer(points);
  }
  if (!sky || !detail || (autumn ? !points : !mask)) {
    dispose();
    return;
  }
  if (mask) {
    const image = canopy();
    gl.bindTexture(gl.TEXTURE_2D, mask);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
    image.width = image.height = 0;
  }
  if (points) {
    gl.bindBuffer(gl.ARRAY_BUFFER, points);
    gl.bufferData(gl.ARRAY_BUFFER, mapleTargets(641), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(1, 1);
  }
  return {
    draw(frame: Frame) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.disable(gl.BLEND);
      sky.use(frame);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      detail.use(frame);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, autumn ? 641 : 23);
    },
    dispose,
  };
}
const spring = (gl: WebGL2RenderingContext) => createGrove(gl, false);
const autumnScene = (gl: WebGL2RenderingContext) => createGrove(gl, true);
export default function Grove({ autumn }: { autumn: boolean }) {
  return <Scene create={autumn ? autumnScene : spring} />;
}
