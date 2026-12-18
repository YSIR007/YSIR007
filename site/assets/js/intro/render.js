import {vertex, fragment} from "./shaders.js?v=home-2";
import {skyVertex, skyFragment} from "./sky.js?v=home-2";
import {createParticles, orbits} from "./particles.js?v=home-2";

const outerRadius = Math.max(...orbits.map(([major]) => major));

// 轨道缓慢摆动，按最外圈的尺寸一起缩放，竖屏也能看见完整的绕行路径。
function updateOrbits(pose, {w, unit}, time) {
  const fit = Math.min(1, w * .435 / (unit * outerRadius));
  orbits.forEach(([major, minor, tilt, speed, phase], i) => {
    pose[4*i] = major * fit;
    pose[4*i+1] = minor;
    pose[4*i+2] = tilt + .026 * Math.cos(time*.26 + i*2);
    pose[4*i+3] = phase + time*speed;
  });
}

function makeProgram(gl, vs, fs) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  return program;
}

function createSky(gl) {
  const program = makeProgram(gl, skyVertex, skyFragment);
  const bake = gl.getUniformLocation(program, "uBake");
  const camera = gl.getUniformLocation(program, "uCamera");
  const aspect = gl.getUniformLocation(program, "uAspect");
  const corner = gl.getAttribLocation(program, "aCorner");
  const triangle = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, triangle);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);

  function draw(generate, time, exit, x, y) {
    gl.disable(gl.BLEND);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, triangle);
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    gl.uniform1i(bake, generate);
    gl.uniform4f(camera, x, y, time, exit);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  return {
    resize() {
      // 在较小的视口中绘制一次远景，随后只采样缓存，给实时星光留出绘制时间。
      const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
      const ratio = Math.min(1, 1600/w, 1050/h);
      const sw = Math.max(1, Math.floor(w*ratio)), sh = Math.max(1, Math.floor(h*ratio));
      gl.viewport(0, 0, sw, sh);
      gl.useProgram(program);
      gl.uniform1f(aspect, w / h);
      draw(1, 0, 0, 0, 0);
      gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 0, 0, sw, sh, 0);
      gl.viewport(0, 0, w, h);
    },
    draw(time, exit, x, y) { draw(0, time, exit, x, y) },
    dispose() {
      gl.disableVertexAttribArray(corner);
      gl.deleteTexture(texture);
      gl.deleteBuffer(triangle);
      gl.deleteProgram(program);
    },
  };
}

function buildRenderer(gl, compact) {
  const program = makeProgram(gl, vertex, fragment);
  const sky = createSky(gl);
  const {data, ranges} = createParticles(compact);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  const point = gl.getAttribLocation(program, "aPoint");
  const seed = gl.getAttribLocation(program, "aSeed");
  const view = gl.getUniformLocation(program, "uView");
  const clock = gl.getUniformLocation(program, "uClock");
  const look = gl.getUniformLocation(program, "uLook");
  const trail = gl.getUniformLocation(program, "uTrail[0]");
  const tracks = gl.getUniformLocation(program, "uOrbits[0]");
  const pose = new Float32Array(orbits.length * 4);
  const layer = gl.getUniformLocation(program, "uLayer");
  const bloom = gl.getUniformLocation(program, "uBloom");
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  return {
    resize({w, h, center, unit}) {
      sky.resize();
      gl.useProgram(program);
      gl.uniform4f(view, w, h, center, unit);
    },
    draw(viewport, time, exit, pointer) {
      const {x, y, strength} = pointer;
      sky.draw(time, exit, x, y);
      gl.enable(gl.BLEND);
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(point);
      gl.enableVertexAttribArray(seed);
      gl.vertexAttribPointer(point, 3, gl.FLOAT, false, 28, 0);
      gl.vertexAttribPointer(seed, 4, gl.FLOAT, false, 28, 12);
      updateOrbits(pose, viewport, time);
      gl.uniform4fv(tracks, pose);
      gl.uniform3f(clock, time, viewport.ratio, exit);
      gl.uniform3f(look, x, y, strength);
      gl.uniform2fv(trail, pointer.trail);
      ranges.forEach(({start, end}, i) => {
        if (i === 4 && strength < .002) return;
        gl.uniform1f(layer, i);
        if ((i === 2 || i === 3) && exit < .25) {
          gl.uniform1i(bloom, 1);
          gl.drawArrays(gl.POINTS, start, end - start);
          gl.uniform1i(bloom, 0);
        }
        gl.drawArrays(gl.POINTS, start, end - start);
      });
    },
    dispose() {
      // 同一画布重播时会复用上下文，不能让新程序读到上一轮已释放的属性。
      gl.disableVertexAttribArray(point);
      gl.disableVertexAttribArray(seed);
      sky.dispose();
      gl.useProgram(null);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}

// 无法开启硬件加速时，仍保留镜头前行、划过点亮和标志聚合。
function buildFlatRenderer(ctx) {
  const {data, ranges} = createParticles(true);
  const pose = new Float32Array(orbits.length * 4);
  const palette = ["#94c7ef", "#fac17d", "#fff1ce", "#e79848"];
  return {
    resize({ratio}) { ctx.setTransform(ratio, 0, 0, ratio, 0, 0) },
    draw(viewport, time, exit, pointer) {
      const {w, h, center, unit} = viewport;
      const {x: mx, y: my, strength, trail} = pointer;
      updateOrbits(pose, viewport, time);
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      ranges.forEach(({start, end}, layer) => {
        if (layer === 4) return;
        const stride = [2, 3, 2, 1][layer];
        const yaw = Math.sin(time * .54) * .095 + mx * .33;
        for (let i = start; i < end; i += stride) {
          const j = i*7;
          const a = data[j], b = data[j+1], c = data[j+2], s = data[j+3], r = data[j+4];
          const z = .6 + 12*(c - time*.039 - Math.floor(c - time*.039));
          let x, y, color, alpha;
          if (layer === 0) {
            const scale = data[j+6] === 2 ? 8/z : 1.05;
            x = a*w*scale - mx*c*12;
            y = (.5+(b-.5)*scale)*h - center - my*c*12;
            color = s > .25 ? 0 : 1;
            alpha = .18 + r*.42;
          } else if (layer === 1) {
            x = (a + .34*Math.sin(c*12.566) - mx*.17)*w/z;
            y = h*(.617 + (1.64 - Math.abs(a)*.88 + b + .29*Math.sin(3*a+18.85*c) - my*.115)/z) - center;
            color = s < .64 ? 0 : 1;
            alpha = (.14 + r*.48) * Math.min(1, (12.6-z)*.5);
          } else if (layer === 2) {
            const scatter = 1 - Math.min(1, Math.max(0, (time - .48*r) / 1.21));
            const phase = s*Math.PI*2 + scatter*2.35;
            x = (a*Math.cos(yaw) - c*Math.sin(yaw) + Math.cos(phase)*scatter*1.2 + mx*.026)*unit;
            y = (b + Math.sin(phase)*scatter*1.2 + my*.02 + .01*Math.sin(time))*unit;
            color = 1 + Math.floor(s*3);
            alpha = (.36 + r*.53) * (1 - scatter*.6);
          } else {
            const orbit = data[j+6], k = orbit*4;
            const tilt = pose[k+2], angle = a + pose[k+3];
            const dx = (pose[k]+b)*Math.cos(angle), dy = pose[k+1]*Math.sin(angle)+c;
            x = unit * (dx*Math.cos(tilt) - dy*Math.sin(tilt));
            y = unit * (dx*Math.sin(tilt) + dy*Math.cos(tilt));
            color = orbit === 1 ? 0 : 1;
            alpha = (.15 + .42*r + .38*Math.exp(-Math.abs(a)*5)) * Math.min(1, time*.65);
          }
          const dx = w*.5+x-trail[0], dy = center+y-trail[1];
          const light = strength * Math.max(0, 1 - (dx*dx + dy*dy) / 18000)**2;
          const zoom = 1 / Math.max(.04, 1 - exit*exit*(1.42 + r*1.72));
          const size = (.65 + r*1.25 + light*(layer < 2 ? 2.7 : .25)) * Math.min(zoom, 2.4);
          const push = light * (layer < 2 ? .65 : .12);
          ctx.fillStyle = palette[color];
          ctx.globalAlpha = Math.min(1, (alpha + light*.58) * (.78 + .22*Math.sin(time*1.5 + i)));
          ctx.fillRect(w*.5 + (x+push*dx)*zoom, center + (y+push*dy)*zoom, size, size);
        }
      });
    },
    dispose() {},
  };
}

export function createRenderer(canvas, compact) {
  const gl = canvas.getContext("webgl", {alpha: true, depth: false, antialias: false});
  if (gl) return buildRenderer(gl, compact);
  const ctx = canvas.getContext("2d");
  if (ctx) return buildFlatRenderer(ctx);
  return null;
}
