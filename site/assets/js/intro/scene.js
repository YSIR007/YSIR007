const rippleCapacity = 32;

const vertexSource = `
precision highp float;
attribute vec3 aPosition;
attribute vec4 aSeed;
uniform float uTime;
uniform vec2 uResolution;
uniform float uPixelRatio;
uniform vec4 uRipples[${rippleCapacity}];
varying vec4 vColor;
varying float vSpark;

void main() {
  vec3 point = aPosition;
  float spin = uTime * .448;
  float cosSpin = cos(spin);
  float sinSpin = sin(spin);
  point.xz = vec2(point.x * cosSpin - point.z * sinSpin, point.x * sinSpin + point.z * cosSpin);

  float pitch = sin(uTime * .17) * .075;
  float cosPitch = cos(pitch);
  float sinPitch = sin(pitch);
  point.yz = vec2(point.y * cosPitch - point.z * sinPitch, point.y * sinPitch + point.z * cosPitch);

  float aspect = uResolution.x / max(uResolution.y, 1.0);
  float depth = 2.85 - point.z;
  vec2 screen = vec2(point.x / aspect, point.y) * (1.18 / depth);
  screen.y += .24;
  float rippleLight = 0.0;

  for (int i = 0; i < ${rippleCapacity}; i++) {
    float age = uTime - uRipples[i].z;
    float alive = (1.0 - smoothstep(4.2, 5.5, age)) * step(.01, age);
    float radius = max(0.0, age * .36);
    float width = .022 + age * .0032;
    vec2 delta = screen - uRipples[i].xy;
    float distanceFromSource = length(delta);
    float leadingRing = exp(-pow((distanceFromSource - radius) / width, 2.0));
    float trailingRadius = max(0.0, radius - .08 - age * .01);
    float trailingRing = exp(-pow((distanceFromSource - trailingRadius) / (width * 1.7), 2.0)) * .32;
    float force = (leadingRing + trailingRing) * alive * uRipples[i].w;
    vec2 direction = distanceFromSource > .001 ? normalize(delta) : vec2(0.0);
    screen += direction * force * (.095 + .025 * aSeed.y);
    rippleLight += force;
  }

  gl_Position = vec4(screen, 0.0, 1.0);
  float shimmer = .72 + .28 * sin(uTime * (1.18 + aSeed.x * 1.7) + aSeed.y * 6.28318);
  float edge = step(.5, aSeed.w);
  float spray = step(1.5, aSeed.w);
  float size = (1.45 + pow(aSeed.z, .66) * 4.8 + edge * 2.2 + spray * 3.8) * shimmer;
  size *= 1.0 + min(1.0, rippleLight) * 1.55;
  gl_PointSize = clamp(size * uPixelRatio, 1.0, 13.0 * uPixelRatio);

  vec3 midnight = vec3(.025, .055, .17);
  vec3 sapphire = vec3(.055, .22, .54);
  vec3 pearl = vec3(.90, .98, .94);
  vec3 amber = vec3(1.0, .62, .24);
  vec3 color = mix(midnight, sapphire, .54 + .25 * shimmer);
  float highlight = smoothstep(.74, .98, aSeed.x) * (.38 + .3 * shimmer);
  color = mix(color, pearl, highlight);
  color += amber * max(0.0, aSeed.x - .9) * .42;
  color += vec3(.03, .1, .2) * min(rippleLight, .9);
  float alpha = (.52 + aSeed.y * .42) * (1.0 - spray * .12) + edge * .15;
  vColor = vec4(color, min(1.0, alpha));
  vSpark = step(.91, aSeed.x) + spray * .5;
}`;

const fragmentSource = `
precision mediump float;
varying vec4 vColor;
varying float vSpark;

void main() {
  vec2 point = gl_PointCoord * 2.0 - 1.0;
  float distanceSquared = dot(point, point);
  if (distanceSquared > 1.0) discard;
  float soft = 1.0 - smoothstep(.34, 1.0, distanceSquared);
  float core = exp(-distanceSquared * 5.8);
  float glint = vSpark * exp(-distanceSquared * 22.0);
  float alpha = vColor.a * (soft * .6 + core * .72 + glint * .55);
  gl_FragColor = vec4(vColor.rgb + glint * vec3(.42, .28, .16), alpha);
}`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`水波粒子着色器编译失败：${message}`);
  }
  return shader;
}

function createProgram(gl) {
  const program = gl.createProgram();
  const vertex = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(`水波粒子程序链接失败：${message}`);
  }
  return program;
}

function sampleLetter() {
  const size = 768;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  context.font = 'italic bold 640px Georgia, "Times New Roman", serif';
  context.textBaseline = "alphabetic";
  const metrics = context.measureText("Y");
  const width = metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight;
  const height = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent;
  context.fillStyle = "#fff";
  context.fillText(
    "Y",
    (size - width) / 2 + metrics.actualBoundingBoxLeft,
    (size - height) / 2 + metrics.actualBoundingBoxAscent,
  );
  const pixels = context.getImageData(0, 0, size, size).data;
  const face = [];
  const edge = [];
  const alphaAt = (x, y) => pixels[(y * size + x) * 4 + 3];
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      if (alphaAt(x, y) < 128) continue;
      const index = y * size + x;
      face.push(index);
      if (alphaAt(x - 1, y) < 128 || alphaAt(x + 1, y) < 128 || alphaAt(x, y - 1) < 128 || alphaAt(x, y + 1) < 128) edge.push(index);
    }
  }
  return {size, height, face, edge};
}

function createParticleData(compact) {
  let seed = 713;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const bell = () => random() + random() + random() - 1.5;
  const count = compact ? 7600 : 14200;
  const {face, edge, size, height} = sampleLetter();
  const data = new Float32Array(count * 7);
  for (let i = 0; i < count; i++) {
    const ratio = i / count;
    const kind = ratio < .68 ? 0 : ratio < .88 ? 1 : 2;
    const pool = kind === 2 ? edge : kind === 1 && random() < .78 ? edge : face;
    const pixel = pool[Math.floor(random() * pool.length)];
    const px = pixel % size;
    const py = Math.floor(pixel / size);
    const drift = kind === 0 ? .008 : kind === 1 ? .026 : .11 + random() * .08;
    const x = ((px - size / 2) / height) * 1.72 + bell() * drift;
    const y = -((py - size / 2) / height) * 1.72 + bell() * drift;
    const z = bell() * (kind === 0 ? .11 : kind === 1 ? .18 : .3);
    const offset = i * 7;
    data[offset] = x;
    data[offset + 1] = y;
    data[offset + 2] = z;
    data[offset + 3] = random();
    data[offset + 4] = random();
    data[offset + 5] = random();
    data[offset + 6] = kind;
  }
  return data;
}

export function createWaterYScene(canvas, {reducedMotion = false} = {}) {
  const gl = canvas.getContext("webgl", {alpha: true, antialias: true, premultipliedAlpha: false});
  if (!gl) throw new Error("当前浏览器不支持透明 WebGL 水波粒子场景");

  const program = createProgram(gl);
  const data = createParticleData(innerWidth < 700);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);

  const locations = {
    position: gl.getAttribLocation(program, "aPosition"),
    seed: gl.getAttribLocation(program, "aSeed"),
    time: gl.getUniformLocation(program, "uTime"),
    resolution: gl.getUniformLocation(program, "uResolution"),
    pixelRatio: gl.getUniformLocation(program, "uPixelRatio"),
    ripples: gl.getUniformLocation(program, "uRipples[0]"),
  };
  const rippleData = new Float32Array(rippleCapacity * 4);
  for (let i = 0; i < rippleCapacity; i++) rippleData[i * 4 + 2] = -10;
  const state = {
    disposed: false,
    frame: 0,
    startedAt: performance.now(),
    width: 1,
    height: 1,
    pixelRatio: 1,
    rippleIndex: 0,
    lastRipple: [0, 0],
    lastRippleTime: -10,
    pointer: [0, 0],
  };

  function resize() {
    const width = Math.max(1, canvas.clientWidth || innerWidth);
    const height = Math.max(1, canvas.clientHeight || innerHeight);
    const pixelRatio = Math.min(devicePixelRatio || 1, 2);
    state.width = width;
    state.height = height;
    state.pixelRatio = pixelRatio;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  function addRipple(x, y, strength, time) {
    if (state.disposed || reducedMotion) return;
    const index = state.rippleIndex % rippleCapacity;
    rippleData[index * 4] = x;
    rippleData[index * 4 + 1] = y;
    rippleData[index * 4 + 2] = time;
    rippleData[index * 4 + 3] = Math.max(.2, Math.min(1.8, strength));
    state.rippleIndex += 1;
  }

  function setPointer(x, y) {
    const nextX = Math.max(-1, Math.min(1, x));
    const nextY = Math.max(-1, Math.min(1, y));
    state.pointer = [nextX, nextY];
    if (reducedMotion) return;
    const elapsed = (performance.now() - state.startedAt) / 1000;
    const distance = Math.hypot(nextX - state.lastRipple[0], nextY - state.lastRipple[1]);
    if (distance > .035 && elapsed - state.lastRippleTime > .08) {
      addRipple(nextX, nextY, .54 + Math.min(1.0, distance * 2.4), elapsed);
      state.lastRipple = [nextX, nextY];
      state.lastRippleTime = elapsed;
    }
  }

  function burst(x, y, strength = 1.2) {
    const elapsed = (performance.now() - state.startedAt) / 1000;
    const impact = Math.min(1.8, strength);
    addRipple(x, y, impact, elapsed - .02);
    addRipple(x, y, impact * .7, elapsed - .2);
    addRipple(x, y, impact * .42, elapsed - .42);
  }

  function nudge(delta) {
    const elapsed = (performance.now() - state.startedAt) / 1000;
    addRipple(state.pointer[0], state.pointer[1], .48 + Math.min(1.1, Math.abs(delta) / 700), elapsed);
  }

  function render(now) {
    if (state.disposed) return;
    const time = reducedMotion ? 0 : (now - state.startedAt) / 1000;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(locations.position);
    gl.enableVertexAttribArray(locations.seed);
    gl.vertexAttribPointer(locations.position, 3, gl.FLOAT, false, 28, 0);
    gl.vertexAttribPointer(locations.seed, 4, gl.FLOAT, false, 28, 12);
    gl.uniform1f(locations.time, time);
    gl.uniform2f(locations.resolution, state.width, state.height);
    gl.uniform1f(locations.pixelRatio, state.pixelRatio);
    gl.uniform4fv(locations.ripples, rippleData);
    gl.drawArrays(gl.POINTS, 0, data.length / 7);
    if (!reducedMotion) state.frame = requestAnimationFrame(render);
  }

  resize();
  render(performance.now());

  return {
    resize,
    setPointer,
    burst,
    nudge,
    dispose() {
      state.disposed = true;
      cancelAnimationFrame(state.frame);
      gl.disableVertexAttribArray(locations.position);
      gl.disableVertexAttribArray(locations.seed);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}
