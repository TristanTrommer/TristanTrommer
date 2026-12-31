/*
  Every particle is one point. The vertex shader knows where it belongs in two
  shapes, `a` and `b`, and `progress` says how far it is from one to the other.
  Places are CSS pixels from the window's top left; `boxA` and `boxB` are the
  elements the shapes stand in, read anew in every frame.
*/

/** The order is the shader's: `place` picks a shape by this number. */
export const KIND = {
  face: 0,
  trace: 1,
  sea: 2,
  ring: 3,
  spine: 4,
  dust: 5,
  text: 6
} as const;

export const MAX_COLORS = 8;
export const MAX_NODES = 16;

export const VERTEX = `#version 300 es
precision highp float;
layout(location = 0) in vec4 a;
layout(location = 1) in vec4 b;
layout(location = 2) in vec4 seed;
uniform vec2 screen, look;
uniform float density, time, progress, played, dark, moving;
uniform int kindA, kindB;
uniform vec4 boxA, boxB;
uniform vec3 pointer, pulse;
uniform vec3 inks[3];
uniform vec3 colors[${MAX_COLORS}];
uniform float nodes[${MAX_NODES}];
uniform vec3 nodeColors[${MAX_NODES}];
out vec4 tint;
out float softness;

const float DEPTH = 1200.;

struct Point { vec3 at; vec3 color; float alpha; float size; };

// Two random numbers as one around 0, most often near it.
float spread(float u, float w) {
  return (u + w - 1.) * (abs(u + w - 1.) * .6 + .4);
}

// The portrait: by day the dark parts carry the ink, by night the light ones.
Point face(vec4 q, vec4 box) {
  Point o;
  float ink = smoothstep(.06, .92, mix(1. - q.z, q.z, dark));
  float z = (q.z - .45) * 90. * q.w;
  o.at = vec3(box.xy + q.xy * box.zw + look * z * .32, z);
  o.at.xy += vec2(sin(time * .9 + seed.x * 40.), cos(time * .8 + seed.y * 40.)) * .7 * moving;
  vec3 day = mix(mix(inks[2], inks[1], smoothstep(0., .45, ink)), inks[0], smoothstep(.45, 1., ink));
  o.color = mix(day, mix(inks[1], inks[0], smoothstep(.25, .95, ink)), dark);
  o.alpha = mix(mix(.1, .42, dark), 1., ink) * q.w;
  o.size = mix(.62, 1.28, ink);
  return o;
}

// The trace: a particle waits on the line of now and joins its bar once that has begun.
Point trace(vec4 q, vec4 box) {
  Point o;
  float width = max(q.y - q.x, .0001);
  bool moment = width < .001;
  float end = min(q.y, max(played, q.x));
  float along = fract(seed.x + time * (.012 + .05 * seed.y) / max(width * 5., .35) * moving);
  vec3 bar = vec3(
    box.x + mix(q.x, end, along) * box.z + (moment ? (seed.x - .5) * 1.6 : 0.),
    box.y + q.z * box.w + spread(seed.z, seed.y) * (moment ? 9. : 12.),
    spread(seed.w, seed.x) * 5.);
  vec3 line = vec3(
    box.x + played * box.z + spread(seed.x, seed.z) * (5. + 30. * step(.93, seed.w)),
    box.y + (seed.y * .97 + .03) * box.w,
    spread(seed.z, seed.w) * 8.);
  float joined = smoothstep(0., 1., (played + smoothstep(.9, 1., played) * .13 - q.x) * 11. - seed.w * .55 + step(q.x, .0001) * .25);
  float flight = sin(joined * 3.1416);
  o.at = mix(line, bar, joined) + vec3(0., flight * (seed.z - .5) * 170., flight * 160.);
  int color = int(q.w);
  vec3 own = color == 0 ? inks[0] : colors[color - 1];
  o.color = mix(inks[1], mix(own, mix(own, vec3(1.), .45), step(.8, seed.z) * mix(.6, 1., dark)), joined);
  o.alpha = mix(.5, .95, joined);
  o.size = mix(.85, moment ? .6 : .95, joined);
  return o;
}

Point sea(vec4 q, vec4 box) {
  Point o;
  float x = q.x * 1.35;
  float height = sin(x * 7. + time * .55) * cos(q.y * 6. - time * .4) * 46.
    + sin(x * 15. - time * .7 + q.y * 9.) * 17.
    + sin(q.y * 21. + time * .9 + x * 4.) * 9.;
  float crest = smoothstep(-40., 62., -height);
  o.at = vec3(
    screen.x * .5 + x * screen.x * .95,
    box.y + box.w - screen.y * .17 + height + look.y * 14.,
    mix(-1500., 420., q.y));
  o.color = mix(inks[1], inks[2], crest * .8);
  o.alpha = mix(.28, .85, crest) * smoothstep(0., .35, q.y);
  o.size = mix(.8, 1.35, crest);
  return o;
}

// Fifty clusters on a ring, as many as EventAssets has databases.
Point ring(vec4 q, vec4 box) {
  Point o;
  float loose = step(.62, seed.w);
  float cluster = (floor(seed.x * 50.) + .5) / 50. * 6.28318 + spread(fract(seed.x * 50.), seed.y) * .045;
  float angle = mix(cluster, seed.x * 6.28318, loose) + time * .07;
  float radius = box.z * .64 + spread(seed.y, seed.z) * mix(20., 90., loose);
  vec3 p = vec3(cos(angle) * radius, spread(seed.z, seed.w) * mix(20., 34., loose), sin(angle) * radius);
  float tip = -.2 + look.y * .04;
  p = vec3(p.x, p.y * cos(tip) - p.z * sin(tip), p.y * sin(tip) + p.z * cos(tip));
  float roll = -.16 + look.x * .04;
  p.xy = mat2(cos(roll), sin(roll), -sin(roll), cos(roll)) * p.xy;
  o.at = vec3(box.xy + box.zw * .5, 0.) + p * vec3(1., 1., .8);
  o.color = mix(inks[1], inks[2], smoothstep(-.2, 1., sin(angle)) * .6);
  // It ends with the picture it surrounds: the text below stays clear.
  float y = (o.at.y - screen.y * .5) * DEPTH / (DEPTH - min(o.at.z, DEPTH * .72)) + screen.y * .5;
  o.alpha = mix(.9, .4, loose) * (1. - smoothstep(box.y + box.w * .93, box.y + box.w * 1.05, y));
  o.size = mix(1.1, .75, loose);
  return o;
}

// The line through the roles, and a disc at each that opens as one reads it.
Point spine(vec4 q, vec4 box) {
  Point o;
  if (q.x < .5) {
    float along = fract(seed.x + time * (.004 + .012 * seed.y));
    float y = box.y + along * box.w;
    float read = 1. - smoothstep(.56, .64, y / screen.y);
    o.at = vec3(box.x + spread(seed.y, seed.z) * mix(3., 16., step(.9, seed.w)), y, spread(seed.z, seed.w) * 10.);
    o.color = inks[1];
    o.alpha = step(seed.z, .4) * mix(.13, .85, read) * smoothstep(1., .9, along);
    o.size = mix(.8, 1., read);
  } else {
    int node = int(q.y);
    float y = box.y + nodes[node];
    float near = smoothstep(.75, .45, y / screen.y);
    float angle = q.z + time * .5 * (1. + seed.y);
    float radius = q.w * mix(.45, 1., near) * (screen.x < 768. ? .62 : 1.);
    o.at = vec3(box.x + cos(angle) * radius, y + sin(angle) * radius, 0.);
    o.color = nodeColors[node];
    o.alpha = mix(.35, .95, near);
    o.size = 1.;
  }
  return o;
}

// Behind text: few, and each at its own depth.
Point dust(vec4 q, vec4 box) {
  Point o;
  o.at = vec3(
    seed.x * screen.x * 1.3 - .15 * screen.x + sin(time * .1 + seed.z * 9.) * 18.,
    (fract(seed.y + box.y * .00016 * (.4 + seed.z * 1.6)) * 1.3 - .15) * screen.y,
    (seed.z - .6) * 760.);
  o.color = inks[1];
  o.alpha = step(seed.w, .02) * .6;
  o.size = 1.25;
  return o;
}

Point text(vec4 q, vec4 box) {
  Point o;
  float z = spread(seed.x, seed.y) * 30.;
  o.at = vec3(box.xy + q.xy * box.zw + look * z * .25, z);
  o.at.xy += vec2(sin(time * 1.1 + q.x * 9. + seed.y * 6.), cos(time * .9 + q.x * 7. + seed.x * 6.)) * .9 * moving;
  float shine = smoothstep(.2, 1., sin(q.x * 5. - time * .7 + q.y) * .5 + .5);
  o.color = mix(inks[1], inks[2], shine * .55 * seed.z);
  o.alpha = .95;
  o.size = 1.;
  return o;
}

Point place(int kind, vec4 q, vec4 box) {
  if (kind == ${KIND.face}) return face(q, box);
  if (kind == ${KIND.trace}) return trace(q, box);
  if (kind == ${KIND.sea}) return sea(q, box);
  if (kind == ${KIND.ring}) return ring(q, box);
  if (kind == ${KIND.spine}) return spine(q, box);
  if (kind == ${KIND.dust}) return dust(q, box);
  return text(q, box);
}

void main() {
  Point from = place(kindA, a, boxA);
  Point to = place(kindB, b, boxB);

  // On the way each leaves at its own moment, and a slow current carries it.
  float way = clamp(progress * 1.7 - seed.w * .7, 0., 1.);
  way = way * way * (3. - 2. * way);
  float flight = sin(way * 3.14159);
  vec3 p = mix(from.at, to.at, way);
  vec3 f = p * .0052 + vec3(0., time * .12, seed.z);
  vec3 current = vec3(
    sin(f.y * 2.1 + f.z) + sin(f.y * 4.3 - time * .3) * .5,
    sin(f.x * 1.9 - f.z * 1.4) + cos(f.x * 3.7 + time * .25) * .5,
    sin(f.x * 1.3 + f.y * 1.7));
  p += current * flight * vec3(95., 75., 120.) + vec3(0., 0., flight * (seed.x - .28) * 560.);

  p.z = min(p.z, DEPTH * .72);
  float scale = DEPTH / (DEPTH - p.z);
  vec2 q = (p.xy - screen * .5) * scale + screen * .5;

  // The pointer stirs and never pushes away: this keeps the density, so no
  // hole opens in the face.
  vec2 d = q - pointer.xy;
  q += vec2(
    sin(q.y * .05 + time * 2.6) + .6 * sin(q.y * .11 - time * 1.9),
    cos(q.x * .05 - time * 2.2) + .6 * cos(q.x * .12 + time * 2.4))
    * exp(-dot(d, d) / 16000.) * pointer.z * (7. + 9. * seed.x);

  // A press sends one wave through everything.
  vec2 e = q - pulse.xy;
  float wave = exp(-pow((length(e) - pulse.z * 900.) / 70., 2.)) * exp(-pulse.z * 2.2) * step(.0001, pulse.z);
  q += normalize(e + .001) * wave * 70. * (.4 + seed.y);

  // What is far from the page's plane is out of focus.
  float blur = clamp(abs(p.z) / 420. - .22, 0., 1.8);
  float size = mix(from.size, to.size, way) * (1.45 + seed.y * .75) * scale * (1. + blur * 2.6);
  gl_PointSize = max(size * density, 1.);
  softness = clamp(.35 + blur, 0., 1.);
  float alpha = mix(from.alpha, to.alpha, way) * (1. - flight * (kindB == ${KIND.dust} ? .6 : .2));
  tint = vec4(mix(from.color, to.color, way), alpha / (1. + blur * 3.4) * mix(1., .86, dark));
  gl_Position = tint.a < .012 ? vec4(9.) : vec4(q.x / screen.x * 2. - 1., 1. - q.y / screen.y * 2., 0., 1.);
}`;

export const FRAGMENT = `#version 300 es
precision mediump float;
in vec4 tint;
in float softness;
uniform float cover;
out vec4 color;

void main() {
  float r = length(gl_PointCoord - .5) * 2.;
  float alpha = tint.a * (1. - smoothstep(1. - max(softness, .3), 1., r));
  if (alpha < .004) discard;
  // By night they add up to light, by day they cover the paper.
  color = vec4(tint.rgb * alpha, alpha * cover);
}`;
