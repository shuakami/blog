'use client';

// Midday at an outdoor pool. Sunlight bends through the moving surface
// onto pale tiles. A tangerine vinyl ring rides the same water, with a
// white seam at its waterline and a displaced shadow on the pool floor.
import Scene from './Scene';
import { pass, screen, uniforms, type Frame } from './gl';

const water = `
vec2 slope(vec2 p) {
  vec2 s = vec2(.113,.034)*cos(dot(p,vec2(.044,.013)) + t*.82)
         + vec2(-.051,.137)*cos(dot(p,vec2(-.021,.053)) - t*.56)
         + vec2(.067,.084)*sin(dot(p,vec2(.038,.047)) - t*.43)
         + vec2(-.054,.03)*sin(dot(p,vec2(-.077,.044)) - t*1.12)
         + vec2(.017,.036)*sin(dot(p,vec2(.043,.092)) + t*1.27);
  vec2 d = p - touch.xy;
  float r = length(d), wave = r - touch.z * 126.;
  s += d / max(1.,r) * sin(.18*wave) * .17 * exp(-.001*wave*wave)
         * smoothstep(0.,.12,touch.z) * (1. - smoothstep(.15,2.4,touch.z));
  return s;
}
`;

// Forward-project a mesh of rays through air into water. The projected
// area of each triangle determines irradiance; folds add in the light map.
const rays = `#version 300 es
${uniforms}
${water}
uniform vec2 grid;
out vec2 source;
void main() {
  vec2 index = vec2(mod(float(gl_VertexID),grid.x),floor(float(gl_VertexID)/grid.x));
  source = index / (grid - 1.) * (size + 176.) - 88.;
  vec3 n = normalize(vec3(-slope(source),1.));
  vec3 ray = refract(normalize(vec3(.16,.11,-1.)),n,1./1.333);
  vec2 floorPoint = source - 219.*ray.xy/ray.z;
  gl_Position = vec4((floorPoint/size*2.-1.)*vec2(1.,-1.),0.,1.);
}`;
const focus = `#version 300 es
precision highp float;
uniform float texelArea;
in vec2 source;
out vec4 color;
void main(){
  vec2 a=dFdx(source), b=dFdy(source);
  float power=abs(a.x*b.y-a.y*b.x)/texelArea;
  color = vec4(min(power*.11,1.));
}`;

const shade = `#version 300 es
${uniforms}
${water}
uniform sampler2D caustics;
in vec2 uv;
out vec4 color;

float tube(vec3 p) {
  return length(vec2(length(p.xy)-.747, p.z))-.25;
}

vec3 vinyl(vec3 p, vec3 view, float spin) {
  vec2 radial = normalize(p.xy);
  float angle = atan(p.y,p.x) + spin;
  float stripe = cos(6.*angle);
  float seam = exp(-abs(stripe)*23.);
  vec3 n = normalize(p - vec3(radial*.747,0.));
  // Heat-welds and the slight fluting of the inflated shell.
  n.xy += vec2(-radial.y,radial.x) * (.07*sin(angle*12.) + seam*.19*sign(stripe));
  n = normalize(n);
  vec3 l = normalize(vec3(-.48,-.68,.62));
  float light = max(dot(n,l),0.);
  vec3 coral = vec3(1.,.285,.089);
  vec3 paint = mix(coral,vec3(1.,.991,.898),smoothstep(-.035,.035,stripe));
  float inside = max(0.,-dot(radial,n.xy));
  vec3 lit = paint * (.76 + .28*light - .14*inside - .09*seam);
  lit += vec3(.02,.115,.135) * max(-n.z,0.);
  vec3 reflected = reflect(-view,n);
  float windowLight = smoothstep(.44,.51,reflected.z) * (1.-smoothstep(.69,.76,reflected.x));
  float sheen = .082*windowLight + .33*pow(max(0.,dot(reflected,l)),38.);
  sheen += .56*pow(max(0.,dot(reflected,l)),260.);
  float fresnel = pow(1.-clamp(dot(n,view),0.,1.),3.);
  lit = mix(lit,vec3(1.),sheen + .37*fresnel);
  return lit * mix(vec3(1.),vec3(.64,.71,.78),night);
}

void main(){
  vec2 p = uv * size;
  float gap = max(0., size.x-620.);
  float mobile = 1.-step(961.,size.x);
  float radius = mix(clamp(gap*.10,46.,95.),clamp(size.x*.075,21.,38.),mobile);
  vec2 center = vec2(size.x - mix(clamp(gap*.21,84.,228.),radius*1.43,mobile),
                     mix(clamp(size.y*.23,128.,246.), 115.,mobile));
  center += radius*vec2(.095*sin(.48*t),.054*cos(.78*t));
  float bob = exp(-.000095*dot(touch.xy-center,touch.xy-center)-2.7*touch.z)*sin(10.*touch.z);
  center.y += bob*radius*.13;
  vec2 q = (p-center)/radius;
  vec2 uvLight = vec2(uv.x,1.-uv.y);
  vec2 pixel = 1./size;
  float flux = .5*texture(caustics,uvLight).r
             + .25*texture(caustics,uvLight+pixel*1.3).r
             + .25*texture(caustics,uvLight-pixel*1.3).r;
  float shade = smoothstep(.14,.49,abs(uv.x-.5));
  float wet = .083 + (.42+.31*shade)*shade + .19*pow(uv.y,4.);
  wet *= 1.-.35*(1.-smoothstep(.08,.20,uv.x))*(1.-smoothstep(.30,.59,uv.y));
  wet = min(1., mix(wet,.47*wet+.058,mobile));
  vec3 base = mix(vec3(.9882),vec3(.0863,.0863,.098),night);
  vec3 waterColor = mix(vec3(.65,.889,.968), vec3(.035,.169,.218),night);
  float sparkle = smoothstep(.025,.66,flux);
  vec3 bottom = waterColor + mix(vec3(.39,.18,.098),vec3(.127,.249,.277),night)*sparkle;
  vec3 rgb = mix(base,bottom,wet);
  if(home>.5 && dot(q,q) < 5.) {
    vec2 s = slope(p);
    float shadow = abs(length((q-vec2(.25,.39) + s*.18)*vec2(1.,1.11)) - .75);
    rgb *= 1.-vec3(.205,.113,.068)*exp(-7.7*shadow*shadow);
    float dist = length(q*vec2(1.,1.12));
    float swell = dist + dot(s,q)*.11;
    float rim = sin(48.*swell-2.9*t)*exp(-abs(dist-1.)*6.);
    rgb += vec3(.058,.044,.036)*rim;
    // Orthographic rays in the tilted local frame of the ring.
    float pitch = .47 + .047*sin(t*1.26) + bob*.13;
    vec3 view = vec3(0.,sin(pitch),cos(pitch));
    vec3 origin = vec3(q.x,q.y*view.z,-q.y*view.y);
    float z = .83;
    float d = 0.;
    for(int i=0;i<20;++i) {
      d=tube(origin+z*view);
      if(d<.001 || z<-.8) break;
      z-=d;
    }
    vec3 hit = origin + z*view;
    float aa = .6/radius;
    if(z>-.8 && d<aa) {
      vec3 rubber = vinyl(hit,view,.34 + .11*sin(.39*t));
      float line = hit.z + .077 + s.y*.071;
      rubber = mix(mix(rubber,waterColor,.51),rubber,smoothstep(-.01,.015,line));
      rubber += vec3(.14)*exp(-abs(line)*110.);
      rgb = mix(rgb,rubber,1.-smoothstep(.001,aa,d));
    }
  }
  color=vec4(rgb,1.);
}`;

function createPool(gl: WebGL2RenderingContext) {
  const mesh = pass(gl, rays, focus);
  const floor = pass(gl, screen, shade);
  const map = gl.createTexture(),
    target = gl.createFramebuffer(),
    indices = gl.createBuffer();
  function dispose() {
    gl.deleteTexture(map);
    gl.deleteFramebuffer(target);
    gl.deleteBuffer(indices);
    mesh?.dispose();
    floor?.dispose();
  }
  if (!mesh || !floor || !map || !target || !indices) {
    dispose();
    return;
  }
  const grid = mesh.location('grid'),
    area = mesh.location('texelArea');
  gl.bindTexture(gl.TEXTURE_2D, map);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
  let cols = 0,
    rows = 0,
    w = 0,
    h = 0,
    count = 0;
  return {
    draw(frame: Frame) {
      const { width, height } = frame;
      const ratio = Math.min(1, 1220 / width, 960 / height);
      if (w !== Math.ceil(width * ratio) || h !== Math.ceil(height * ratio)) {
        w = Math.ceil(width * ratio);
        h = Math.ceil(height * ratio);
        cols = Math.ceil(((width + 176) * ratio) / 6) + 1;
        rows = Math.ceil(((height + 176) * ratio) / 6) + 1;
        const elements = new Uint32Array((cols * 2 + 1) * (rows - 1));
        count = 0;
        for (let y = 0; y < rows - 1; y++) {
          for (let x = 0; x < cols; x++) {
            elements[count++] = y * cols + x;
            elements[count++] = (y + 1) * cols + x;
          }
          elements[count++] = 0xffffffff;
        }
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, elements, gl.STATIC_DRAW);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, target);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, map, 0);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      gl.viewport(0, 0, w, h);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.clear(gl.COLOR_BUFFER_BIT);
      mesh.use(frame);
      gl.uniform2f(grid, cols, rows);
      gl.uniform1f(area, (width * height) / (w * h));
      gl.drawElements(gl.TRIANGLE_STRIP, count, gl.UNSIGNED_INT, 0);
      gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      floor.use(frame);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose,
  };
}

export default function Pool() {
  return <Scene create={createPool} />;
}
