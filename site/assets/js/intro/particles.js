// 每行依次为星轨的长半径、短半径、倾角、角速度和初始相位。
export const orbits = [
  [1.04, .225, -.245,  .33, -.84],
  [ .86, .278,  .205, -.44, 4.25],
  [1.23, .198, -.406,  .22, 1.56],
];

// 以主页标志的衬线字形取样。像素仅用于确定粒子的初始分布，渲染时独立投影每个点。
function sampleLetter() {
  const canvas = document.createElement("canvas");
  const size = canvas.width = canvas.height = 768;
  const ctx = canvas.getContext("2d");
  ctx.font = 'italic bold 640px Georgia, "Times New Roman", serif';
  const metrics = ctx.measureText("Y");
  const w = metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight;
  const h = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent;
  ctx.fillText("Y", (size - w) / 2 + metrics.actualBoundingBoxLeft, (size - h) / 2 + metrics.actualBoundingBoxAscent);
  const pixels = ctx.getImageData(0, 0, size, size).data;
  const face = [], edge = [];
  for (let i = 0; i < size * size; i++) {
    const j = i * 4 + 3;
    if (pixels[j] < 128) continue;
    face.push(i);
    if (pixels[j-8] < 128 || pixels[j+8] < 128 || pixels[j-size*8] < 128 || pixels[j+size*8] < 128) edge.push(i);
  }
  return {size, h, face, edge};
}

export function createParticles(compact) {
  // 固定种子使窗口缩放和重播时的构图保持一致。
  let seed = 713;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const bell = () => random() + random() + random() - 1.5;
  const count = compact ? 8200 : 15900;
  const stars = compact ? 4400 : 10800;
  const valley = compact ? 24200 : 61000;
  const perOrbit = compact ? 1600 : 3100;
  const sparks = compact ? 150 : 260;
  const data = new Float32Array((stars + valley + count + perOrbit * orbits.length + sparks) * 7);
  const ranges = [];
  let index = 0;
  function point(x, y, z, kind) {
    data[index++] = x;
    data[index++] = y;
    data[index++] = z;
    data[index++] = random();
    data[index++] = random();
    data[index++] = random();
    data[index++] = kind;
  }
  function finishLayer() {
    const start = ranges.length ? ranges.at(-1).end : 0;
    ranges.push({start, end: index / 7});
  }

  // 远处横贯天空的星带、散落的恒星和能够从镜头两侧飞过的近景。
  for (let i = 0; i < stars; i++) {
    const x = random() - .5;
    if (i < stars * .39) {
      const y = .12 - x * .42 + .54 * x * x + bell() * (.05 + random() * .20);
      point(x, y, random(), 0);
    } else {
      point(x, random(), random(), i < stars * .80 ? 1 : 2);
    }
  }
  finishLayer();

  // 在两侧坡面与中央星河上撒点。一簇星光共用出生位置，经过镜头时逐渐展开。
  for (let i = 0; i < valley; i++) {
    const river = i < valley * .19;
    const x = river ? bell() * .74 : (random() - .5) * 10;
    const height = bell() * (river ? .04 : .09 + random() ** 4 * 1.18);
    const depth = random();
    const kind = river ? 0 : random() < .105 ? 2 : 1;
    point(x, height, depth, kind);
    if (kind === 2 && i + 3 < valley) {
      for (let k = 0; k < 3; k++) {
        point(x + bell() * .19, height + bell() * .15, depth + bell() * .009, 1);
        i++;
      }
    }
  }
  finishLayer();

  const {face, edge, size, h} = sampleLetter();
  for (let i = 0; i < count; i++) {
    const u = i / count;
    const kind = u < .61 ? 0 : u < .74 ? 1 : u < .92 ? 2 : 3;
    const pool = kind === 0 ? face : edge;
    const p = pool[Math.floor(random() * pool.length)];
    const drift = kind === 3 ? .10 + random() ** 3 * .49 : kind === 2 ? .012 + random() ** 3 * .079 : .001;
    const x = (p % size - size / 2) / h + bell() * drift;
    const y = (Math.floor(p / size) - size / 2) / h + bell() * drift;
    const z = (random() - .5) * .096 + bell() * drift;
    point(x, y, z, i % 2311 === 181 ? 4 : kind);
  }
  finishLayer();

  // 每条星轨以一颗亮星为起点，后方的星尘由密到疏。
  for (let orbit = 0; orbit < orbits.length; orbit++) {
    point(0, 0, 0, orbit);
    for (let i = 1; i < perOrbit; i++) {
      const arc = i < perOrbit * .19 ? .82 * random() ** 2 : 2 * Math.PI * random();
      const width = .0038 + random() ** 4 * .043;
      point(-Math.sign(orbits[orbit][3]) * arc, bell() * width, bell() * width, orbit);
    }
  }
  finishLayer();
  // 鼠标划过时才显现的细碎余光。
  for (let i = 0; i < sparks; i++) point(random(), bell(), bell(), 0);
  finishLayer();
  return {data, ranges};
}
