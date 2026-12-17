import {contactDetails, expertise} from "../data.js";

const esc = x => String(x).replace(/[&<>"']/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[s]));

export function about(){
  const topics = expertise.map(topic => `<article class="skill">
    <h3>${esc(topic.title)}</h3>
    <p>${esc(topic.description)}</p>
    <div class="skill-tags">${topic.tags.map(tag => `<span>${esc(tag)}</span>`).join("")}</div>
  </article>`).join("");

  return `<div class="section wrap profile-spread">
    <section id="about" aria-labelledby="about-title">
      <h2 class="section-title" id="about-title">关于我</h2>
      <div class="about-story">
        <img class="landscape-bento" data-media="bento" width="2688" height="1520" loading="lazy" alt="">
        <div class="about-copy">
          <p>我是 YSIR007，一名 AI 技术爱好者和实践者。我做计算机视觉和工业自动化，也探索具身智能、自然语言处理和生成式 AI。</p>
          <h3>世界模型与具身智能</h3>
          <p>我关注智能体如何从观测中学习环境的变化，再用预测帮助规划和行动。我也在探索视觉语言动作模型（VLA），让机器人理解指令并完成操作。</p>
          <p>在自然语言处理和生成式 AI 方向，我关注语言理解、内容生成，以及大模型如何用到实际产品中。</p>
          <a class="text-link" href="#contact">和我联系 <span aria-hidden="true">↓</span></a>
        </div>
      </div>
    </section>
    <section id="expertise" aria-labelledby="expertise-title">
      <h2 class="section-title" id="expertise-title">技术能力</h2>
      <div class="skills">${topics}</div>
    </section>
  </div>`;
}

export function closing(){
  const {wechat, qqEmail} = contactDetails;
  const wechatAction = wechat
    ? `<button class="contact-action" type="button" data-copy-wechat="${esc(wechat)}"><span>微信 · ${esc(wechat)}</span><span>复制</span></button>`
    : '<span class="contact-action">微信 · 待填写</span>';
  const emailAction = qqEmail
    ? `<a class="contact-action" href="mailto:${esc(qqEmail)}"><span>QQ 邮箱 · ${esc(qqEmail)}</span><span aria-hidden="true">↗</span></a>`
    : '<span class="contact-action">QQ 邮箱 · 待填写</span>';

  return `<section id="contact" class="wrap" aria-labelledby="contact-title">
    <div class="closing">
      <img class="landscape-cta" data-media="contact" width="2688" height="1152" loading="lazy" alt="">
      <div class="closing-content">
        <h2 id="contact-title">欢迎交流</h2>
        <p>欢迎交流机器视觉、工业自动化和独立软件。</p>
        <div class="contact-actions">
          <a class="contact-action" href="https://github.com/YSIR007" target="_blank" rel="noopener noreferrer"><span>我的 GitHub</span><span aria-hidden="true">↗</span></a>
          ${wechatAction}
          ${emailAction}
        </div>
        <p class="contact-status" role="status"></p>
      </div>
    </div>
  </section>`;
}

export function footer(){
  return '<footer class="footer wrap"><span>© 2026 YSIR007</span><a href="#top">回到顶部 <span aria-hidden="true">↑</span></a></footer>';
}
