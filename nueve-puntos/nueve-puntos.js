(() => {
  // src/render/gl.js
  function createContext(canvas) {
    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
      preserveDrawingBuffer: false
    });
    if (!gl) return null;
    if (!gl.getExtension("EXT_color_buffer_float") && !gl.getExtension("EXT_color_buffer_half_float")) return null;
    gl.getExtension("OES_texture_float_linear");
    return gl;
  }
  var Program = class {
    constructor(gl, vertex, fragment, name) {
      this.gl = gl;
      this.name = name;
      const make = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
      };
      this.vs = make(gl.VERTEX_SHADER, vertex);
      this.fs = make(gl.FRAGMENT_SHADER, fragment);
      this.id = gl.createProgram();
      gl.attachShader(this.id, this.vs);
      gl.attachShader(this.id, this.fs);
      gl.linkProgram(this.id);
      this.loc = null;
    }
    finish() {
      if (this.loc) return this;
      const { gl, id } = this;
      if (!gl.getProgramParameter(id, gl.LINK_STATUS)) {
        throw new Error(`${this.name}: ${gl.getShaderInfoLog(this.fs) || gl.getProgramInfoLog(id)}`);
      }
      this.loc = /* @__PURE__ */ new Map();
      const n = gl.getProgramParameter(id, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) {
        const { name, type } = gl.getActiveUniform(id, i);
        this.loc.set(name.replace("[0]", ""), [gl.getUniformLocation(id, name), type]);
      }
      gl.deleteShader(this.vs);
      gl.deleteShader(this.fs);
      return this;
    }
    use(values) {
      this.finish();
      const { gl } = this;
      gl.useProgram(this.id);
      let unit = 0;
      for (const [name, [loc, type]] of this.loc) {
        const v = values[name];
        if (v === void 0) continue;
        switch (type) {
          case gl.FLOAT:
            typeof v === "number" ? gl.uniform1f(loc, v) : gl.uniform1fv(loc, v);
            break;
          case gl.FLOAT_VEC2:
            gl.uniform2fv(loc, v);
            break;
          case gl.FLOAT_VEC3:
            gl.uniform3fv(loc, v);
            break;
          case gl.FLOAT_VEC4:
            gl.uniform4fv(loc, v);
            break;
          case gl.INT:
          case gl.BOOL:
            gl.uniform1i(loc, v);
            break;
          case gl.SAMPLER_2D:
            gl.activeTexture(gl.TEXTURE0 + unit);
            gl.bindTexture(gl.TEXTURE_2D, v);
            gl.uniform1i(loc, unit++);
            break;
          default:
            throw new Error(`uniform sin soporte: ${name}`);
        }
      }
      return this;
    }
  };
  function target(gl, w, h, internal = gl.RGBA16F, format = gl.RGBA, type = gl.HALF_FLOAT) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, type, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { tex, fbo, w, h, ok, dispose() {
      gl.deleteTexture(tex);
      gl.deleteFramebuffer(fbo);
    } };
  }

  // src/render/shaders/common.glsl.js
  var HEADER = (
    /* glsl */
    `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
`
  );
  var VERTEX = (
    /* glsl */
    `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`
  );
  var COMMON = (
    /* glsl */
    `
#define PI 3.14159265
// Papel: #f8f8f8, el fondo de sirtraver.com, en lineal.
const vec3 PAPER = vec3(0.9387);

uniform vec2  uRes;
uniform vec2  uJitter;
uniform vec3  uCamPos, uCamR, uCamU, uCamF;
uniform float uTan;
uniform vec3  uLight;      // dirección hacia la luz principal
uniform float uShadow;     // presencia de la sombra
uniform vec2  uBlock;      // medio ancho y medio alto
uniform float uBlockR;     // radio de las esquinas
uniform float uSheen;      // reflejo del plató sobre el negro

out vec4 outColor;

vec3 rayDir(vec2 frag) {
  vec2 uv = (frag - 0.5 * uRes) / (0.5 * uRes.y) * uTan;
  return normalize(uCamF + uv.x * uCamR + uv.y * uCamU);
}

float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}
float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

/** Plató: ciclorama blanco con una ventana de luz alta y alargada. */
vec3 studio(vec3 r) {
  float horizon = mix(0.80, 0.05, smoothstep(0.0, 0.66, r.z));
  vec2 a = normalize(uLight.xy + 1e-5);
  float along = dot(r.xy, a), across = dot(r.xy, vec2(-a.y, a.x));
  float box = smoothstep(0.18, 0.46, along) * smoothstep(0.92, 0.58, along)
            * smoothstep(0.52, 0.10, abs(across)) * smoothstep(0.1, 0.4, r.z);
  vec3 c = vec3(horizon + 2.6 * box * uSheen);
  return mix(PAPER * 0.8, c, smoothstep(-0.03, 0.03, r.z));
}

/** Negro de tacto suave: casi sin difusa, brillo ancho y rasante. */
vec3 blackMatter(vec3 p, vec3 n, vec3 rd, float ao, float sh, float refl) {
  vec2 g = p.xy * 420.0 + p.z * 310.0;
  n = normalize(n + 0.022 * (vec3(noise(g), noise(g + 17.0), noise(g + 41.0)) - 0.5));
  float ndl = max(dot(n, uLight), 0.0), ndv = clamp(-dot(n, rd), 0.0, 1.0);
  vec3 h = normalize(uLight - rd);
  float fres = 0.032 + 0.26 * pow(1.0 - ndv, 5.0);
  float ndh = max(dot(n, h), 0.0);
  float a2 = 0.03, d = ndh * ndh * (a2 - 1.0) + 1.0;
  float lobe = a2 / (PI * d * d) * 0.16;
  vec3 c = vec3(0.0036) * uSheen * (0.5 * ao + 1.8 * ndl * sh);
  c += studio(reflect(rd, n)) * fres * mix(0.10, 1.0, refl) * mix(0.35, 1.0, ao);
  c += vec3(lobe * ndl * sh * 0.24 * uSheen);
  return c;
}

/** Papel sin fin: la sombra pesa, el horizonte se funde. */
vec3 paperMatter(vec3 p, float dist, float ao, float sh) {
  float shade = mix(1.0, 0.36, uShadow * (1.0 - sh)) * mix(1.0, ao, uShadow);
  float far = exp(-pow(length(p.xy) / 7.5, 2.0)) ;
  float fibre = (noise(p.xy * 260.0) - 0.5) * 0.02 * smoothstep(2.2, 0.5, dist);
  return PAPER * mix(1.0, shade + fibre, far);
}
`
  );

  // src/render/shaders/post.glsl.js
  var SDF_FRAG = (
    /* glsl */
    `
uniform sampler2D uSegments;
uniform int uCount;
uniform vec4 uSdfBox;
uniform vec2 uSize;
out vec4 outColor;
void main() {
  vec2 p = uSdfBox.xy + gl_FragCoord.xy / uSize / uSdfBox.zw;
  float d = 1e3; bool inside = false;
  for (int i = 0; i < uCount; i++) {
    vec4 s = texelFetch(uSegments, ivec2(i & 255, i >> 8), 0);
    vec2 ab = s.zw - s.xy, ap = p - s.xy;
    vec2 q = ap - ab * clamp(dot(ap, ab) / dot(ab, ab), 0.0, 1.0);
    d = min(d, dot(q, q));
    if ((s.y > p.y) != (s.w > p.y) && p.x < ab.x * (p.y - s.y) / ab.y + s.x) inside = !inside;
  }
  d = sqrt(d);
  outColor = vec4(inside ? -d : d, 0, 0, 1);
}`
  );
  var TAA_FRAG = (
    /* glsl */
    `
uniform sampler2D uScene, uHistory;
uniform vec2 uRes, uJitter;
uniform vec3 uCamPos, uCamR, uCamU, uCamF, uPrevPos, uPrevR, uPrevU, uPrevF;
uniform float uTan, uPrevTan, uKeep;
out vec4 outColor;
void main() {
  ivec2 px = ivec2(gl_FragCoord.xy), hi = ivec2(uRes) - 1;
  vec4 c = texelFetch(uScene, px, 0);
  vec3 m1 = vec3(0), m2 = vec3(0);
  float zMin = c.a;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec4 s = texelFetch(uScene, clamp(px + ivec2(x, y), ivec2(0), hi), 0);
    m1 += s.rgb; m2 += s.rgb * s.rgb; zMin = min(zMin, s.a);
  }
  m1 /= 9.0; m2 = sqrt(max(m2 / 9.0 - m1 * m1, 0.0));
  float aspect = uRes.x / uRes.y;
  vec2 ndc = (gl_FragCoord.xy / uRes * 2.0 - 1.0) * vec2(aspect, 1.0) * uTan;
  vec3 w = uCamPos + (uCamF + ndc.x * uCamR + ndc.y * uCamU) * zMin - uPrevPos;
  float z = dot(w, uPrevF);
  vec2 q = vec2(dot(w, uPrevR), dot(w, uPrevU)) / (max(z, 1e-3) * uPrevTan) / vec2(aspect, 1.0) * 0.5 + 0.5;
  float keep = uKeep;
  if (z <= 0.0 || any(lessThan(q, vec2(0))) || any(greaterThan(q, vec2(1)))) keep = 0.0;
  vec3 h = texture(uHistory, q).rgb;
  h = clamp(h, m1 - 1.25 * m2, m1 + 1.25 * m2);
  outColor = vec4(mix(c.rgb, h, keep), c.a);
}`
  );
  var LENS_FRAG = (
    /* glsl */
    `
uniform sampler2D uImage;
uniform vec2 uRes;
uniform vec3 uCamPos, uCamR, uCamU, uCamF, uPrevPos, uPrevR, uPrevU, uPrevF;
uniform float uTan, uPrevTan, uFocus, uAperture, uShutter, uSeed;
uniform int uTaps;
out vec4 outColor;
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float coc(float z) {
  return min(abs(1.0 / uFocus - 1.0 / max(z, 0.02)) * uAperture * uFocus / uTan, 0.030) * uRes.y;
}
void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec4 c = texture(uImage, uv);
  float aspect = uRes.x / uRes.y;
  vec2 ndc = (uv * 2.0 - 1.0) * vec2(aspect, 1.0) * uTan;
  vec3 w = uCamPos + (uCamF + ndc.x * uCamR + ndc.y * uCamU) * c.a - uPrevPos;
  float z = max(dot(w, uPrevF), 1e-3);
  vec2 prev = vec2(dot(w, uPrevR), dot(w, uPrevU)) / (z * uPrevTan) / vec2(aspect, 1.0) * 0.5 + 0.5;
  vec2 v = (uv - prev) * uShutter * uRes;
  v *= min(1.0, 0.035 * uRes.y / max(length(v), 1e-3));
  float r0 = coc(c.a);
  // El radio de búsqueda mira también a los vecinos: lo cercano sangra sobre lo nítido.
  float R = r0;
  for (int i = 0; i < 4; i++) {
    vec2 o = vec2(i & 1, i >> 1) * 2.0 - 1.0;
    float zn = texture(uImage, uv + o * 0.010 * vec2(1.0 / aspect, 1.0)).a;
    if (zn < c.a) R = max(R, coc(zn));
  }
  if (R < 0.6 && length(v) < 0.6) { outColor = c; return; }
  float a0 = 6.2831853 * hash(gl_FragCoord.xy + uSeed);
  vec3 sum = c.rgb; float wt = 1.0;
  for (int i = 0; i < uTaps; i++) {
    float f = (float(i) + 0.5) / float(uTaps), rr = sqrt(f) * R, a = a0 + float(i) * 2.3999632;
    vec2 o = rr * vec2(cos(a), sin(a));
    vec2 mv = v * (fract(float(i) * 0.61803 + a0 * 0.159) - 0.5);
    vec4 s = texture(uImage, uv + (o + mv) / uRes);
    float rs = coc(s.a);
    float k = s.a > c.a + 0.02 ? min(rs, r0) : rs;
    float ww = smoothstep(rr - 1.0, rr + 1.0, k + 0.5);
    sum += s.rgb * ww; wt += ww;
  }
  outColor = vec4(sum / wt, c.a);
}`
  );
  var FINISH_FRAG = (
    /* glsl */
    `
uniform sampler2D uImage;
uniform vec2 uRes, uImageRes, uBlock;
uniform vec3 uCamPos, uCamR, uCamU, uCamF;
uniform float uTan, uBlockR, uDepth, uFlat, uGrain, uSeed;
out vec4 outColor;
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float sdRoundBox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r; }
vec3 srgb(vec3 c) { c = clamp(c, 0.0, 1.0); return mix(12.92 * c, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec3 c = texture(uImage, uv).rgb;
  vec2 e = 1.0 / uImageRes;
  vec3 b = 0.25 * (texture(uImage, uv + vec2(e.x, 0)).rgb + texture(uImage, uv - vec2(e.x, 0)).rgb
                 + texture(uImage, uv + vec2(0, e.y)).rgb + texture(uImage, uv - vec2(0, e.y)).rgb);
  c = max(c + (c - b) * 0.22, 0.0);
  vec3 s = srgb(c);
  float g = hash(gl_FragCoord.xy + uSeed) + hash(gl_FragCoord.xy + uSeed + 71.7) - 1.0;
  float l = dot(s, vec3(0.333));
  s += g * uGrain * (0.35 + 1.6 * l * (1.0 - l));
  if (uFlat > 0.0) {
    vec2 q = (gl_FragCoord.xy - 0.5 * uRes) / (0.5 * uRes.y) * uTan;
    vec3 rd = uCamF + q.x * uCamR + q.y * uCamU;
    float t = (uDepth - uCamPos.z) / rd.z;
    vec2 p = (uCamPos + rd * t).xy;
    float px = t * uTan * 2.0 / uRes.y;
    float box = clamp(0.5 - sdRoundBox(p, uBlock, uBlockR) / px, 0.0, 1.0);
    float let_ = clamp(0.5 - hole(p) / px, 0.0, 1.0);
    s = mix(s, vec3(248.0 / 255.0) * (1.0 - box * (1.0 - let_)), uFlat);
  }
  outColor = vec4(s, 1.0);
}`
  );

  // src/brand/logo.js
  var BLOCK = { halfWidth: 411.83, halfHeight: 515.86, radius: 79.96 };
  var LETTERS = [
    { char: "S", path: "M-264.33 -268.54L-225.77 -277.04C-221.18 -278.06 -216.78 -278.66 -213.28 -274.80C-212.10 -273.51 -211.60 -271.94 -211.10 -270.38C-210.67 -269.02 -210.17 -263.62 -209.49 -261.03C-205.61 -246.27 -193.52 -238.01 -178.70 -236.88C-171.63 -236.34 -163.70 -237.45 -157.23 -240.43C-152.20 -242.74 -146.27 -246.95 -144.34 -252.34C-139.16 -266.80 -159.49 -275.83 -169.54 -280.17C-172.22 -281.33 -175.14 -282.56 -177.85 -283.60L-199.77 -292.02C-219.07 -299.43 -240.96 -310.86 -254.37 -326.92C-264.32 -338.85 -269.39 -352.04 -271.10 -367.40C-271.58 -371.80 -271.85 -376.96 -271.57 -381.37C-270.24 -403.04 -259.43 -425.69 -242.40 -439.68C-221.75 -456.63 -195.37 -460.85 -169.43 -460.07C-161.60 -459.83 -153.78 -459.14 -146.08 -457.68C-110.94 -451.02 -84.51 -430.28 -74.54 -395.24C-73.29 -390.84 -70.90 -379.71 -71.44 -375.57C-71.71 -373.48 -72.04 -371.77 -73.26 -369.95C-76.08 -365.75 -80.84 -364.93 -85.42 -363.93L-123.98 -355.44C-128.42 -354.46 -133.02 -353.31 -136.81 -356.55C-140.49 -359.69 -140.23 -365.91 -142.30 -371.29C-146.87 -383.13 -157.23 -389.52 -169.52 -391.12C-175.64 -391.92 -182.44 -391.56 -188.14 -388.99C-192.37 -387.09 -196.72 -383.75 -198.29 -379.22C-202.62 -366.77 -186.70 -358.81 -177.62 -354.51C-175.27 -353.40 -172.26 -352.05 -169.86 -351.07L-144.40 -340.71C-123.83 -332.34 -101.17 -320.52 -86.30 -303.73C-75.63 -291.69 -69.49 -277.37 -67.57 -261.46C-67.08 -257.36 -66.71 -252.60 -67.04 -248.49C-67.68 -240.53 -71.02 -230.46 -74.39 -223.17C-90.76 -187.76 -123.77 -171.63 -161.29 -168.59C-175.97 -167.40 -192.66 -167.98 -207.07 -171.05C-222.27 -174.29 -237.28 -180.59 -249.17 -190.75C-265.49 -204.70 -275.05 -224.04 -278.21 -245.09C-279.10 -250.97 -280.38 -258.40 -276.81 -262.98C-273.87 -266.74 -268.81 -267.55 -264.33 -268.54Z" },
    { char: "I", path: "M14.98 -173.98L-24.55 -173.98C-34.28 -173.98 -38.09 -177.98 -38.09 -187.66L-38.09 -443.31C-38.09 -443.63 -37.51 -446.42 -37.19 -447.20C-34.54 -453.65 -29.27 -453.84 -23.51 -453.84L16.01 -453.84C25.40 -453.84 29.79 -450.86 29.79 -440.52L29.79 -184.87C29.79 -184.57 29.17 -181.60 28.92 -180.97C26.31 -174.19 21.01 -173.98 14.98 -173.98Z" },
    { char: "R", path: "M264.48 -173.95L224.96 -173.95C215.82 -173.95 214.63 -175.52 210.74 -183.02L172.37 -257.19C169.40 -262.94 168.35 -261.91 158.19 -261.90C156.28 -261.90 150.73 -262.00 149.20 -261.63C141.71 -259.86 139.28 -254.79 139.28 -247.58L139.28 -188.05C139.28 -180.88 136.76 -175.83 129.19 -174.18C127.94 -173.91 125.08 -173.95 123.70 -173.95L84.18 -173.95C77.00 -173.95 71.94 -176.19 70.12 -183.81C69.78 -185.25 69.84 -189.60 69.84 -191.29L69.84 -442.90C69.84 -443.28 70.67 -446.25 71.15 -447.20C74.64 -454.10 80.61 -453.87 86.55 -453.87L174.09 -453.87C178.43 -453.87 184.20 -453.44 188.57 -453.04C218.91 -450.23 246.00 -440.36 259.92 -411.18C266.26 -397.89 268.56 -383.08 269.37 -368.50C270.42 -349.74 269.01 -326.94 261.99 -309.38C259.49 -303.11 255.85 -296.47 251.62 -291.21C245.87 -284.06 241.35 -281.57 239.38 -279.47C239.01 -279.06 238.44 -278.47 238.24 -277.90C237.24 -274.94 238.90 -272.77 240.58 -269.65L280.15 -196.12C284.88 -187.33 282.10 -178.13 272.88 -174.89C270.06 -173.90 267.41 -173.95 264.48 -173.95ZM174.29 -385.07L154.78 -385.07C153.27 -385.07 150.18 -385.08 148.81 -384.71C139.98 -382.37 139.33 -375.87 139.33 -368.80L139.33 -345.29C139.33 -338.29 141.51 -332.86 149.03 -331.03C150.32 -330.71 153.10 -330.74 154.51 -330.74L174.02 -330.74C179.82 -330.74 187.98 -331.09 192.88 -334.45C195.24 -336.08 196.43 -337.53 197.80 -339.98C201.99 -347.45 201.93 -366.57 198.54 -374.24C197.39 -376.85 196.19 -378.80 193.92 -380.64C189.01 -384.62 180.43 -385.07 174.29 -385.07Z" },
    { char: "T", path: "M-214.77 130.01L-254.28 130.01C-255.50 130.01 -258.17 130.03 -259.26 129.82C-267.84 128.16 -268.83 122.39 -268.83 115.32L-268.83 -68.21C-268.83 -78.56 -273.44 -81.21 -282.88 -81.21L-334.38 -81.21C-341.55 -81.21 -346.78 -82.40 -348.57 -90.55C-348.84 -91.78 -348.83 -94.68 -348.83 -96.04L-348.83 -135.54C-348.83 -143.35 -347.56 -148.16 -339.09 -149.81C-337.98 -150.03 -331.68 -149.97 -330.09 -149.97L-130.56 -149.97C-130.06 -149.97 -127.48 -149.41 -126.68 -149.08C-120.40 -146.50 -120.10 -141.14 -120.10 -135.34L-120.10 -95.84C-120.10 -84.60 -123.64 -81.21 -134.67 -81.21L-186.18 -81.21C-195.81 -81.21 -200.09 -78.03 -200.09 -68.01L-200.09 119.52C-200.09 119.55 -200.73 122.46 -200.90 122.93C-203.46 129.78 -208.79 130.01 -214.77 130.01Z" },
    { char: "R", path: "M98.54 129.96L59.03 129.96C49.89 129.96 48.69 128.40 44.81 120.89L6.44 46.73C3.46 40.97 2.41 42.00 -7.75 42.02C-9.66 42.02 -15.21 41.92 -16.73 42.28C-24.23 44.05 -26.65 49.12 -26.65 56.34L-26.65 115.87C-26.65 123.03 -29.17 128.09 -36.75 129.73C-38.00 130.00 -40.85 129.96 -42.24 129.96L-81.75 129.96C-88.94 129.96 -94.00 127.73 -95.82 120.11C-96.16 118.66 -96.09 114.32 -96.09 112.62L-96.09 -138.99C-96.09 -139.36 -95.26 -142.33 -94.78 -143.29C-91.29 -150.18 -85.32 -149.95 -79.39 -149.95L8.15 -149.95C12.49 -149.95 18.27 -149.53 22.63 -149.12C52.97 -146.31 80.06 -136.45 93.98 -107.27C100.32 -93.97 102.63 -79.16 103.44 -64.58C104.48 -45.82 103.07 -23.02 96.06 -5.46C93.55 0.80 89.92 7.44 85.68 12.71C79.93 19.86 75.41 22.35 73.45 24.45C73.07 24.85 72.50 25.44 72.31 26.02C71.30 28.97 72.97 31.15 74.64 34.26L114.21 107.80C118.94 116.59 116.16 125.79 106.94 129.03C104.12 130.02 101.47 129.96 98.54 129.96ZM8.35 -81.15L-11.16 -81.15C-12.66 -81.15 -15.76 -81.16 -17.13 -80.80C-25.96 -78.46 -26.61 -71.96 -26.61 -64.88L-26.61 -41.37C-26.61 -34.37 -24.43 -28.95 -16.90 -27.11C-15.62 -26.80 -12.83 -26.82 -11.43 -26.82L8.08 -26.82C13.88 -26.82 22.04 -27.18 26.94 -30.54C29.31 -32.16 30.50 -33.62 31.87 -36.06C36.05 -43.54 35.99 -62.65 32.60 -70.32C31.45 -72.93 30.25 -74.89 27.98 -76.72C23.08 -80.70 14.49 -81.15 8.35 -81.15Z" },
    { char: "A", path: "M318.23 130.01L278.72 130.01C268.29 130.01 266.08 124.28 266.08 115.49L266.08 83.99C266.08 71.70 258.96 71.20 249.81 71.20L222.30 71.20C215.17 71.20 210.07 72.05 208.04 79.76C207.71 80.99 207.69 84.35 207.69 85.74L207.69 117.24C207.69 124.48 205.44 128.34 198.39 129.81C197.20 130.07 192.88 130.01 191.41 130.01L151.90 130.01C142.30 130.01 138.96 124.42 138.96 115.47L138.96 -60.06C138.96 -64.48 139.36 -70.58 139.71 -75.04C141.00 -91.62 144.28 -108.90 153.51 -123.05C160.31 -133.48 169.14 -140.94 180.26 -146.45C186.71 -149.64 194.45 -152.16 201.48 -153.71C226.29 -159.18 263.57 -158.56 287.31 -149.17C298.70 -144.66 308.57 -138.12 316.27 -128.51C328.97 -112.66 332.80 -93.09 334.18 -73.32C334.52 -68.49 334.83 -63.67 334.83 -58.83L334.83 116.70C334.83 123.31 332.31 128.08 325.71 129.74C324.32 130.09 319.91 130.01 318.23 130.01ZM266.08 -12.19L266.08 -55.77C266.08 -61.44 265.44 -69.37 261.96 -74.03C259.99 -76.67 257.85 -78.06 254.87 -79.37C246.78 -82.93 227.05 -82.93 218.93 -79.38C215.92 -78.07 213.85 -76.77 211.83 -74.07C207.55 -68.36 207.69 -58.74 207.69 -51.81L207.69 -12.23C207.69 -4.79 208.63 0.19 216.80 2.12C218.17 2.44 222.66 2.38 224.30 2.38L251.85 2.38C258.97 2.38 264.05 0.92 265.80 -6.69C266.09 -7.93 266.08 -10.83 266.08 -12.19Z" },
    { char: "V", path: "M-194.26 433.92L-265.77 433.92C-277.60 433.92 -279.24 427.81 -281.31 418.76L-338.91 165.88C-338.93 165.79 -339.03 162.87 -338.98 162.38C-338.19 155.16 -332.77 154.01 -326.55 154.01L-283.05 154.01C-275.67 154.01 -271.35 155.02 -268.16 162.26C-267.60 163.53 -266.98 166.61 -266.64 168.05L-232.81 315.64C-232.53 316.89 -231.56 321.73 -228.76 319.79C-228.22 319.42 -227.90 318.72 -227.89 318.71C-227.48 318.29 -226.60 314.26 -226.41 313.45L-192.60 165.86C-190.30 155.80 -185.34 154.01 -176.43 154.01L-132.93 154.01C-123.16 154.01 -119.11 158.27 -121.35 168.10L-179.83 424.87C-179.83 424.88 -181.03 427.44 -181.12 427.59C-184.24 432.89 -188.52 433.92 -194.26 433.92Z" },
    { char: "E", path: "M84.49 433.92L-79.03 433.92C-86.09 433.92 -91.94 433.04 -93.70 424.53C-93.94 423.36 -93.93 420.82 -93.93 419.54L-93.93 164.03C-93.93 164.02 -93.18 161.09 -92.99 160.65C-90.20 154.06 -84.77 154.01 -78.79 154.01L84.73 154.01C92.61 154.01 96.41 156.21 97.81 163.87C97.99 164.89 97.96 168.62 97.96 169.86L97.96 209.37C97.96 217.25 95.60 221.39 87.69 222.67C86.63 222.85 83.43 222.82 82.20 222.82L-9.31 222.82C-13.21 222.82 -17.05 223.11 -19.89 226.15C-21.43 227.81 -21.91 229.45 -22.43 231.47C-22.91 233.35 -22.95 246.68 -22.69 248.94C-22.56 250.02 -22.37 251.32 -21.98 252.35C-21.28 254.23 -20.61 255.50 -19.04 256.87C-15.74 259.74 -11.25 259.56 -7.17 259.56L48.34 259.56C56.12 259.56 61.11 260.30 62.92 268.84C63.17 269.99 63.13 274.40 63.13 275.83L63.13 315.33C63.13 322.05 61.21 326.25 54.46 327.99C53.01 328.36 48.67 328.30 46.98 328.30L-8.53 328.30C-12.22 328.30 -16.35 328.42 -19.33 331.16C-23.61 335.11 -22.82 342.12 -22.78 348.21C-22.78 349.71 -22.84 353.99 -22.61 355.20C-21.21 362.45 -17.41 365.08 -9.96 365.08L85.55 365.08C92.47 365.08 96.32 367.67 97.71 374.29C97.98 375.57 97.96 378.38 97.96 379.77L97.96 419.28C97.96 429.01 95.67 433.92 84.49 433.92Z" },
    { char: "R", path: "M323.42 433.94L283.90 433.94C274.76 433.94 273.56 432.38 269.68 424.87L231.31 350.70C228.33 344.95 227.28 345.98 217.12 345.99C215.21 346.00 209.66 345.90 208.14 346.26C200.64 348.03 198.22 353.10 198.22 360.31L198.22 419.84C198.22 427.01 195.70 432.06 188.12 433.71C186.87 433.98 184.02 433.94 182.64 433.94L143.12 433.94C135.93 433.94 130.87 431.71 129.05 424.08C128.71 422.64 128.78 418.29 128.78 416.60L128.78 164.99C128.78 164.61 129.61 161.64 130.09 160.69C133.58 153.79 139.55 154.02 145.48 154.02L233.02 154.02C237.36 154.02 243.14 154.45 247.50 154.85C277.84 157.67 304.93 167.53 318.85 196.71C325.19 210.00 327.50 224.82 328.31 239.40C329.35 258.15 327.94 280.95 320.93 298.51C318.42 304.78 314.79 311.42 310.55 316.68C304.80 323.84 300.28 326.33 298.32 328.43C297.94 328.83 297.37 329.42 297.18 329.99C296.17 332.95 297.84 335.13 299.51 338.24L339.08 411.77C343.81 420.56 341.03 429.76 331.81 433.00C328.99 433.99 326.34 433.94 323.42 433.94ZM233.22 222.83L213.72 222.83C212.21 222.83 209.12 222.81 207.74 223.18C198.91 225.52 198.26 232.02 198.26 239.09L198.26 262.60C198.26 269.60 200.44 275.03 207.97 276.87C209.25 277.18 212.04 277.15 213.44 277.15L232.95 277.15C238.76 277.15 246.91 276.80 251.81 273.44C254.18 271.82 255.37 270.36 256.74 267.91C260.92 260.44 260.86 241.32 257.48 233.65C256.32 231.05 255.12 229.09 252.85 227.25C247.95 223.28 239.36 222.83 233.22 222.83Z" }
  ];
  var BLOCK_PATH = "M-331.87 -515.86H331.87A79.96 79.96 0 0 1 411.83 -435.90V435.90A79.96 79.96 0 0 1 331.87 515.86H-331.87A79.96 79.96 0 0 1 -411.83 435.90V-435.90A79.96 79.96 0 0 1 -331.87 -515.86Z";
  var LOGO_PATH = BLOCK_PATH + LETTERS.map((l) => l.path).join("");
  var LOGO_VIEWBOX = "-411.83 -515.86 823.66 1031.72";

  // src/brand/geometry.js
  var UNIT = BLOCK.halfHeight;
  var block = {
    x: BLOCK.halfWidth / UNIT,
    y: 1,
    r: BLOCK.radius / UNIT
  };
  var pitch = { x: 2 * block.x / 3, y: 2 / 3 };
  var cellCenter = (i) => [(i % 3 - 1) * pitch.x, (1 - Math.floor(i / 3)) * pitch.y];
  function flatten(path, steps = 10) {
    const tokens = path.match(/[MLCZ]|-?\d*\.?\d+/g);
    const loops = [];
    let loop = null, cmd = "", x = 0, y = 0, i = 0;
    const num = () => parseFloat(tokens[i++]);
    while (i < tokens.length) {
      if (/[MLCZ]/.test(tokens[i])) cmd = tokens[i++];
      if (cmd === "Z") {
        loop = null;
        continue;
      }
      if (cmd === "M") {
        x = num();
        y = num();
        loop = [[x, y]];
        loops.push(loop);
      } else if (cmd === "L") {
        x = num();
        y = num();
        loop.push([x, y]);
      } else if (cmd === "C") {
        const a = [x, y], b2 = [num(), num()], c = [num(), num()], d = [num(), num()];
        for (let s = 1; s <= steps; s++) {
          const t = s / steps, u = 1 - t;
          loop.push([0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b2[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
        }
        [x, y] = d;
      }
    }
    return loops;
  }
  var letters = LETTERS.map(({ char, path }) => {
    const segments = [];
    let x0 = 9, y0 = 9, x1 = -9, y1 = -9;
    for (const loop of flatten(path)) {
      const pts = loop.map(([x, y]) => [x / UNIT, -y / UNIT]);
      pts.forEach((p, k) => {
        const q = pts[(k + 1) % pts.length];
        if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-6) segments.push([...p, ...q]);
        x0 = Math.min(x0, p[0]);
        x1 = Math.max(x1, p[0]);
        y0 = Math.min(y0, p[1]);
        y1 = Math.max(y1, p[1]);
      });
    }
    return { char, segments, box: [x0, y0, x1, y1], center: [(x0 + x1) / 2, (y0 + y1) / 2] };
  });
  var rowSplit = [0, 1].map((r) => {
    const above = Math.min(...[0, 1, 2].map((c) => letters[r * 3 + c].box[1]));
    const below = Math.max(...[0, 1, 2].map((c) => letters[r * 3 + 3 + c].box[3]));
    return (above + below) / 2;
  });
  var colSplit = [0, 1, 2].map((r) => [0, 1].map((c) => (letters[r * 3 + c].box[2] + letters[r * 3 + c + 1].box[0]) / 2));
  function letterAt(x, y) {
    if (Math.abs(x) > block.x || Math.abs(y) > block.y) return -1;
    const row = y > rowSplit[0] ? 0 : y > rowSplit[1] ? 1 : 2;
    const [a, b2] = colSplit[row];
    return row * 3 + (x < a ? 0 : x < b2 ? 1 : 2);
  }

  // src/render/logo-field.js
  var MARGIN = 0.16;
  var FIELD_BOX = [-0.84, -1.04, 1 / 1.68, 1 / 2.08];
  function buildLogoField(gl, width = 1024) {
    const height = Math.round(width * 2.08 / 1.68);
    let out = target(gl, width, height, gl.R16F, gl.RED, gl.HALF_FLOAT);
    if (!out.ok) {
      out.dispose();
      out = target(gl, width, height);
    }
    const program = new Program(gl, VERTEX, HEADER + SDF_FRAG, "campo");
    const seg = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, seg);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, out.fbo);
    gl.viewport(0, 0, width, height);
    gl.clearColor(MARGIN, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendEquation(gl.MIN);
    gl.enable(gl.SCISSOR_TEST);
    for (const { segments, box } of letters) {
      const rows = Math.ceil(segments.length / 256), data = new Float32Array(rows * 1024);
      segments.forEach((s, i) => data.set(s, i * 4));
      gl.bindTexture(gl.TEXTURE_2D, seg);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 256, rows, 0, gl.RGBA, gl.FLOAT, data);
      const px = (x) => Math.floor((x - FIELD_BOX[0]) * FIELD_BOX[2] * width);
      const py = (y) => Math.floor((y - FIELD_BOX[1]) * FIELD_BOX[3] * height);
      const x0 = Math.max(0, px(box[0] - MARGIN)), y0 = Math.max(0, py(box[1] - MARGIN));
      gl.scissor(x0, y0, px(box[2] + MARGIN) - x0, py(box[3] + MARGIN) - y0);
      program.use({ uSegments: seg, uCount: segments.length, uSdfBox: FIELD_BOX, uSize: [width, height] });
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.disable(gl.BLEND);
    gl.blendEquation(gl.FUNC_ADD);
    gl.disable(gl.SCISSOR_TEST);
    gl.deleteTexture(seg);
    gl.deleteProgram(program.id);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return out.tex;
  }

  // src/render/shaders/pieces.glsl.js
  var PIECES = (
    /* glsl */
    `
uniform vec2  uPitch;
uniform vec4  uCell[9];     // medio ancho, medio alto, radio, altura
uniform vec2  uPos[9];      // solo DIVISION
uniform float uMelt;        // suavidad de la unión
uniform float uBevel;
uniform float uTop;         // altura máxima de la escena
uniform bool  uClosing;
uniform vec2  uField;       // medio tamaño de la zona ocupada
uniform float uGap;         // media calle: margen libre a cada lado de la frontera entre celdas
uniform int   uStrokes;
uniform vec4  uStroke[4];   // a.xy, b.xy
uniform vec4  uStrokeFx[4]; // flecha de vibración, -, -, -
uniform float uLineW, uLineH;
uniform int   uPencils;
uniform vec4  uPencil[28];
uniform float uPencilA[28];

float extrude(float d, float z, float h, float b) {
  vec2 w = vec2(d, z - h) + b;
  return min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - b;
}
float segment(vec2 p, vec4 s, float bow) {
  vec2 ab = s.zw - s.xy, ap = p - s.xy;
  float L2 = max(dot(ab, ab), 1e-6);
  float h = clamp(dot(ap, ab) / L2, 0.0, 1.0);
  vec2 n = vec2(-ab.y, ab.x) / sqrt(L2);
  return length(ap - ab * h - n * bow * sin(PI * h));
}

#ifndef DIVISION
float cell(vec3 p, vec2 id) {
  vec4 c = uCell[int(id.x + 1.0) + 3 * int(1.0 - id.y)];
  float d2 = sdRoundBox(p.xy - id * uPitch, c.xy, c.z);
  if (uClosing) d2 = max(d2, sdRoundBox(p.xy, uBlock, uBlockR));   // las esquinas del bloque, solo al cerrarse
  return extrude(d2, p.z, c.w, uBevel);
}
float line(vec3 p) {
  float d = 1e3;
  for (int i = 0; i < uStrokes; i++) {
    float e = segment(p.xy, uStroke[i], uStrokeFx[i].x) - uLineW;
    d = min(d, extrude(e, p.z, uLineH, min(uLineW, uLineH) * 0.7));
  }
  return d;
}
#endif

/** Distancia exacta (celda propia y vecinas): para sombras, oclusión y normales. */
float shape(vec3 p);

/** Distancia rápida para avanzar el rayo. "real" es la geometría; el retorno, el paso seguro. */
float march(vec3 p, out float real) {
#ifdef DIVISION
  float d = 1e3;
  for (int i = 0; i < 9; i++) {
    float e = length(p.xy - uPos[i]) - uCell[i].z;
    float k = max(uMelt - abs(d - e), 0.0) / max(uMelt, 1e-4);
    d = min(d, e) - k * k * uMelt * 0.25;
  }
  real = extrude(d, p.z, uCell[4].w, uBevel);
  return real;
#else
  vec2 id = clamp(floor(p.xy / uPitch + 0.5), -1.0, 1.0);
  vec2 q = p.xy - id * uPitch;
  real = min(cell(p, id), line(p));
  // Cota segura hasta las celdas vecinas, a ambos lados: evita evaluar las nueve.
  vec2 lo = mix(vec2(9.0), 0.5 * uPitch + q, step(-0.5, id));
  vec2 hi = mix(vec2(9.0), 0.5 * uPitch - q, step(id, vec2(0.5)));
  vec2 edge = min(lo, hi);
  return min(real, max(min(edge.x, edge.y), 0.0) + uGap);
#endif
}
float shape(vec3 p) {
#ifdef DIVISION
  float d; march(p, d); return d;
#else
  vec2 g = p.xy / uPitch;
  vec2 a = clamp(floor(g), -1.0, 0.0), b = a + 1.0;
  return min(line(p), min(min(cell(p, a), cell(p, b)), min(cell(p, vec2(a.x, b.y)), cell(p, vec2(b.x, a.y)))));
#endif
}

vec3 normalAt(vec3 p, float e) {
  vec2 k = vec2(1, -1);
  return normalize(k.xyy * shape(p + k.xyy * e) + k.yyx * shape(p + k.yyx * e)
                 + k.yxy * shape(p + k.yxy * e) + k.xxx * shape(p + k.xxx * e));
}
float softShadow(vec3 p, vec3 l, float k, int steps) {
  float jit = 0.65 + 0.5 * hash(gl_FragCoord.xy + uJitter * 97.0);
  float r = 1.0, s = 0.016 * jit;
  for (int i = 0; i < steps; i++) {
    vec3 q = p + l * s;
    if (q.z > uTop || q.z < 0.0) break;
    float real, d = march(q, real);
    r = min(r, 0.5 + 0.5 * k * real / s);
    if (r < 0.0) break;
    s += clamp(d, 0.008, 0.22) * jit;
  }
  r = clamp(r, 0.0, 1.0);
  return r * r * (3.0 - 2.0 * r);
}
float occlusion(vec3 p, vec3 n) {
  float o = 0.0, w = 1.0;
  for (int i = 1; i <= 4; i++) {
    float h = 0.014 * float(i * i);
    o += w * max(h - shape(p + n * h), 0.0) / h;
    w *= 0.72;
  }
  return clamp(1.0 - 0.34 * o, 0.0, 1.0);
}

vec4 trace(vec3 ro, vec3 rd) {
  float tFloor = rd.z < -1e-4 ? -ro.z / rd.z : 1e4;
  float t = ro.z > uTop ? (rd.z < 0.0 ? (uTop - ro.z) / rd.z : 1e4) : 0.0;
  bool hit = false;
  vec3 p;
  for (int i = 0; i < 110; i++) {
    if (t > tFloor || t > 30.0) break;
    p = ro + rd * t;
    if (p.z > uTop + 1e-3 && rd.z >= 0.0) break;
    float real, d = march(p, real);
    if (real < max(0.0003, 0.4 * t * uTan / uRes.y)) { hit = true; break; }
    t += d;
    // Rayo rasante que agota los pasos pegado a un muro: es muro.
    if (i == 109 && real < 0.02) hit = true;
  }
  if (hit) {
    p = ro + rd * t;
    for (int i = 0; i < 2; i++) { t += shape(p); p = ro + rd * t; }
    vec3 n = normalAt(p, 0.0012 + 0.0004 * t);
    float ao = occlusion(p, n);
    float sh = dot(n, uLight) > 0.0 ? softShadow(p + n * 0.004, uLight, 9.0, 16) : 0.0;
    float refl = softShadow(p + n * 0.006, reflect(rd, n), 5.0, 9);
    // Rebote del papel en la base de los muros.
    vec3 c = blackMatter(p, n, rd, ao, sh, refl);
    c += PAPER * 0.030 * (1.0 - abs(n.z)) * exp(-p.z * 5.0) * ao;
    return vec4(c, t);
  }
  if (tFloor < 1e3) {
    p = ro + rd * tFloor;
    float sh = 1.0, ao = 1.0;
    float reach = uTop * length(uLight.xy) / uLight.z + 0.15;
    if (uShadow > 0.001 && sdRoundBox(p.xy, uField, 0.05) < reach) {
      sh = softShadow(p + vec3(0, 0, 0.002), uLight, 7.0, 26);
      ao = occlusion(p, vec3(0, 0, 1));
    }
    vec3 c = paperMatter(p, tFloor, ao, sh);
#ifndef DIVISION
    float px = tFloor * uTan * 2.0 / uRes.y;
    float g = 0.0;
    for (int i = 0; i < uPencils; i++) {
      float e = segment(p.xy, uPencil[i], 0.0);
      float w = 0.0058 * (0.75 + 0.5 * noise(p.xy * 90.0));
      g = max(g, uPencilA[i] * smoothstep(px, -px, e - max(w, 0.6 * px)));
    }
    g *= 0.72 + 0.28 * noise(p.xy * 420.0);     // grafito sobre fibra
    c *= 1.0 - 0.93 * g;
#endif
    return vec4(c, tFloor);
  }
  return vec4(PAPER, 40.0);
}
`
  );

  // src/render/shaders/block.glsl.js
  var LETTER_FIELD = (
    /* glsl */
    `
uniform sampler2D uSdf;
uniform vec4  uSdfBox;        // origen.xy, 1/tamaño.xy
uniform vec2  uRow;           // fronteras entre filas
uniform vec2  uCol[3];        // fronteras entre letras, por fila
uniform float uMorph[9];
uniform vec3  uPit[9];        // centro.xy, radio
float letterSdf(vec2 p) { return texture(uSdf, (p - uSdfBox.xy) * uSdfBox.zw).r; }
float hole(vec2 p) {
  int r = p.y > uRow.x ? 0 : p.y > uRow.y ? 1 : 2;
  int i = r * 3 + (p.x < uCol[r].x ? 0 : p.x < uCol[r].y ? 1 : 2);
  float m = uMorph[i], dist = length(p - uPit[i].xy);
  float letter = letterSdf(p);
  if (m >= 1.0) return letter - (m - 1.0) * 0.06;
  // La luz avanza desde el punto por dentro del trazo: letra recortada por un frente circular.
  float front = dist - mix(uPit[i].z, 0.40, m);
  float k = 0.05 * (1.0 - m), h = max(k - abs(letter - front), 0.0) / max(k, 1e-4);
  float grown = max(letter + 0.012 * (1.0 - m), front) + h * h * k * 0.25;
  return mix(dist - uPit[i].z, grown, smoothstep(0.0, 0.34, m));
}
`
  );
  var BLOCK_GLSL = (
    /* glsl */
    `
uniform float uDepth;         // canto del bloque
uniform float uStep;          // huella del escalón
uniform float uGlow;          // luz del fondo
uniform float uBase;          // nivel de la luz dentro del pozo
uniform float uRipple;        // onda que recorre la superficie
const int STEPS = 5;

float outer(vec2 p) { return sdRoundBox(p, uBlock, uBlockR); }

float profile(float s, float o, float z) {
  vec2 b = vec2(o, z - uBase);
  float d = length(max(b, 0.0)) + min(max(b.x, b.y), 0.0);   // el suelo se resuelve aparte, analítico
  for (int k = 0; k < STEPS; k++) {
    vec2 q = vec2(max(s - float(k) * uStep, o), z - uDepth * (1.0 - float(k) / float(STEPS)));
    d = min(d, length(max(q, 0.0)) + min(max(q.x, q.y), 0.0));
  }
  return d;
}
float map(vec3 p) { return profile(-hole(p.xy), outer(p.xy), p.z); }

vec2 grad(vec2 p, bool o) {
  vec2 e = vec2(0.0016, 0);
  if (o) return vec2(outer(p + e.xy) - outer(p - e.xy), outer(p + e.yx) - outer(p - e.yx)) / (2.0 * e.x);
  return vec2(hole(p + e.xy) - hole(p - e.xy), hole(p + e.yx) - hole(p - e.yx)) / (2.0 * e.x);
}
float blockShadow(vec3 p, vec3 l) {
  float r = 1.0, s = 0.015 + 0.015 * hash(gl_FragCoord.xy + uJitter * 97.0);
  for (int i = 0; i < 20; i++) {
    vec3 q = p + l * s;
    if (q.z > uDepth) break;
    float d = outer(q.xy);
    r = min(r, 0.5 + 3.5 * d / s);
    if (r < 0.0) break;
    s += clamp(d, 0.008, 0.14);
  }
  r = clamp(r, 0.0, 1.0);
  return r * r * (3.0 - 2.0 * r);
}

vec3 topFace(vec3 p, vec3 rd, float t) {
  float h = hole(p.xy), o = -outer(p.xy);
  vec3 n = vec3(0, 0, 1);
  float b = 0.0075;
  float eh = smoothstep(b, 0.0, h), eo = smoothstep(b, 0.0, o);
  if (eh > 0.0) n.xy -= grad(p.xy, false) * eh * 1.1;
  if (eo > 0.0) n.xy += grad(p.xy, true) * eo * 1.1;
  n = normalize(n);
  vec3 c = blackMatter(p, n, rd, 1.0, 1.0, 1.0);
  c += PAPER * uGlow * 0.16 * eh * eh;                       // el canto recoge la luz del pozo
  // Halo de la luz sobre la superficie: continuo entre letras vecinas.
  float halo = 0.0, all = 0.0;
  for (int i = 0; i < 9; i++) {
    halo = max(halo, (1.0 - uMorph[i]) * exp(-max(length(p.xy - uPit[i].xy) - uPit[i].z, 0.0) * 26.0) * step(0.0, uPit[i].z));
    all += uMorph[i] / 9.0;
  }
  halo = max(halo, all * all * all * all * exp(-max(letterSdf(p.xy), 0.0) * 26.0));
  c += PAPER * 0.05 * uRipple * halo;
  return c;
}

vec4 trace(vec3 ro, vec3 rd) {
  if (rd.z > -1e-4) return vec4(PAPER, 40.0);
  float t = (uDepth - ro.z) / rd.z;
  vec3 p = ro + rd * t;
  if (max(outer(p.xy), -hole(p.xy)) < 0.0) return vec4(topFace(p, rd, t), t);
  float tFloor = -ro.z / rd.z, tLight = (uBase - ro.z) / rd.z;
  float eps = 0.0004;
  for (int i = 0; i < 64; i++) {
    float d = map(p);
    eps = max(0.0003, 0.35 * t * uTan / uRes.y);
    if (d < eps || t > tFloor) break;
    t += d * 0.92;
    p = ro + rd * t;
  }
  float o = outer(p.xy);
  if (o < eps && p.z < uBase + eps * 2.0 + 0.0012) {
    // Superficie de la luz. Se apaga apenas contra el muro.
    p = ro + rd * tLight;
    float s = -hole(p.xy);
    float occ = 1.0 - 0.10 * exp(-max(s, 0.0) * 45.0) * smoothstep(0.0, 0.2, uDepth - uBase);
    return vec4(PAPER * uGlow * occ, tLight);
  }
  if (t > tFloor || p.z < eps * 2.0 + 0.0012) {
    p = ro + rd * tFloor;
    o = outer(p.xy);
    float sh = 1.0, ao = 1.0;
    if (uShadow > 0.001 && o < 2.2) {
      sh = blockShadow(p, uLight);
      ao = 1.0 - 0.55 * exp(-max(o, 0.0) / max(0.55 * uDepth, 1e-3));
    }
    return vec4(paperMatter(p, tFloor, ao, sh), tFloor);
  }
  // Muros y huellas.
  bool isOuter = o > -0.004 - eps;
  float s = -hole(p.xy);
  float level = fract(s / max(uStep, 1e-4) + 1e-3);
  float zk = uDepth * (1.0 - (floor(s / max(uStep, 1e-4)) + 1.0) / float(STEPS));
  bool tread = !isOuter && abs(p.z - zk) < 0.002 + eps * 2.0 && uStep > 0.0008;
  vec3 n = tread ? vec3(0, 0, 1) : normalize(vec3(isOuter ? grad(p.xy, true) : -grad(p.xy, false), 0.0));
  float deep = clamp(1.0 - (p.z - uBase) / max(uDepth - uBase, 1e-3), 0.0, 1.0);
  vec3 c = blackMatter(p, n, rd, mix(0.9, 0.35, isOuter ? 0.0 : deep), 1.0 - deep, isOuter ? 1.0 : 0.25);
  if (!isOuter) {
    float up = tread ? 0.06 * level * level : mix(0.10, 0.55, deep * deep);
    c += PAPER * uGlow * up * 0.62;
  } else {
    c += PAPER * 0.03 * exp(-p.z * 6.0);
  }
  return vec4(c, t);
}
`
  );

  // src/render/shaders/main.glsl.js
  var SCENE_MAIN = (
    /* glsl */
    `
void main() {
  vec3 rd = rayDir(gl_FragCoord.xy + uJitter);
  vec4 c = trace(uCamPos, rd);
  outColor = vec4(min(c.rgb, vec3(6.0)), c.a * dot(rd, uCamF));
}`
  );

  // src/render/renderer.js
  var halton = (i, b2) => {
    let f = 1, r = 0;
    while (i > 0) {
      f /= b2;
      r += f * (i % b2);
      i = Math.floor(i / b2);
    }
    return r;
  };
  var JITTER = Array.from({ length: 8 }, (_, i) => [halton(i + 1, 2) - 0.5, halton(i + 1, 3) - 0.5]);
  var Governor = class {
    constructor(coarse2) {
      this.levels = [0.42, 0.5, 0.62, 0.75, 0.88, 1];
      this.start = this.level = coarse2 ? 3 : 4;
      this.ceiling = this.levels.length - 1;
      this.times = [];
      this.calm = 0;
      this.before = 0;
      this.rose = false;
      this.locked = false;
    }
    get scale() {
      return this.levels[this.level];
    }
    /** dt en ms entre fotogramas; devuelve true si cambia el nivel. */
    tick(dt) {
      if (dt > 250) return false;
      this.times.push(dt);
      if (this.times.length < 24) return false;
      const median = this.times.sort((a, b2) => a - b2)[12];
      this.times = [];
      if (this.locked) return false;
      if (median > 19.5) {
        this.calm = 0;
        if (this.rose) {
          this.rose = false;
          this.level--;
          this.ceiling = this.level;
          return true;
        }
        this.before ||= median;
        if (this.level > 0) {
          this.level = Math.max(0, this.level - 2);
          this.ceiling = this.level + 1;
          return true;
        }
        if (median > this.before * 0.88) {
          this.level = this.start;
          this.locked = true;
          return true;
        }
        return false;
      }
      this.rose = false;
      this.calm = median < 17.6 ? this.calm + 1 : 0;
      if (this.calm >= 4 && this.level < this.ceiling) {
        this.level++;
        this.calm = 0;
        this.rose = true;
        return true;
      }
      return false;
    }
  };
  var Renderer = class {
    constructor(canvas, { coarse: coarse2 = false, fieldWidth = 1024 } = {}) {
      this.canvas = canvas;
      this.coarse = coarse2;
      const gl = this.gl = createContext(canvas);
      if (!gl) throw new Error("WebGL2 no disponible");
      this.vao = gl.createVertexArray();
      gl.bindVertexArray(this.vao);
      const scene = (geo, name) => new Program(gl, VERTEX, HEADER + (name === "division" ? "#define DIVISION\n" : "") + COMMON + geo + SCENE_MAIN, name);
      this.programs = {
        division: scene(PIECES, "division"),
        lattice: scene(PIECES, "lattice"),
        block: scene(LETTER_FIELD + BLOCK_GLSL, "block"),
        taa: new Program(gl, VERTEX, HEADER + TAA_FRAG, "taa"),
        lens: new Program(gl, VERTEX, HEADER + LENS_FRAG, "lens"),
        finish: new Program(gl, VERTEX, HEADER + LETTER_FIELD + FINISH_FRAG, "finish")
      };
      this.field = buildLogoField(gl, fieldWidth);
      this.governor = new Governor(coarse2);
      this.frame = 0;
      this.prev = null;
      this.targets = null;
      this.resize();
    }
    /** Compila y calienta todo antes de empezar: ningún tirón a mitad de plano. */
    warm(states) {
      Object.values(this.programs).forEach((p) => p.finish());
      const keep = this.fixedScale;
      this.fixedScale = 0.05;
      this.allocate();
      states.forEach((s) => this.render(s));
      this.fixedScale = keep;
      this.allocate();
      this.prev = null;
    }
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, this.coarse ? 2.5 : 2);
      const w = Math.max(2, Math.round(this.canvas.clientWidth * dpr));
      const h = Math.max(2, Math.round(this.canvas.clientHeight * dpr));
      if (w === this.w && h === this.h) return;
      this.w = this.canvas.width = w;
      this.h = this.canvas.height = h;
      this.allocate();
    }
    get aspect() {
      return this.w / this.h;
    }
    allocate() {
      const { gl } = this;
      const budget = Math.min(1, Math.sqrt((this.coarse ? 16e5 : 32e5) / (this.w * this.h)));
      const k = budget * (this.fixedScale || this.governor.scale);
      const w = Math.max(16, Math.round(this.w * k)), h = Math.max(16, Math.round(this.h * k));
      if (this.targets && this.targets.scene.w === w && this.targets.scene.h === h) return;
      const old = this.targets;
      this.targets = { scene: target(gl, w, h), a: target(gl, w, h), b: target(gl, w, h), lens: target(gl, w, h) };
      if (old) {
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, old.a.fbo);
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.targets.a.fbo);
        gl.blitFramebuffer(0, 0, old.a.w, old.a.h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.LINEAR);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        Object.values(old).forEach((t) => t.dispose());
      }
    }
    tick(dt) {
      if (!this.fixedScale && this.governor.tick(dt)) this.allocate();
    }
    render(state) {
      const { gl, targets: T2, programs: P } = this;
      const { cam } = state;
      const prev = this.prev || cam;
      const cut2 = !this.prev || this.prevGeo !== state.geo && state.hardCut;
      const res = [T2.scene.w, T2.scene.h];
      const j = JITTER[this.frame % 8];
      const u = {
        uRes: res,
        uJitter: j,
        uCamPos: cam.pos,
        uCamR: cam.right,
        uCamU: cam.up,
        uCamF: cam.forward,
        uTan: cam.tan,
        uPrevPos: prev.pos,
        uPrevR: prev.right,
        uPrevU: prev.up,
        uPrevF: prev.forward,
        uPrevTan: prev.tan,
        uFocus: cam.focus,
        uAperture: cam.aperture,
        uShutter: state.shutter ?? 0.5,
        uBlock: [block.x, block.y],
        uBlockR: block.r,
        uPitch: [pitch.x, pitch.y],
        uSdf: this.field,
        uSdfBox: FIELD_BOX,
        uRow: rowSplit,
        uCol: colSplit.flat(),
        uKeep: cut2 ? 0 : 0.88,
        uSeed: this.frame % 64 * 1.37,
        uTaps: this.coarse ? 18 : 30,
        ...state.uniforms
      };
      const pass = (program, fbo, w, h, extra) => {
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.viewport(0, 0, w, h);
        program.use(extra ? { ...u, ...extra } : u);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
      pass(P[state.geo], T2.scene.fbo, ...res);
      pass(P.taa, T2.b.fbo, ...res, { uScene: T2.scene.tex, uHistory: T2.a.tex });
      pass(P.lens, T2.lens.fbo, ...res, { uImage: T2.b.tex });
      pass(P.finish, null, this.w, this.h, { uImage: T2.lens.tex, uRes: [this.w, this.h], uImageRes: res });
      [T2.a, T2.b] = [T2.b, T2.a];
      this.prev = cam;
      this.prevGeo = state.geo;
      this.frame++;
    }
  };

  // src/core/ease.js
  var clamp = (x, a = 0, b2 = 1) => Math.min(b2, Math.max(a, x));
  var lerp = (a, b2, t) => a + (b2 - a) * t;
  var phase = (t, a, b2) => clamp((t - a) / (b2 - a));
  function bezier(x1, y1, x2, y2) {
    const f = (a, b2, u) => 3 * (1 - u) * (1 - u) * u * a + 3 * (1 - u) * u * u * b2 + u * u * u;
    return (x) => {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      let lo = 0, hi = 1, u = x;
      for (let i = 0; i < 22; i++) {
        const e = f(x1, x2, u) - x;
        if (Math.abs(e) < 1e-6) break;
        if (e > 0) hi = u;
        else lo = u;
        u = (lo + hi) / 2;
      }
      return f(y1, y2, u);
    };
  }
  var ink = bezier(0.62, 0.02, 0.16, 1);
  var release = bezier(0.12, 0.78, 0.2, 1);
  var gather = bezier(0.7, 0, 0.86, 0.3);
  var heavy = bezier(0.76, 0, 0.18, 1);
  var smooth = (x) => {
    x = clamp(x);
    return x * x * x * (x * (6 * x - 15) + 10);
  };
  function spring(t, freq = 2, damp = 0.4) {
    if (t <= 0) return 0;
    const w = 2 * Math.PI * freq, d = w * Math.sqrt(1 - damp * damp);
    return 1 - Math.exp(-damp * w * t) * (Math.cos(d * t) + damp * w / d * Math.sin(d * t));
  }
  var pluck = (t, freq, decay) => t <= 0 ? 0 : Math.sin(2 * Math.PI * freq * t) * Math.exp(-t * decay);
  function track(keys2, map = (v) => v, unmap = (v) => v) {
    const T2 = keys2.map((k) => k[0]), V = keys2.map((k) => map(k[1])), n = T2.length;
    const s = [], m = new Array(n).fill(0);
    for (let i = 0; i < n - 1; i++) s.push((V[i + 1] - V[i]) / (T2[i + 1] - T2[i]));
    for (let i = 1; i < n - 1; i++) {
      if (s[i - 1] * s[i] > 0) {
        const a = T2[i] - T2[i - 1], b2 = T2[i + 1] - T2[i], w1 = 2 * b2 + a, w2 = b2 + 2 * a;
        m[i] = (w1 + w2) / (w1 / s[i - 1] + w2 / s[i]);
      }
    }
    return (t) => {
      if (t <= T2[0]) return unmap(V[0]);
      if (t >= T2[n - 1]) return unmap(V[n - 1]);
      let i = 0;
      while (t > T2[i + 1]) i++;
      const h = T2[i + 1] - T2[i], u = (t - T2[i]) / h, u2 = u * u, u3 = u2 * u;
      return unmap((2 * u3 - 3 * u2 + 1) * V[i] + (u3 - 2 * u2 + u) * h * m[i] + (3 * u2 - 2 * u3) * V[i + 1] + (u3 - u2) * h * m[i + 1]);
    };
  }
  var logTrack = (keys2) => track(keys2, Math.log, Math.exp);

  // src/film/score.js
  var BEAT = 0.75;
  var b = (n) => n * BEAT;
  var T = {
    breathe: 0,
    // el punto toma aire
    beat: b(1),
    // late
    splitX: b(2),
    // uno -> tres
    splitY: b(3),
    // tres -> nueve
    doubt: 3.3,
    // hipótesis a lápiz
    solve: b(8),
    // 6,00  la línea sale
    outside: b(10),
    // 7,50  fuera de la caja: silencio
    dive: b(11),
    // 8,25  vuelve por la diagonal
    solved: b(15),
    // 11,25 nueve de nueve
    gather: b(16),
    // 12,00 la línea se recoge y levanta los monolitos
    close: 15.75,
    // las calles se cierran
    sealed: b(24),
    // 18,00 bloque. Negro. Silencio
    open: b(25),
    // 18,75 el primer punto, ahora de luz
    carve: 20.4,
    // los puntos se abren en letras
    flood: b(32),
    // 24,00 los escalones se retiran: entra la luz
    lock: b(36),
    // 27,00 el único punto de vista
    live: 28.2,
    // la pieza queda en tus manos
    end: b(40)
    // 30,00
  };
  var grid = (gx, gy) => [(gx - 1) * pitch.x, (gy - 1) * pitch.y];
  var at = (gx, gy) => (2 - gy) * 3 + gx;
  var SOLUTION = [
    { from: [0, 0], to: [0, 3], q: 0 },
    { from: [0, 3], to: [3, 0], q: 3 },
    { from: [3, 0], to: [0, 0], q: 6 },
    { from: [0, 0], to: [2, 2], q: 9, steps: 2 }
  ];
  var HEAD = [[6, 0], [6.75, 1], [7.125, 2], [7.5, 3], [8.25, 3], [9, 4], [9.375, 5], [9.75, 6], [10.125, 7], [10.3125, 8], [10.5, 9], [10.875, 10], [11.25, 11]];
  var head = track(HEAD);
  var MELODY = [
    { i: at(0, 0), t: 6, q: 0 },
    { i: at(0, 1), t: 6.75, q: 1 },
    { i: at(0, 2), t: 7.125, q: 2 },
    { i: at(1, 2), t: 9, q: 4 },
    { i: at(2, 1), t: 9.375, q: 5 },
    { i: at(2, 0), t: 10.125, q: 7 },
    { i: at(1, 0), t: 10.3125, q: 8 },
    { i: at(1, 1), t: 10.875, q: 10 },
    { i: at(2, 2), t: 11.25, q: 11 }
  ];
  var pull = bezier(0.55, 0, 0.7, 0.75);
  var TAIL_TIME = 1.5;
  var tail = (t) => 11.4 * pull((t - T.gather) / TAIL_TIME);
  var whenTail = (q) => {
    let a = 0, c = 1;
    for (let k = 0; k < 24; k++) {
      const m = (a + c) / 2;
      if (11.4 * pull(m) < q) a = m;
      else c = m;
    }
    return T.gather + a * TAIL_TIME;
  };
  var HEIGHTS = [0.62, 1.02, 0.48, 0.86, 0.4, 0.74, 0.52, 0.94, 0.66];
  var RISE = MELODY.map(({ i, q }) => ({ i, t: whenTail(q === 0 ? 9 : q) })).sort((x, y) => x.t - y.t);
  var riseAt = Object.fromEntries(RISE.map((r) => [r.i, r.t]));
  var OPEN_ORDER = [4, 6, 3, 0, 1, 5, 8, 7, 2];
  var OPEN = OPEN_ORDER.map((i, k) => ({ i, t: k === 0 ? T.open : b(26) + (k - 1) * 0.1125 }));
  var openAt = Object.fromEntries(OPEN.map((o) => [o.i, o.t]));
  var carveAt = Array.from({ length: 9 }, (_, i) => T.carve + i * 0.1);
  var DOUBTS = [
    { t: 3.3, d: 0.72, pts: [[0, 0], [0, 2], [2, 2], [2, 0], [1, 0]], miss: [at(1, 1)] },
    { t: 4.05, d: 0.55, pts: [[0, 2], [2, 2], [0, 0], [2, 0]], miss: [at(0, 1), at(2, 1)] },
    { t: 4.6, d: 0.42, pts: [[1, 0], [1, 2], [0, 2], [2, 0]], miss: [at(0, 1), at(2, 2)] },
    { t: 5, d: 0.34, pts: [[2, 2], [2, 0], [0, 2], [0, 0]], miss: [at(1, 0), at(1, 2)] },
    { t: 5.28, d: 0.28, pts: [[0, 0], [0, 2], [1, 2], [1, 0], [2, 0], [2, 2]], miss: [] },
    { t: 5.5, d: 0.22, pts: [[0, 1], [2, 1], [2, 2], [0, 0]], miss: [at(0, 2), at(2, 0)] }
  ];
  var DOUBT_OFF = 5.74;

  // src/film/camera.js
  var HOME = { S: 1.75, L: 0.12, el: 90, az: -90 };
  var keys = {
    S: logTrack([[0, 1.75], [0.55, 1.62], [1.35, 0.25], [1.75, 0.4], [2.5, 0.72], [3.4, 0.92], [4.6, 0.94], [6, 0.52], [7.1, 0.62], [7.8, 0.78], [8.6, 0.95], [9.75, 1.24], [10.6, 1.42], [11.5, 1.48], [12.2, 1.45], [13.4, 0.7], [14.4, 0.46], [15.5, 0.44], [16.5, 0.8], [17.4, 0.7], [18, 0.42], [18.9, 0.36], [20.3, 0.62], [22.2, 0.52], [23.8, 0.66], [25.2, 1.15], [27, 1.75]]),
    L: logTrack([[0, 0.12], [1.4, 0.3], [3, 0.42], [6, 0.5], [8.4, 0.5], [11.5, 0.26], [12.2, 0.27], [13.6, 0.55], [15.6, 0.62], [17.4, 0.4], [18.9, 0.3], [20.4, 0.36], [22.4, 0.44], [24, 0.4], [25.4, 0.26], [27, 0.12]]),
    el: track([[0, 90], [0.45, 90], [1.4, 34], [2.4, 36], [3.4, 30], [4.7, 42], [6, 22], [7.4, 17], [8.3, 26], [9.75, 48], [11.4, 72], [12.2, 73], [13.5, 24], [14.4, 8], [15.4, 7], [16.5, 40], [17.4, 66], [18, 80], [18.9, 80], [20.4, 48], [22.2, 32], [23.6, 36], [25.2, 62], [27, 90]]),
    az: track([[0, -90], [0.5, -90], [1.5, -72], [3, -52], [4.6, -44], [6, -76], [7.5, -84], [8.4, -96], [9.75, -104], [11.4, -98], [12.2, -96], [13.6, -90], [15.4, -90], [16.5, -98], [17.4, -114], [18.9, -142], [20.4, -190], [22.2, -246], [23.8, -306], [25.3, -390], [26.3, -434], [27, -450]]),
    roll: track([[0, 0], [1.5, -5], [3, 2], [6, 3], [7.5, 0], [9.2, -5], [11.4, 0], [14.4, 0], [16.4, 5], [18, 0], [20.4, -4], [22.4, -7], [24.6, -4], [27, 0]]),
    x: track([[0, 0], [3, 0], [4.6, 0], [6, -0.45], [8.3, -0.44], [9.75, 0.42], [10.6, 0.22], [11.5, 0.26], [12.2, 0.24], [13.5, -0.266], [15.5, -0.266], [16.6, -0.05], [18, 0], [20.4, 0], [22.2, -0.1], [24, 0], [27, 0]]),
    y: track([[0, 0], [1.4, 0], [3, -0.07], [4.6, -0.06], [6, -0.55], [6.75, 0], [7.5, 1.05], [8.2, 1.26], [9, 0.62], [9.75, 0.02], [10.6, 0.16], [11.5, 0.33], [12.2, 0.28], [13.4, -0.62], [14.4, -0.18], [15.5, 0.4], [16.6, 0.16], [18, 0], [20.4, 0.05], [22.2, 0.18], [24, 0.05], [27, 0]]),
    z: track([[0, 0], [6, 0.03], [12.2, 0], [13.4, 0.1], [14.4, 0.26], [15.5, 0.4], [16.8, 0.3], [27, 0]]),
    A: track([[0, 0], [0.7, 0], [1.4, 0.02], [3, 0.017], [6, 0.018], [8, 0.02], [10, 0.012], [11.5, 2e-3], [12.2, 2e-3], [13.6, 0.014], [15.6, 0.012], [17.6, 6e-3], [18.9, 0.01], [20.4, 0.012], [22.4, 0.014], [24.2, 0.01], [25.8, 2e-3], [27, 0]]),
    light: track([[0, 118], [3, 150], [6, 166], [9, 176], [12, 190], [15, 214], [18, 236], [22, 262], [27, 300]]),
    lightEl: track([[0, 52], [1.6, 25], [4.5, 19], [6, 21], [8, 22], [11, 36], [13, 33], [15, 38], [18, 48], [27, 60]])
  };
  var rad = Math.PI / 180;
  function buildCamera({ S, L, el, az, roll = 0, x = 0, y = 0, z = 0, A = 0 }, aspect) {
    const fit = Math.max(1, Math.min(1.72, 1.12 / (HOME.S * aspect)));
    const D = S / L, tan = L * fit;
    const ce = Math.cos(el * rad), se = Math.sin(el * rad), ca = Math.cos(az * rad), sa = Math.sin(az * rad);
    const forward = [-ce * ca, -ce * sa, -se];
    const up0 = [-se * ca, -se * sa, ce];
    const right0 = [-sa, ca, 0];
    const cr = Math.cos(roll * rad), sr = Math.sin(roll * rad);
    return {
      pos: [x + D * ce * ca, y + D * ce * sa, z + D * se],
      forward,
      right: right0.map((v, i) => v * cr + up0[i] * sr),
      up: up0.map((v, i) => v * cr - right0[i] * sr),
      tan,
      focus: D,
      aperture: A * tan
    };
  }
  var lensAt = (t) => {
    const o = {};
    for (const k in keys) o[k] = keys[k](t);
    return o;
  };
  var lightDir = (az, el) => [Math.cos(el * rad) * Math.cos(az * rad), Math.cos(el * rad) * Math.sin(az * rad), Math.sin(el * rad)];

  // src/film/direction.js
  var DOT = 0.054;
  var DOT_H = 0.07;
  var LINE_W = 0.019;
  var CENTERS = Array.from({ length: 9 }, (_, i) => cellCenter(i));
  function division(t) {
    const breath = t < T.beat ? -0.16 * smooth(phase(t, 0.05, T.beat - 0.06)) * (1 - phase(t, T.beat - 0.06, T.beat)) : 0;
    const thump = 0.34 * Math.exp(-Math.max(0, t - T.beat) * 5) * (t >= T.beat ? Math.min(1, (t - T.beat) * 22) : 0);
    const strain = 0.12 * gather(phase(t, T.splitX - 0.3, T.splitX)) * (t < T.splitX ? 1 : 0);
    const settle = smooth(phase(t, 2.6, 3.25));
    const sx = lerp(spring(t - T.splitX, 1.75, 0.42), 1, settle);
    const pos = [], cell = [];
    for (let i = 0; i < 9; i++) {
      const c = i % 3 - 1, r = 1 - Math.floor(i / 3);
      const sy = lerp(spring(t - T.splitY - Math.abs(c) * 0.055 - (c + 1) * 0.02, 1.75, 0.42), 1, settle);
      pos.push(c * pitch.x * sx, r * pitch.y * sy);
      const one = 0.066 * (1 + breath + thump + strain);
      const rad3 = lerp(one, DOT, smooth(phase(t, T.splitX, T.splitY + 0.5)));
      cell.push(rad3, rad3, rad3, DOT_H * smooth(phase(t, 0, 0.5)) + 2e-3);
    }
    const melt = 0.17 * (1 - smooth(phase(t, 2.3, 3.1)));
    return { geo: "division", uniforms: { uPos: pos, uCell: cell, uMelt: melt + 1e-4, uBevel: 0.012, uTop: DOT_H + 4e-3, uField: [0.85, 0.95] } };
  }
  function cut(points, a, z, out) {
    const len = [];
    let total = 0;
    for (let i = 0; i < points.length - 1; i++) {
      const l = Math.hypot(points[i + 1][0] - points[i][0], points[i + 1][1] - points[i][1]);
      len.push(l);
      total += l;
    }
    let s = 0;
    for (let i = 0; i < len.length; i++) {
      const u0 = clamp((a * total - s) / len[i]), u1 = clamp((z * total - s) / len[i]);
      if (u1 > u0) out.push([lerp(points[i][0], points[i + 1][0], u0), lerp(points[i][1], points[i + 1][1], u0), lerp(points[i][0], points[i + 1][0], u1), lerp(points[i][1], points[i + 1][1], u1)]);
      s += len[i];
    }
  }
  function lattice(t) {
    const pencil = [], pencilA = [];
    const jolt = new Array(9).fill(0);
    if (t < 13.2) {
      const forget = 1 - smooth(phase(t, 12, 13));
      DOUBTS.forEach((d, k) => {
        if (t < d.t) return;
        const out = [];
        cut(d.pts.map(([x, y]) => grid(x, y)), 0, smooth(phase(t, d.t, d.t + d.d)), out);
        const next = DOUBTS[k + 1]?.t ?? DOUBT_OFF;
        const alive = lerp(1, 0.15, smooth(phase(t, Math.min(next, DOUBT_OFF) + 0.05, next + 0.4)));
        out.forEach((s) => {
          pencil.push(...s);
          pencilA.push(alive * forget);
        });
        d.miss.forEach((i) => {
          const u = t - d.t - d.d;
          jolt[i] -= 0.34 * Math.exp(-Math.max(u, 0) * 6) * clamp(u * 14);
        });
      });
    }
    const strokes = [], fx = [];
    if (t >= T.solve && t < T.gather + 1.6) {
      const h = head(t), q0 = t > T.gather ? tail(t) : 0;
      SOLUTION.forEach(({ from, to, q, steps = 3 }, k) => {
        const u0 = clamp((q0 - q) / steps), u1 = clamp((h - q) / steps);
        if (u1 <= u0) return;
        const a = grid(...from), z = grid(...to);
        strokes.push(lerp(a[0], z[0], u0), lerp(a[1], z[1], u0), lerp(a[0], z[0], u1), lerp(a[1], z[1], u1));
        const landed = [7.5, 9.75, 10.5, 11.25][k];
        const bow = pluck(t - landed, 5.2 + k, 4.2) * 0.03 + pluck(t - T.solved, 6 + k * 0.7, 3.6) * 0.012;
        fx.push(t > T.gather ? bow * 0.2 : bow * (u1 >= 1 ? 1 : 0), 0, 0, 0);
      });
    }
    MELODY.forEach(({ i, t: hit }) => {
      const u = t - hit;
      if (u > 0) jolt[i] += 0.62 * Math.exp(-u * 5.5) * Math.min(1, u * 30);
    });
    const cell = [];
    const shut = [heavy(phase(t, T.close, 17.55)), heavy(phase(t, T.close + 0.3, T.sealed))];
    for (let i = 0; i < 9; i++) {
      const u = t - riseAt[i];
      const grow = u > 0 ? spring(u, 1.05, 0.56) : 0;
      const wide = u > 0 ? spring(u, 1.5, 0.62) : 0;
      const r0 = DOT * (1 + 0.42 * jolt[i]);
      const target2 = lerp(HEIGHTS[i], 0.3, heavy(phase(t, 15.9 + i % 3 * 0.12, 17.6 + i % 3 * 0.1)));
      const press = -0.35 * DOT_H * (u > -0.09 && u < 0 ? 1 + u / 0.09 : 0);
      const hx = lerp(r0 + (0.168 - r0) * wide, pitch.x / 2 + 4e-4, shut[0]);
      const hy = lerp(r0 + (0.228 - r0) * wide, pitch.y / 2 + 4e-4, shut[1]);
      const square = clamp(wide);
      cell.push(hx, hy, lerp(lerp(Math.min(hx, hy), 0.03, smooth(square)), 5e-4, shut[1]), Math.max(0.01, DOT_H * (1 + 0.5 * jolt[i]) + press + (target2 - DOT_H) * grow));
    }
    const gap = Math.min(...[...Array(9).keys()].map((i) => Math.min(pitch.x / 2 - cell[i * 4], pitch.y / 2 - cell[i * 4 + 1])));
    const top = Math.max(...[...Array(9).keys()].map((i) => cell[i * 4 + 3])) + 4e-3;
    return {
      geo: "lattice",
      uniforms: {
        uCell: cell,
        uTop: Math.max(top, 0.06),
        uGap: Math.max(gap * 0.95, 6e-3),
        uBevel: lerp(0.012, 6e-4, shut[1]),
        uClosing: t > T.close ? 1 : 0,
        uField: t < T.close ? [1.15, 1.42] : [0.82, 1.02],
        uStrokes: fx.length / 4,
        uStroke: pad(strokes, 16),
        uStrokeFx: pad(fx, 16),
        uLineW: LINE_W,
        uLineH: 0.032,
        uPencils: pencilA.length,
        uPencil: pad(pencil, 112),
        uPencilA: pad(pencilA, 28)
      }
    };
  }
  var pad = (a, n) => {
    const out = new Float32Array(n);
    out.set(a.slice(0, n));
    return out;
  };
  function blockState({ morph, dot, depth, step, base = 0, glow = 1, ripple = 0 }) {
    const seed = [];
    for (let i = 0; i < 9; i++) {
      const m = smooth(morph[i]);
      seed.push(lerp(CENTERS[i][0], letters[i].center[0], m), lerp(CENTERS[i][1], letters[i].center[1], m), dot[i]);
    }
    return { geo: "block", uniforms: { uMorph: morph, uPit: seed, uBase: base, uDepth: depth, uStep: step, uGlow: glow, uRipple: ripple } };
  }
  function carving(t) {
    const morph = [], dot = [];
    for (let i = 0; i < 9; i++) {
      morph.push(smooth(phase(t, carveAt[i], carveAt[i] + 2.7)));
      const u = t - openAt[i];
      dot.push(u <= 0 ? -0.05 : -0.01 + 0.068 * spring(u, 1.9, 0.5));
    }
    const step = 0.0138 * smooth(phase(t, 19.2, 21.2)) * (1 - heavy(phase(t, T.flood - 0.15, 25.7)));
    const depth = lerp(0.3, 0.012, smooth(phase(t, 25.3, T.lock)));
    const base = depth * 0.95 * (1 - smooth(phase(t, 21.3, 24.6)));
    const glow = 1 + 0.1 * smooth(phase(t, T.flood, 25.2)) * (1 - phase(t, 25.8, 27));
    return blockState({ morph, dot, depth, step, base, glow, ripple: phase(t, 18.75, 20) * (1 - phase(t, 25, 26.6)) });
  }
  function stateAt(t, aspect) {
    const s = t < 3.3 ? division(t) : t < T.sealed ? lattice(t) : carving(t);
    const lens = lensAt(t);
    const kick = (at2, amp, f) => pluck(t - at2, f, 9) * amp;
    lens.z += kick(T.beat, 0.012, 7) + kick(T.sealed, 0.016, 6);
    lens.S *= 1 - 0.016 * pluck(t - T.lock, 2.6, 6);
    s.cam = buildCamera(lens, aspect);
    s.cam.focus *= 1 + 0.1 * Math.sin(t * 0.9) * (lens.A > 0.01 ? 1 : 0);
    s.uniforms.uLight = lightDir(lens.light, lens.lightEl);
    s.uniforms.uShadow = smooth(phase(t, 0.35, 1.3)) * (1 - smooth(phase(t, 25.8, T.lock)));
    s.uniforms.uSheen = smooth(phase(t, 0.5, 1.6)) * (1 - smooth(phase(t, 25.6, 26.8)));
    s.uniforms.uFlat = t < 0.35 ? 0 : smooth(phase(t, T.lock - 0.5, T.lock));
    s.uniforms.uGrain = 0.034 * smooth(phase(t, 0.3, 1.2)) * (1 - phase(t, 26.4, 27));
    return s;
  }

  // src/audio/instruments.js
  var EPS = 1e-4;
  function noiseBuffer(ctx, seconds, tint = 0) {
    const n = Math.floor(ctx.sampleRate * seconds), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    let low = 0, seed = 1234567;
    for (let i = 0; i < n; i++) {
      seed = seed * 16807 % 2147483647;
      const w = seed / 10737418235e-1 - 1;
      low += (w - low) * (1 - tint);
      d[i] = tint ? low * (1 + tint * 5) : w;
    }
    return buf;
  }
  function graphiteBuffer(ctx, seconds = 2) {
    const buf = noiseBuffer(ctx, seconds), d = buf.getChannelData(0);
    let env = 0, seed = 99;
    for (let i = 0; i < d.length; i++) {
      seed = seed * 48271 % 2147483647;
      if (seed / 2147483647 < 6e-3) env = 0.35 + 0.65 * (seed % 997 / 997);
      env *= 0.9965;
      d[i] *= 0.18 + env;
    }
    return buf;
  }
  function roomBuffer(ctx, seconds = 4.6) {
    const n = Math.floor(ctx.sampleRate * seconds), buf = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      let lp = 0, seed = 7 + c * 9973;
      for (let i = 0; i < n; i++) {
        seed = seed * 16807 % 2147483647;
        const t = i / n, w = seed / 10737418235e-1 - 1;
        lp += (w - lp) * (0.62 * Math.exp(-3.2 * t) + 0.03);
        d[i] = lp * Math.pow(1 - t, 2.6) * Math.exp(-3.4 * t) * Math.min(1, i / (0.012 * ctx.sampleRate));
      }
      for (const [ms, g] of [[11, 0.5], [19, 0.36], [31, 0.28], [47, 0.2]]) d[Math.floor((ms + c * 3.3) * ctx.sampleRate / 1e3)] += g;
    }
    return buf;
  }
  var Kit = class {
    constructor(ctx, out) {
      this.ctx = ctx;
      this.dry = ctx.createGain();
      this.wet = ctx.createGain();
      const room = ctx.createConvolver();
      room.buffer = roomBuffer(ctx);
      const low = ctx.createBiquadFilter();
      low.type = "highpass";
      low.frequency.value = 130;
      const back = ctx.createGain();
      back.gain.value = 0.9;
      this.dry.connect(out);
      this.wet.connect(low).connect(room).connect(back).connect(out);
      this.white = noiseBuffer(ctx, 3);
      this.dark = noiseBuffer(ctx, 4, 0.96);
      this.graphite = graphiteBuffer(ctx);
    }
    strip(gain, pan = 0, send = 0.3) {
      const { ctx } = this, g = ctx.createGain(), p = ctx.createStereoPanner(), s = ctx.createGain();
      g.gain.value = gain;
      p.pan.value = Math.max(-1, Math.min(1, pan));
      s.gain.value = send;
      g.connect(p);
      p.connect(this.dry);
      p.connect(s).connect(this.wet);
      return g;
    }
    env(param, t, attack, peak, decay) {
      param.setValueAtTime(EPS, t);
      param.exponentialRampToValueAtTime(Math.max(peak, EPS), t + attack);
      param.exponentialRampToValueAtTime(EPS, t + attack + decay);
    }
    partial(out, t, f, amp, decay, attack = 4e-3, type = "sine") {
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = type;
      o.frequency.value = f;
      g.gain.value = 0;
      this.env(g.gain, t, attack, amp, decay);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + attack + decay + 0.05);
      return o;
    }
    burst(out, t, { buf = this.white, type = "bandpass", f = 1e3, q = 1, to, dur = 0.1, amp = 0.2, attack = 2e-3 }) {
      const { ctx } = this, s = ctx.createBufferSource(), b2 = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = buf;
      s.loop = true;
      b2.type = type;
      b2.frequency.setValueAtTime(f, t);
      b2.Q.value = q;
      g.gain.value = 0;
      if (to) b2.frequency.exponentialRampToValueAtTime(to, t + attack + dur);
      this.env(g.gain, t, attack, amp, dur);
      s.connect(b2).connect(g).connect(out);
      s.start(t, t * 0.37 % 1.5);
      s.stop(t + attack + dur + 0.05);
    }
    /** Macillo de fieltro sobre cuerda: nota cálida con ataque de madera. */
    felt(t, f, vel = 0.5, pan = 0, send = 0.45, long = 1) {
      const out = this.strip(vel * 0.34, pan, send), bright = 0.45 + vel * 0.55;
      [[1, 1, 3.2], [2.003, 0.42 * bright, 2.1], [3.011, 0.2 * bright, 1.3], [4.03, 0.1 * bright, 0.8], [5.06, 0.05 * bright, 0.5], [0.5, 0.14, 1.6]].forEach(([r, a, d]) => this.partial(out, t, f * r * (1 + (r > 1 ? 4e-4 : 0)), a, d * long * Math.pow(220 / f, 0.35), 7e-3));
      this.burst(out, t, { type: "lowpass", f: 700 + f, q: 0.4, dur: 0.05, amp: 0.3 * vel });
    }
    /** Vidrio: parciales inarmónicos, sin golpe. */
    glass(t, f, vel = 0.4, pan = 0, send = 0.8) {
      const out = this.strip(vel * 0.16, pan, send);
      [[1, 1, 3.4], [2.756, 0.32, 1.9], [5.404, 0.12, 0.9], [1.003, 0.6, 3]].forEach(([r, a, d]) => this.partial(out, t, f * r, a, d, 0.02));
    }
    /** Golpe grave: masa que se apoya. */
    mass(t, { f = 62, to = 38, amp = 0.8, dur = 0.7, knock = 0.4, pan = 0, send = 0.2 } = {}) {
      const out = this.strip(amp, pan, send);
      const o = this.partial(out, t, f, 0.9, dur, 6e-3);
      o.frequency.setValueAtTime(f * 1.7, t);
      o.frequency.exponentialRampToValueAtTime(f, t + 0.05);
      o.frequency.exponentialRampToValueAtTime(to, t + dur);
      if (knock) {
        this.burst(out, t, { type: "lowpass", f: 420, to: 90, q: 0.8, dur: 0.16, amp: knock, buf: this.dark });
        this.partial(out, t, f * 2.92, 0.18 * knock, 0.12);
      }
    }
    /** Gota: el punto que se divide. */
    bud(t, f, pan = 0, vel = 0.4) {
      const out = this.strip(vel * 0.3, pan, 0.35);
      const o = this.partial(out, t, f, 0.8, 0.22, 8e-3);
      o.frequency.setValueAtTime(f * 0.55, t);
      o.frequency.exponentialRampToValueAtTime(f * 1.06, t + 0.07);
      o.frequency.exponentialRampToValueAtTime(f, t + 0.2);
      this.burst(out, t, { type: "lowpass", f: 1200, to: 300, dur: 0.06, amp: 0.16 });
    }
    /** Fuente continua con curva de ganancia muestreada de la imagen. */
    sweep(buf, t0, t1, curve, { type = "bandpass", f = 1e3, q = 1, fCurve, pan = 0, panCurve, send = 0.2, amp = 1 }) {
      const { ctx } = this, s = ctx.createBufferSource(), b2 = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner(), w = ctx.createGain();
      s.buffer = buf;
      s.loop = true;
      b2.type = type;
      b2.Q.value = q;
      g.gain.value = 0;
      w.gain.value = send;
      p.pan.value = pan;
      const sample = (fn, k = 1) => {
        const n = Math.max(2, Math.ceil((t1 - t0) * 50)), a = new Float32Array(n);
        for (let i = 0; i < n; i++) a[i] = fn(i / (n - 1)) * k;
        return a;
      };
      if (fCurve) b2.frequency.setValueCurveAtTime(sample(fCurve), t0, t1 - t0);
      else b2.frequency.value = f;
      if (panCurve) p.pan.setValueCurveAtTime(sample(panCurve), t0, t1 - t0);
      g.gain.setValueCurveAtTime(sample(curve, amp), t0, t1 - t0);
      s.connect(b2).connect(g).connect(p);
      p.connect(this.dry);
      p.connect(w).connect(this.wet);
      s.start(t0, 0.2);
      s.stop(t1 + 0.02);
    }
    /** Colchón armónico: osciladores apenas desafinados tras un filtro que respira. */
    pad(t0, t1, notes, { amp, cutoff, type = "triangle", send = 0.5, spread = 0.5 }) {
      const { ctx } = this, bus = ctx.createGain(), lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.Q.value = 0.5;
      const auto = (param, keys2) => {
        param.setValueAtTime(keys2[0][1], t0);
        keys2.forEach(([t, v]) => param.linearRampToValueAtTime(v, t0 + t));
      };
      auto(bus.gain, amp);
      auto(lp.frequency, cutoff);
      notes.forEach((f, i) => [-1, 1].forEach((s) => {
        const o = ctx.createOscillator(), g = ctx.createGain(), p = ctx.createStereoPanner();
        o.type = type;
        o.frequency.value = f;
        o.detune.value = s * (3 + i * 0.6);
        g.gain.value = 0.5 / notes.length;
        p.pan.value = s * spread * (0.4 + 0.6 * (i / notes.length));
        o.connect(g).connect(p).connect(lp);
        o.start(t0);
        o.stop(t1);
      }));
      const w = ctx.createGain();
      w.gain.value = send;
      lp.connect(bus);
      bus.connect(this.dry);
      bus.connect(w).connect(this.wet);
    }
  };

  // src/audio/soundtrack.js
  var hz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);
  var MIDI = [64, 66, 74, 57, 69, 61, 50, 54, 59];
  var NOTES = MIDI.map(hz);
  var panOf = (i) => (i % 3 - 1) * 0.55;
  var where = (q) => {
    const s = [...SOLUTION].reverse().find((x) => q >= x.q) || SOLUTION[0], n = s.steps || 3, u = clamp((q - s.q) / n);
    const a = grid(...s.from), b2 = grid(...s.to);
    return lerp(a[0], b2[0], u);
  };
  var speed = (fn, t) => Math.abs(fn(t + 0.01) - fn(t - 0.01)) / 0.02;
  function compose(kit, t0) {
    const at2 = (t) => t0 + t;
    const air = (a, b2, amp, f0, f1) => kit.sweep(kit.dark, at2(a), at2(b2), (u) => Math.sin(Math.PI * Math.min(1, u * 1)) ** 0.6, { type: "bandpass", q: 0.5, fCurve: (u) => lerp(f0, f1, u), send: 0.5, amp });
    air(0.1, T.outside, 0.075, 260, 620);
    air(T.dive, T.sealed - 0.02, 0.09, 300, 520);
    kit.mass(at2(T.beat), { f: 58, to: 44, amp: 0.62, dur: 0.6, knock: 0.35 });
    kit.felt(at2(T.beat), NOTES[6] / 2, 0.42, 0, 0.5);
    kit.mass(at2(T.splitX), { f: 64, to: 48, amp: 0.5, dur: 0.4, knock: 0.25 });
    [-1, 0, 1].forEach((c, k) => kit.bud(at2(T.splitX + 0.03 + k * 0.035), [146.8, 220, 293.7][k], c * 0.5, 0.55));
    kit.mass(at2(T.splitY), { f: 64, to: 48, amp: 0.5, dur: 0.4, knock: 0.25 });
    for (let i = 0; i < 9; i++) kit.bud(at2(T.splitY + 0.03 + Math.abs(i % 3 - 1) * 0.055 + Math.floor(i / 3) * 0.028), NOTES[i], panOf(i), 0.34);
    kit.pad(at2(1.2), at2(8.4), [73.42, 110, 146.83], { amp: [[0, 0], [2.4, 0.1], [4.4, 0.13], [6.1, 0.1], [6.3, 0]], cutoff: [[0, 180], [4.5, 420], [6.3, 900]] });
    const wrong = [63, 60, 65, 58, 67, 56];
    DOUBTS.forEach((d, k) => {
      kit.sweep(kit.graphite, at2(d.t), at2(d.t + d.d), (u) => {
        const v = smooth(Math.min(1, u + 0.02)) - smooth(Math.max(0, u - 0.02));
        return clamp(v * 13) * (0.55 + 0.45 * Math.abs(Math.cos(u * Math.PI * (d.pts.length - 1))));
      }, { f: 3e3 + k * 260, q: 0.7, send: 0.16, amp: 0.34, panCurve: (u) => Math.sin(u * 6 + k) * 0.4 });
      kit.felt(at2(d.t + d.d), hz(wrong[k]), 0.2, k % 2 ? 0.3 : -0.3, 0.3, 0.32);
      kit.burst(kit.strip(0.3, 0, 0.1), at2(d.t + d.d), { type: "lowpass", f: 900, dur: 0.04, amp: 0.3 });
    });
    kit.sweep(kit.white, at2(DOUBT_OFF - 0.02), at2(T.solve), (u) => (1 - u) * 0.6 * Math.min(1, u * 12), { fCurve: (u) => lerp(2600, 700, u), q: 0.8, amp: 0.09 });
    const bow = (a, b2, fn, base, amp) => {
      kit.sweep(kit.white, at2(a), at2(b2), (u) => clamp(speed(fn, a + (b2 - a) * u) / 4) * Math.min(1, (1 - u) * 30), { fCurve: (u) => base * (2.6 + 1.2 * clamp(speed(fn, a + (b2 - a) * u) / 5)), q: 9, amp, send: 0.4, panCurve: (u) => clamp(where(fn(a + (b2 - a) * u)), -1, 1) * 0.6 });
      kit.sweep(kit.dark, at2(a), at2(b2), (u) => clamp(speed(fn, a + (b2 - a) * u) / 4) * Math.min(1, (1 - u) * 30), { f: base, q: 16, amp: amp * 5, send: 0.35 });
    };
    bow(6, 7.52, head, 146.8, 0.2);
    bow(8.25, 9.77, head, 185, 0.22);
    bow(9.75, 11.3, head, 220, 0.2);
    MELODY.forEach(({ i, t }, k) => {
      kit.felt(at2(t), NOTES[i], 0.62 + 0.03 * k, panOf(i), 0.5, 1.15);
      kit.mass(at2(t), { f: 74, to: 56, amp: 0.2, dur: 0.18, knock: 0.3, pan: panOf(i) });
    });
    kit.felt(at2(T.outside), hz(76), 0.34, -0.5, 1, 1.4);
    kit.mass(at2(T.dive), { f: 55, to: 34, amp: 0.66, dur: 1.2, knock: 0.2 });
    kit.pad(at2(T.dive), at2(12.6), [73.42, 110, 164.81, 220], { amp: [[0, 0], [0.5, 0.13], [3, 0.17], [4.2, 0]], cutoff: [[0, 300], [3, 1300], [4.2, 500]] });
    kit.glass(at2(T.solved), NOTES[2] * 2, 0.5, 0.4);
    bow(T.gather, T.gather + TAIL_TIME, tail, 110, 0.14);
    RISE.forEach(({ i, t }) => {
      kit.sweep(kit.dark, at2(t), at2(t + 0.62), (u) => Math.sin(Math.PI * u) ** 0.7, { type: "lowpass", q: 1.2, fCurve: (u) => lerp(110, 340, u), amp: 0.42, pan: panOf(i), send: 0.25 });
      kit.mass(at2(t + 0.46), { f: 48 + i % 3 * 5, to: 33, amp: 0.52, dur: 0.55, knock: 0.7, pan: panOf(i) * 0.6, send: 0.35 });
      kit.felt(at2(t), NOTES[i] / 2, 0.3, panOf(i), 0.4, 0.7);
    });
    kit.pad(at2(13.2), at2(T.sealed), [36.71, 55, 73.42, 87.31], { type: "sawtooth", amp: [[0, 0], [1.2, 0.17], [3.4, 0.2], [4.7, 0.42], [4.79, 0]], cutoff: [[0, 90], [2.4, 190], [4.7, 760], [4.79, 100]], send: 0.25 });
    kit.sweep(kit.dark, at2(T.close), at2(T.sealed), (u) => u ** 2.2, { type: "lowpass", q: 0.8, fCurve: (u) => lerp(90, 520, u * u), amp: 0.62, send: 0.2 });
    kit.mass(at2(T.sealed), { f: 50, to: 27, amp: 1, dur: 1.1, knock: 1, send: 0.12 });
    kit.burst(kit.strip(0.7, 0, 0.12), at2(T.sealed), { type: "lowpass", f: 2200, to: 200, dur: 0.07, amp: 0.4 });
    OPEN.forEach(({ i, t }, k) => kit.glass(at2(t), NOTES[i] * 2, k === 0 ? 0.62 : 0.4, panOf(i), 0.95));
    carveAt.forEach((t, i) => {
      for (let k = 0; k < 5; k++) {
        const u = t + 0.62 + k * 0.3 + i * 0.013;
        kit.partial(kit.strip(0.05, panOf(i), 0.55), at2(u), NOTES[i] * [4, 3, 2.5, 2, 1.5][k], 0.7, 0.16, 2e-3);
        kit.burst(kit.strip(0.1, panOf(i), 0.3), at2(u), { type: "bandpass", f: 1500 - k * 190, q: 3, dur: 0.03, amp: 0.34 });
      }
    });
    kit.pad(at2(19.2), at2(32.5), [73.42, 110, 146.83, ...NOTES.slice(0, 6)], { amp: [[0, 0], [2.2, 0.22], [4.8, 0.46], [7.3, 1.05], [7.74, 0.16], [8, 0.34], [10.8, 0.16], [13.2, 0]], cutoff: [[0, 160], [4.8, 620], [7.6, 4200], [8.6, 1500], [13.2, 300]], send: 0.6 });
    kit.sweep(kit.white, at2(T.flood), at2(T.lock - 0.06), (u) => u ** 2.6 * Math.min(1, (1 - u) * 24), { fCurve: (u) => lerp(420, 5200, u * u), q: 0.7, amp: 0.26, send: 0.5, panCurve: (u) => Math.sin(u * 7) * 0.5 * (1 - u) });
    kit.mass(at2(T.lock), { f: 55, to: 36.7, amp: 0.95, dur: 2.2, knock: 0.8, send: 0.35 });
    kit.felt(at2(T.lock), hz(38), 0.75, 0, 0.5, 1.6);
    NOTES.forEach((f, i) => {
      kit.felt(at2(T.lock + i * 0.013), f, 0.6, panOf(i), 0.7, 1.6);
      kit.glass(at2(T.lock + 0.02 + i * 0.02), f * 2, 0.26, panOf(i), 1);
    });
  }

  // src/audio/engine.js
  function mastering(ctx, destination) {
    const input = ctx.createGain();
    input.gain.value = 1;
    const shape = ctx.createWaveShaper(), curve = new Float32Array(1025);
    for (let i = 0; i < 1025; i++) {
      const x = (i / 512 - 1) * 1;
      curve[i] = Math.tanh(x * 1.25) / Math.tanh(1.25);
    }
    shape.curve = curve;
    shape.oversample = "2x";
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -9;
    limit.ratio.value = 8;
    limit.attack.value = 3e-3;
    limit.release.value = 0.18;
    limit.knee.value = 6;
    const out = ctx.createGain();
    out.gain.value = 0.88;
    input.connect(shape).connect(limit).connect(out).connect(destination);
    return { input, out };
  }
  var Sound = class {
    constructor() {
      this.muted = false;
      this.ctx = null;
      this.level = 0.88;
    }
    /** Debe llamarse dentro de un gesto del usuario. */
    unlock() {
      if (this.ctx) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        if (navigator.audioSession) navigator.audioSession.type = "playback";
        this.ctx = new AC({ latencyHint: "interactive" });
        this.ctx.resume();
      } catch {
        this.ctx = null;
      }
    }
    /** Reconstruye el grafo y programa la pieza entera. */
    start(score = true) {
      if (!this.ctx) return;
      this.stop();
      const { ctx } = this;
      this.master = mastering(ctx, ctx.destination);
      this.master.out.gain.value = this.muted ? 0 : this.level;
      this.kit = new Kit(ctx, this.master.input);
      this.t0 = ctx.currentTime + 0.06;
      if (score) compose(this.kit, this.t0);
    }
    stop() {
      if (!this.master) return;
      const { ctx, master } = this;
      master.out.gain.cancelScheduledValues(0);
      master.out.gain.setTargetAtTime(0, ctx.currentTime, 0.012);
      setTimeout(() => master.out.disconnect(), 90);
      this.master = this.kit = null;
    }
    get running() {
      return !!this.ctx && this.ctx.state === "running" && !!this.master;
    }
    /** Segundos de pieza que se están OYENDO ahora (descuenta la latencia de salida). */
    get time() {
      const lat = Math.min(0.25, this.ctx.outputLatency || this.ctx.baseLatency || 0);
      return this.ctx.currentTime - this.t0 - lat;
    }
    suspend() {
      return this.ctx?.suspend();
    }
    resume() {
      return this.ctx?.resume();
    }
    setMuted(m) {
      this.muted = m;
      if (this.master) this.master.out.gain.setTargetAtTime(m ? 0 : this.level, this.ctx.currentTime, 0.04);
    }
    /** Interacción: cada letra es su nota. */
    letter(i, vel = 0.6) {
      if (!this.running || this.muted) return;
      const t = this.ctx.currentTime + 5e-3;
      this.kit.felt(t, NOTES[i], vel, panOf(i), 0.55, 1.1);
      this.kit.glass(t, NOTES[i] * 2, vel * 0.35, panOf(i), 0.9);
    }
    chord(vel = 0.45) {
      if (!this.running || this.muted) return;
      const t = this.ctx.currentTime + 5e-3;
      this.kit.mass(t, { f: 55, to: 36.7, amp: 0.5 * vel * 1.6, dur: 0.9, knock: 0.5, send: 0.3 });
      NOTES.forEach((f, i) => this.kit.felt(t + i * 0.014, f, vel, panOf(i), 0.6, 1.2));
    }
    settle() {
      if (!this.running || this.muted) return;
      const t = this.ctx.currentTime + 5e-3;
      this.kit.felt(t, NOTES[6], 0.32, 0, 0.5, 0.9);
      this.kit.felt(t + 0.02, NOTES[3], 0.22, 0, 0.5, 0.9);
    }
    dissolve() {
      if (!this.running || this.muted) return;
      const t = this.ctx.currentTime + 5e-3;
      [2, 4, 1, 0, 5, 8, 3, 7, 6].forEach((i, k) => this.kit.glass(t + k * 0.055, NOTES[i], 0.42, panOf(i), 0.9));
    }
  };

  // src/live/interaction.js
  var rad2 = Math.PI / 180;
  var Spring = class {
    constructor(x = 0, freq = 1.4, damp = 0.55) {
      this.x = x;
      this.v = 0;
      this.to = x;
      this.freq = freq;
      this.damp = damp;
    }
    step(dt) {
      const w = 2 * Math.PI * this.freq;
      this.v += (w * w * (this.to - this.x) - 2 * this.damp * w * this.v) * dt;
      this.x += this.v * dt;
      return this.x;
    }
  };
  var Live = class {
    constructor(stage2, { sound, reduced: reduced2, onFirst }) {
      this.sound = sound;
      this.reduced = reduced2;
      this.onFirst = onFirst;
      this.stage = stage2;
      this.reset();
      const at2 = (e) => {
        const r = stage2.getBoundingClientRect();
        return [e.clientX - r.left, e.clientY - r.top, r.width, r.height];
      };
      stage2.addEventListener("pointerdown", (e) => {
        if (!this.on || e.pointerType === "mouse" && e.button !== 0) return;
        stage2.setPointerCapture?.(e.pointerId);
        const [x, y] = at2(e);
        this.press = { x, y, id: e.pointerId, t: this.clock, moved: false, yaw: this.yaw.x, pitch: this.pitch.x, i: this.pick(...at2(e)) };
        this.touch();
      });
      stage2.addEventListener("pointermove", (e) => {
        if (!this.on) return;
        const [x, y, w, h] = at2(e), m = Math.min(w, h);
        this.pointer = [clamp((x - w / 2) / (m * 0.6), -1, 1), clamp((h / 2 - y) / (m * 0.6), -1, 1)];
        this.seen = this.clock;
        const p = this.press;
        if (p && p.id === e.pointerId) {
          const dx = x - p.x, dy = y - p.y;
          if (!p.moved && Math.hypot(dx, dy) > 7) {
            p.moved = true;
            if (this.held) this.letGo();
            this.first();
          }
          if (p.moved) {
            const soft = (v) => 58 * Math.tanh(v / 58);
            this.yaw.to = soft(p.yaw - dx / m * 105);
            this.pitch.to = soft(p.pitch - dy / m * 105);
            this.dragging = true;
          }
        } else if (e.pointerType !== "mouse") this.pointer = [0, 0];
      });
      const up = (e) => {
        const p = this.press;
        if (!p || p.id !== e.pointerId) return;
        this.press = null;
        if (this.held) this.letGo();
        else if (!p.moved && p.i >= 0 && e.type === "pointerup") this.tap(p.i);
        if (this.dragging) {
          this.dragging = false;
          this.returning = Math.hypot(this.yaw.x, this.pitch.x) > 6;
        }
        if (e.pointerType !== "mouse") this.pointer = [0, 0];
      };
      stage2.addEventListener("pointerup", up);
      stage2.addEventListener("pointercancel", up);
      stage2.addEventListener("pointerleave", () => {
        if (!this.press) this.pointer = [0, 0];
      });
      stage2.addEventListener("contextmenu", (e) => {
        if (this.on) e.preventDefault();
      });
    }
    reset() {
      this.on = false;
      this.clock = 0;
      this.seen = -9;
      this.last = 0;
      this.idleNext = 6.5;
      this.pointer = [0, 0];
      this.press = null;
      this.held = false;
      this.dragging = false;
      this.returning = false;
      this.used = false;
      this.yaw = new Spring(0, 1.15, 0.5);
      this.pitch = new Spring(0, 1.15, 0.5);
      this.lx = new Spring(0, 0.8, 1);
      this.ly = new Spring(0, 0.8, 1);
      this.letters = Array.from({ length: 9 }, () => new Spring(1, 1.55, 0.52));
      this.queue = [];
    }
    enter() {
      this.reset();
      this.on = true;
    }
    touch() {
      this.last = this.clock;
      this.idleNext = this.clock + 7;
    }
    first() {
      if (!this.used) {
        this.used = true;
        this.onFirst?.();
      }
      this.touch();
    }
    pick(x, y, w, h) {
      if (Math.hypot(this.yaw.x, this.pitch.x) > 16) return -1;
      const k = HOME.S * this.fit / (h / 2);
      return letterAt((x - w / 2) * k, (h / 2 - y) * k);
    }
    tap(i, vel = 0.62, silent = false) {
      if (!silent) {
        this.first();
        this.sound.letter(i, vel);
      }
      const L = this.letters[i];
      L.to = 0;
      L.freq = 3.4;
      L.damp = 0.8;
      this.queue.push([this.clock + 0.2, () => {
        L.to = 1;
        L.freq = 1.55;
        L.damp = 0.5;
      }]);
    }
    hold() {
      this.held = true;
      this.first();
      this.sound.dissolve();
      this.letters.forEach((L, i) => this.queue.push([this.clock + i * 0.035, () => {
        if (this.held) {
          L.to = 0;
          L.freq = 1.1;
          L.damp = 0.8;
        }
      }]));
    }
    letGo() {
      this.held = false;
      this.sound.chord(0.5);
      this.letters.forEach((L, i) => this.queue.push([this.clock + i * 0.03, () => {
        L.to = 1;
        L.freq = 1.5;
        L.damp = 0.5;
      }]));
    }
    nudge(dx, dy) {
      this.first();
      this.yaw.to = clamp(this.yaw.to + dx, -50, 50);
      this.pitch.to = clamp(this.pitch.to + dy, -50, 50);
      this.keyUntil = this.clock + 0.9;
      this.returning = true;
    }
    step(dt, aspect) {
      this.clock += dt;
      this.fit = Math.max(1, Math.min(1.72, 1.12 / (HOME.S * aspect)));
      this.queue = this.queue.filter(([t, f]) => t <= this.clock ? (f(), false) : true);
      if (this.press && !this.press.moved && !this.held && this.clock - this.press.t > 0.34) this.hold();
      if (!this.dragging && this.clock > (this.keyUntil || 0)) {
        const fresh = this.reduced ? 0 : 1 - smooth((this.clock - this.seen - 1.1) / 0.8);
        this.yaw.to = this.pointer[0] * 6.5 * fresh;
        this.pitch.to = this.pointer[1] * 6.5 * fresh;
      }
      for (const s of [this.yaw, this.pitch]) {
        s.freq = this.dragging ? 3.2 : 1.15;
        s.damp = this.dragging ? 0.9 : 0.5;
      }
      if (!this.reduced && this.clock > this.idleNext && !this.press) {
        this.idleNext = this.clock + 4.5;
        this.tap([4, 0, 8, 2, 6, 1, 7, 3, 5][Math.floor(this.clock / 4.5) % 9], 0, true);
      }
      const n = Math.max(1, Math.ceil(dt / 6e-3)), h = dt / n;
      this.lx.to = this.pointer[0];
      this.ly.to = this.pointer[1];
      for (let k = 0; k < n; k++) for (const s of [this.yaw, this.pitch, this.lx, this.ly, ...this.letters]) s.step(h);
      const tilt = Math.hypot(this.yaw.x, this.pitch.x);
      if (this.returning && !this.dragging && tilt < 1.2) {
        this.returning = false;
        this.sound.settle();
      }
      return this.state(tilt);
    }
    state(tilt) {
      const lean = smooth(tilt / 15);
      const morph = this.letters.map((L2) => clamp(L2.x, 0, 1.03));
      const dot = this.letters.map((L2) => 0.058 + 0.03 * clamp(-L2.x, 0, 1));
      const s = blockState({
        morph,
        dot,
        depth: lerp(0.012, 0.3, lean),
        step: 0.0138 * smooth((tilt - 16) / 26),
        glow: 1 + 0.05 * lean,
        ripple: lean
      });
      const y = this.yaw.x * rad2, p = this.pitch.x * rad2;
      const cy = Math.cos(y), sy = Math.sin(y), cp = Math.cos(p), sp = Math.sin(p);
      const R = [[cy, sy * sp, sy * cp], [0, cp, -sp], [-sy, cy * sp, cy * cp]];
      const col = (k) => [R[0][k], R[1][k], R[2][k]];
      const S = HOME.S * lerp(1, 1.04, lean), L = lerp(HOME.L, 0.27, lean), D = S / L, b2 = col(2);
      s.cam = { pos: [b2[0] * D, b2[1] * D, b2[2] * D + 0.15 * lean], forward: b2.map((v) => -v), right: col(0), up: col(1), tan: L * this.fit, focus: D, aperture: 6e-3 * lean * L };
      const az = Math.atan2(this.ly.x + 0.55, this.lx.x - 0.35) / rad2;
      s.uniforms.uLight = lightDir(az, 50);
      s.uniforms.uShadow = lean;
      s.uniforms.uSheen = lean;
      s.uniforms.uFlat = 1 - smooth((tilt - 0.6) / 5);
      s.uniforms.uGrain = 0.03 * lean;
      return s;
    }
  };

  // src/ui/copy.js
  var COPY = {
    es: {
      title: "SIRTRAVER · Nueve puntos",
      stage: "Pieza audiovisual: de un punto al logotipo SIRTRAVER",
      begin: "Pulsa el punto",
      bar: "Controles",
      pause: "Pausar",
      play: "Continuar",
      restart: "Reiniciar",
      mute: "Silenciar",
      unmute: "Activar sonido",
      full: "Pantalla completa",
      window: "Salir de pantalla completa",
      open: "Abrir a pantalla completa",
      hintMouse: "Arrastra. Pulsa una letra. Mantén pulsado.",
      hintTouch: "Arrastra. Toca. Mantén pulsado.",
      playing: "Reproduciendo.",
      paused: "En pausa.",
      live: "Logotipo SIRTRAVER. Teclas 1 a 9 hacen sonar cada letra; las flechas lo inclinan.",
      noWebgl: "Este navegador no ofrece WebGL2, necesario para la pieza."
    },
    en: {
      title: "SIRTRAVER · Nine dots",
      stage: "Audiovisual piece: from a dot to the SIRTRAVER logo",
      begin: "Press the dot",
      bar: "Controls",
      pause: "Pause",
      play: "Resume",
      restart: "Restart",
      mute: "Mute",
      unmute: "Turn sound on",
      full: "Full screen",
      window: "Exit full screen",
      open: "Open full screen",
      hintMouse: "Drag. Press a letter. Press and hold.",
      hintTouch: "Drag. Tap. Press and hold.",
      playing: "Playing.",
      paused: "Paused.",
      live: "SIRTRAVER logo. Keys 1 to 9 play each letter; arrow keys tilt it.",
      noWebgl: "This browser does not offer WebGL2, which the piece needs."
    }
  };
  var asked = new URLSearchParams(location.search).get("lang");
  var lang = asked in COPY ? asked : (navigator.language || "es").toLowerCase().startsWith("es") ? "es" : "en";
  var copy = COPY[lang];
  var framed = (() => {
    try {
      return window.self !== window.top;
    } catch {
      return true;
    }
  })();

  // src/ui/controls.js
  var ICON = {
    pause: '<path class="solid" d="M5 3.2h2.9v11.6H5zM10.1 3.2H13v11.6h-2.9z"/>',
    play: '<path class="solid" d="M5.2 2.8 14.4 9l-9.2 6.2z"/>',
    restart: '<path d="M3.2 9a5.8 5.8 0 1 0 1.9-4.3L3.2 6.4"/><path d="M3.2 2.8v3.6h3.6"/>',
    sound: '<path class="solid" d="M2.4 6.6h2.5L8.6 3.4v11.2L4.9 11.4H2.4z"/><path d="M11.3 6.6a3.4 3.4 0 0 1 0 4.8M13.6 4.4a6.5 6.5 0 0 1 0 9.2"/>',
    mute: '<path class="solid" d="M2.4 6.6h2.5L8.6 3.4v11.2L4.9 11.4H2.4z"/><path d="m11.4 7.2 3.8 3.8M15.2 7.2l-3.8 3.8"/>',
    full: '<path d="M3 6.6V3h3.6M11.4 3H15v3.6M15 11.4V15h-3.6M6.6 15H3v-3.6"/>',
    window: '<path d="M6.6 3v3.6H3M15 6.6h-3.6V3M11.4 15v-3.6H15M3 11.4h3.6V15"/>'
  };
  var svg = (n) => `<svg viewBox="0 0 18 18" aria-hidden="true">${ICON[n]}</svg>`;
  var Controls = class {
    constructor(bar, actions) {
      this.bar = bar;
      const make = (key, run2) => {
        const b2 = document.createElement("button");
        b2.type = "button";
        b2.dataset.key = key;
        b2.addEventListener("click", () => {
          run2();
          this.wake();
        });
        bar.append(b2);
        return b2;
      };
      this.play = make("play", actions.toggle);
      this.restart = make("restart", actions.restart);
      this.sound = make("sound", actions.mute);
      const root = document.documentElement;
      const can = document.fullscreenEnabled || document.webkitFullscreenEnabled;
      if (!can && framed) {
        this.full = make("full", () => {
          actions.leave();
          window.top.location.href = location.href;
        });
        this.set(this.full, "full", copy.open);
      }
      if (can) {
        const el = () => document.fullscreenElement || document.webkitFullscreenElement;
        this.full = make("full", () => {
          const r = el() ? (document.exitFullscreen || document.webkitExitFullscreen).call(document) : (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
          r?.catch?.(() => {
          });
        });
        const paint = () => this.set(this.full, el() ? "window" : "full", el() ? copy.window : copy.full);
        document.addEventListener("fullscreenchange", paint);
        document.addEventListener("webkitfullscreenchange", paint);
        paint();
      }
      this.set(this.restart, "restart", copy.restart);
      this.playing(true);
      this.muted(false);
      for (const e of ["pointermove", "pointerdown", "keydown"]) window.addEventListener(e, () => this.wake(), { passive: true });
    }
    set(b2, icon, label) {
      b2.innerHTML = svg(icon);
      b2.setAttribute("aria-label", label);
      b2.title = label;
    }
    playing(on) {
      this.set(this.play, on ? "pause" : "play", on ? copy.pause : copy.play);
      this.hold = !on;
      this.wake();
    }
    muted(m) {
      this.set(this.sound, m ? "mute" : "sound", m ? copy.unmute : copy.mute);
    }
    show() {
      this.bar.hidden = false;
      this.wake();
    }
    wake() {
      this.bar.classList.remove("quiet");
      clearTimeout(this.timer);
      if (!this.hold) this.timer = setTimeout(() => this.bar.classList.add("quiet"), 2200);
    }
  };

  // src/main.js
  var $ = (s) => document.querySelector(s);
  var stage = $(".stage");
  var begin = $(".begin");
  var hint = $(".hint");
  var status = $(".status");
  var coarse = matchMedia("(pointer: coarse)").matches;
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.lang = lang;
  document.title = copy.title;
  stage.setAttribute("aria-label", copy.stage);
  begin.firstElementChild.textContent = copy.begin;
  $(".bar").setAttribute("aria-label", copy.bar);
  document.documentElement.classList.toggle("framed", framed);
  function fallback() {
    document.body.insertAdjacentHTML("beforeend", `<div class="fallback"><svg viewBox="${LOGO_VIEWBOX}" role="img" aria-label="SIRTRAVER"><path fill-rule="evenodd" d="${LOGO_PATH}"/></svg><p>${copy.noWebgl}</p></div>`);
    begin.hidden = true;
  }
  var renderer;
  try {
    renderer = new Renderer(stage, { coarse });
  } catch (e) {
    fallback();
  }
  if (renderer) run();
  function run() {
    const sound = new Sound();
    let mode = "idle";
    let paused = false, t = 0, last = 0, dirty = true, token = 0;
    const live = new Live(stage, { sound, reduced, onFirst: () => hint.classList.add("gone") });
    const controls = new Controls($(".bar"), {
      toggle: () => setPaused(!paused),
      restart: () => start(),
      leave: () => setPaused(true),
      mute: () => {
        sound.setMuted(!sound.muted);
        controls.muted(sound.muted);
      }
    });
    function start() {
      sound.unlock();
      paused = false;
      mode = "film";
      t = 0;
      last = 0;
      token++;
      live.reset();
      stage.classList.remove("live");
      hint.classList.add("gone");
      begin.classList.add("gone");
      begin.disabled = true;
      renderer.prev = null;
      controls.show();
      controls.playing(true);
      status.textContent = copy.playing;
      const mine = token;
      Promise.resolve(sound.resume()).catch(() => {
      }).then(() => {
        if (mine === token) {
          sound.start();
          if (paused) sound.suspend();
        }
      });
      stage.focus({ preventScroll: true });
    }
    function setPaused(p) {
      if (mode === "idle" || p === paused) return;
      paused = p;
      last = 0;
      p ? sound.suspend() : sound.resume();
      controls.playing(!p);
      status.textContent = p ? copy.paused : copy.playing;
    }
    function enterLive() {
      mode = "live";
      live.enter();
      stage.classList.add("live");
      hint.textContent = coarse ? copy.hintTouch : copy.hintMouse;
      hint.hidden = false;
      void hint.offsetWidth;
      hint.classList.remove("gone");
      status.textContent = copy.live;
    }
    begin.addEventListener("click", () => {
      if (!reduced) return start();
      sound.unlock();
      sound.start(false);
      t = T.end;
      begin.classList.add("gone");
      begin.disabled = true;
      controls.show();
      enterLive();
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && mode !== "idle") setPaused(true);
    });
    if (framed) document.documentElement.addEventListener("pointerenter", () => {
      try {
        window.parent.document.documentElement.dispatchEvent(new Event("pointerleave"));
      } catch {
      }
    });
    if (framed && typeof IntersectionObserver === "function") {
      let away = false;
      new IntersectionObserver(([e]) => {
        if (e.intersectionRatio < 0.15) {
          if (mode !== "idle" && !paused) {
            away = true;
            setPaused(true);
          }
        } else if (away && e.intersectionRatio > 0.4) {
          away = false;
          if (mode === "live" && paused) setPaused(false);
        }
      }, { threshold: [0, 0.15, 0.4, 0.6] }).observe(stage);
    }
    window.addEventListener("keydown", (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || mode === "idle") return;
      const onButton = e.target.closest?.("button");
      if (e.key === " " && !onButton) {
        e.preventDefault();
        setPaused(!paused);
      } else if (e.key === "r" || e.key === "R") start();
      else if (e.key === "m" || e.key === "M") controls.sound.click();
      else if ((e.key === "f" || e.key === "F") && controls.full) controls.full.click();
      else if (mode === "live" && !paused) {
        if (/^[1-9]$/.test(e.key)) live.tap(+e.key - 1);
        const k = { ArrowLeft: [9, 0], ArrowRight: [-9, 0], ArrowUp: [0, -9], ArrowDown: [0, 9] }[e.key];
        if (k) {
          e.preventDefault();
          live.nudge(...k);
        }
      }
    });
    new ResizeObserver(() => {
      renderer.resize();
      dirty = true;
    }).observe(stage);
    stage.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      setPaused(true);
    });
    stage.addEventListener("webglcontextrestored", () => location.reload());
    function advance(dt) {
      t += dt;
      if (sound.running) {
        const drift = sound.time - t;
        t += Math.abs(drift) > 0.12 ? drift : drift * 0.08;
      }
      return t = Math.max(0, t);
    }
    function frame(now) {
      requestAnimationFrame(frame);
      const dtMs = last ? now - last : 0;
      last = now;
      if (mode === "idle") {
        if (dirty) {
          renderer.prev = null;
          const still = stateAt(0, renderer.aspect);
          for (let i = 0; i < 24; i++) renderer.render(still);
          dirty = false;
        }
        return;
      }
      if (paused) {
        if (dirty) {
          renderer.render(current);
          dirty = false;
        }
        return;
      }
      const dt = Math.min(0.1, dtMs / 1e3);
      renderer.tick(dtMs);
      if (mode === "film") {
        advance(dt);
        if (t >= T.live) enterLive();
        current = stateAt(t, renderer.aspect);
      }
      if (mode === "live") current = live.step(dt, renderer.aspect);
      renderer.render(current);
      dirty = false;
    }
    let current = stateAt(0, renderer.aspect);
    renderer.render(current);
    requestAnimationFrame(() => setTimeout(() => {
      try {
        renderer.warm([0.5, 8, 22].map((s) => stateAt(s, renderer.aspect)));
      } catch (e) {
        console.error(e);
        fallback();
        return;
      }
      dirty = true;
      begin.hidden = false;
      requestAnimationFrame(frame);
    }, 30));
    if (location.hash === "#debug") {
      const out = document.createElement("pre"), bins = [];
      out.style.cssText = "position:fixed;left:8px;top:8px;margin:0;font:11px/1.35 monospace;color:#d00;pointer-events:none";
      document.body.append(out);
      sound.setMuted(true);
      controls.muted(true);
      let prev = 0;
      requestAnimationFrame(function probe(now) {
        requestAnimationFrame(probe);
        const dt = now - prev;
        prev = now;
        if (mode === "idle" || paused || dt > 500) return;
        const k = mode === "live" ? "vivo" : `${String(Math.floor(t / 3) * 3).padStart(2, "0")}-${Math.floor(t / 3) * 3 + 3}s`;
        let row = bins.find((r) => r.k === k);
        if (!row) bins.push(row = { k, n: 0, sum: 0, slow: 0 });
        row.n++;
        row.sum += dt;
        row.slow += dt > 25 ? 1 : 0;
        row.res = `${renderer.targets.scene.w}x${renderer.targets.scene.h}`;
        out.textContent = `salida ${renderer.w}x${renderer.h}
` + bins.map((r) => `${r.k.padEnd(7)} ${(1e3 / (r.sum / r.n)).toFixed(1).padStart(5)} fps  lentos ${String(r.slow).padStart(3)}/${r.n}  escena ${r.res}`).join("\n");
      });
      window.__piece = { get t() {
        return t;
      }, get mode() {
        return mode;
      }, get paused() {
        return paused;
      }, renderer, sound, live };
    }
  }
})();
