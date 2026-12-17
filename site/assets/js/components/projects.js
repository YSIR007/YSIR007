import {projects} from "../data.js";
const esc = x => String(x).replace(/[&<>"']/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[s]));
function alignmentDemo(){
  return `<figure class="alignment">
    <figcaption>
      <span>图纸配准示意</span>
      <span class="alignment-key"><span>工件</span><span>图纸</span></span>
    </figcaption>
    <canvas width="1440" height="720" aria-hidden="true"></canvas>
    <label class="alignment-control">
      <span>错位</span>
      <input type="range" min="0" max="100" value="35" aria-label="调整图纸与工件的对齐程度">
      <span>对齐</span>
    </label>
  </figure>`;
}

function projectImage(project){
  return `<img src="./assets/images/project-${esc(project.visual)}.webp" width="168" height="112" loading="lazy" alt="">`;
}

function projectEntry(project, index){
  const title = esc(project.title);
  const action = project.href
    ? `<a class="project-action" href="${esc(project.href)}">${title}</a>`
    : `<button class="project-action" type="button" aria-haspopup="dialog" aria-controls="project-${esc(project.visual)}">${title}</button>`;
  return `<article class="project" data-category="${esc(project.category)}">
    <div class="project-cover">${projectImage(project)}</div>
    <div class="project-details">
      <div class="project-meta">
        <span class="project-number" aria-hidden="true">${String(index + 1).padStart(2, "0")}</span>
        <span>${esc(project.status)}${project.visual === "matching" ? " · 配准演示" : ""}</span>
        <svg class="project-arrow" aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M5 19 18.5 5.5M6 5.5h12.5V18"/>
        </svg>
      </div>
      <h3>${action}</h3>
      <p>${esc(project.summary)}</p>
      <div class="project-tags">${project.tags.map(tag => `<span>${esc(tag)}</span>`).join("")}</div>
    </div>
  </article>`;
}

function projectDialog(project){
  const id = `project-${esc(project.visual)}`;
  return `<dialog class="project-dialog" id="${id}" aria-labelledby="${id}-title">
    <div class="project-sheet">
      <header>
        <h3 id="${id}-title">${esc(project.title)}</h3>
        <form method="dialog"><button aria-label="关闭作品介绍">×</button></form>
      </header>
      ${project.visual === "matching" ? alignmentDemo() : ""}
      <div class="project-intro">
        ${project.visual === "matching" ? "" : projectImage(project)}
        <p>${esc(project.description)}</p>
      </div>
      <p>${esc(project.note)}</p>
    </div>
  </dialog>`;
}

export function projectsSection(){
  const categories = ["", ...new Set(projects.map(project => project.category))];
  return `<section id="work" class="section wrap" aria-labelledby="work-title">
    <div class="projects-heading">
      <h2 class="section-title" id="work-title">代表作品</h2>
      <div class="project-filters" role="group" aria-label="筛选作品">
        ${categories.map(category => `<button type="button" data-filter="${esc(category)}" aria-pressed="${!category}" aria-controls="projects-grid">${esc(category || "全部")}</button>`).join("")}
      </div>
    </div>
    <div id="projects-grid" class="projects-grid">${projects.map(projectEntry).join("")}</div>
    ${projects.filter(project => !project.href).map(projectDialog).join("")}
  </section>`;
}

export function setupProjects(section){
  const filters = section.querySelectorAll("[data-filter]");
  const cards = section.querySelectorAll(".project");
  for (const filter of filters) {
    filter.addEventListener("click", () => {
      const category = filter.dataset.filter;
      for (const button of filters) button.setAttribute("aria-pressed", button === filter);
      for (const card of cards) card.hidden = !!category && card.dataset.category !== category;
    });
  }

  for (const button of section.querySelectorAll("button.project-action")) {
    const dialog = document.getElementById(button.getAttribute("aria-controls"));
    button.addEventListener("click", () => dialog.showModal());
    dialog.addEventListener("click", event => {
      if (event.target === dialog) dialog.close();
    });
  }
}
