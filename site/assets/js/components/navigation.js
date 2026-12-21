export function navigation(home = ""){
  return `<header class="nav">
    <div class="wrap nav-inner">
      <a href="${home}#top" class="brand" aria-label="YSIR007 首页"><span class="brand-symbol" aria-hidden="true">Y</span><span class="brand-name">YSIR007</span></a>
      <nav class="nav-links" aria-label="主导航">
        <a href="${home}#work">案例</a>
        <a href="${home}#about">方向</a>
        <a href="${home}#expertise">能力</a>
        <a href="${home}#contact">联系</a>
      </nav>
      <a class="nav-action" href="https://github.com/YSIR007" target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></a>
    </div>
  </header>`;
}
