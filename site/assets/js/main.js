import {media} from "./data.js";
import {navigation} from "./components/navigation.js";
import {hero} from "./components/hero.js";
import {about, closing, footer} from "./components/sections.js";
import {projectsSection, setupProjects} from "./components/projects.js";
import {setupAlignment} from "./components/alignment.js";

// 装配层：index.html 只负责引入入口模块；内容、组件、样式分别维护。
const root = document.getElementById("app");
root.innerHTML = `
  ${navigation()}
  <main>
    ${hero()}
    ${projectsSection()}
    ${about()}
    ${closing()}
  </main>
  ${footer()}
`;

const wechatButton = root.querySelector("[data-copy-wechat]");
if (wechatButton) {
  const status = root.querySelector(".contact-status");
  wechatButton.addEventListener("click", async () => {
    const wechatId = wechatButton.dataset.copyWechat;
    try {
      await navigator.clipboard.writeText(wechatId);
      status.textContent = "微信号已复制";
    } catch {
      status.textContent = `请手动复制微信号 ${wechatId}`;
    }
  });
}

// 优先加载随站点保存的风景图，读取失败后再尝试备用地址。
document.querySelectorAll("[data-media]").forEach(img=>{
  const key=img.dataset.media;
  const fallback=media["fallback"+key.charAt(0).toUpperCase()+key.slice(1)];
  img.onerror=()=>{
    if(img.dataset.fallbackApplied==="yes")return;
    img.dataset.fallbackApplied="yes";
    img.src=fallback;
  };
  img.src=media[key];
});

setupProjects(root.querySelector("#work"));
setupAlignment(root.querySelector(".alignment"));

// 让主页分区在进入视口时依次显现，保持内容在禁用脚本时仍可阅读。
function setupReveal(scope){
  const targets = scope.querySelectorAll(".cases-stage, .project, .profile-spread > section, .closing");
  if (!("IntersectionObserver" in window)) return;
  targets.forEach((target, index) => {
    target.classList.add("reveal-item");
    target.style.setProperty("--reveal-delay", `${Math.min(index, 3) * 24}ms`);
  });
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, {threshold: .02, rootMargin: "0px 0px 18% 0px"});
  targets.forEach(target => observer.observe(target));
}

setupReveal(root);
