# 🎉 Halo - 极简风格个人摄影作品集项目

🔥 **写在最前面**

1. 开源不易，如果觉得这个项目还不错，欢迎点个免费的 `Star` 支持一下，在此万分感谢！
2. 如果这个项目对你有所启发，欢迎 `Fork`、提 `Issue` 或分享给同样喜欢摄影与前端的朋友 😁
3. 项目目前仍在持续开发中，功能和细节还在不断完善，如果你有好的建议，或发现了不足之处，欢迎随时提出 ！❤️

<br>

🌈 **项目介绍：** Halo 是一个极简、优雅、富有设计感的个人摄影作品集网站项目，使用 **Vue 3 + Vite** 构建。站点以「左侧菜单 + 右侧作品区」的编辑式排版呈现，包含 6 个相互独立的作品集、灯箱预览、关于我、联系页面，并完整适配桌面与移动端。

<br>

🌿 **命名由来：** 「Halo」意为光晕，是光在镜头边缘的散射。以此命名，致敬摄影——用光作画的艺术。

<br>

🗂️ **项目预览：** http://120.24.238.162

<br>

🛠️ **技术架构：**

前端：Vue 3、Vite、GSAP、Lenis、原生 CSS 变量 + Scoped CSS

后端：无（纯前端项目）

站点不使用 UI 框架与路由库，所有交互、动效与响应式布局均基于原生能力实现，追求更轻的体积与更细腻的观感。

<br>

❤️ **一些想法**

一直希望有一个真正属于自己的线上空间，可以安静、优雅地展示自己的摄影作品。于是从设计、排版到动效、性能优化，一点一点打磨出了这个项目。

<br>

📸 **项目演示：**

**桌面端：**

![桌面端预览 01](https://cdn.jsdelivr.net/gh/MrVK2002/Halo@master/docs/preview-desktop-01.jpg)

![桌面端预览 02](https://cdn.jsdelivr.net/gh/MrVK2002/Halo@master/docs/preview-desktop-02.jpg)

![桌面端预览 03](https://cdn.jsdelivr.net/gh/MrVK2002/Halo@master/docs/preview-desktop-03.jpg)

<br>

**移动端：**

<img src="https://cdn.jsdelivr.net/gh/MrVK2002/Halo@master/docs/preview-mobile-01.jpg" alt="移动端预览 01" width="32%"><img src="https://cdn.jsdelivr.net/gh/MrVK2002/Halo@master/docs/preview-mobile-02.jpg" alt="移动端预览 01" width="32%"><img src="https://cdn.jsdelivr.net/gh/MrVK2002/Halo@master/docs/preview-mobile-03.jpg" alt="移动端预览 01" width="32%">


<br>

## 🧩 技术栈

- [Vue 3](https://vuejs.org/) + [Vite](https://vite.dev/)
- [GSAP](https://gsap.com/)（动画）
- [Lenis](https://github.com/darkroomengineering/lenis)（平滑滚动）
- 原生 CSS 变量 + Scoped CSS，无 UI 框架、无路由库

<br>

## 🚀 快速开始

```bash
npm install
npm run dev       # 本地开发
npm run build     # 构建到 dist/
npm run preview   # 预览构建结果
```

需要 **Node.js ≥ 18**（推荐 20 LTS）。若使用 nvm 管理多版本，先执行 `nvm use 20.18.0`，否则 `npm run images` 与 `npm run build` 会因 Node 版本过低失败。

<br>

## 📁 目录结构

```
src/
├── components/     页面与交互组件（瀑布流、灯箱、菜单、About、Contact、Guestbook 等）
├── composables/    照片筛选与交错排序、平滑滚动、灯箱状态
├── data/           摄影作品、EXIF 与占位图数据
├── assets/         设计变量、样式重置与本地字体
└── views/          主页视图装配
scripts/
└── generate-images.mjs   批量生成 WebP 与模糊占位图
public/images/
├── portfolio/            作品原图（按 frame / exposure / pixels 目录存放）
└── portfolio-optimized/  生成的 400 / 800 / 1600 三档 WebP
```

<br>

## 🛠️ 内容维护

### 作品集划分

作品集定义在 `src/data/photos.js` 的 `PHOTO_CATEGORIES`，共 6 个独立作品集，无子分类概念：

| key | 名称 | 说明 |
|---|---|---|
| `frame` | Beyond the Frame Rate 帧率之外 | 人像 / 造型 |
| `narrative` | Narrative Frames 叙事瞬间 | 人物瞬间 / 动势叙事 |
| `exposure` | Exposure Log 曝光日志 | 户外与场景 |
| `available-light` | Available Light 可用光 | 自然光、静物、风光 |
| `pixels` | Redundant Pixels 冗余像素 | 建筑与城市 |
| `grain` | Grain Residue 颗粒残像 | 夜景、霓虹、抽象颗粒 |

`all` 为聚合视图（不参与照片归属），点击侧边栏 Logo 即回到该视图。

### 新增作品

1. 把原图（png / jpg / jpeg / webp）放入 `public/images/portfolio/{frame|exposure|pixels}/` 任意子目录；
2. 执行 `npm run images`：在 `public/images/portfolio-optimized/` 生成 400 / 800 / 1600 三档 WebP，并刷新 `src/data/photo-placeholders.json` 中的模糊占位图；
3. 在 `src/data/photos.js` 的 `PHOTOS` 中登记一条数据；
4. 刷新页面即可看到，无需手动压缩或改路径。

注意：

- 文件名会转成 slug（小写、非字母数字转连字符），**同名文件会互相覆盖**，重名请改名（例如 `xxx-2.png`）；
- 图片目录只决定文件存放位置，作品归属由数据里的 `category` 决定，两者解耦；
- 每张照片只能属于一个作品集，避免同一张图出现在多个作品集。

### 数据字段

```js
{
  id: 'p01',                 // 唯一标识，Lightbox 与动画 key 使用
  category: 'narrative',     // 归属作品集 key
  title: '专注时刻',          // 中文标题，卡片 alt 与灯箱标题
  width: 908, height: 1200,  // 原图宽高，用于瀑布流占位比例
  img: localImages('frame', 'analyst-at-work'), // 目录名 + slug，与 category 解耦
  exif: { camera, aperture, shutter, iso, date } // 灯箱展示的拍摄参数
}
```

### 其他

- Contact 页面中的文案与联系方式为演示内容，非真实信息。


## 📄 License

代码以 MIT 协议开源。站内摄影作品版权归作者所有。
