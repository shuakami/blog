'use client';

// High summer, looking up through clear water. The sun is just above
// the right edge. Surface ripples split the light into shafts that spread
// toward the viewer and dissolve into the page. There is no visible floor.
import Scene from './Scene';
import { pass, screen, uniforms, type Frame } from './gl';

// Integrate the shafts by angle and depth, where radiance varies slowly
// along a beam. Reuse this small field across all screen resolutions.
const surface = `#version 300 es
${uniforms}
in vec2 uv;
out vec4 color;
float wave(float x,float z,float time){
  return .49*sin(11.4*x+time*.51+z)+.32*sin(21.6*x-time*.63+z*2.7)
       + .18*sin(39.*x+time*.47-1.4*z)+.09*cos(71.8*x+time*.81+z)
       + .08*sin(127.*x-time*.87+3.2*z)+.046*cos(227.*x+time*.68-z);
}
float intensity(float x,float z){
  float w=wave(x,z,t);
  vec2 normal=normalize(vec2(-.106*w,1.));
  vec2 sun=normalize(vec2(-.83,-1.));
  vec2 direction=refract(sun,normal,1./1.333);
  vec2 resting=refract(sun,vec2(0.,1.),1./1.333);
  float a=x+.72*(direction.x-resting.x);
  // Uneven aperture, fine highlights and penumbra at the waterline.
  float gate=exp(-7.4*a*a);
  float broad=.52+.36*sin(18.*a+1.4*w)+.15*cos(38.*a+z);
  float fine=.45+.29*sin(103.*a+z*2.+w)+.21*cos(211.*a-2.*z);
  return gate*(.09+max(0.,broad)*(.12+.885*fine));
}
// At the folds of the wavefront the rays bunch together. A narrow white
// core and a wide halo share the same moving ridgeline. Air to water
// dispersion is deliberately magnified so it reads even at phone scale.
vec3 focus(vec2 p) {
  float w=wave(p.x,p.y,t);
  vec2 q=p+vec2(.014*w+.013*sin(12.*p.y-.52*t),.012*w);
  float a=sin(14.*q.x+5.5*q.y+t*.43)+.53*sin(24.*q.y-12.*q.x-t*.67)
       +.30*cos(38.*q.x+29.*q.y+.81*t)+.14*cos(62.*q.y-14.*q.x-.87*t);
  float b=cos(28.*q.x-15.*q.y-.5*t)+.67*sin(21.*q.y+7.*q.x+.76*t);
  float crest=a+.52*b-.75;
  float spread=.23+.175*sin(10.*q.x+7.*q.y-.43*t);
  float gate=smoothstep(-.4,1.7,b+sin(7.*q.y+8.*q.x+t*.47));
  vec3 sum=vec3(0.);
  // Overlapping bands give continuous colour at a focus, from deep
  // violet through cyan, yellow and amber to the longer wavelengths.
  for (int i=0;i<9;i++){
    float s=float(i)/8.;
    vec3 d=(s-vec3(.82,.51,.18))/vec3(.186,.159,.17);
    vec3 response=exp(-d*d);
    response.r+=.28*exp(-s*s*90.);
    float f=crest+(s*2.-1.)*spread;
    sum+=response*(exp(-f*f*160.)+.16*exp(-f*f*13.));
  }
  vec3 spectrum=sum/vec3(2.92,2.36,2.42);
  return gate*(spectrum+.48*exp(-crest*crest*240.));
}
void main(){
  // A narrow strip stores low-frequency scattering. The remaining rows
  // are for the finer surface image, which needs no depth integration.
  float row=gl_FragCoord.y;
  float axis=(uv.x-.5)*2.6;
  if(row>=24.){
    float y=1.16-(row-24.)/320.;
    color=vec4(focus(vec2(axis*1.3,y*1.67)),1.);
    return;
  }
  float y=1.16-row/24.;
  float radiance=0.;
  float norm=0.;
  for(int i=0;i<12;i++){
    float z=(float(i)+.5)/12.;
    float offset=(z-.5)*(.031+.064*y);
    float scatter=exp(-z*(.79+1.6*y));
    radiance+=intensity(axis+offset,1.-z)*scatter;
    norm+=scatter;
  }
  color=vec4(radiance/norm,0.,0.,1.);
}`;

const shafts = `#version 300 es
${uniforms}
uniform sampler2D aperture;
in vec2 uv;
out vec4 color;
void main(){
  float mobile=1.-smoothstep(480.,1050.,size.x);
  vec2 p=(uv-vec2(.90,-.16))*vec2(size.x/size.y,1.);
  float aspect=clamp(size.x/size.y,.45,1.65);
  float y=p.y;
  float span=.34+1.04*y;
  float axis=(p.x+.53*aspect*(y-.12))/span;
  float phase=length(uv*size-touch.xy)-145.*touch.z;
  axis+=.026*sin(phase*.07)*exp(-phase*phase*.00022-1.45*touch.z);
  vec2 at=vec2(.5+axis/2.6,(.5+23.*uv.y)/344.);
  float gate=exp(-4.8*axis*axis-1.48*y);
  float intensity=exp(-1.65*y);
  float glow=exp(-dot(p,p)*6.);
  // Separate the spectrum on the flanks. Where neighbouring rays
  // overlap, the channels recombine into white light.
  float split=(.005+.013*y)*(.75+.25*sin(10.*axis+1.4*y+t*.7));
  float core=texture(aperture,at).r;
  vec3 beam=vec3(texture(aperture,at-vec2(split,0.)).r,core,texture(aperture,at+vec2(split,0.)).r);
  vec3 flare=texture(aperture,vec2(at.x,(24.5+319.*(1.-uv.y))/344.)).rgb;
  flare=flare*.95+.05*dot(flare,vec3(.333));
  vec3 flux=(beam*.8+core*.36)*intensity
             +flare*gate*1.75*(1.-smoothstep(.22,.71,uv.y));
  float body=smoothstep(.15,.43,abs(uv.x-.5));
  float contrast=mix(.34,1.,body)*mix(1.,.7,mobile)*mix(smoothstep(.09,.57,uv.x),1.,mobile);
  float haze=.77*exp(-1.78*length(p))+.63*gate;
  vec3 tint=vec3(.229,.171,.126)*haze;
  vec3 energy=flux-dot(flux,vec3(.333));
  vec3 day=vec3(.9882)-tint+energy*1.78+flux*.196+.037*glow;
  vec3 dusk=vec3(.0863,.0863,.098)+vec3(.031,.084,.122)*haze+flux*1.04+glow*.12;
  vec3 paper=mix(vec3(.9882),vec3(.0863,.0863,.098),night);
  vec3 rgb=mix(paper,mix(day,dusk,night),contrast);
  // Suspended specks briefly light up as the shafts pass them.
  vec2 cell=(uv*size+vec2(4.*sin(t*.49+uv.y*7.),t*4.))/59.;
  vec2 id=floor(cell);
  vec2 seed=fract(sin(vec2(dot(id,vec2(71.17,3.19)),dot(id,vec2(23.5,57.3))))*712.51);
  vec2 d=(fract(cell)-(.12+.76*seed))*59.;
  float glint=exp(-dot(d,d)*mix(.13,1.5,seed.x))*core*intensity;
  color=vec4(rgb+glint*.79,1.);
}`;
function createPool(gl: WebGL2RenderingContext) {
  const water = pass(gl, screen, surface);
  const light = pass(gl, screen, shafts);
  const map = gl.createTexture();
  const target = gl.createFramebuffer();
  function dispose() {
    gl.deleteTexture(map);
    gl.deleteFramebuffer(target);
    light?.dispose();
    water?.dispose();
  }
  if (!water || !light || !map || !target) {
    dispose();
    return;
  }
  const width = 800,
    height = 344;
  gl.bindTexture(gl.TEXTURE_2D, map);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, target);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, map, 0);
  return {
    draw(frame: Frame) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      gl.viewport(0, 0, width, height);
      water.use(frame);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      light.use(frame);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose,
  };
}
export default function Pool() {
  return <Scene create={createPool} />;
}
