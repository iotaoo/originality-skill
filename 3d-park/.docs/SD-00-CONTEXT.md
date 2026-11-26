# SD-00 CONTEXT（跨会话导航摘要，非事实来源）

> 本文件是**跨会话交接的唯一枢纽**：新会话通过 `resume` 读本文件接续，交接所需信息必须落在本文件，不依赖聊天记录。
> 本文件只做导航与状态摘要，事实以各正式文档为准。回写顺序：正式文档 → CHANGELOG → 本文件。
> "下一步"必须写到新会话可直接执行的命令粒度。阶段 confirm 后或上下文过长时，建议用户开启新会话。

- 最后核对时间：2026-11-26
- 本次工作模式：技术方案
- 当前阶段：SD-07 开发执行（SD-06 已 confirm plan 冻结，任务解锁）
- 当前任务：无（T1~T3 已完成 ✅）
- 整体状态：执行中（MS1 场景基座 ✅ 收口，MS2 交互与 HUD 待启动：T4~T6 ⬜，MS3 T7~T9 ⬜）
- 下一步：用户发 `T4` 启动自由交互与相机飞行（OrbitControls/Raycaster/flyToBuilding）；按门 3，执行前 AI 先输出 T4 方案块（文件/范围/思路/影响）获认可后才写 code/

## 活跃条目索引
- 需求基准：SD-01-REQUIREMENT.md（R1~R5，已确认冻结 2026-11-26）
- 产品范围：SD-02-PRODUCT.md（F1~F5，已确认冻结 2026-11-26）
- 界面方案：SD-03-UI.md（P1~P3，已确认冻结 2026-11-26；参考图 ref-park-aerial.png + SVG 线框 ×3 于 .docs/assets/ui/）
- 技术栈：SD-04-TECH-SELECT.md（D1~D6，已冻结；D5 经 2026-11-26 change 修订为 mock 配置模块 + jotai 原子化状态）
- 技术方案：SD-05-ARCHITECTURE.md（五层架构、M1~M9、A1~A5 内部契约、非功能设计、园区布局 B01~B10、工程约定；已确认冻结 2026-11-26）
- 任务表：SD-06-PLAN.md / SD-07-TASK.md（MS1~MS3、T1~T9 双写一致；SD-06 已 confirm plan 冻结 2026-11-26，T1~T9 ⬜ 解锁，执行走门 3 方案块）
- 测试：SD-08-TEST.md（C/BUG 编号，未生成）
- 部署：SD-09-DEPLOY.md（DEP 编号，未生成）
- 运维：SD-10-OPS.md（O/INC 编号，未生成）
- 变更与版本：SD-CHANGELOG.md；archive/<期次>/（无）

## 待确认项
- SD-01~SD-06 已确认冻结（SD-03 视觉方向：拟态生活环境，参考图 ref-park-aerial.png；SD-04 D5 经 change 修订为 jotai；SD-05 含园区布局 B01~B10 与工程约定；SD-06 计划 9 任务/3 里程碑 2026-11-26 confirm plan）
- 无遗留 [待确认]；SD-08~SD-10 未生成
