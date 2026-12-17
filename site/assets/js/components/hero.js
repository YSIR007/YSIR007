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
          <p class="hero-sub">我做工业机器视觉和自动化系统，<br>也开发自己的独立软件。</p>
        </div>
        <div class="hero-more">
          <div class="hero-current">
            <strong>最近在做</strong>
            <p>我在研究怎么把 <span>PDF 工程图</span>与现场相机图像对齐。</p>
          </div>
          <a class="hero-action" href="#work">查看作品 <span aria-hidden="true">↓</span></a>
        </div>
      </div>
    </div>
  </section>`;
}
