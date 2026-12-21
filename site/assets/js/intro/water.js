const rippleCapacity = 24;

const vertexSource = `
attribute vec2 aPosition;
varying vec2 vUv;

void main() {
  vUv = aPosition * .5 + .5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const fragmentSource = `
precision highp float;
uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform vec2 uImageSize;
uniform float uTime;
uniform vec4 uRipples[${rippleCapacity}];
varying vec2 vUv;

vec2 coverUv(vec2 uv) {
  float screenAspect = uResolution.x / max(uResolution.y, 1.0);
  float imageAspect = uImageSize.x / max(uImageSize.y, 1.0);
  if (screenAspect > imageAspect) {
    float visibleHeight = imageAspect / screenAspect;
    uv.y = (uv.y - .5) * visibleHeight + .5;
  } else {
    float visibleWidth = screenAspect / imageAspect;
    uv.x = (uv.x - .5) * visibleWidth + .5;
  }
  return uv;
}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 uv = coverUv(vUv);
  vec2 displaced = uv;
  float rippleLight = 0.0;

  for (int i = 0; i < ${rippleCapacity}; i++) {
    float age = uTime - uRipples[i].z;
    float alive = (1.0 - smoothstep(4.8, 7.0, age)) * step(.01, age);
    float radius = max(0.0, age * .16);
    float width = .008 + age * .0035;
    vec2 delta = (uv - uRipples[i].xy) * vec2(aspect, 1.0);
    float distanceFromSource = length(delta);
    float leadingRing = exp(-pow((distanceFromSource - radius) / width, 2.0));
    float trailingRadius = max(0.0, radius - .12 - age * .012);
    float trailingRing = exp(-pow((distanceFromSource - trailingRadius) / (width * 2.1), 2.0)) * .34;
    float force = (leadingRing + trailingRing) * alive * uRipples[i].w;
    vec2 direction = distanceFromSource > .001 ? normalize(delta) : vec2(0.0);
    displaced += vec2(direction.x / max(aspect, .001), direction.y) * force * .027;
    rippleLight += force;
  }

  float slowWaveX = sin(displaced.y * 22.0 + uTime * .34) + sin(displaced.y * 57.0 - uTime * .18) * .22;
  float slowWaveY = cos(displaced.x * 17.0 - uTime * .27) + sin(displaced.x * 43.0 + uTime * .16) * .18;
  displaced += vec2(slowWaveX, slowWaveY) * .0012;

  vec4 color = texture2D(uTexture, displaced);
  float shimmer = min(1.0, rippleLight) * .08;
  color.rgb += vec3(.01, .028, .03) * shimmer;
  gl_FragColor = vec4(color.rgb, 1.0);
}`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`水面着色器编译失败：${message}`);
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
    throw new Error(`水面着色器程序链接失败：${message}`);
  }
  return program;
}

export function createWaterSurface(canvas, imageUrl, {reducedMotion = false} = {}) {
  const gl = canvas.getContext("webgl", {alpha: true, antialias: false, premultipliedAlpha: false});
  if (!gl) throw new Error("当前浏览器不支持 WebGL 水面动效");

  const program = createProgram(gl);
  const positionBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
    -1, -1,
    1, -1,
    -1, 1,
    1, 1,
  ]), gl.STATIC_DRAW);

  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const locations = {
    position: gl.getAttribLocation(program, "aPosition"),
    texture: gl.getUniformLocation(program, "uTexture"),
    resolution: gl.getUniformLocation(program, "uResolution"),
    imageSize: gl.getUniformLocation(program, "uImageSize"),
    time: gl.getUniformLocation(program, "uTime"),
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
    imageSize: [1, 1],
    ready: false,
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
    rippleData[index * 4 + 3] = Math.max(.18, Math.min(1.8, strength));
    state.rippleIndex += 1;
  }

  function setPointer(x, y) {
    if (state.disposed || reducedMotion) return;
    const nextX = Math.max(-1, Math.min(1, x));
    const nextY = Math.max(-1, Math.min(1, y));
    const uvX = nextX * .5 + .5;
    const uvY = nextY * .5 + .5;
    const elapsed = (performance.now() - state.startedAt) / 1000;
    const distance = Math.hypot(uvX - state.lastRipple[0], uvY - state.lastRipple[1]);
    if (distance > .018 && elapsed - state.lastRippleTime > .065) {
      addRipple(uvX, uvY, .58 + Math.min(1.1, distance * 5.5), elapsed);
      state.lastRipple = [uvX, uvY];
      state.lastRippleTime = elapsed;
    }
  }

  function burst(x, y, strength = 1.2) {
    const elapsed = (performance.now() - state.startedAt) / 1000;
    const uvX = Math.max(0, Math.min(1, x * .5 + .5));
    const uvY = Math.max(0, Math.min(1, y * .5 + .5));
    const impact = Math.min(1.8, strength);
    addRipple(uvX, uvY, impact, elapsed - .02);
    addRipple(uvX, uvY, impact * .7, elapsed - .24);
    addRipple(uvX, uvY, impact * .42, elapsed - .5);
  }

  function nudge(delta) {
    const elapsed = (performance.now() - state.startedAt) / 1000;
    addRipple(state.lastRipple[0], state.lastRipple[1], .4 + Math.min(1.1, Math.abs(delta) / 700), elapsed);
  }

  function render(now) {
    if (state.disposed) return;
    const time = reducedMotion ? 0 : (now - state.startedAt) / 1000;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (state.ready) {
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
      gl.enableVertexAttribArray(locations.position);
      gl.vertexAttribPointer(locations.position, 2, gl.FLOAT, false, 0, 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(locations.texture, 0);
      gl.uniform2f(locations.resolution, state.width, state.height);
      gl.uniform2f(locations.imageSize, state.imageSize[0], state.imageSize[1]);
      gl.uniform1f(locations.time, time);
      gl.uniform4fv(locations.ripples, rippleData);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    if (!reducedMotion) state.frame = requestAnimationFrame(render);
  }

  const image = new Image();
  image.decoding = "async";
  image.onload = () => {
    if (state.disposed) return;
    state.imageSize = [image.naturalWidth || image.width, image.naturalHeight || image.height];
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    state.ready = true;
    render(performance.now());
  };
  image.onerror = () => console.warn("水面动效图片加载失败，保留静态背景。");
  image.src = imageUrl;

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
      gl.deleteTexture(texture);
      gl.deleteBuffer(positionBuffer);
      gl.deleteProgram(program);
    },
  };
}
