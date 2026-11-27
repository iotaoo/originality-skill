> 归档基准：本文档内相对路径以原 `.docs/` 为基准；归档副本中 `assets/ui`、`assets/test` 已随迁至 `archive/T1-T10/assets/`。

# SD-07 任务执行

> 只写：每个任务的实现步骤、涉及文件/组件、Review 记录。
> 任务编号集合必须与 SD-06-PLAN.md 一致。回写 `✅` 前须自检 + Review 双写。
> 阶段态：就绪（2026-11-26 SD-06 confirm plan 冻结，任务解锁；T<n> 执行前须门 3 方案块获用户认可，改码仅限 code/）

## T1 工程脚手架与场景引擎（M1）
- 状态：✅
- 方案：`code/` 下初始化 Vite + React18 + TS + jotai 工程；src/scene/ 建场景引擎单例（Renderer/Scene/Camera/清晨平行光+环境光+阴影/RAF 循环/resize）。
- 步骤：
  1. 手写 Vite react-ts 脚手架配置与入口，npm install 安装 three、jotai 依赖。✅
  2. 实现 SceneEngine 单例（init/dispose/getScene/getCamera/getRenderer）与 RAF 渲染循环，App.tsx 全屏容器挂载。✅
  3. 写 README 启动说明；dev + tsc + 浏览器实测自验。✅
- 涉及文件：code/{package.json, package-lock.json, vite.config.ts, tsconfig.json, index.html, README.md, src/main.tsx, src/index.css, src/App.tsx, src/scene/SceneEngine.ts}
- Review 记录（自测项/结果/日期）：
  - 自测项 1：`npm run dev` 启动 → Vite 5.4.21 ready in 441ms，日志无报错，HTTP 200。✅
  - 自测项 2：浏览器实测 → canvas 存在、尺寸 1440×682、WebGL 上下文 `isContextLost()=false`、天空底色正常渲染，截图确认。✅
  - 自测项 3：`npx tsc`（strict + noUnusedLocals/Parameters）无错。✅
  - 自测发现并修复：StrictMode 双调用 effect 时 `dispose()` 销毁 renderer 但单例二次 init 复用该 renderer 的隐患 → 改为只停止循环/摘除画布、不销毁 GL 资源，复测通过。
  - 日期：2026-11-26

## T2 mock 配置模块（M9）
- 状态：✅
- 方案：src/config/parkConfig.ts 定义 ParkConfig/Building/AlarmInstance 类型并填入 B01~B10、指标、告警模板、巡航路径数据。
- 步骤：
  1. 定义类型（BuildingStyle/ParkConfig/Building/Metrics/AlarmTemplate/AlarmInstance/Vector3Point，配置层零 Three.js 依赖）。✅
  2. 按 SD-05 园区布局表填入 10 栋楼宇数据（坐标原点=景观湖，-Z 北/+Z 南，层高 3.6m 估算高度）。✅
  3. 巡航路径 8 点（半径 95 外圈，y=120=主楼 1.5 倍）、4 条告警模板、园区指标、loadParkConfig（A1，50ms 延迟）。✅
- 涉及文件：code/src/config/parkConfig.ts
- Review 记录（自测项/结果/日期）：
  - 自测项 1：`npx tsc`（strict）无错。✅
  - 自测项 2：浏览器动态 import 实测——buildingCount=10（B01~B10 连续）、companiesOk（每楼 2~3 家）、heightFloorsOk（round(h/3.6)=floors）、cruisePoints=8 且 y=120、metrics.energy 与各楼 energy 合计一致（36050）、alarmTemplates=4、loadParkConfig await 正常返回。✅
  - "配置被 M2/M4/M5/M6/M7 消费无硬编码残留"将在 T3/T5~T8 逐任务兑现验收。
  - 日期：2026-11-26

## T3 园区程序化建模（M2）
- 状态：✅
- 方案：src/scene/builders/ 按元素分组（地面/楼宇/道路/绿化/水景/车辆行人）；运动行为封装 src/scene/motion/ 独立模块，模块头注释 `// 模块名：作用`。
- 步骤：
  1. 地面/草坪/环形道路+中轴大道/树木（InstancedMesh 双色树冠）/景观湖+喷泉脉冲 程序化搭建。✅
  2. 按 parkConfig 生成 10 栋楼宇（canvas 程序化窗格贴图，玻璃幕墙/浅灰石材；mesh.userData.buildingId 供 T4 拾取）。✅
  3. 车辆（6 台沿环路正反向）/行人（10 人沿环湖步道）简化路径移动，PathMover 独立模块驱动；SceneEngine 增加 setUpdaters 逐帧挂钩，buildPark 幂等（StrictMode 不重建）。✅
- 涉及文件：code/src/scene/builders/{ground.ts,buildings.ts,actors.ts,index.ts}、code/src/scene/motion/pathMotion.ts、code/src/scene/SceneEngine.ts、code/src/App.tsx
- Review 记录（自测项/结果/日期）：
  - 自测项 1：`npx tsc`（strict）无错（期间修正 pathMotion 导入路径）。✅
  - 自测项 2：截图视觉对标 ref-park-aerial.png —— 元素齐全（草坪/环路/中轴道/湖/喷泉/树/10 栋楼/车辆/行人）、构图（低角度鸟瞰+天空上缘、环湖围绕）、光照氛围（清晨暖光、浅蓝天空）三档通过。✅
  - 自测项 3：浏览器实测 buildingMeshCount=10（B01~B10 连续且带 buildingId）、carCount=6/personCount=10、carMoved/personMoved=true、parkBuilt 幂等生效。✅
  - 自测项 4：FPS 三次 2s 采样 30/30/30 ≥30fps 验收线。✅
  - 自测发现并修复 4 项：① 立面贴图与材质 color 二次相乘导致楼体过暗 → 贴图提亮 + color 白；② 双色树冠 InstancedMesh 未赋值实例矩阵集中原点 → 拆成精确容量两组；③ 首测 FPS 25 → 像素比封顶 1.5、阴影贴图 1024、车辆行人不投影，复测 30；④ 相机过高构图不像参考图 → 调为 (100,78,178) 低角度鸟瞰。
  - 日期：2026-11-26

## T4 自由交互与相机飞行（M3）
- 状态：✅
- 方案：OrbitControls + Raycaster 拾取 + flyToBuilding 补间；事件总线（A2）输出 building-click/scene-click-blank，并接线 A3 相机指令。
- 步骤：
  1. eventBus.ts（on/off/emit + 退订函数）；orbit.ts（阻尼、距离/俯仰限制）。✅
  2. picking.ts（down/up 位移 <5px 判点击，排除拖拽误触，命中 buildings 组发事件）。✅
  3. cameraFly.ts（1s easeInOutCubic 补间 position+target，飞行中禁用 controls；flyToOverview 回总览）；SceneEngine.setupInteraction 接线 A2→A3、逐帧推进补间/阻尼、dispose 退订；App 挂载。✅
- 涉及文件：code/src/scene/events/eventBus.ts、code/src/scene/controls/{orbit.ts,cameraFly.ts,picking.ts}、code/src/scene/SceneEngine.ts、code/src/App.tsx
- Review 记录（自测项/结果/日期）：
  - 自测项 1：`npx tsc`（strict）无错。✅
  - 自测项 2：合成单发点击 B01 → 恰好 1 次 building-click，相机 1s 内 (100,78,178)→(0,60,44) 平滑聚焦，截图确认楼体居中；点空白 → scene-click-blank 且飞回总览 (100,78,178)。✅
  - 自测项 3：真实拖拽旋转 (100,78,178)→(64,95,187) 且未误触 click 事件；滚轮缩放距离 222.1→182.0。✅
  - 说明：早前一次测试出现"点击双发"，经排查为测试脚本在同一页面重复订阅事件总线所致，真实点击单发 1 次（已复验），非代码缺陷。
  - 日期：2026-11-26

## T5 楼宇聚焦与信息面板（M4/M8）
- 状态：✅
- 方案：点击楼宇→聚焦态+右侧滑出信息面板（楼层/面积/企业/能耗），关闭或点空白返回总览。
- 步骤：
  1. atoms.ts 建立 A5 状态源（sceneState/touring/selectedBuildingId/currentAlarm，T8/T9 复用）。✅
  2. HudLayer 订阅 A2 事件总线同步原子（点楼→focus、空白→overview；告警态点楼先收回告警）。✅
  3. BuildingInfoPanel 右侧滑出组件（数据全部读 parkConfig，关闭按钮回总览+相机归位）。✅
- 涉及文件：code/src/state/atoms.ts、code/src/hud/{HudLayer.tsx,BuildingInfoPanel.tsx}、code/src/scene/SceneEngine.ts（appendUpdater）、code/src/App.tsx、code/src/index.css
- Review 记录（自测项/结果/日期）：
  - 自测项 1：点击 B04 面板 open，标题/楼层 6 层/面积 9,800m²/企业（环湖金服、禾光生物）/能耗 2,100 kWh/日 与 mock 一致，截图佐证。✅
  - 自测项 2：关闭按钮与点空白均收起面板并回总览 (100,78,178)。✅
  - 自测发现并修复：关闭按钮只置 sceneState 未清 selectedBuildingIdAtom → 面板不收起；补 setSelectedId(null) 复测通过。
  - 日期：2026-11-26

## T6 标题栏与指标卡片（M5/M8）
- 状态：✅
- 方案：顶部标题栏（园区名+时间）+ 左上 3 张指标卡片，浅色玻璃拟态 + 蓝色 #1E90FF 点缀。
- 步骤：
  1. TitleBar（园区名取 parkConfig.name + 每秒实时时钟）。✅
  2. MetricCards 左上竖排 3 卡（入驻率/能耗 kWh/日/告警数），告警数订阅 currentAlarmAtom 联动。✅
  3. index.css 按 SD-03 规范落玻璃拟态/圆角/胶囊按钮/滑出动画/红线点缀。✅
- 涉及文件：code/src/hud/{TitleBar.tsx,MetricCards.tsx}、code/src/index.css
- Review 记录（自测项/结果/日期）：
  - 自测项 1：标题栏"星澜科技园 · 3D 智慧园区"+ 2026-11-26 实时时间；3 卡 87.5% / 36,050 kWh/日 / 0 与 mock 一致，截图佐证。✅
  - 自测项 2：告警数随告警 0→1、关闭 1→0 联动。✅
  - 日期：2026-11-26

## T7 告警演示（M6/M8）
- 状态：✅
- 方案：triggerMockAlarm 随机选楼→高亮闪烁材质+红色扩散标记，右侧滑出告警详情面板；dismissAlarm 消退还原。
- 步骤：
  1. alarm.ts（M6/A4）：随机楼/模板/楼层生成 AlarmInstance，楼体 emissive 红色脉冲 + 楼顶红色扩散圆环（逐帧 updater），dismissAlarm 材质还原+标记移除。✅
  2. ControlBar 底部胶囊"模拟告警"按钮（含再次触发互斥：先 dismiss 旧告警+收回信息面板）。✅
  3. AlarmPanel 右侧滑出（类型/位置/时间/状态标签/描述/处理完毕演示按钮，SD-03 P3）。✅
- 涉及文件：code/src/scene/alarm/alarm.ts、code/src/hud/{ControlBar.tsx,AlarmPanel.tsx}、code/src/scene/SceneEngine.ts、code/src/index.css
- Review 记录（自测项/结果/日期）：
  - 自测项 1：触发→面板 open（能耗告警/国际会议中心·2层/13:58:18/处理中/描述）、场景红色圆环 1 个且楼体红色高亮、卡片 0→1，截图佐证。✅
  - 自测项 2：处理完毕→面板收起、圆环 0、卡片 1→0（复测通过）。✅
  - 自测项 3：告警态点楼宇→先 dismiss 旧告警再聚焦（互斥），告警面板关闭/计数归零/信息面板打开。✅
  - 自测发现并修复：处理完毕只 dismiss 场景未清 currentAlarmAtom → 面板不收起、计数不归零；补 setAlarm(null) 复测通过。
  - 日期：2026-11-26

## T8 漫游巡航（M7/M3）
- 状态：✅
- 方案：按巡航路径点（8 点环绕外圈高空）做相机路径动画，控制栏一键进入/退出。
- 步骤：
  1. cruise.ts：CatmullRomCurve3 闭环插值 parkConfig.cruisePath（y=120 外圈）、匀速环绕、lookAt 园区中心、最近路径点起步避免跳变；stop 经 CameraFlyController 补间回总览。✅
  2. SceneEngine 渲染循环加巡航分支（巡航→飞行→阻尼）；暴露 startCruise/stopCruise/isTouring（A3）。✅
  3. ControlBar 增"漫游/退出漫游"胶囊按钮（touringAtom）。✅
- 涉及文件：code/src/scene/cruise/cruise.ts、code/src/scene/SceneEngine.ts、code/src/hud/ControlBar.tsx、code/src/index.css
- Review 记录（自测项/结果/日期）：
  - 自测项 1：巡航实测相机 y=120、半径≈94.2 连续环绕，(49.8,120,80) → 3s 后 (80.8,120,48.5)；touring 标志与按钮文案切换正确。✅
  - 自测项 2：一键退出 → 1s 补间回总览 (100,78,178)，巡航中 FPS 30/30。✅
  - 自测发现并修复：控制栏新增按钮后"漫游"文字被挤压成竖排（56×58）→ CSS `white-space: nowrap; flex: 0 0 auto`，复测 70×38 正常。
  - 日期：2026-11-26

## T9 状态互斥与整体联调（L4/A5）
- 状态：✅
- 方案：sceneMachine 纯函数（快照+事件 → 动作集）+ 执行器统一编排 A2 事件与 A3 指令；jotai atoms 承载 SceneState/touring。
- 步骤：
  1. sceneMachine.ts：transition 纯函数实现 SD-03 交互流程 6（building-click/blank-click/alarm-trigger/cruise-toggle 四类事件的互斥动作集），applyActions 统一执行引擎指令+原子写入；引擎移除内部分散接线（A2→状态决策→A3 单点收口）。✅
  2. HudLayer/ControlBar 改造为走状态机；巡航定性为叠加镜头模式（进入时收回聚焦面板、告警保留，退出回进入前状态）。✅
  3. 全流程 8 步走查 + 性能复测。✅
- 涉及文件：code/src/state/sceneMachine.ts、code/src/hud/{HudLayer.tsx,ControlBar.tsx}、code/src/scene/SceneEngine.ts、code/src/state/atoms.ts
- Review 记录（自测项/结果/日期）：
  - 自测项 1：8 步全流程走查通过——① 总览（2 面板关/计数 0）② 巡航（按钮"退出漫游"、engineTouring=true）③ 巡航中点 B01 → 巡航退出+聚焦面板开+相机 (0,60,44) ④ 聚焦态触发告警 → 信息面板收、告警面板开、计数 1 ⑤ 告警态点 B05 → 告警收回+聚焦面板开、计数 0 ⑥ 点空白 → 回总览 (100,78,178) ⑦ 告警态点空白 → 告警保持 ⑧ 处理完毕 → 面板关/计数 0/红环 0。✅
  - 自测项 2：FPS 三次 2s 采样 30/30/30（巡航中 30/30）；`npx tsc` 无错。✅
  - 说明：单次长脚本内曾采得 14fps，系浏览器对长 evaluate 节流所致；独立采样复测稳定 30fps，非性能缺陷。
  - 日期：2026-11-26
