/**
 * Earth shader: one full-screen triangle, the sphere is ray-cast analytically in the fragment shader.
 * Land comes from an equirectangular mask; the wireframe is a geodesic (icosahedron) grid built from
 * barycentric coordinates on the nearest icosahedron face, so it reads as triangles like a dome.
 */

const PHI = (1 + Math.sqrt(5)) / 2;

const ICO_VERTICES: [number, number, number][] = (
  [
    [-1, PHI, 0],
    [1, PHI, 0],
    [-1, -PHI, 0],
    [1, -PHI, 0],
    [0, -1, PHI],
    [0, 1, PHI],
    [0, -1, -PHI],
    [0, 1, -PHI],
    [PHI, 0, -1],
    [PHI, 0, 1],
    [-PHI, 0, -1],
    [-PHI, 0, 1],
  ] as [number, number, number][]
).map(([x, y, z]) => {
  const len = Math.hypot(x, y, z);
  return [x / len, y / len, z / len];
});

const ICO_FACES: [number, number, number][] = [
  [0, 11, 5],
  [0, 5, 1],
  [0, 1, 7],
  [0, 7, 10],
  [0, 10, 11],
  [1, 5, 9],
  [5, 11, 4],
  [11, 10, 2],
  [10, 7, 6],
  [7, 1, 8],
  [3, 9, 4],
  [3, 4, 2],
  [3, 2, 6],
  [3, 6, 8],
  [3, 8, 9],
  [4, 9, 5],
  [2, 4, 11],
  [6, 2, 10],
  [8, 6, 7],
  [9, 8, 1],
];

const glslVec3 = (v: number[]) => `vec3(${v.map((n) => n.toFixed(6)).join(",")})`;

/** Unrolled "pick the icosahedron face nearest to n" so no uniform arrays are needed. */
const FACE_PICKER = ICO_FACES.map(([a, b, c]) => {
  const A = ICO_VERTICES[a]!;
  const B = ICO_VERTICES[b]!;
  const C = ICO_VERTICES[c]!;
  const center = [A[0] + B[0] + C[0], A[1] + B[1] + C[1], A[2] + B[2] + C[2]];
  const len = Math.hypot(center[0]!, center[1]!, center[2]!);
  const fc = center.map((n) => n / len);
  return `  d = dot(n, ${glslVec3(fc)}); if (d > best) { best = d; A = ${glslVec3(A)}; B = ${glslVec3(B)}; C = ${glslVec3(C)}; }`;
}).join("\n");

export const vertex = /* glsl */ `#version 300 es
in vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`;

export const fragment = /* glsl */ `#version 300 es
precision highp float;

uniform sampler2D uMask;
uniform vec2 uRes;        // drawing buffer size in px
uniform vec2 uCenter;     // globe center in px, origin top-left
uniform float uRadius;    // px
uniform float uRotation;  // radians; increasing moves the surface right -> left (westward)
uniform float uTilt;      // axial tilt, radians
uniform float uGlow;      // rim / bloom intensity
uniform float uDim;       // overall brightness 0..1
uniform float uGridN;     // geodesic subdivision frequency

uniform vec3 uLand;
uniform vec3 uOcean;
uniform vec3 uGlowColor;

out vec4 outColor;

const float PI = 3.14159265359;

vec2 faceBary(vec3 n, out float edge) {
  float best = -2.0;
  float d;
  vec3 A; vec3 B; vec3 C;
${FACE_PICKER}
  vec3 fn = normalize(cross(B - A, C - A));
  vec3 q = n * (dot(A, fn) / dot(n, fn));
  vec3 v0 = B - A; vec3 v1 = C - A; vec3 v2 = q - A;
  float d00 = dot(v0, v0); float d01 = dot(v0, v1); float d11 = dot(v1, v1);
  float d20 = dot(v2, v0); float d21 = dot(v2, v1);
  float denom = d00 * d11 - d01 * d01;
  float v = (d11 * d20 - d01 * d21) / denom;
  float w = (d00 * d21 - d01 * d20) / denom;
  float u = 1.0 - v - w;
  vec3 b = vec3(u, v, w) * uGridN;
  vec3 f = abs(fract(b - 0.5) - 0.5);
  vec3 fw = max(fwidth(b), vec3(1e-4));
  vec3 dist = f / fw;
  edge = min(dist.x, min(dist.y, dist.z));
  return vec2(v, w);
}

void main() {
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 p = (frag - uCenter) / uRadius;
  p.y = -p.y;
  float r2 = dot(p, p);
  float r = sqrt(r2);

  vec3 sun = normalize(vec3(-0.62, 0.52, 0.58));
  vec3 color = vec3(0.0);
  float alpha = 0.0;

  // Soft bloom behind and around the globe, strongest toward the sun side.
  vec2 pd = r > 0.0001 ? p / r : vec2(0.0, 1.0);
  float sunSide = dot(pd, normalize(sun.xy)) * 0.5 + 0.5;
  float halo = exp(-max(r - 1.0, 0.0) * 5.5) * (0.25 + 0.75 * sunSide);
  float bloom = exp(-r * 0.9) * 0.22;
  float outer = r > 1.0 ? halo * 0.6 : 0.0;
  color += uGlowColor * (outer + bloom) * uGlow;
  alpha += (outer + bloom) * uGlow * 0.7;

  if (r2 < 1.0) {
    vec3 nv = vec3(p.x, p.y, sqrt(1.0 - r2));

    // View -> object space: undo the axial tilt (rotate about X).
    float ct = cos(uTilt); float st = sin(uTilt);
    vec3 n = vec3(nv.x, ct * nv.y + st * nv.z, -st * nv.y + ct * nv.z);

    float lon = atan(n.x, n.z) + uRotation;
    float lat = asin(clamp(n.y, -1.0, 1.0));
    vec2 uv = vec2(fract(lon / (2.0 * PI) + 0.5), 0.5 + lat / PI);

    float land = smoothstep(0.42, 0.58, texture(uMask, uv).r);
    float diffuse = clamp(dot(nv, sun), 0.0, 1.0) * 0.7 + 0.3;

    // The grid rotates with the surface: rotate n about Y by uRotation before building it.
    float cr = cos(uRotation); float sr = sin(uRotation);
    vec3 ng = vec3(cr * n.x + sr * n.z, n.y, -sr * n.x + cr * n.z);
    float edge;
    faceBary(ng, edge);
    float line = 1.0 - smoothstep(0.0, 1.3, edge);

    vec3 ocean = uOcean * (0.6 + 0.8 * diffuse);
    vec3 surface = mix(ocean, uLand * diffuse, land);
    float surfaceAlpha = mix(mix(0.82, 0.38, r2 * r2), 1.0, land);

    float gridAmt = line * mix(0.32, 0.62, land) * (0.7 + 0.3 * uGlow);
    surface += uGlowColor * gridAmt;

    float fres = pow(1.0 - nv.z, 3.0);
    float rimSun = 0.35 + 0.65 * clamp(dot(normalize(vec3(pd, 0.0)), normalize(vec3(sun.xy, 0.0))) * 0.5 + 0.5, 0.0, 1.0);
    vec3 rim = uGlowColor * fres * rimSun * (1.1 * uGlow);

    color = color * (1.0 - surfaceAlpha) + surface * surfaceAlpha + rim;
    alpha = max(alpha, surfaceAlpha) + fres * uGlow * 0.4;
  }

  alpha = clamp(alpha, 0.0, 1.0);
  outColor = vec4(color * uDim, alpha * uDim);
}
`;
