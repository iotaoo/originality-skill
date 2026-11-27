# SD-CHANGELOG（变更历史）

> 四段式，一行一条，只追加不覆盖。格式：`- [YYYY-MM-DD] 类型：内容｜原因｜影响范围｜关联文档与任务号`
> 实质变更立即记录；唯一豁免：不改布局/字段/交互/类型且不触及共享文件的纯样式修正。

## 变更记录
- [2026-11-26] 初始化：创建项目"3D园区"（目录 3d-park）｜原因：用户新建项目｜影响范围：无｜关联：create project
- [2026-11-26] 起草：SD-01 需求基准草案（R1~R5、Q1~Q5，推断项标 [待确认]）｜原因：gen requirement｜影响范围：SD-01｜关联：gen requirement
- [2026-11-26] 澄清：SD-01 按 Q1~Q5 澄清结论更新（演示大屏/mock/Three.js/本地运行），消除全部 [待确认]｜原因：retry requirement｜影响范围：SD-01｜关联：retry requirement
- [2026-11-26] 确认：SD-01 需求基准冻结（阶段态=已确认）｜原因：confirm requirement｜影响范围：SD-01｜关联：confirm requirement
- [2026-11-26] 起草：SD-02 产品设计草案（F1~F5 引用 R1~R5、用户旅程、模块清单，推断项标 [待确认]）｜原因：confirm requirement 下游草案｜影响范围：SD-02｜关联：confirm requirement → gen product
- [2026-11-26] 澄清：SD-02 按澄清结论更新（约10栋AI设计/手动告警/3张指标卡/科技蓝深色/无入场动画与辅助按钮），消除全部 [待确认]｜原因：retry product｜影响范围：SD-02｜关联：retry product
- [2026-11-26] 确认：SD-02 产品范围冻结（阶段态=已确认）｜原因：confirm product｜影响范围：SD-02｜关联：confirm product
- [2026-11-26] 起草：SD-03 UI 草案（P1~P3 三场景态、设计规范、4 项待确认）+ SVG 线框 ×3（P1/P2/P3）｜原因：confirm product 下游草案｜影响范围：SD-03、.docs/assets/ui/｜关联：confirm product → gen ui
- [2026-11-26] 澄清：SD-03 视觉方向改为"拟态生活环境"（拟真园区鸟瞰：蓝天/草坪/树木/道路/水景/车辆行人），蓝色降为 HUD 点缀；生成 ref-park-aerial.png 视觉参考，重绘 P1~P3 线框｜原因：retry ui 用户反馈蓝色一片不像园区｜影响范围：SD-03、.docs/assets/ui/｜关联：retry ui
- [2026-11-26] 澄清+确认：SD-03 第二轮澄清（参考图方向/卡片左上竖排/面板右滑/巡航环绕一圈）落盘并冻结（阶段态=已确认）；3D 实现路线移交 SD-04｜原因：retry ui + confirm ui｜影响范围：SD-03｜关联：confirm ui
- [2026-11-26] 起草：SD-04 技术选型草案（D1~D6，D2 Three.js、D6 Vite 依已确认约束落定，D1/D3/D4/D5 标 [待确认]）｜原因：confirm ui 下游草案｜影响范围：SD-04｜关联：confirm ui → gen tech
- [2026-11-26] 澄清：SD-04 按用户决策落定 D1 React18+Vite+TS、D3 程序化建模为主、D4 React 组件、D5 mock 配置模块（无状态库），消除全部 [待确认]｜原因：retry tech｜影响范围：SD-04｜关联：retry tech
- [2026-11-26] 确认：SD-04 技术栈冻结（D1~D6 阶段态=已确认）｜原因：confirm tech｜影响范围：SD-04｜关联：confirm tech
- [2026-11-26] 起草：SD-05 技术方案草案（五层架构、M1~M9、A1~A5 内部契约、非功能设计，4 项 [待确认]）｜原因：confirm tech 下游草案｜影响范围：SD-05｜关联：confirm tech → gen arch
- [2026-11-26] 澄清：SD-05 第一轮落定接口签名/数据模型明细/车辆行人简化路径移动+封装约定，AI 出园区布局初稿 B01~B10 待确认；用户提出引入 jotai 与 SD-04 D5 冲突，转 change 待确认｜原因：retry arch 用户反馈｜影响范围：SD-05｜关联：retry arch；change（待确认）
- [2026-11-26] 变更：D5 状态管理由"React 内部 state/context，无状态库"改为"jotai 原子化状态"（mock 数据来源不变）｜原因：change 用户确认引入 jotai（组件间状态通信，与 mock 无关）｜影响范围：SD-04 D5、SD-05 L4/A5/M8/M9；SD-06 后未生成无任务受影响｜关联：change → SD-04/SD-05 修订
- [2026-11-26] 澄清：SD-05 第二轮 jotai 变更落盘完成，剩园区布局初稿 1 项待确认｜原因：retry arch｜影响范围：SD-05｜关联：retry arch
- [2026-11-26] 确认：SD-05 技术方案冻结（含园区布局 B01~B10 用户确认无修订、jotai 变更、工程约定；阶段态=已确认）｜原因：confirm arch｜影响范围：SD-05｜关联：confirm arch
- [2026-11-26] 起草：SD-06 开发计划草案（MS1~MS3、T1~T9 覆盖 F1~F5，2 项 [待确认]）｜原因：confirm arch 下游草案｜影响范围：SD-06｜关联：confirm arch → gen plan
- [2026-11-26] 起草：SD-07 任务草案（T1~T9 与 SD-06 双写一致，含方案/步骤/涉及文件，状态 ⬜）｜原因：validate_docs 双写要求（首次校验 FAIL 修复）｜影响范围：SD-07｜关联：gen plan 双写
- [2026-11-26] 澄清：SD-06 两项 [待确认] 落盘消除（任务粒度 9 任务/3 里程碑认同；T3 视觉对标三档分档标准引用 SD-08 认可），阶段态=澄清完成，可 confirm plan｜原因：retry plan｜影响范围：SD-06｜关联：retry plan
- [2026-11-26] 确认：SD-06 开发计划冻结（MS1~MS3、T1~T9，阶段态=已确认；SD-07 双写草案同步就绪，T1~T9 ⬜ 解锁）｜原因：confirm plan｜影响范围：SD-06、SD-07｜关联：confirm plan
- [2026-11-26] 完成：T1 工程脚手架与场景引擎（M1）——code/ 下 Vite+React18+TS 工程、three/jotai 依赖、SceneEngine 单例（Renderer/清晨光照/阴影/RAF/resize）、README；dev/tsc/浏览器实测通过，Review 双写 ✅｜原因：T1 执行｜影响范围：code/、SD-06、SD-07｜关联：T1
- [2026-11-26] 完成：T2 mock 配置模块（M9/A1）——src/config/parkConfig.ts 类型定义 + B01~B10 楼宇（坐标/尺寸/2~3 企业/kWh 日）、园区指标、4 告警模板、8 点巡航路径（y=120）、loadParkConfig；tsc+浏览器实测通过，Review 双写 ✅｜原因：T2 执行｜影响范围：code/src/config/、SD-06、SD-07｜关联：T2
- [2026-11-26] 完成：T3 园区程序化建模（M2/F1）——草坪/环路/中轴道/湖+喷泉/成片树木、10 栋楼（窗格贴图，buildingId 供拾取）、6 车 10 人由 PathMover 独立模块驱动；SceneEngine 增设 setUpdaters 与低角度鸟瞰；视觉对标三档通过、FPS 30/30/30，Review 双写 ✅｜原因：T3 执行｜影响范围：code/src/scene/、src/App.tsx、SD-06、SD-07｜关联：T3
- [2026-11-26] 完成：T4 自由交互与相机飞行（M3/A2/A3）——eventBus、OrbitControls 封装、Raycaster 拾取（拖拽不误触）、1s 相机飞行与回总览，A2→A3 接线；点击/拖拽/缩放实测通过，Review 双写 ✅｜原因：T4 执行｜影响范围：code/src/scene/{events,controls}、src/scene/SceneEngine.ts、src/App.tsx、SD-06、SD-07｜关联：T4
- [2026-11-26] 完成：T5 楼宇聚焦与信息面板（M4/M8）——A5 atoms 状态源、HudLayer 订阅 A2、右侧滑出信息面板（数据读 mock）；点击/关闭/空白返回实测通过，Review 双写 ✅｜原因：T5-T7 批量执行｜影响范围：code/src/{state,hud}、src/App.tsx、src/index.css、SD-06、SD-07｜关联：T5
- [2026-11-26] 完成：T6 标题栏与指标卡片（M5/M8）——实时时钟标题栏、左上竖排 3 卡（告警数联动）、SD-03 玻璃拟态样式；数值与联动实测通过，Review 双写 ✅｜原因：T5-T7 批量执行｜影响范围：code/src/hud/、src/index.css、SD-06、SD-07｜关联：T6
- [2026-11-26] 完成：T7 告警演示（M6/M8）——随机楼高亮闪烁+红色扩散圆环、告警详情面板、控制栏按钮与状态互斥；触发/处理/互斥实测通过（修复 2 处原子未清空缺陷），Review 双写 ✅｜原因：T5-T7 批量执行｜影响范围：code/src/scene/alarm/、src/hud/、src/index.css、SD-06、SD-07｜关联：T7
- [2026-11-26] 完成：T8 漫游巡航（M7/F5）——CatmullRomCurve3 闭环路径动画（消费 parkConfig.cruisePath 8 点，兑现无硬编码）、控制栏漫游开关、stop 补间回总览；路径/退出/FPS 实测通过，Review 双写 ✅｜原因：T8-T9 批量执行｜影响范围：code/src/scene/cruise/、src/scene/SceneEngine.ts、src/hud/、src/index.css、SD-06、SD-07｜关联：T8
- [2026-11-26] 完成：T9 状态互斥与整体联调（L4/A5）——sceneMachine 纯函数状态机单点收口 A2→A3，全流程 8 步走查与 FPS 复测通过；SD-07 开发执行 T1~T9 全部 ✅｜原因：T8-T9 批量执行｜影响范围：code/src/state/、src/hud/、src/scene/SceneEngine.ts、SD-06、SD-07｜关联：T9
- [2026-11-27] 起草：SD-08 交付级纵览测试草案（C1~C16，F1~F5/T1~T9 全覆盖、T10 单列；15 通过/0 失败/1 阻塞，逐用例断言与截图证据已生成）｜原因：gen test 用户指令｜影响范围：SD-08-TEST.md、.docs/assets/test/｜关联：gen test；T1~T10
- [2026-11-27] 澄清：SD-08 三项待确认收敛——C14 用户确认“暂时不考虑”（三种渲染配置复测均为 SwiftShader，保留阻塞证据但不阻断本期确认）、T10 用户确认纳入本期测试与归档基线、SD-02“科技蓝深色 + 发光线条”不再适用（视觉基准以已确认 SD-03/当前渲染为准，文本回写转 change）；阶段态=澄清完成，可 confirm test｜原因：retry test｜影响范围：SD-08-TEST.md、.docs/assets/test/C14-result.txt、Csummary-result.txt｜关联：retry test；T10；SD-02
- [2026-11-27] 确认：SD-08 测试冻结（C1~C16，15 通过/0 失败/1 阻塞但用户确认 C14 暂不验收；T10 纳入本期基线；无未关闭严重缺陷，validate_docs PASS），阶段态=已确认；生成 SD-09 部署草案｜原因：confirm test｜影响范围：SD-08-TEST.md、SD-09-DEPLOY.md｜关联：confirm test；T10
- [2026-11-27] 归档：T1-T10 一期（开发 + 测试）归档——SD-01~SD-08 与 assets/ui、assets/test 原样移入 archive/T1-T10/ 并加相对路径基准注记，主文档仅保留索引行；C14 暂不验收、T10 纳入本期基线；版本态=已归档，编号 T1~T10/C1~C16 冻结不复用；SD-09 部署草案与 SD-10 运维模板保留未归档｜原因：archive 用户指令｜影响范围：.docs/archive/T1-T10/、SD-01~SD-08、SD-00-CONTEXT.md｜关联：archive T1-T10
- [2026-11-27] 归档收编：SD-09 部署草案与 SD-10 运维模板壳随 T1-T10 一期归档收编——内容原样移入 archive/T1-T10/（首行加归档基准注记），顶层保留索引行残壳（SD-10 标注本期未适用）；CONTEXT 归档落位（基线期次=archive/T1-T10/、版本态=已归档、当前阶段=已交付、工作模式=归档、下一步置中性归档态），SD-09 的 4 项待确认随草案归档，活跃链路清空；编号 DEP1 冻结不复用｜原因：archive 收尾裁剪（v1.6.5/v1.6.6 下游草案收编 + 归档落位规则）｜影响范围：archive/T1-T10/SD-09/SD-10、SD-09/SD-10 顶层残壳、SD-00-CONTEXT.md｜关联：archive T1-T10 收编
