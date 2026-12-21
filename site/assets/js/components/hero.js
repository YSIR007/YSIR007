import {employment} from "../data.js";

export function hero(){
  return `<section class="hero wrap" id="top" aria-labelledby="hero-summary">
    <div class="hero-stage">
      <img class="hero-coast" data-media="hero" width="2688" height="1152" alt="" fetchpriority="high">
      <div class="hero-profile">
        <div class="hero-portrait">
          <img src="./assets/images/hero-portrait.png" width="1024" height="1536" alt="YSIR007 的头像" fetchpriority="high">
        </div>
        <div class="hero-intro">
          <h1 class="hero-name" id="hero-summary">YSIR<em>007</em></h1>
          <p class="hero-sub">我是一名视觉算法工程师，专注工业视觉与边缘 AI，<br>把模型从实验室带到真实设备。</p>
        </div>
        <div class="hero-more">
          <div class="hero-current">
            <strong>工作经历</strong>
            <p>${employment.company} · ${employment.period}</p>
          </div>
          <a class="hero-action" href="#work">查看精选案例 <span aria-hidden="true">↓</span></a>
        </div>
      </div>
    </div>
  </section>`;
}
