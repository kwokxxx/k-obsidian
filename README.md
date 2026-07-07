# Lumina · AI 知识库

> A liquid-glass reading and AI layer on top of your Obsidian vault — glass-card browsing, keyword + semantic search, fully local.

架在 Obsidian vault 之上的「阅读层 + AI 层」。数据源永远是 vault 里的 markdown 文件——本应用只读，不写。

技术栈：Next.js 15 + React 19 + TypeScript，纯自定义 CSS 设计系统（无 Tailwind）。

## 运行

```bash
npm install
npm run dev   # http://localhost:3210
```

## 数据源

默认读取相邻目录 `../obsidian` 作为 vault（frontmatter、`[[双链]]`、`![[图片]]` 均支持）。vault 里没有任何 `.md` 文件时，自动回退到 `content/samples/` 的示例笔记。

用环境变量指到别的 vault：

```bash
VAULT_PATH=/path/to/your/vault npm run dev
```

## 检索（二期）

底部检索条是「全文 + 语义」双引擎，边打字边出结果：

- **全文**（`/api/search`）：手写的中文友好评分，标题/标签/正文加权，命中处金色高亮。零依赖、毫秒级。
- **语义**（`/api/semantic`）：本地跑 `bge-small-zh-v1.5`（transformers.js，fp32），笔记向量永不出本机。首次使用会下载模型（约 130MB）。
  - 模型走 **hf-mirror.com 镜像**（huggingface.co 国内不可达）；如你能直连 HF，设 `HF_ENDPOINT=https://huggingface.co`。
  - 向量与模型缓存在 `.cache/`（已 gitignore）；笔记内容变化按哈希增量重算，改配方时按 `EMBED_VERSION` 整体失效。

## 设计语言

- 暖黑底色 + 两处呼吸灯光 + 胶片颗粒，玻璃全部走低反光配方
- 玻璃三层结构：渐变哑光面、掩模渐变描边、边缘透镜模糊（`.lens`）
- 高光扫过（`.sheen`）经过 SVG 湍流位移滤镜，产生液态扭曲
- 黄铜色只做细线与小号文字点缀，不做大面积填充

## 路线

- [x] 一期：vault 解析、玻璃画廊、阅读页、标签筛选、标题检索
- [x] 双链图谱：`/graph`，d3-force 布局 + Canvas 自绘（辉光节点、悬停聚焦、拖拽/缩放、点击打开笔记）
- [x] 二期：全文检索（自研中文评分 + 金色高亮）+ 本地语义检索（bge-small-zh，走镜像）
- [ ] 三期：Claude API 接入——RAG 问答（底部检索条升级为对话）、自动摘要与标签
- [ ] 四期：WebGL 透射玻璃（react-three-fiber）
