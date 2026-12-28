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
// A glint is a short, open section of a shaft. Use distance to a
// centreline, never an isoline of a 2D field (which closes into rings).
vec3 focus(vec2 p) {
  float lane=floor(p.x*9.);
  float id=lane*17.31;
  float time=t*(.53+.14*sin(id));
  float z=p.y-.46-.24*sin(time+id)-.17*sin(1.43*time+id*.56);
  float slant=.165*sin(id+time*.37);
  float centre=.5+.13*sin(time+id)+slant*sin(z*18.+.33*time)
               +.047*sin(36.*z+id-.76*time);
  float crest=fract(p.x*9.)-centre;
  float aperture=exp(-z*z*(144.+68.*cos(id)));
  float gate=aperture*smoothstep(.02,.96,.54+.46*sin(id-time*1.16));
  float spread=.151+.055*sin(id+.65*time);
  gate*=1.-smoothstep(.19,.33,abs(crest));
  vec3 sum=vec3(0.);
  // Overlapping bands give continuous colour at a focus, from deep
  // violet through cyan, yellow and amber to the longer wavelengths.
  for (int i=0;i<9;i++){
    float s=float(i)/8.;
    vec3 d=(s-vec3(.82,.51,.18))/vec3(.186,.159,.17);
    vec3 response=exp(-d*d);
    response.r+=.28*exp(-s*s*90.);
    float f=crest+(s*2.-1.)*spread;
    sum+=response*(exp(-f*f*240.)+.14*exp(-f*f*41.));
  }
  vec3 spectrum=sum/vec3(2.92,2.36,2.42);
  return gate*(spectrum+.63*exp(-crest*crest*540.));
}
void main(){
  // A narrow strip stores low-frequency scattering. The remaining rows
  // are for the finer surface image, which needs no depth integration.
  float row=gl_FragCoord.y;
  float axis=(uv.x-.5)*2.6;
  if(row>=24.){
    float y=1.16-(row-24.)/128.;
    color=vec4(focus(vec2(axis*1.15,y*1.08)),1.);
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
  vec2 at=vec2(.5+axis/2.6,(.5+23.*uv.y)/152.);
  float gate=exp(-4.8*axis*axis-1.48*y);
  float intensity=exp(-1.65*y);
  float glow=exp(-dot(p,p)*6.);
  // Separate the spectrum on the flanks. Where neighbouring rays
  // overlap, the channels recombine into white light.
  float split=(.005+.013*y)*(.75+.25*sin(10.*axis+1.4*y+t*.7));
  float core=texture(aperture,at).r;
  vec3 beam=vec3(texture(aperture,at-vec2(split,0.)).r,core,texture(aperture,at+vec2(split,0.)).r);
  vec3 flare=texture(aperture,vec2(at.x,(24.5+127.*(1.-uv.y))/152.)).rgb;
  flare=flare*.81+.19*dot(flare,vec3(.333));
  vec3 flux=(beam*.8+core*.36)*intensity
             +flare*gate*1.27*(1.-smoothstep(.22,.71,uv.y));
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
    height = 152;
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
