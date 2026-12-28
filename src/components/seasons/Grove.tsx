'use client';

// A spring shower against the study window and autumn light raking
// across the edge of a book. Keep both outside the type column. The
// only foreground accent belongs to the pixel cat above the byline.
import { useEffect } from 'react';
import { listenForHop } from './perch';
import Scene from './Scene';
import { pass, screen, uniforms, type Frame } from './gl';

const optics = `
float hash(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
  vec2 i=floor(p),u=fract(p);
  u=u*u*(3.-2.*u);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),
             mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
}
float grain(vec2 p){
  return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))))-.5;
}
vec3 paper(){return mix(vec3(.9882),vec3(.0863,.0863,.098),night);}
float margin(vec2 uv){
  float blank=smoothstep(245.,430.,(uv.x-.5)*size.x);
  return mix(.43*smoothstep(.48,1.,uv.x),.26+.74*blank,smoothstep(530.,1060.,size.x));
}
`;

// Normal, depth and coverage of beads of rain on a vertical pane.
// Small drops cling to the glass while larger ones hesitate, stretch
// and run. Use the same normal to bend and reflect the canopy light.
const rain = `#version 300 es
${uniforms}
${optics}
in vec2 uv;
out vec4 color;
vec4 drop(vec2 p,float scale,float seconds){
  vec2 q=p/scale;
  float col=floor(q.x);
  float speed=.7+.47*hash(vec2(col,12.));
  float slow=seconds*speed*.16;
  float slip=seconds*speed*1.32+hash(vec2(col,15.))*7.;
  float amount=slow-.12*sin(slip);
  q.y-=amount;
  q.y+=hash(vec2(col,52.))*31.;
  vec2 id=floor(q);
  float seed=hash(id);
  float radius=.037+.104*pow(seed,3.);
  vec2 c=vec2(.22+.56*hash(id+2.),.20+.6*hash(id+4.));
  vec2 local=fract(q)-c;
  local.x+=.008*sin(p.y*.077+col);
  float run=1.07-.18*cos(slip);
  local.y/=run;
  local/=radius;
  local.x*=1.-.16*local.y;
  float d=dot(local,local);
  float alpha=(1.-smoothstep(.77,1.2,d))*smoothstep(.2,.54,seed);
  return vec4(local,sqrt(max(0.,1.-d)),alpha);
}
void main(){
  vec2 p=uv*size;
  vec2 q=vec2(1.-uv.x,uv.y)*vec2(size.x/size.y,1.);
  float mist=exp(-1.96*length(q*vec2(1.14,1.)));
  float fade=margin(uv)*(1.-smoothstep(.59,1.18,length(q)));
  if(fade<.001){color=vec4(paper(),1.);return;}
  float tap=length(p-touch.xy);
  float gust=sin(touch.z*4.)*exp(-touch.z*1.9-.008*tap);
  vec4 a=drop(p,76.,t+gust);
  vec4 b=drop(p+187.,35.,0.);
  vec4 c=drop(p-24.,17.,0.);
  vec4 bead=a.a>b.a?a:b;
  if(bead.a<c.a)bead=c;
  vec2 l=bead.xy;
  float glass=bead.a*mix(1.-smoothstep(.12,.41,uv.y),
          smoothstep(250.,405.,p.x-.5*size.x),smoothstep(550.,985.,size.x));
  q+=glass*l*.039;
  vec2 wind=.028*vec2(sin(t*.51),cos(t*.65))+gust*.05;
  float leaves=noise(q*5.+wind)+.47*noise(q*10.+wind*2.);
  float sun=noise((q+wind*.48)*vec2(6.,4.));
  float ray=q.x-q.y*.73;
  float shafts=noise(vec2(18.*ray,t*.16))+.48*noise(vec2(46.*ray,t*.21));
  float dapples=smoothstep(.32,1.09,leaves)*(.68+.32*sun);
  vec3 green=mix(vec3(.536,.788,.571),vec3(.091,.226,.162),night);
  vec3 celadon=mix(vec3(.85,.961,.63),vec3(.184,.295,.119),night);
  vec3 light=mix(vec3(1.,1.,.923),vec3(.391,.473,.208),night);
  vec3 rgb=mix(green,celadon,dapples);
  rgb=mix(rgb,light,smoothstep(.54,1.71,shafts*.62+sun*.7));
  rgb=mix(paper(),rgb,min(1.,mist*1.26));
  // A bead inverts the horizon. Transmitted sunlight collects along
  // its lower lip, opposite the specular glint from the high window.
  float sky=smoothstep(-.75,.58,l.y-.37*l.x);
  float rim=pow(1.-bead.z,2.);
  float shine=exp(-34.*dot(l-vec2(.26,-.59),l-vec2(.26,-.59)));
  vec3 refracted=mix(green*.65,light,sky);
  refracted=mix(refracted,vec3(1.),shine+.42*rim*sky);
  rgb=mix(rgb,refracted,glass*(.26+.68*mist)*(.4+.57*bead.z));
  rgb+=grain(gl_FragCoord.xy)*.014;
  color=vec4(mix(paper(),rgb,fade),1.);
}`;

// Light leaking between a fan of pages. Project each edge from the
// common spine and convolve with a wider penumbra farther from it.
const pages = `#version 300 es
${uniforms}
${optics}
in vec2 uv;
out vec4 color;
void main(){
  vec2 q=vec2(1.-uv.x,uv.y)*vec2(size.x/size.y,1.);
  float fade=margin(uv)*(1.-smoothstep(.61,1.23,length(q)));
  if(fade<.001){color=vec4(paper(),1.);return;}
  float turn=sin(touch.z*3.14)*exp(-1.84*touch.z);
  float breeze=.06*sin(.53*t)+.028*sin(t*.71+.42);
  float x=q.x+.065;
  float y=q.y+.12;
  float angle=atan(y,x);
  float radius=length(vec2(x,y));
  float v=angle+.44*(radius-.55)+.049*sin(3.2*radius+angle*2.+t*.35)+breeze+.19*turn;
  float shade=noise(vec2(v*5.,.14*t));
  float edge=v*6.2+shade*1.15;
  float band=fract(edge);
  float blur=.083+.26*smoothstep(.18,.96,radius);
  float ridge=exp(-pow(abs(band-.51)/blur,2.));
  float beam=smoothstep(.12,.69,v)*(1.-smoothstep(.88,1.65,v));
  float amount=beam*exp(-1.76*radius);
  vec3 base=mix(vec3(.94,.664,.426),vec3(.26,.105,.082),night);
  vec3 light=mix(vec3(1.,.982,.801),vec3(.78,.407,.097),night);
  float sun=clamp(.14+.88*shade+.33*ridge+.17*cos(6.283*band),0.,1.);
  vec3 rgb=mix(paper(),base,.68*exp(-1.89*length(q)));
  rgb=mix(rgb,light,amount*(.32+1.33*sun));
  rgb+=vec3(.21,.091,.018)*amount*ridge;
  // Dust is visible only briefly as the light passes over it.
  vec2 cells=(uv*size+vec2(7.*sin(.4*t+uv.y*9.),2.6*t))/56.;
  vec2 id=floor(cells);
  vec2 seed=vec2(hash(id),hash(id+5.));
  vec2 d=(fract(cells)-(.16+.68*seed))*56.;
  float dust=exp(-dot(d,d)*(.15+seed.x*.83))*amount*(.25+.67*seed.x);
  rgb+=dust*vec3(1.,.85,.48)*(.8+sin(t+seed.y*17.)*.64);
  rgb+=.017*grain(gl_FragCoord.xy);
  color=vec4(mix(paper(),rgb,fade),1.);
}`;

function createGrove(gl: WebGL2RenderingContext, autumn: boolean) {
  const light = pass(gl, screen, autumn ? pages : rain);
  if (!light) return;
  return {
    draw(frame: Frame) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      light.use(frame);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose: light.dispose,
  };
}
const spring = (gl: WebGL2RenderingContext) => createGrove(gl, false);
const autumnScene = (gl: WebGL2RenderingContext) => createGrove(gl, true);
export default function Grove({ autumn }: { autumn: boolean }) {
  useEffect(() => listenForHop(autumn), [autumn]);
  return <Scene create={autumn ? autumnScene : spring} />;
}
