import {createRenderer} from "./render.js?v=home-2";

const intro = document.querySelector("#intro");
const app = document.querySelector("#app");
const brand = app.querySelector(".brand");
const theme = document.querySelector('meta[name="theme-color"]');
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const homeColor = theme.content;

brand.setAttribute("aria-label", "YSIR007 · 返回开屏动画");
brand.href = location.pathname + location.search;
brand.addEventListener("click", event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (intro.isConnected) return;
  if (location.hash) history.replaceState(history.state, "", brand.href);
  window.scrollTo({top: 0, behavior: "instant"});
  app.before(intro);
  start();
  if (event.detail === 0) intro.focus({preventScroll: true});
  if (!motion.matches) intro.animate([{opacity: 0}, {opacity: 1}], {duration: 380, easing: "ease-out"});
});

function showHome(focus) {
  intro.remove();
  intro.classList.remove("is-entering", "is-lit", "is-static");
  intro.removeAttribute("style");
  app.inert = false;
  document.documentElement.classList.remove("opening");
  theme.content = homeColor;
  if (focus) {
    window.scrollTo({top: 0, behavior: "instant"});
    brand.focus({preventScroll: true});
  }
}

// 第一节紧跟指针，后面各节依次追上。用同一路径点亮经过的星星和星尘。
function createPointer() {
  const trail = new Float32Array(14);
  let visible = false, strength = 0, x = 0, y = 0;
  return {
    move(px, py) {
      if (!visible) {
        for (let i = 0; i < trail.length; i += 2) {
          trail[i] = px;
          trail[i + 1] = py;
        }
      }
      visible = true;
      trail[0] = px;
      trail[1] = py;
    },
    leave() { visible = false },
    update(dt, {w, h}) {
      const rate = 1 - Math.exp(-dt / 215);
      x += ((visible ? trail[0] / w * 2 - 1 : 0) - x) * rate;
      y += ((visible ? trail[1] / h * 2 - 1 : 0) - y) * rate;
      strength += ((visible ? 1 : 0) - strength) * (1 - Math.exp(-dt / (visible ? 65 : 280)));
      const follow = 1 - Math.exp(-dt / 82);
      for (let i = trail.length - 1; i >= 2; i--) trail[i] += (trail[i - 2] - trail[i]) * follow;
      return {x, y, trail, strength};
    },
  };
}

function start() {
  app.inert = true;
  document.documentElement.classList.add("opening");
  theme.content = "#060a12";
  app.scrollTop = 0;
  const canvas = intro.querySelector("canvas");
  const mark = intro.querySelector(".intro-sign");
  const events = new AbortController();
  const {signal} = events;
  let renderer, view, frame, exitTime, pressed;
  let last = 0, time = 0, dragged = false, entering = false;
  const pointer = createPointer();
  // 只关心首屏两张图片，网络慢或图片失败时也允许直接进入。
  const ready = Promise.allSettled([...app.querySelectorAll(".hero img")].map(img => img.decode()));

  function finish(focus = true) {
    cancelAnimationFrame(frame);
    events.abort();
    renderer?.dispose();
    canvas.width = canvas.height = 1;
    showHome(focus);
  }

  function resize() {
    const rect = mark.getBoundingClientRect();
    const w = intro.clientWidth, h = intro.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(3400000 / (w * h)));
    const center = rect.top + rect.height / 2;
    const reach = Math.hypot(w / 2, Math.max(center, h - center));
    view = {w, h, center, unit: rect.height, ratio, reach};
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    intro.style.setProperty("--origin", center + "px");
    renderer?.resize(view);
    if (motion.matches) paint(performance.now());
  }

  function paint(now) {
    if (signal.aborted || !view) return;
    const exit = exitTime === undefined ? 0 : Math.max(0, (now - exitTime) / 1100);
    if (exit >= 1 || (motion.matches && entering)) return finish();
    // 从后台回到页面时限制时间步长，避免镜头突然跳远。
    const dt = Math.min(80, Math.max(0, now - last));
    if (motion.matches || exit || !last || dt >= 15) {
      time = motion.matches ? 3 : time + (last ? dt / 1000 : 0);
      last = now;
      renderer?.draw(view, time, exit, pointer.update(dt, view));
      if (exit > .3) {
        const p = (exit - .3) / .7;
        const radius = view.reach * (1.32 * p * p * (3 - 2 * p));
        const inner = radius - .32 * view.reach;
        intro.style.maskImage = "radial-gradient(circle at 50% " + view.center + "px, transparent " + inner + "px, black " + radius + "px)";
        intro.style.opacity = 1 - p*p;
      }
    }
    if (!motion.matches && (renderer || exitTime !== undefined)) frame = requestAnimationFrame(paint);
  }

  async function enter(event) {
    event.preventDefault();
    if (entering || (event.type === "click" && event.detail && dragged)) return;
    entering = true;
    if (motion.matches) return finish();
    await Promise.race([ready, new Promise(resolve => setTimeout(resolve, 320))]);
    if (signal.aborted) return;
    intro.classList.add("is-entering");
    exitTime = performance.now();
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(paint);
    app.querySelectorAll(".hero-profile > *").forEach((part, i) => {
      part.animate([
        {opacity: 0, transform: "translateY(18px)"},
        {opacity: 1, transform: "none"},
      ], {delay: 510 + i*75, duration: 600, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards"});
    });
  }

  intro.addEventListener("click", enter, {signal});
  window.addEventListener("keydown", event => {
    if (["Enter", " ", "Escape"].includes(event.key) && !event.ctrlKey && !event.metaKey && !event.altKey && !event.repeat) enter(event);
  }, {signal});
  intro.addEventListener("pointerdown", event => {
    pressed = event;
    dragged = false;
    if (!motion.matches) pointer.move(event.clientX, event.clientY);
  }, {signal});
  intro.addEventListener("pointermove", event => {
    if (entering) return;
    if (pressed && Math.hypot(event.clientX - pressed.clientX, event.clientY - pressed.clientY) > 9) dragged = true;
    if (!motion.matches) pointer.move(event.clientX, event.clientY);
  }, {signal});
  intro.addEventListener("pointerup", () => { pressed = null }, {signal});
  intro.addEventListener("pointerleave", () => { pressed = null; pointer.leave() }, {signal});
  // 浏览器前进、后退也可能直接回到某个章节，此时让正文接管滚动。
  window.addEventListener("hashchange", () => {
    const target = document.getElementById(location.hash.slice(1));
    if (!target || !app.contains(target)) return;
    finish(false);
    target.scrollIntoView({behavior: "instant"});
  }, {signal});
  window.addEventListener("resize", resize, {signal});
  motion.addEventListener("change", () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(paint);
  }, {signal});
  canvas.addEventListener("webglcontextlost", () => {
    intro.classList.replace("is-lit", "is-static");
    renderer = null;
  }, {signal});
  try {
    renderer = createRenderer(canvas, innerWidth < 700);
  } catch (error) {
    console.warn("粒子渲染不可用，改用静态标志。", error);
  }
  resize();
  intro.classList.add(renderer ? "is-lit" : "is-static");
  if (!motion.matches) paint(performance.now());
}

// 带章节锚点的链接仍直达正文，点击左上角的标志随时可以重新开场。
if (location.hash) showHome(false);
else start();
