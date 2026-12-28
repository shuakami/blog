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

vec3 profile(float x, float right) {
  float u = x * max(1., 1270./width) * mix(1., .86, right);

  // Stagger the shelves on opposite sides. No mirrored outlines.
  float drift = u + 8. * noiseAt(vec3(x/32., 5.3, 1. + right));
  vec3 heights = mix(
    vec3(13.*mound(drift, 18., 64.) + 8.*mound(drift, 172., 52.),
         23.*mound(drift, -21., 98.) + 9.*mound(drift, 119., 45.),
         16.*mound(drift, 56., 73.) + 10.*mound(drift, 223., 37.)),
    vec3(15.*mound(drift, 47., 59.) + 7.*mound(drift, 240., 47.),
         24.*mound(drift, 9., 81.) + 12.*mound(drift, 163., 63.),
         19.*mound(drift, 91., 53.) + 8.*mound(drift, 197., 26.)), right);
  return heights * 1.13 + vec3(2., -2., -7.) - 5.8;
}

// March out from the visible scattering depth into the sky. Short steps
// resolve the loose crust; longer steps catch shadows from nearby folds.
float skyRay(vec3 p, vec3 dir, vec3 heights, vec3 slope) {
  float tau = 0.;
  float stepSize = .62;
  float distanceToSky = 0.;
  for (int i = 0; i < 5; ++i) {
    vec3 q = p + dir * (distanceToSky + .5 * stepSize);
    float depth = level(q, heights + slope * (q.x - p.x)) - q.y;
    tau += smoothstep(-1.05,1.35,depth) * stepSize;
    distanceToSky += stepSize;
    stepSize *= 1.9;
  }
  return exp(-1.08 * tau);
}

float nightLight(vec3 p, float x, float right, vec3 heights) {
  // A single world-space key from the upper left, even though the two
  // corners use opposite local X axes. Average over the grain scale.
  vec3 slope = (profile(x + 2., right) - profile(x - 2., right)) * .25;
  vec3 dx = vec3(1.5,0.,0.);
  vec3 dz = dx.zyx;
  float nx = level(p - dx, heights - slope*dx.x) - level(p + dx, heights + slope*dx.x);
  float nz = level(p - dz, heights) - level(p + dz, heights);
  vec3 n = normalize(vec3(nx, 3., nz));
  float side = 2.*right - 1.;
  vec3 key = normalize(vec3(.76*side,.64,.10));
  float direct = max(0.,dot(n,key)) * skyRay(p,key,heights,slope);
  float zenith = skyRay(p,vec3(0.,1.,0.),heights,slope);
  float fill = skyRay(p,vec3(-.6*side,.48,-.64),heights,slope);
  return .63 * direct + .24 * zenith * n.y + .13 * fill;
}

void main() {
  float x = min(uv.x, 1. - uv.x) * width;
  float y = uv.y * ${stripHeight}.;
  float right = step(.5, uv.x);
  if (x > 425.) { result = vec4(0.); return; }
  vec3 heights = profile(x, right);
  if (y > max(heights.x, max(heights.y, heights.z)) + 10.) { result = vec4(0.); return; }

  float jitter = noiseAt(vec3(gl_FragCoord.xy, 3.5));
  float transmittance = 1.;
  float radiance = 0.;
  float crystals = 0.;
  vec3 position = vec3(0.);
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
    float facet = smoothstep(.24,.46,grain);
    radiance += weight * facet * (.32 + beam);
    crystals += weight * facet;
    radiance += .18 * weight * smoothstep(0., .72, -depth);
    position += weight * p;
    transmittance *= 1. - absorbed;
    if (transmittance < .008) break;
  }
  float coverage = 1. - transmittance;
  if (coverage < .001) { result = vec4(0.); return; }
  float sky = nightLight(position / coverage, x, right, heights);
  result = vec4(radiance, crystals, sky * coverage, coverage);
}`;

export const composite = `#version 300 es
precision highp float;
uniform sampler2D bank;
uniform float night, buildup, remaining;
in vec2 uv;
out vec4 color;
void main() {
  vec4 field = texture(bank, vec2(uv.x,uv.y / buildup));
  vec3 day = mix(vec3(.733,.765,.798), vec3(1.), field.r);
  // Work in linear light. Snow reflects the available illumination;
  // the day pass's bright forward-scattering rim is absent after dusk.
  float sky = field.b / max(.001,field.a);
  float specular = smoothstep(.06,.42,field.g) * sky;
  vec3 indirect = vec3(.009,.011,.016);
  vec3 incident = vec3(.187,.211,.253) * sky + vec3(.26 * specular);
  vec3 dark = 1.055 * pow(indirect + incident, vec3(1./2.4)) - .055;
  float alpha = field.a * smoothstep(0., .74, remaining);
  color = vec4(mix(day, dark, night) * alpha, alpha);
}`;
