import {createWaterYScene} from "./scene.js?v=water-y-6";
import {createWaterSurface} from "./water.js?v=water-y-6";

const intro = document.querySelector("#intro");
const app = document.querySelector("#app");
const brand = app.querySelector(".brand");
const title = intro.querySelector(".intro-title");
const theme = document.querySelector('meta[name="theme-color"]');
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const homeColor = theme.content;
const revealDuration = 2200;
const revealPointCount = 96;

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
  intro.classList.remove("is-entering");
  intro.removeAttribute("style");
  app.style.removeProperty("--origin-x");
  app.style.removeProperty("--origin-y");
  app.style.removeProperty("clip-path");
  app.inert = false;
  document.documentElement.classList.remove("opening", "is-revealing");
  theme.content = homeColor;
  if (focus) {
    window.scrollTo({top: 0, behavior: "instant"});
    brand.focus({preventScroll: true});
  }
}

function start() {
  app.inert = true;
  document.documentElement.classList.add("opening");
  theme.content = "#f0e5d8";
  app.scrollTop = 0;
  const canvas = intro.querySelector(".intro-canvas");
  const waterCanvas = intro.querySelector(".intro-water-canvas");
  const events = new AbortController();
  const {signal} = events;
  let renderer;
  let waterRenderer;
  let entering = false;
  let finishTimer;
  let revealFrame = 0;
  let titleFrame = 0;
  let titleTargetX = 0;
  let titleTargetY = 0;
  let titleTargetStrength = 0;
  let titleX = 0;
  let titleY = 0;
  let titleStrength = 0;
  const titleMotionStartedAt = performance.now();
  const titleDisplacement = intro.querySelector("#intro-water-displacement");
  try {
    renderer = createWaterYScene(canvas, {reducedMotion: motion.matches});
    waterRenderer = createWaterSurface(
      waterCanvas,
      new URL("../../images/intro-generated-water.webp", import.meta.url).href,
      {reducedMotion: motion.matches},
    );
  } catch (error) {
    console.warn("3D 开屏场景不可用，保留静态底色。", error);
  }
  function resize() {
    renderer?.resize();
    waterRenderer?.resize();
    const mark = intro.querySelector(".intro-sign");
    const rect = mark?.getBoundingClientRect();
    if (rect) intro.style.setProperty("--origin", rect.top + rect.height / 2 + "px");
  }

  function finish(focus = true) {
    clearTimeout(finishTimer);
    cancelAnimationFrame(revealFrame);
    cancelAnimationFrame(titleFrame);
    events.abort();
    renderer?.dispose();
    waterRenderer?.dispose();
    showHome(focus);
  }

  function animateTitleRipple(now = performance.now()) {
    titleX += (titleTargetX - titleX) * .18;
    titleY += (titleTargetY - titleY) * .18;
    titleStrength += (titleTargetStrength - titleStrength) * .18;
    const elapsed = (now - titleMotionStartedAt) / 1000;
    const floatY = Math.sin(elapsed * 1.24) * 4.2 + Math.sin(elapsed * .57 + 1.2) * 1.5;
    const tilt = Math.sin(elapsed * .86 + .4) * 1.05 + Math.sin(elapsed * 1.7) * .28;
    title.style.setProperty("--wave-x", titleX.toFixed(2) + "px");
    title.style.setProperty("--wave-y", titleY.toFixed(2) + "px");
    title.style.setProperty("--wave-strength", titleStrength.toFixed(3));
    title.style.setProperty("--wave-float-y", floatY.toFixed(2) + "px");
    title.style.setProperty("--wave-tilt", tilt.toFixed(3) + "deg");
    title.style.setProperty("--wave-tx", (titleX * .14).toFixed(2) + "px");
    title.style.setProperty("--wave-ty", (titleY * .14 + floatY).toFixed(2) + "px");
    title.style.setProperty("--wave-skew", (titleX * .004).toFixed(3) + "deg");
    title.style.setProperty("--wave-highlight-x", (titleX * .72).toFixed(2) + "px");
    title.style.setProperty("--wave-highlight-y", (titleY * .72 + floatY).toFixed(2) + "px");
    title.style.setProperty("--wave-pseudo-x", (titleX * .18).toFixed(2) + "px");
    title.style.setProperty("--wave-pseudo-y", (titleY * .18 + floatY).toFixed(2) + "px");
    titleDisplacement?.setAttribute("scale", (titleStrength * 26).toFixed(2));
    if (motion.matches) {
      titleFrame = 0;
      title.style.setProperty("--wave-float-y", "0px");
      title.style.setProperty("--wave-tilt", "0deg");
      title.style.setProperty("--wave-tx", "0px");
      title.style.setProperty("--wave-ty", "0px");
      title.style.setProperty("--wave-skew", "0deg");
      title.style.setProperty("--wave-highlight-x", "0px");
      title.style.setProperty("--wave-highlight-y", "0px");
      title.style.setProperty("--wave-pseudo-x", "0px");
      title.style.setProperty("--wave-pseudo-y", "0px");
      return;
    }
    titleFrame = requestAnimationFrame(animateTitleRipple);
  }

  function setTitleRipple(clientX, clientY) {
    const x = Number.isFinite(clientX) ? clientX / innerWidth * 2 - 1 : 0;
    const y = Number.isFinite(clientY) ? 1 - clientY / innerHeight * 2 : 0;
    titleTargetX = x * 28;
    titleTargetY = y * 10;
    titleTargetStrength = Math.min(1, .34 + Math.hypot(x, y) * .32);
    if (!titleFrame) titleFrame = requestAnimationFrame(animateTitleRipple);
  }

  function enter(event) {
    event.preventDefault();
    if (entering) return;
    entering = true;
    if (motion.matches) return finish();
    const clientX = Number.isFinite(event.clientX) ? event.clientX : innerWidth / 2;
    const clientY = Number.isFinite(event.clientY) ? event.clientY : innerHeight / 2;
    const pointerX = clientX / innerWidth * 2 - 1;
    const pointerY = 1 - clientY / innerHeight * 2;
    renderer?.burst(pointerX, pointerY, 1.6);
    waterRenderer?.burst(pointerX, pointerY, 1.8);
    setTitleRipple(clientX, clientY);
    intro.style.setProperty("--origin-x", clientX + "px");
    intro.style.setProperty("--origin-y", clientY + "px");
    app.style.setProperty("--origin-x", clientX + "px");
    app.style.setProperty("--origin-y", clientY + "px");
    const maxRadius = Math.hypot(Math.max(clientX, innerWidth - clientX), Math.max(clientY, innerHeight - clientY)) * 1.18;
    const revealStartedAt = performance.now();
    const setRevealShape = (radius, progress) => {
      const points = [];
      const fade = 1 - progress * .72;
      const phase = progress * 3.1;
      for (let i = 0; i < revealPointCount; i++) {
        const angle = i / revealPointCount * Math.PI * 2;
        const lowWave = Math.sin(angle * 3.0 + .45) * .075;
        const middleWave = Math.sin(angle * 7.0 - .6) * .034;
        const fineWave = Math.sin(angle * 13.0 + 1.1) * .014;
        const movingEdge = Math.sin(angle * 5.0 - phase) * .012;
        const localRadius = radius * (1 + (lowWave + middleWave + fineWave + movingEdge) * fade);
        const x = clientX + Math.cos(angle) * localRadius;
        const y = clientY + Math.sin(angle) * localRadius;
        points.push(`${(x / innerWidth * 100).toFixed(3)}% ${(y / innerHeight * 100).toFixed(3)}%`);
      }
      app.style.setProperty("clip-path", `polygon(${points.join(",")})`);
    };
    const expandReveal = now => {
      if (signal.aborted) return;
      const progress = Math.min(1, (now - revealStartedAt) / revealDuration);
      const eased = 1 - Math.pow(1 - progress, 2.2);
      const ripple = Math.sin(progress * 18) * (1 - progress) * .018;
      setRevealShape(Math.max(0, maxRadius * (eased + ripple)), progress);
      if (progress < 1) revealFrame = requestAnimationFrame(expandReveal);
      else app.style.setProperty("clip-path", "polygon(0 0, 100% 0, 100% 100%, 0 100%)");
    };
    setRevealShape(0, 0);
    revealFrame = requestAnimationFrame(expandReveal);
    document.documentElement.classList.add("is-revealing");
    intro.classList.add("is-entering");
    finishTimer = setTimeout(() => finish(), revealDuration + 50);
    app.querySelectorAll(".hero-profile > *").forEach((part, i) => {
      part.animate([
        {opacity: 0, transform: "translateY(18px)"},
        {opacity: 1, transform: "none"},
      ], {delay: 380 + i * 66, duration: 820, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards"});
    });
  }

  intro.addEventListener("click", enter, {signal});
  intro.addEventListener("pointermove", event => {
    renderer?.setPointer(event.clientX / innerWidth * 2 - 1, 1 - event.clientY / innerHeight * 2);
    waterRenderer?.setPointer(event.clientX / innerWidth * 2 - 1, 1 - event.clientY / innerHeight * 2);
    setTitleRipple(event.clientX, event.clientY);
  }, {signal});
  intro.addEventListener("pointerleave", () => {
    titleTargetX = 0;
    titleTargetY = 0;
    titleTargetStrength = 0;
    if (!titleFrame) titleFrame = requestAnimationFrame(animateTitleRipple);
  }, {signal});
  window.addEventListener("wheel", event => {
    event.preventDefault();
    renderer?.nudge(event.deltaY);
    waterRenderer?.nudge(event.deltaY);
  }, {signal, passive: false});
  window.addEventListener("keydown", event => {
    if (["Enter", " ", "Escape"].includes(event.key) && !event.ctrlKey && !event.metaKey && !event.altKey && !event.repeat) enter(event);
  }, {signal});
  window.addEventListener("hashchange", () => {
    const target = document.getElementById(location.hash.slice(1));
    if (!target || !app.contains(target)) return;
    finish(false);
    target.scrollIntoView({behavior: "instant"});
  }, {signal});
  window.addEventListener("resize", resize, {signal});
  setTitleRipple(innerWidth / 2, innerHeight / 2);
  resize();
}

if (location.hash) showHome(false);
else start();
