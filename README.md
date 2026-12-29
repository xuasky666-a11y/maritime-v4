# 航海技术专业群 V4

直接打开「航海技术专业群-V4.html」即可离线浏览（单文件已内嵌全部脚本、样式、切图与字体子集）。实训项目支持独立页面锚点，例如 `#lab/engine`、`#lab/chart`、`#lab/signal`、`#lab/guest`，学习完成可打开关联课程导读。项目名称、记录和反馈为基于培养方案与学校公开训练场景创作的网页演示。基地规划与仿真课程覆盖以网页所附校方报道为准。

## 页面结构（按新版 Figma 1920 设计稿还原）

自上而下共 10 个模块：

1. 首屏（含顶部导航、小航问答入口、船舶探索入口、专业群核心数据）
2. 专业群概况（船舶剖面定位与专业信息卡、共同支撑）
3. 专业建设（四专业切换、指标与培养信息、右侧资源入口）
4. 课程体系（5 门代表课程卡片；右上角「查看更多」打开完整课程库，支持筛选、搜索与分页）
5. 岗位学习路径（岗位列表、海图阶段路径、关联课程与培养方案）
6. 虚拟仿真实训（基地概况横幅、左侧实训切换、实训详情与「前往探索」练习页）
7. 内嵌网页模块（嵌入原型站的真实岗位地图、学习地图、课程地图与专业群图谱，支持 tab 切换、懒加载缓存、放大预览与新窗口打开）
8. 知识图谱（图谱原图、图谱结构、热门知识点）
9. AI 资源中心（专业群智能体卡片，点击打开小航问答）
10. 页脚（学校联系信息、平台二维码、版权与备案信息）

导航映射（前 7 个菜单与页面前 7 个模块严格按顺序一一对应）：「首页」→首屏、「专业群概况」→专业群概况、「专业建设」→专业建设、「课程建设」→课程体系、「岗位学习路径」→岗位学习路径、「虚拟仿真」→虚拟仿真实训、「图谱与地图」→内嵌网页模块。后续「知识图谱」「AI资源中心」可继续向下浏览。

## 交互动效与内嵌内容配置

- 悬停动效集中在 `motion.css`（纯 CSS `transform`/`opacity` 过渡与流光扫过，不改动静态尺寸，支持系统 `prefers-reduced-motion` 降级）：卡片悬停上浮与封面放大、按钮悬停流光与轻弹反馈、问题胶囊悬停、换一批图标旋转、小航机器人缓慢漂浮、探索按钮加号脉冲。
- 内嵌网页模块默认读取 `embed.js` 中的 `embedPages` 配置（扒自原型站 `https://zimchhjs.mh.chaoxing.com/` 岗位能力分析栏目里内层 iframe 的真实产品地址，带固定 `enc` 参数，免登录可直接内嵌）：
  - 岗位地图（原型站名「岗位图谱」）：`https://graph-engine.mh.chaoxing.com/graph-vue/engine/index.html#/graphMode/hierarchyMap?fid=8759&mapId=533801&enc=...`（mapId=533801）
  - 学习地图（原型站名「学习路径 / 岗位能力学习路径」）：`https://psp-zelda.chaoxing.com/edu-plan-v2/frontv3/learningPathGraph?graphType=0&fid=8759&majorCode=500301&year=2025&type=1&...`
  - 课程地图：`https://psp-zelda.chaoxing.com/edu-plan-v2/frontv3/courseRelationGraph?fid=8759&majorCode=500301&...&enc=...`（由原型站 `curriculumMapPage` 跳转的真实地址）
  - 专业群图谱：`https://graph-engine.mh.chaoxing.com/graph-vue/engine/index.html#/graphMode/hierarchyMap?...mapId=1682142&enc=...`
  - 备用地址（校级 3D 专业知识图谱，已注释在 `embed.js`）：`https://psp-zelda.chaoxing.com/edu-plan-v2/frontv3/3dSchoolGraph?fid=8759&maorCode=500301K&year=2025&enc=...`
  - 若以后想临时换成一张图片演示：把图片放进 `public/`，在 `embed.js` 中把 `embedImage` 改为 `'./文件名.png'`，重新 `npm run build` 即可（容器会优先显示图片，清空 `embedImage` 即恢复真实内嵌网页）。
  - 注意：不要直接 iframe 嵌入超星外层的 `mh-params/redirect` 或 `outer-proxy-detail-url` 中转地址，这类地址会执行顶层跳转劫持主页面；请使用它们跳转后的内层直连产品地址。

## 构建与验证

- `npm run dev`：启动 Vite 开发预览。
- `npm run build`：`vite build` 生成 `dist/`，随后 `pack.mjs` 将脚本、样式以及 `public/` 下的图片和 SVG 资产递归内联，生成根目录离线单文件 `航海技术专业群-V4.html`。
- 源码中的本地资产统一通过 `'@文件名'`（如 `'@design/xxx.png'`、`'@c00.jpg'`）配合 `App.vue` 的 `asset()` 函数引用，以兼容开发路径解析与离线单文件内联替换。注意：模板字符串内不要出现连续的字面量 `<script>`（会破坏离线 HTML 内联脚本的 HTML 解析），内嵌 iframe 脚本请使用内联事件或避免字面量拼接折叠。
- `fonts-embedded.css`：由本机阿里巴巴普惠体 3.0、钉钉进步体、阿里妈妈数黑体、D-DIN Exp 按项目实际用字子集化生成的 WOFF2 内嵌字体（保证线上访客与离线环境字形一致）。
- `node verify-v4.mjs`：使用无头 Chrome 在 1920 / 1024 / 768 / 390 / 360 五种宽度下走查横向溢出、问答、专业切换、内嵌图谱、课程库筛选、岗位路径、4 个实训三步练习、知识图谱、AI 卡片与页脚交互，并刷新 `preview/` 预览截图。

## 正式产品接入

`embed.js` 的 `productUrls` 和 `experimentUrls` 仍预留给正式内嵌地址与实训资产地址。如后续需要接入外部实训平台地址，可在 `embed.js` 中配置 `experimentUrls`，主页实训「前往探索」和播放按钮会优先跳转对应外部地址。
