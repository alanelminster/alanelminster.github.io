# Alan Elminster · 银火秘典

被遗忘国度法师伊尔明斯特的个人主页，一套黑曜石底色 + 银蓝冷光 + 烬金点缀的暗色视觉方案，专为 GitHub Pages 设计。全部动效由原生 CSS / Canvas / SVG 生成，不依赖任何图片素材或前端框架。

## ✨ 特色

- **银火秘典视觉**：Cinzel + Noto Serif SC 标题，等宽小标签，噪点、极光与星尘叠加
- **符文法阵**：多层转环、符文刻度与呼吸光核组成的主视觉，可随指针轻微倾斜
- **完整动效**：开场幕布、文字解码、逐字入场、流光跑马灯、流星与鼠标火花、3D 卡片倾斜
- **滚动叙事**：进度条、章节指示器、时间线随滚动点亮、技能百分比计数
- **响应式**：桌面 / 平板 / 手机三档布局，移动端全屏菜单
- **可访问性**：语义化结构、键盘焦点、skip link，并完整支持 `prefers-reduced-motion`
- **多页面结构**：主页 + 法术宝典 / 传奇事迹 / 魔法物品

## 🚀 部署到 GitHub Pages

1. 将仓库推送到 GitHub
2. 在仓库 Settings → Pages 中选择主分支作为发布源
3. 访问 `https://alanelminster.github.io`

## 🗂 页面结构

- **主页** (`index.html`)：Hero、关于、技能、特殊能力、联系
- **法术宝典** (`spells.html`)：六道传奇法术卡片
- **传奇事迹** (`deeds.html`)：数据统计、编年时间线、事迹分类
- **魔法物品** (`artifacts.html`)：收藏统计与六件神器档案

## 🎨 自定义

### 修改内容

- 个人信息、技能与能力：编辑 `index.html`
- 法术、事迹、物品：分别编辑对应 HTML
- 头像图片 `img/elminster.png` 目前保留在仓库中，可按需用于其他位置

### 调整主题

在 `styles.css` 顶部的 `:root` 中修改设计令牌：

```css
:root {
  --ink: #06070a;       /* 底色 */
  --silver: #eef3fb;    /* 主文字 */
  --flare: #a8dcff;     /* 银蓝冷光 */
  --ember: #e3b269;     /* 烬金点缀 */
  --line: rgba(184, 212, 255, 0.12);
  --font-display: "Cinzel", "Noto Serif SC", serif;
  --font-serif: "Noto Serif SC", "Songti SC", serif;
  --font-mono: "JetBrains Mono", Consolas, monospace;
}
```

## 🔧 技术栈

- **HTML5**：语义化标签
- **CSS3**：Grid / Flexbox / 自定义属性 / 动画
- **JavaScript (ES5 语法)**：IntersectionObserver、Canvas 星尘、表单校验
- **Google Fonts**：Cinzel、Noto Serif SC、Noto Sans SC、JetBrains Mono

## 🌐 浏览器兼容

Chrome（推荐）、Edge、Firefox、Safari 及主流移动端浏览器。

## 📄 文件结构

```
alanelminster.github.io/
├── index.html          # 主页
├── spells.html         # 法术宝典
├── deeds.html          # 传奇事迹
├── artifacts.html      # 魔法物品
├── styles.css          # 全站样式
├── script.js           # 全站交互与动效
├── README.md
└── img/
    └── elminster.png   # 备用头像素材
```

## 📄 许可证

MIT License
