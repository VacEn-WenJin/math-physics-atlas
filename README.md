# 数理星图 · Math & Physics Atlas

[直接下载 HTML · Offline HTML](https://github.com/VacEn-WenJin/math-physics-atlas/releases/latest/download/Math-Physics-Atlas.html)　|　[压缩包 · ZIP](https://github.com/VacEn-WenJin/math-physics-atlas/releases/latest/download/Math-Physics-Atlas.zip)　|　[版本说明 · Releases](https://github.com/VacEn-WenJin/math-physics-atlas/releases/latest)　|　[English guide](#english-guide)

先选一个想弄懂的问题。沿箭头补上前置条件，或沿双向连线看同一数学结构怎样出现在不同物理系统里。在 Releases 的 Assets 中下载 `Math-Physics-Atlas.html`，直接用浏览器打开。压缩包中是同一个文件，解压后即可使用，不需要登录、开发服务器或在线翻译。点外部文献链接时才会访问网络。

![数理星图中的向量投影图解](preview.png)

## 交互图解

点击顶部「图解」进入目录，按中英文名称搜索或按领域筛选。131 幅交互图直接关联 716 个知识点。进入知识点后，滑动参数可以同时观察图形、数值和解释的变化。若一个知识点有多幅图，用图上方的数字切换。

- **内积、正交与投影**　把夹角从锐角拖到钝角，观察投影变号与垂直残差。
- **开普勒轨道**　改变偏心率，比较相等时间内扫过的两块面积。
- **宇宙学距离**　改变红移，对照同一源的共动距离、角直径距离和光度距离。

点图可放大，左右键可以翻图，再点下方知识点返回相应讲解。浏览器位置改变时可能要重新导入进度。更新前请先在「学习记录」中导出 JSON 备份。

## 怎样学习

1. 从分析力学入门可以搜「广义坐标与约束」。也可以直接搜「宇宙学红移」或「Cosmological redshift」。两种语言均支持中英文检索。
2. 点击圆点或标签，右侧直接展示导读、学科史、专题推导、数值算例、关联讲义、自测和参考资料。相邻概念会共享一个专题，每个节点有自己的解释和自测。拖动中间的分隔线可改变阅读宽度。手机上轻点或滑动详情顶端横条可以展开。
3. 实线箭头从前置指向后续。虚线双箭头供比较和延伸阅读。切换「局部关系」只看直接相邻的节点。「查看关系」可跳到前置、后续和相似知识点。
4. 「学习路径」列出按依赖排序的全部前置，共同基础只出现一次。选择「从这里开始」会保留目标，逐个提示尚未掌握的步骤。勾选只更改该节点。自测和勾选不会锁住其他内容。
5. 在顶部切换「中文 / EN」。中文阅读时关键术语在本页首次出现的位置附英文，图上的短标签随语言切换。章节、公式和学习标记使用同一组编号。英译采用本地模型辅助、学科术语表和定向校读，未经过逐句的独立学术审稿。
6. 学习记录由浏览器本地保存。移动文件、更换设备、清理缓存之前，请先在「学习记录」里导出进度。导入时可以合并，也可以恢复一份备份。旧版知识点 ID 保留，布置图形的偏好另存于浏览器。

## 可以从这些问题进入

| 问题 | 搜索词 | 对照阅读 |
|---|---|---|
| 支点加速时，摆为何偏向一侧？ | 移动约束 | 虚功、欧拉–拉格朗日方程、稳定点与小振动 |
| 为什么同时测量角度和流量？ | 距离对偶 | 光度距离、角直径距离、红移与光子数守恒 |
| 为什么两种材料能谱相同，边缘态却不同？ | SSH | 布洛赫态、复平面绕数、端点条件 |
| 如何检验计算中的积分误差？ | 复合梯形 | 泰勒余项、网格加密、数值稳定性 |
| 星团成员为什么会在另一张图上相邻？ | 自组织映射 | 特征尺度、原型匹配、邻域更新与观测误差 |
| 白矮星为什么越重越小？ | 简并压 | 费米面、流体平衡、相对论极限 |

## 布局和形变

滚轮或双指缩放，拖动背景平移。按 `/` 搜索，方向键和回车选择。画布有焦点时用 `+`、`-` 和 `0` 缩放或复位。

概览不预设学科中心或互斥边界。`layout.cjs` 从标题、别名、解释和自测提取加权词组，计算 TF–IDF 余弦相似度，结合共同前置、共享邻居、引用小节和已知关系构造稀疏图。归一化邻接算子的迭代给出初始方向，然后进行加权吸引、排斥和避碰。五组相邻的布局可以连续插值。二维投影只能保留部分邻近关系，距离不代表难度或因果关系。

- 「布局」滑杆调整内容相似度和前置边的相对影响。开启「拖动节点与邻域」，拖动一个点会按高斯衰减带动附近节点。作用半径、撤销和还原均可使用。调整布局不更改学术连线。
- 节点位置与学科配色分开计算。颜色沿 OKLCH 色轮按细分方向和邻接关系偏移，跨领域连线在端点颜色之间过渡。领域目录用来筛选和查找。

## 内容与来源

本版覆盖 853 个节点和 92 个方向，包括 1,290 条前置关系和 996 对双向关联。资料库含 54 章、354 小节，另有 104 组天文问答。158 个专题精读分别提供背景、推导、计算和来源。不同主题可共用同一篇论文。数值例中的示例参数须与观测拟合值区分。

历史与专题附有论文和课程链接。校读和延伸资料见第 49、54 章。天文问答所标页码对应 Sparke 与 Gallagher 的 *Galaxies in the Universe: An Introduction* 第 2 版，及 J. Christensen-Dalsgaard 的 *Lecture Notes on Stellar Structure and Evolution* 第 6 版。图解按讲义内容绘制，英文图解使用对应的英文坐标和说明。公式用 [KaTeX](https://katex.org/) 排版，[许可说明](KATEX-LICENSE.txt)随附。Markdown 使用 [Marked](https://marked.js.org/) 解析。

## English guide

Download **Math-Physics-Atlas.html** from the [latest release](https://github.com/VacEn-WenJin/math-physics-atlas/releases/latest), or unzip **Math-Physics-Atlas.zip**. Both contain the same offline edition. Open **Figures** to browse 131 interactive diagrams linked to 716 concepts. Move the sliders to test the models. Click a figure to enlarge it, then use the arrow keys to step between diagrams and the concept links to return to the map.

Explore 853 concepts through 1,290 prerequisite links and 996 reciprocal connections. Open the single-file edition locally, switch to **EN**, and search by a Chinese or English term. Start with *Generalized coordinates and constraints*, *Cosmological Redshift*, or *Best-matching units in a SOM*. The reading pane opens on selection. It includes context, derivations, numerical examples, lecture sections and self-checks. Each concept has a dedicated introduction and exercise. Closely related concepts share worked studies.

Use **Study path** to find earlier prerequisites and keep a target while you work backwards. Use **Layout** to change the balance between content similarity and prerequisite links. With **Move neighbourhoods** enabled, drag a point to reshape its surroundings. The layout is a two-dimensional projection. It can distort distances. Inspect the links to see the actual relationships.

Both languages share one local progress record. Export a backup before moving the file or switching browsers. Reading the atlas needs no network connection. The English text is machine-assisted with curated terminology and targeted corrections. For close textual or numerical questions, compare the Chinese version and the cited primary sources.

## Rebuild and verify

Use Node.js 20 or later. All translated text is included. No language model or API key is needed to build the project.

```sh
npm ci --ignore-scripts
npm run build
npm test
```

- `nodes/` contains concepts, multilingual terminology, cross-references and worked studies. Standard concept records have nine pipe-separated fields in the order ID, group, title, aliases, prerequisites, related concepts, reading references, introduction, and question → answer. Keep stable IDs when editing.
- `textbook/`, `astronomy/` and `english-plots.cjs` provide readings and diagrams. `lessons.cjs` renders the Markdown. `language.cjs` recombines the translations in `english.json` with the original mathematical expressions and citations. The markers in square brackets stand for protected content.
- The `diagrams/` directory contains the bilingual figure definitions, shared SVG primitives, interactive controls and gallery. Builds check the node references and render both languages across sample slider settings.
- `layout.cjs` builds the similarity embedding. `map.js` handles drawing, zoom and deformation. `atlas.js`, `reader-v2.js` and `context.js` provide navigation, bilingual reading, history and calculators.
- Build checks cover graph connectivity, prerequisites, symmetric edges, section references, mathematical rendering, translation markers, worked-study coverage and the reproducibility of `index.html`. The published repository excludes progress backups and model files.
