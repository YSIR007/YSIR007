# YSIR007 Digital Studio

个人品牌网站以现有海岸首屏开篇，下方把三张风景图融入精选案例、个人方向、技术能力和联系入口。各区使用圆角大图、裁切、遮罩和悬浮信息卡片，内容顺序先建立视觉算法工程师身份，再展示项目证据。

## 目录架构

- index.html：只负责元信息、挂载容器、CSS 与 ES Modules 引入
- assets/css/base.css：设计 token、字体、全局基础样式
- assets/css/layout.css：网站栅格、各大区域布局
- assets/css/components.css：具体 UI 组件视觉
- assets/css/responsive.css：移动端与平板适配
- assets/js/data.js 维护简历信息、项目、技术能力、联系方式和风景素材
- assets/js/components/navigation.js：导航组件
- assets/js/components/hero.js：首页首屏组件
- assets/js/components/sections.js：关于、能力和联系模块
- assets/js/components/projects.js 渲染作品卡片，处理分类筛选和作品介绍弹窗
- assets/js/components/alignment.js 绘制图纸配准示意并处理滑块交互
- assets/js/main.js 组装页面并处理图片加载失败

## 部署方式

沿用原来的 Cloudflare Workers 静态资源配置：
wrangler.toml 指向 ./site。GitHub main 分支更新后，Cloudflare 自动部署。

不需要 npm 构建，也不需要将 CSS、JS 内联进 HTML。使用原生 ES Modules。

## 本地查看

请通过 HTTP 服务预览，不建议直接双击 index.html（ES Module 的 file:// 导入会受到浏览器安全策略限制）。

在仓库根目录：

    python -m http.server 5173

然后访问 http://localhost:5173/site/

## 编辑内容

1. 修改项目文案、标签、状态：assets/js/data.js
2. 调整页面模块：assets/js/components/*.js
3. 调整颜色和字体：assets/css/base.css
4. 调整栅格尺寸：assets/css/layout.css
5. 修改视觉细节：assets/css/components.css
6. 调整移动端：assets/css/responsive.css

首屏头像使用本地原图 `assets/images/hero-portrait.png`。页面通过 `assets/css/components.css` 中的 `.hero-portrait img` 控制圆内取景，调整时无需裁剪原图。

主页背景图保存在 `assets/images/`，路径和备用地址由 `assets/js/data.js` 维护。`about-terrace.webp` 用于案例区，`intro-generated-stairs.webp` 用于方向区，`intro-generated-water.webp` 用于技术能力区，`contact-sunset.webp` 用于联系区。与参考页完全相同的 `kb` 缓慢推近动画只用于 `hero-coast.webp`、`about-terrace.webp` 和 `contact-sunset.webp`，这三张图都按参考页的全尺寸 `object-fit: cover` 方式铺满容器。其余生成图保持静态，卡片使用半透明叠层。桌面端和移动端的取景分别在 `assets/css/layout.css` 和 `assets/css/responsive.css` 中调整。

简短履历信息、案例项目和技术能力集中维护在 `assets/js/data.js` 中。案例卡片按 `projects` 中的 `category` 分类，显示 `summary` 摘要。配置 `href` 的案例直接打开详情页，其他案例在弹窗内显示 `description`、项目结果和项目经历。封面使用 `cover` 或 `assets/images/project-<visual>.webp`，其中 `visual` 对应作品数据中的标识。现有封面是生成的概念图，仅用于说明项目主题。

AI 智慧体育案例通过 `experience` 和 `outcomes` 展示项目经历与结果指标。`intro-generated-*.webp` 继续作为开屏动效的远中近三层素材，不单独增加图片区。

微波组件尺寸测量机器人案例页集中说明工程图纸解析、现场图像定位、跨模态几何配准和机器人采集流程，并提供图纸轮廓与现场工件的交互配准示意。
