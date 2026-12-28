// A gust crossing the blog at dusk. Distant dust, tumbling clumps in focus
// and a handful of close flakes. All coordinates are CSS pixels, y down.
import { composite, stripHeight, stripVertex, volume } from './powder';

const vertex = (settle: boolean) => `#version 300 es
${settle ? '#define DRIFTS' : ''}
precision highp float;
precision highp int;
uniform vec2 viewport;
uniform float time, scale, buildup, remaining;
uniform vec3 breeze, jump;
uniform sampler2D bank;
out vec4 optics;
out vec2 spin, exposure;

float random(inout uint seed) {
  seed = seed * 1664525u + 1013904223u;
  uint h = (seed ^ (seed >> 16u)) * 2246822519u;
  return float(h ^ (h >> 13u)) / 4294967296.;
}

void main() {
  uint seed = uint(gl_VertexID + 13);
  float x = random(seed);
  float y = random(seed);
  float depth = pow(random(seed), 2.8);
  float mass = random(seed);
  float phase = random(seed) * 6.283185;
  float flutter = time * (.85 + mass * 1.5) + phase;
  float speed = (36. + 188. * depth) * (.72 + mass * .6);
  vec2 field = viewport + 96.;
  vec2 p = vec2(x,y) * field;
  p.y = mod(p.y + time * speed + sin(flutter) * (2. + depth * 5.), field.y) - 48.;
  float a = .53 * time + .0022 * p.y;
  float b = .91 * time + .003 * p.y + x * 3.;
  float sway = .26 + 1.19 * depth;
  float gust = 65. * sin(a) + 23. * sin(b) + 12. * cos(flutter);
  p.x = mod(p.x + sway * (time * 19. + gust), field.x) - 48.;
  vec2 velocity = vec2(sway * (19. + 34. * cos(a) + 21. * cos(b) - 17. * sin(flutter)),speed);
  vec2 delta = p - breeze.xy;
  p += (delta + vec2(-delta.y,delta.x)*.5) * exp(-dot(delta,delta) / 12500.) * breeze.z * sway * .48;

  float blur = smoothstep(.64,1.,depth);
  float diameter = (4.35 + 12. * depth + 16. * blur * blur) * (.66 + .63 * mass);
  float angle = phase + (.47 + mass * .9) * time * (x > .5 ? 1. : -1.) + .4 * sin(flutter);
  float tilt = .68 + .28 * cos(flutter * 1.35);
  float glint = pow(max(0.,cos(flutter * 1.35 + phase)), 8.);
  float alpha = (.49 + .31 * mass + .16 * glint + .14 * tilt) * (1. - .83 * blur);
  float edge = smoothstep(.13, .46, abs(p.x / viewport.x - .5));
  alpha *= mix(.25, mix(.63,1.,smoothstep(380.,1000.,viewport.x)),edge);

  // Let individual flakes finish at different times as the flurry passes.
  float cutoff = random(seed) * .78;
  alpha *= smoothstep(cutoff, cutoff + .22, remaining);

#ifdef DRIFTS
  // The same volume used for shading is an opacity test for snow entering it.
  float altitude = (viewport.y - p.y) / buildup;
  if (altitude < ${stripHeight}.) {
    alpha *= 1. - textureLod(bank, vec2(p.x/viewport.x, altitude/${stripHeight}.),0.).a;
  }

#endif

  // The first 28 sprites leave the cat's ears on takeoff. The next group
  // is loose surface snow that can be lifted by a passing pointer.
  if (gl_VertexID < 28) {
    float age = min(jump.z, 1.);
    float life = .53 + y * .44;
    p = jump.xy + vec2((x-.5) * (14. + age * 180.), age * (209. * age - 58. - y * 132.));
    diameter = 2.5 + mass * 4.;
    alpha = step(0.,age) * (1. - smoothstep(.18, life, age));
    blur = 0.;
  }
#ifdef DRIFTS
  else if (gl_VertexID < 156) {
    float gustX = x * viewport.x - breeze.x;
    float lift = breeze.z * exp(-gustX * gustX / 4300. - pow(abs(viewport.y - breeze.y) / 66., 2.));
    float h = 0.;
    if (lift > .01) {
      for (int i = 4; i < ${stripHeight}; i += 2) {
        if (textureLod(bank,vec2(x,float(i)/${stripHeight}.),0.).a > .4) h = float(i);
      }
    }
    p = vec2(x * viewport.x + lift * sign(gustX) * (9. + 19. * mass),viewport.y - h * buildup - lift * (9. + y * 42.));
    alpha = smoothstep(.01,.26,lift) * step(1.,h) * .8;
    diameter = 2. + mass * 3.;
    blur = 0.;
  }

#endif
  alpha *= smoothstep(0., .18, remaining);
  spin = vec2(cos(angle),sin(angle));
  optics = vec4(alpha, blur, tilt, mass);
  // Expose for 1/80 s in the direction of travel; use a wider footprint
  // for out-of-focus flakes instead of stretching them into rain streaks.
  exposure = velocity / (80. * diameter);
  gl_Position = vec4((p / viewport * 2. - 1.) * vec2(1.,-1.), 0., 1.);
  gl_PointSize = max(1.,diameter * scale);
  if (alpha < .002) gl_Position = vec4(3.,0.,0.,1.);
}`;

const fragment = `#version 300 es
precision highp float;
uniform float night;
in vec4 optics;
in vec2 spin, exposure;
out vec4 color;

// An irregular aggregate of grains, flattened as it rotates out of view.
float grain(vec2 p) {
  p = mat2(spin.x,-spin.y,spin.y,spin.x) * p;
  p.y /= optics.z;
  vec2 q = p + vec2(.24, .09);
  vec2 r = p - vec2(.24, optics.w * .32 - .13);
  return min(1., .88 * exp(-dot(p,p) * 11.) + .62 * exp(-dot(q,q) * 26.) + .72 * exp(-dot(r,r) * 32.));
}
void main() {
  vec2 p = gl_PointCoord * 2. - 1.;
  float blur = optics.y;
  float focus = .5 * grain(p) + .25 * (grain(p - exposure) + grain(p + exposure));
  float soft = 1. - smoothstep(.04,.98,length(p));
  float density = mix(focus,soft,blur);
  // The same upper-left light as the drifts. Lose directional detail
  // outside the focal plane and let only face-on grains catch the key.
  float light = clamp(.49 - p.y * .8 - p.x * .31,0.,1.);
  vec3 day = mix(vec3(.36,.43,.5),vec3(1.),smoothstep(.28,.95,light));
  float scatter = mix(light, .48, blur) * (.6 + .4 * optics.z);
  vec3 dark = mix(vec3(.32,.35,.40), vec3(.78,.81,.86), scatter);
  float alpha = density * optics.x * mix(1. - .29 * blur, 1., night);
  color = vec4(mix(day,dark,night) * alpha,alpha);
}`;

function link(gl: WebGL2RenderingContext, vs: string, fs: string) {
  const program = gl.createProgram();
  if (!program) return;
  for (const [type, source] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
    const shader = gl.createShader(type);
    if (!shader) continue;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  gl.deleteProgram(program);
}

export function createSnow(canvas: HTMLCanvasElement, settle: boolean) {
  const gl = canvas.getContext('webgl2', {
    alpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power',
  });
  if (!gl) return;
  const drifts = settle ? createDrifts(gl) : undefined;
  const flakes = link(gl, vertex(!!drifts), fragment);
  if (!flakes) {
    drifts?.dispose();
    return;
  }
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const uniform = (name: string) => gl.getUniformLocation(flakes, name);
  const viewport = uniform('viewport'), scale = uniform('scale'), night = uniform('night');
  const clock = uniform('time'), breeze = uniform('breeze'), jump = uniform('jump');
  const contact = uniform('buildup');
  const fade = uniform('remaining');
  let count = 0, previousWidth = 0;
  return {
    resize(width: number, height: number) {
      const area = width * height;
      const ratio = Math.min(devicePixelRatio, 1.75, Math.sqrt(3200000 / area));
      const pixels = Math.round(width * ratio);
      const rows = Math.round(height * ratio);
      if (pixels === canvas.width && rows === canvas.height && width === previousWidth) return;
      canvas.width = pixels;
      canvas.height = rows;
      previousWidth = width;
      drifts?.resize(width);
      gl.useProgram(flakes);
      gl.uniform2f(viewport, width, height);
      gl.uniform1f(scale, ratio);
      count = Math.min(1600, Math.ceil(area / 1470)) + (drifts ? 156 : 28);
    },
    draw(t: number, dark: boolean, wind: Float32Array, puff: Float32Array, remaining: number) {
      const buildup = 1 - .19 * Math.exp(-t / 24);
      gl.clear(gl.COLOR_BUFFER_BIT);
      drifts?.draw(dark, buildup, remaining);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(flakes);
      gl.uniform1f(fade, remaining);
      gl.uniform1f(contact, buildup);
      gl.uniform1f(clock, t);
      gl.uniform1f(night, dark ? 1 : 0);
      gl.uniform3fv(breeze, wind);
      gl.uniform3fv(jump, puff);
      gl.drawArrays(gl.POINTS, 0, count);
    },
    dispose() {
      gl.useProgram(null);
      gl.deleteProgram(flakes);
      drifts?.dispose();
    },
  };
}

// Only pointer-precise desktop layouts allocate the volumetric ground pass.
function createDrifts(gl: WebGL2RenderingContext) {
  const bake = link(gl, stripVertex, volume);
  const ground = link(gl, stripVertex, composite);
  const noise = gl.createTexture(), bank = gl.createTexture(), target = gl.createFramebuffer();
  const dispose = () => {
    gl.useProgram(null);
    gl.deleteProgram(bake ?? null);
    gl.deleteProgram(ground ?? null);
    gl.deleteTexture(noise);
    gl.deleteTexture(bank);
    gl.deleteFramebuffer(target);
  };
  if (!bake || !ground || !noise || !bank || !target) {
    dispose();
    return;
  }

  // A small, repeatable noise volume. Hardware trilinear interpolation
  // keeps the density continuous without evaluating noise per ray step.
  const field = new Uint8Array(32 ** 3);
  let seed = 87;
  for (let i = 0; i < field.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    field[i] = seed >>> 24;
  }
  gl.bindTexture(gl.TEXTURE_3D, noise);
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texImage3D(gl.TEXTURE_3D, 0, gl.R8, 32, 32, 32, 0, gl.RED, gl.UNSIGNED_BYTE, field);
  gl.bindTexture(gl.TEXTURE_2D, bank);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const span = gl.getUniformLocation(bake, 'width');
  const depth = gl.getUniformLocation(ground, 'buildup');
  const lighting = gl.getUniformLocation(ground, 'night');
  const fade = gl.getUniformLocation(ground, 'remaining');
  const limit = gl.getParameter(gl.MAX_TEXTURE_SIZE);
  let previousWidth = 0;
  return {
    resize(width: number) {
      if (previousWidth === width) return;
      previousWidth = width;
      // Supersample the silhouette even on 1x screens. The texture holds
      // premultiplied radiance so transparent texels never leave a dark rim.
      const w = Math.min(limit, width * 2);
      const h = stripHeight * 2;
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, bank, 0);
      gl.viewport(0, 0, w, h);
      gl.disable(gl.BLEND);
      gl.useProgram(bake);
      gl.uniform1f(span, width);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.enable(gl.BLEND);
    },
    draw(dark: boolean, buildup: number, remaining: number) {
      gl.viewport(0, 0, gl.drawingBufferWidth, Math.round(stripHeight * gl.drawingBufferWidth / previousWidth));
      gl.useProgram(ground);
      gl.uniform1f(depth, buildup);
      gl.uniform1f(lighting, dark ? 1 : 0);
      gl.uniform1f(fade, remaining);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose,
  };
}
