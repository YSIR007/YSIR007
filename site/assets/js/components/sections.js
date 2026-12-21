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
      <h2 class="section-title" id="about-title">我的方向</h2>
      <div class="about-story">
        <img class="landscape-bento" data-media="bento" width="2688" height="1520" loading="lazy" alt="">
        <div class="about-story-shade" aria-hidden="true"></div>
        <div class="about-copy">
          <span class="eyebrow">FIELD-FIRST PRACTICE</span>
          <p>我是 YSIR007，一名视觉算法工程师和 AI 实践者。我做计算机视觉、工业自动化与边缘部署，也在用独立软件把技术经验沉淀成可持续的产品。</p>
          <h3>从现场问题出发</h3>
          <p>我习惯从数据、设备和业务约束开始设计算法，再通过服务化、量化与日志工具把模型交付到真实环境。对我来说，能稳定运行、方便迭代的系统才算完成。</p>
          <h3>继续探索智能体</h3>
          <p>在工业视觉之外，我关注 Agent、世界模型与具身智能，探索让 AI 从理解信息走向规划和行动。</p>
          <a class="text-link" href="#contact">和我联系 <span aria-hidden="true">↓</span></a>
        </div>
      </div>
    </section>
    <section id="expertise" aria-labelledby="expertise-title">
      <h2 class="section-title" id="expertise-title">技术能力</h2>
      <div class="skills-stage">
        <img class="landscape-skills" data-media="ability" width="1672" height="941" loading="lazy" alt="水面光影">
        <div class="skills-stage-shade" aria-hidden="true"></div>
        <div class="skills">${topics}</div>
      </div>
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
        <span class="eyebrow">OPEN FOR COLLABORATION</span>
        <h2 id="contact-title">欢迎交流</h2>
        <p>欢迎交流工业视觉、边缘 AI 和 AI 产品合作。</p>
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
