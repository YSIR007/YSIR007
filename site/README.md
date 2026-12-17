# YSIR007 Digital Studio

个人作品集以海岸全景开篇，下方独立展示暖灰底圆形头像、个人介绍和近期研究。关于和联系区域分别使用露台和落日海景。

## 目录架构

- index.html：只负责元信息、挂载容器、CSS 与 ES Modules 引入
- assets/css/base.css：设计 token、字体、全局基础样式
- assets/css/layout.css：网站栅格、各大区域布局
- assets/css/components.css：具体 UI 组件视觉
- assets/css/responsive.css：移动端与平板适配
- assets/js/data.js 维护项目、技术能力、联系方式和风景素材
- assets/js/components/navigation.js：导航组件
- assets/js/components/hero.js：首页首屏组件
- assets/js/components/projects.js 渲染作品卡片，处理分类筛选和作品介绍弹窗
- assets/js/components/alignment.js 绘制图纸配准示意并处理滑块交互
- assets/js/components/sections.js 渲染关于、能力和联系模块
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

三张风景图保存在 `assets/images/`，路径和备用地址由 `assets/js/data.js` 维护。桌面端和移动端的取景分别在 `assets/css/layout.css` 和 `assets/css/responsive.css` 中调整。

作品卡片按 `assets/js/data.js` 中的 `category` 分类，显示 `summary` 摘要。配置 `href` 的作品直接打开案例页，其他作品在弹窗内显示 `description` 和 `note`。封面使用 `assets/images/project-<visual>.webp`，其中 `visual` 对应作品数据中的标识。四张封面是生成的概念图，仅用于说明项目主题。

打开「跨模态几何匹配研究」可查看配准示意。拖动滑块可观察图纸与工件之间的位置和角度偏差如何缩小。图形使用示例轮廓，不代表实测数据。
