// A grazing view of loose snow in the sheltered corners. The long, leeward
// slopes break into powder before they reach the controls or reading column.
export const stripHeight = 40;

export const stripVertex = `#version 300 es
out vec2 uv;
void main() {
  uv = vec2(gl_VertexID == 1 ? 2. : 0., gl_VertexID == 2 ? 2. : 0.);
  gl_Position = vec4(uv * 2. - 1., 0., 1.);
}`;

export const volume = `#version 300 es
precision highp float;
uniform highp sampler3D noiseField;
uniform float width;
in vec2 uv;
out vec4 result;

float noiseAt(vec3 p) {
  return textureLod(noiseField, p / 32., 0.).r - .5;
}

float mound(float x, float center, float radius) {
  float d = (x - center) / radius;
  return exp(-d*d);
}

// Independent crest lines across the depth of the drift. Smooth broad
// slopes carry the light, with a very fine crust of individual grains.
float level(vec3 p, vec3 heights) {
  vec3 z = p.z - vec3(11., 25., 37.);
  vec3 ridges = heights - vec3(.078,.052,.069) * z*z;
  return max(ridges.x, max(ridges.y,ridges.z))
    + 2.7 * noiseAt(p / vec3(15., 36., 9.))
    + .91 * noiseAt(p / vec3(4.1, 12., 3.2))
    + .48 * noiseAt(p * .93);
}

void main() {
  float x = min(uv.x, 1. - uv.x) * width;
  float y = uv.y * ${stripHeight}.;
  float right = step(.5, uv.x);
  float u = x * max(1., 1270./width) * mix(1., .86, right);
  if (u > 365.) { result = vec4(0.); return; }

  // Stagger the shelves on opposite sides. No mirrored outlines.
  float drift = u + 8. * noiseAt(vec3(x/32., 5.3, 1. + right));
  vec3 heights = mix(
    vec3(13.*mound(drift, 18., 64.) + 8.*mound(drift, 172., 52.),
         23.*mound(drift, -21., 98.) + 9.*mound(drift, 119., 45.),
         16.*mound(drift, 56., 73.) + 10.*mound(drift, 223., 37.)),
    vec3(15.*mound(drift, 47., 59.) + 7.*mound(drift, 240., 47.),
         24.*mound(drift, 9., 81.) + 12.*mound(drift, 163., 63.),
         19.*mound(drift, 91., 53.) + 8.*mound(drift, 197., 26.)), right);
  heights = heights * 1.13 + vec3(2., -2., -7.) - 5.8;
  if (y > max(heights.x, max(heights.y, heights.z)) + 10.) { result = vec4(0.); return; }

  float jitter = noiseAt(vec3(gl_FragCoord.xy, 3.5));
  float transmittance = 1.;
  float radiance = 0.;
  float glint = 0.;
  float haze = 0.;
  // Front-to-back transmittance. A grazing key light reveals folds in
  // the surface; a wide sky fill keeps recessed powder luminous.
  for (int i = 0; i < 52; i++) {
    float z = float(i) + jitter * .48;
    vec3 p = vec3(x + right * 137., y + 6.8 - .32*z, z);
    float depth = level(p, heights) - p.y;
    if (depth < -1.8) continue;
    float grain = noiseAt(p * 1.78);
    float density = smoothstep(-1.05, 1.35, depth + grain * 1.75);
    float absorbed = 1. - exp(-density * 1.08);
    vec3 sun = vec3(.6,.51,.87);
    vec3 a = p + sun * 2.4;
    vec3 b = p + sun * 8.;
    vec3 c = p + sun * 15.;
    float opticalDepth = max(0.,level(a, heights) - a.y + .84)
                      + max(0.,level(b, heights) - b.y + 1.3) * .7
                      + max(0.,level(c, heights) - c.y) * .38;
    float beam = exp(-opticalDepth * .93);
    float sky = exp(-max(0.,depth + .18) * .49);
    float weight = transmittance * absorbed;
    radiance += weight * (.62 * beam + .26 * sky + .12 * smoothstep(6., 41., z) + grain*.12);
    glint += weight * smoothstep(.24,.46,grain) * (.32 + beam);
    haze += weight * smoothstep(0., .72, -depth);
    transmittance *= 1. - absorbed;
    if (transmittance < .008) break;
  }
  result = vec4(radiance, glint, haze, 1. - transmittance);
}`;

export const composite = `#version 300 es
precision highp float;
uniform sampler2D bank;
uniform float night, buildup, remaining;
in vec2 uv;
out vec4 color;
void main() {
  vec4 field = texture(bank, vec2(uv.x,uv.y / buildup));
  float light = field.r + .18*field.b;
  float glint = field.g;
  vec3 day = mix(vec3(.733,.765,.798), vec3(1.), min(1., light + glint));
  vec3 dark = mix(vec3(.29,.317,.36), vec3(.875,.898,.929), min(1.,light + glint));
  float alpha = field.a * smoothstep(0., .74, remaining);
  color = vec4(mix(day, dark, night) * alpha, alpha);
}`;
