import * as THREE from 'three'
import { NOISE } from './noise'

const color = (c) => new THREE.Color(c)

const SPHERE_VERT = /* glsl */ `
varying vec3 vObj;
varying vec3 vNormalW;
varying vec3 vWorld;
varying vec3 vCenter;
void main(){
  vObj = normalize(position);
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  vCenter = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`

const PLANET_FRAG = /* glsl */ `
uniform int uType;
uniform vec3 uA; uniform vec3 uB; uniform vec3 uC; uniform vec3 uD;
uniform float uScale; uniform float uSeed; uniform float uPolar;
uniform float uBands; uniform float uTurb;
uniform vec4 uStorm; uniform vec3 uStormColor;
uniform vec3 uSunPos; uniform float uTime; uniform float uAmbient;
uniform vec3 uAtmo; uniform float uAtmoStrength; uniform float uCityLights; uniform float uExposure;
varying vec3 vObj; varying vec3 vNormalW; varying vec3 vWorld; varying vec3 vCenter;
${NOISE}
void main(){
  vec3 N = normalize(vNormalW);
  vec3 L = normalize(uSunPos - vWorld);
  vec3 V = normalize(cameraPosition - vWorld);
  float ndl = dot(N, L);
  vec3 p = vObj;
  vec3 albedo;
  float spec = 0.0;
  vec3 emissive = vec3(0.0);

  if (uType == 1) {
    float h = fbm(p * uScale + uSeed);
    float detail = fbm(p * uScale * 4.0 + uSeed + 3.1);
    float land = smoothstep(0.13, 0.18, h + detail * 0.09);
    float lat = abs(p.y);
    vec3 deep = vec3(0.004, 0.018, 0.075);
    vec3 shallow = vec3(0.01, 0.07, 0.17);
    vec3 ocean = mix(deep, shallow, smoothstep(-0.2, 0.05, h));
    float dry = smoothstep(0.0, 0.35, fbm(p * 2.6 + 11.3)) * (1.0 - smoothstep(0.05, 0.4, abs(lat - 0.28)));
    vec3 green = vec3(0.035, 0.08, 0.025);
    vec3 desert = vec3(0.33, 0.22, 0.1);
    vec3 rock = vec3(0.16, 0.13, 0.1);
    vec3 ground = mix(green, desert, dry);
    ground = mix(ground, rock, smoothstep(0.25, 0.5, h + detail * 0.2));
    albedo = mix(ocean, ground, land);
    float ice = smoothstep(0.8, 0.87, lat + detail * 0.08);
    albedo = mix(albedo, vec3(0.75, 0.8, 0.86), ice);
    spec = (1.0 - land) * (1.0 - ice);
    float city = smoothstep(0.45, 0.85, snoise(p * 42.0 + uSeed) * 0.5 + 0.5)
               * smoothstep(0.35, 0.65, snoise(p * 7.0 + 7.0) * 0.5 + 0.5);
    city *= smoothstep(0.1, 0.9, land) * (1.0 - ice) * (1.0 - smoothstep(0.62, 0.75, lat));
    float night = 1.0 - smoothstep(-0.28, 0.08, ndl);
    emissive = vec3(1.0, 0.55, 0.2) * city * night * uCityLights * (0.9 + 0.1 * sin(uTime * 1.7 + p.x * 31.0));
  } else if (uType == 2) {
    float t = fbm(vec3(p.x * 1.6, p.y * 7.0, p.z * 1.6) + uSeed) * uTurb;
    float lat = p.y + t * 0.22;
    float b1 = sin(lat * uBands) * 0.5 + 0.5;
    float b2 = sin(lat * uBands * 2.37 + 1.3) * 0.5 + 0.5;
    float fine = fbm(vec3(p.x * 3.0, p.y * 34.0, p.z * 3.0) + uSeed * 2.0) * 0.5 + 0.5;
    albedo = mix(uA, uB, b1);
    albedo = mix(albedo, uC, b2 * 0.45);
    albedo *= 0.82 + fine * 0.32;
    if (uStorm.w > 0.5) {
      float lon = atan(p.z, p.x);
      float la = asin(clamp(p.y, -1.0, 1.0));
      vec2 d = vec2((mod(lon - uStorm.y + 3.14159, 6.28318) - 3.14159) * 0.55, (la - uStorm.x) * 1.25);
      float s = 1.0 - smoothstep(uStorm.z * 0.45, uStorm.z, length(d) + t * 0.03);
      albedo = mix(albedo, uStormColor, s * 0.85);
    }
  } else {
    float h = fbm(p * uScale + uSeed) * 0.5 + 0.5;
    float h2 = fbm(p * uScale * 3.0 + uSeed + 5.0) * 0.5 + 0.5;
    albedo = mix(uB, uA, smoothstep(0.3, 0.7, h));
    albedo = mix(albedo, uC, smoothstep(0.55, 0.85, h2) * 0.55);
    float cr = snoise(p * uScale * 5.0 + uSeed);
    albedo *= 1.0 - smoothstep(0.55, 0.8, abs(cr)) * 0.28;
    float polar = smoothstep(uPolar, uPolar + 0.05, abs(p.y) + h2 * 0.06);
    albedo = mix(albedo, uD, polar);
  }

  float wrap = max((ndl + 0.2) / 1.2, 0.0);
  vec3 col = albedo * (uAmbient + wrap * 1.35);
  vec3 H = normalize(L + V);
  col += vec3(0.7, 0.82, 1.0) * pow(max(dot(N, H), 0.0), 55.0) * spec * 0.8 * smoothstep(0.0, 0.2, ndl);
  float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);
  col += uAtmo * fres * uAtmoStrength * smoothstep(-0.25, 0.6, ndl);
  col += emissive;
  gl_FragColor = vec4(col * uExposure, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

export function createPlanetMaterial(visual, { low = false, sun = [30, 10, 10] } = {}) {
  const c = visual.colors ?? ['#ffffff', '#888888', '#cccccc', '#ffffff']
  const storm = visual.storm
  return new THREE.ShaderMaterial({
    defines: { OCTAVES: low ? 4 : 5 },
    uniforms: {
      uType: { value: visual.type },
      uA: { value: color(c[0]) },
      uB: { value: color(c[1] ?? c[0]) },
      uC: { value: color(c[2] ?? c[0]) },
      uD: { value: color(c[3] ?? c[0]) },
      uScale: { value: visual.scale ?? 2 },
      uSeed: { value: visual.seed ?? 1.7 },
      uPolar: { value: visual.polar ?? 2 },
      uBands: { value: visual.bands ?? 10 },
      uTurb: { value: visual.turbulence ?? 0.3 },
      uStorm: { value: new THREE.Vector4(storm?.lat ?? 0, storm?.lon ?? 0, storm?.size ?? 0.1, storm ? 1 : 0) },
      uStormColor: { value: color(storm?.color ?? '#ffffff') },
      uSunPos: { value: new THREE.Vector3(...sun) },
      uTime: { value: 0 },
      uAmbient: { value: 0.035 },
      uAtmo: { value: color(visual.atmosphere?.color ?? '#ffffff') },
      uAtmoStrength: { value: visual.atmosphere?.intensity ?? 0 },
      uCityLights: { value: 1.6 },
      uExposure: { value: 1 },
    },
    vertexShader: SPHERE_VERT,
    fragmentShader: PLANET_FRAG,
  })
}

const CLOUD_FRAG = /* glsl */ `
uniform vec3 uSunPos; uniform float uTime; uniform float uOpacity;
varying vec3 vObj; varying vec3 vNormalW; varying vec3 vWorld; varying vec3 vCenter;
${NOISE}
void main(){
  vec3 p = vObj;
  vec3 q = p * 2.4 + vec3(uTime * 0.012, 0.0, uTime * 0.007);
  float c = fbm(q + fbm(q * 1.8 + 4.0) * 0.7);
  float a = smoothstep(0.02, 0.5, c);
  a *= 1.0 - smoothstep(0.88, 1.0, abs(p.y)) * 0.5;
  vec3 N = normalize(vNormalW);
  vec3 L = normalize(uSunPos - vWorld);
  float light = smoothstep(-0.18, 0.55, dot(N, L));
  vec3 col = vec3(0.92, 0.95, 1.0) * (0.015 + light * 1.0);
  gl_FragColor = vec4(col, a * uOpacity * (0.35 + 0.65 * light));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

export function createCloudMaterial({ low = false, sun = [30, 10, 10] } = {}) {
  return new THREE.ShaderMaterial({
    defines: { OCTAVES: low ? 3 : 4 },
    uniforms: {
      uSunPos: { value: new THREE.Vector3(...sun) },
      uTime: { value: 0 },
      uOpacity: { value: 0.85 },
    },
    vertexShader: SPHERE_VERT,
    fragmentShader: CLOUD_FRAG,
    transparent: true,
    depthWrite: false,
  })
}

const ATMO_FRAG = /* glsl */ `
uniform vec3 uSunPos; uniform vec3 uColor; uniform float uIntensity; uniform float uThickness;
varying vec3 vObj; varying vec3 vNormalW; varying vec3 vWorld; varying vec3 vCenter;
void main(){
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vWorld);
  float edge = clamp(-dot(N, V), 0.0, 1.0);
  float glow = pow(smoothstep(0.0, uThickness, edge), 1.8);
  float sunSide = smoothstep(-0.45, 0.7, dot(normalize(vWorld - vCenter), normalize(uSunPos - vCenter)));
  vec3 col = uColor * glow * uIntensity * (0.12 + sunSide);
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

export function createAtmosphereMaterial({ color: c = '#4f9dff', intensity = 1, thickness = 0.42, sun = [30, 10, 10] } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uSunPos: { value: new THREE.Vector3(...sun) },
      uColor: { value: color(c) },
      uIntensity: { value: intensity },
      uThickness: { value: thickness },
    },
    vertexShader: SPHERE_VERT,
    fragmentShader: ATMO_FRAG,
    side: THREE.BackSide,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
}

const RING_VERT = /* glsl */ `
varying vec2 vLocal;
varying vec3 vWorld;
varying vec3 vNormalW;
void main(){
  vLocal = position.xy;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`

const RING_FRAG = /* glsl */ `
uniform float uInner; uniform float uOuter; uniform vec3 uColor; uniform float uOpacity;
uniform vec3 uSunPos; uniform vec3 uPlanetCenter; uniform float uPlanetRadius; uniform float uSeed;
varying vec2 vLocal; varying vec3 vWorld; varying vec3 vNormalW;
${NOISE}
void main(){
  float r = (length(vLocal) - uInner) / (uOuter - uInner);
  float n = snoise(vec3(r * 38.0, uSeed, 0.0)) * 0.5 + 0.5;
  float n2 = snoise(vec3(r * 140.0, uSeed + 3.0, 0.0)) * 0.5 + 0.5;
  float gap = smoothstep(0.6, 0.62, r) * (1.0 - smoothstep(0.66, 0.68, r));
  float alpha = uOpacity * (0.25 + 0.75 * n) * (0.7 + 0.3 * n2);
  alpha *= (1.0 - gap * 0.92) * smoothstep(0.0, 0.06, r) * (1.0 - smoothstep(0.9, 1.0, r));
  vec3 L = normalize(uSunPos - vWorld);
  vec3 oc = vWorld - uPlanetCenter;
  float b = dot(oc, L);
  float c = dot(oc, oc) - uPlanetRadius * uPlanetRadius;
  float shadow = (b < 0.0 && b * b - c > 0.0) ? 0.12 : 1.0;
  float lit = 0.45 + 0.55 * abs(dot(normalize(vNormalW), L));
  vec3 col = uColor * (0.55 + 0.6 * n2) * lit * shadow;
  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

export function createRingMaterial({ inner, outer, color: c, opacity = 0.9, sun = [30, 10, 10], planetRadius = 1, seed = 2 }) {
  return new THREE.ShaderMaterial({
    defines: { OCTAVES: 1 },
    uniforms: {
      uInner: { value: inner },
      uOuter: { value: outer },
      uColor: { value: color(c) },
      uOpacity: { value: opacity },
      uSunPos: { value: new THREE.Vector3(...sun) },
      uPlanetCenter: { value: new THREE.Vector3() },
      uPlanetRadius: { value: planetRadius },
      uSeed: { value: seed },
    },
    vertexShader: RING_VERT,
    fragmentShader: RING_FRAG,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
  })
}

const POINT_VERT = /* glsl */ `
attribute float aSize;
attribute float aPhase;
attribute vec3 aColor;
uniform float uTime; uniform float uPixelRatio; uniform float uAttenuate; uniform float uDrift; uniform float uTwinkle;
varying vec3 vColor; varying float vAlpha;
void main(){
  vec3 pos = position;
  pos += vec3(sin(uTime * 0.05 + aPhase), cos(uTime * 0.04 + aPhase * 1.3), sin(uTime * 0.03 + aPhase * 0.7)) * uDrift;
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  float size = aSize * uPixelRatio;
  if (uAttenuate > 0.0) size *= uAttenuate / max(-mv.z, 0.1);
  gl_PointSize = size;
  gl_Position = projectionMatrix * mv;
  vColor = aColor;
  vAlpha = 1.0 - uTwinkle + uTwinkle * (0.5 + 0.5 * sin(uTime * (0.6 + fract(aPhase * 7.13) * 2.2) + aPhase * 6.28));
}
`

const POINT_FRAG = /* glsl */ `
uniform float uOpacity; uniform float uSoftness;
varying vec3 vColor; varying float vAlpha;
void main(){
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = pow(clamp(1.0 - d, 0.0, 1.0), uSoftness);
  gl_FragColor = vec4(vColor * a * vAlpha * uOpacity, 1.0);
}
`

export function createPointsMaterial({ attenuate = 0, drift = 0, twinkle = 0, opacity = 1, softness = 1.6, pixelRatio = 1 } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uAttenuate: { value: attenuate },
      uDrift: { value: drift },
      uTwinkle: { value: twinkle },
      uOpacity: { value: opacity },
      uSoftness: { value: softness },
    },
    vertexShader: POINT_VERT,
    fragmentShader: POINT_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
}

const GALAXY_VERT = /* glsl */ `
attribute float aSize;
attribute vec3 aColor;
uniform float uTime; uniform float uPixelRatio; uniform float uSpeed; uniform float uScale;
varying vec3 vColor;
void main(){
  float r = length(position.xz);
  float ang = atan(position.z, position.x) + uTime * uSpeed / (0.6 + r * 0.35);
  vec3 pos = vec3(cos(ang) * r, position.y, sin(ang) * r);
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_PointSize = aSize * uPixelRatio * uScale / max(-mv.z, 0.1);
  gl_Position = projectionMatrix * mv;
  vColor = aColor;
}
`

const GALAXY_FRAG = /* glsl */ `
uniform float uOpacity;
varying vec3 vColor;
void main(){
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = pow(clamp(1.0 - d, 0.0, 1.0), 2.2);
  gl_FragColor = vec4(vColor * a * uOpacity, 1.0);
}
`

export function createGalaxyMaterial({ pixelRatio = 1, speed = 0.15, scale = 60, opacity = 1 } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uSpeed: { value: speed },
      uScale: { value: scale },
      uOpacity: { value: opacity },
    },
    vertexShader: GALAXY_VERT,
    fragmentShader: GALAXY_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
}

const ORBIT_FRAG = /* glsl */ `
uniform float uTime; uniform float uSpeed; uniform vec3 uColorA; uniform vec3 uColorB; uniform float uOpacity;
varying vec2 vLocal;
void main(){
  float ang = atan(vLocal.y, vLocal.x) / 6.28318 + 0.5;
  float head = fract(ang - uTime * uSpeed);
  float trail = pow(head, 6.0);
  vec3 col = mix(uColorA, uColorB, ang);
  float a = (0.16 + trail * 0.84) * uOpacity;
  gl_FragColor = vec4(col * a, 1.0);
}
`

export function createOrbitMaterial({ speed = 0.05, colorA = '#328bff', colorB = '#854bff', opacity = 0.8 } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uSpeed: { value: speed },
      uColorA: { value: color(colorA) },
      uColorB: { value: color(colorB) },
      uOpacity: { value: opacity },
    },
    vertexShader: RING_VERT,
    fragmentShader: ORBIT_FRAG,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  })
}

const GLOW_VERT = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`
const GLOW_FRAG = /* glsl */ `
uniform vec3 uColor; uniform float uIntensity;
varying vec2 vUv;
void main(){
  float d = length(vUv - 0.5) * 2.0;
  float a = pow(clamp(1.0 - d, 0.0, 1.0), 2.4) * uIntensity;
  gl_FragColor = vec4(uColor * a, 1.0);
}
`

export function createGlowMaterial({ color: c = '#5aa2ff', intensity = 1 } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: color(c) }, uIntensity: { value: intensity } },
    vertexShader: GLOW_VERT,
    fragmentShader: GLOW_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
}

const EXHAUST_FRAG = /* glsl */ `
uniform vec3 uColor; uniform float uTime; uniform float uPower;
varying vec2 vUv;
void main(){
  float along = vUv.y;
  float across = abs(vUv.x - 0.5) * 2.0;
  float flicker = 0.85 + 0.15 * sin(uTime * 40.0 + along * 20.0);
  float a = pow(along, 2.2) * (1.0 - across * 0.4) * uPower * flicker;
  vec3 col = mix(uColor, vec3(1.0), pow(along, 6.0));
  gl_FragColor = vec4(col * a, 1.0);
}
`

export function createExhaustMaterial({ color: c = '#4f8dff' } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: color(c) }, uTime: { value: 0 }, uPower: { value: 1 } },
    vertexShader: GLOW_VERT,
    fragmentShader: EXHAUST_FRAG,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  })
}
