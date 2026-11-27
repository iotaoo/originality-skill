# COMMAND-LOG · 流程命令留痕

> 每个流程命令（gen/retry/confirm/T/change/release/archive/resume 及脚本调用）实际执行后追加一行，保证生成资料有迹可循。只追加不回改。

## 命令记录

| 时间 | 命令 | 作用 | 结果 |
|---|---|---|---|
| 2026-11-26 | create project | 初始化工作区 | 完成 |
| 2026-11-26 | gen requirement | 起草 SD-01 需求基准草案（R1~R5、Q1~Q5） | 完成，待澄清 |
| 2026-11-26 | retry requirement | 按用户 Q1~Q5 澄清结论更新 SD-01，消除全部 [待确认] | 完成，声明可 confirm |
| 2026-11-26 | confirm requirement | 校验门通过，冻结 SD-01，生成 SD-02 产品草案 | 完成 |
| 2026-11-26 | retry product | 按 4 项澄清结论更新 SD-02，消除全部 [待确认] | 完成，声明可 confirm |
| 2026-11-26 | confirm product | 校验门通过，冻结 SD-02，生成 SD-03 UI 草案 + SVG 线框 ×3 | 完成 |
| 2026-11-26 | retry ui | 按用户反馈改拟真园区方向，生成 ref-park-aerial.png 并重绘 P1~P3 线框 | 完成，待用户评审 |
| 2026-11-26 | retry ui（第二轮） | 4 项布局澄清落盘，消除全部 [待确认]，声明可 confirm | 完成 |
| 2026-11-26 | confirm ui | 校验门通过，冻结 SD-03，生成 SD-04 技术选型草案（D1~D6） | 完成 |
| 2026-11-26 | retry tech | 按用户决策落定 D1/D3/D4/D5，消除全部 [待确认] | 完成，声明可 confirm |
| 2026-11-26 | confirm tech | 校验门通过，冻结 SD-04（D1~D6），生成 SD-05 技术方案草案（M1~M9/A1~A5） | 完成 |
| 2026-11-26 | validate_docs | 回写后结构校验 | PASS |
| 2026-11-26 | retry arch（第一轮） | 落定接口签名/数据模型明细/车辆行人动效+封装约定，出园区布局初稿 B01~B10；jotai 与 D5 冲突转 change 影响分析 | 完成，剩 2 项待确认 |
| 2026-11-26 | change（引入 jotai） | 用户澄清 jotai 与 mock 无关并确认引入，修订 SD-04 D5 + SD-05（L4/A5/M8/M9/落地） | 完成，剩园区布局 1 项待确认 |
| 2026-11-26 | validate_docs | 回写后结构校验 | PASS |
| 2026-11-26 | confirm arch | 布局初稿用户确认无修订，冻结 SD-05，生成 SD-06 计划草案（MS1~MS3/T1~T9） | 完成 |
| 2026-11-26 | validate_docs | 首次校验 FAIL（PLAN/TASK 双写不一致）→ 补生成 SD-07 任务草案（T1~T9）后复验 | PASS |
| 2026-11-26 | retry plan | 按用户澄清落盘 SD-06 两项（任务粒度认同；T3 分档标准引用 SD-08 认可），消除全部 [待确认] | 完成，声明可 confirm plan |
| 2026-11-26 | confirm plan | 校验门通过（无残留待确认、F1~F5 全覆盖、SD-07 双写一致），冻结 SD-06，SD-07 就绪解锁 T1~T9；validate_docs PASS | 完成，建议开新会话 resume |
| 2026-11-26 | T1 | 门 3 方案块获认可后实现 code/ 脚手架 + SceneEngine；dev/tsc/浏览器实测通过，Review 双写 ✅，git commit 带任务号 | 完成 |
| 2026-11-26 | T2 | 门 3 方案块获认可后实现 src/config/parkConfig.ts；tsc+浏览器动态 import 实测通过，Review 双写 ✅，git commit 带任务号 | 完成 |
| 2026-11-26 | T3 | 门 3 方案块获认可后实现园区建模（builders/motion）+ 引擎逐帧挂钩；视觉对标/运动/FPS 实测通过（修复 4 项自测问题），Review 双写 ✅，git commit 带任务号 | 完成 |
| 2026-11-26 | T4 | 门 3 方案块获认可后实现交互层（eventBus/OrbitControls/Raycaster/1s 相机飞行）+ A2→A3 接线；点击/拖拽/缩放实测通过，Review 双写 ✅，git commit 带任务号 | 完成 |
| 2026-11-26 | T5-T7 | 门 3 合并方案块获认可后实现 HUD 三任务（atoms/信息面板/标题栏/指标卡/告警演示/控制栏）；全链路实测通过并修复 2 处原子未清空缺陷，Review 三任务双写 ✅，git commit 带任务区间 | 完成 |
| 2026-11-26 | T8-T9 | 门 3 合并方案块获认可后实现巡航+纯函数状态机，A2→A3 单点收口；全流程 8 步走查与 FPS 复测通过，Review 双写 ✅，SD-07 T1~T9 全部完成，git commit 带任务区间 | 完成，建议新会话 `gen test` |
| 2026-11-27 | gen test | 生成 SD-08 交付级纵览测试草案（C1~C16，F1~F5/T1~T9 全覆盖、T10 单列），执行 build + 浏览器断言并生成逐用例证据 | 完成，15 通过/0 失败/1 阻塞（C14 受 headless 软件渲染限制），待 retry test |
| 2026-11-27 | validate_docs | gen test 回写后结构校验 | PASS |
| 2026-11-27 | retry test | 按用户写入 SD-08 的三项决策收敛：C14 暂不验收（三种渲染配置复测均为 SwiftShader）、T10 纳入本期、SD-02 视觉冲突转 change；消除全部 [待确认]，声明可 confirm test | 完成 |
| 2026-11-27 | validate_docs | retry test 回写后结构校验 | PASS |
| 2026-11-27 | confirm test | 确认门通过（无残留 [待确认]、无未关闭严重缺陷、C14 用户确认暂不验收、validate_docs PASS），冻结 SD-08 并生成 SD-09 部署草案 | 完成，建议新会话 `retry deploy` |
| 2026-11-27 | validate_docs | confirm test 回写后结构校验 | PASS |
| 2026-11-27 | archive T1-T10 | 冻结开发+测试一期：SD-01~SD-08 与 UI/测试证据迁至 archive/T1-T10/ 并加路径基准注记，主文档留索引行，版本态置已归档，编号冻结 | 完成 |
| 2026-11-27 | validate_docs | archive T1-T10 回写后结构校验（首次因 CONTEXT 阶段行未匹配 SD-xx 格式误报，修正后 PASS） | PASS |
| 2026-11-27 | archive 收编（归档裁剪） | SD-09/SD-10 未走完草案内容移入 archive/T1-T10/ 并加归档基准注记，顶层保留索引行残壳（SD-10 标注本期未适用）；CONTEXT 归档落位：基线期次/版本态已归档/当前阶段已交付/下一步中性，活跃链路清空 | 完成，待 validate |
