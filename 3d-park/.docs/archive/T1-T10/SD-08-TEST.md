> 归档基准：本文档内相对路径以原 `.docs/` 为基准；归档副本中 `assets/ui`、`assets/test` 已随迁至 `archive/T1-T10/assets/`。

# SD-08 测试

> 只写：测试用例（C<n> 引用 R<n>/F<n>/T<n>）、执行结果、缺陷（BUG<n>）。禁止改代码与需求范围。
> 快照默认生成：每个用例的证据（截图/断言输出）存 `.docs/assets/test/C<n>-result.<png|txt>`；`gen test --no-snapshot` 或用户声明关闭时不生成。
> 阶段态：已确认（2026-11-27 `confirm test` 冻结；C14 用户确认暂不验收，不阻断）

## 测试用例

| 编号 | 用例 | 来源需求 | 来源功能 | 关联任务 | 结果 |
|---|---|---|---|---|---|
| C1 | 工程可构建且页面加载：Vite build 成功、标题正确、1600×900 画布铺满、无控制台错误 | R1 | F1 | T1 | 通过 |
| C2 | mock 配置一致性：B01~B10、每楼 2~3 企业、楼层/高度一致、指标能耗合计、8 点巡航路径、4 告警模板 | R2/R3/R4/R5 | F1/F3/F4/F5 | T2 | 通过 |
| C3 | 总览态验收：3D 鸟瞰园区、总览相机位、3 张指标卡、控制栏按钮、无面板误开 | R1/R3 | F1/F3 | T1/T3 | 通过 |
| C4 | 动态元素运行：6 车 10 人（共 16 个 actor）存在且位置逐帧变化 | R1 | F1 | T3 | 通过 |
| C5 | 高清与不规则交付项：4 张贴图均为 1024×1024、外环半径起伏、湖形半径起伏、10 栋楼均为多体块 | R1 | F1 | T10（纳入本期）/T3 | 通过 |
| C6 | 楼宇点击与相机飞行：点击 B01 弹出信息面板且数据与 mock 一致，相机从总览飞至聚焦位 | R2 | F2 | T4/T5 | 通过 |
| C7 | 自由交互：拖拽改变相机位置、滚轮缩放改变相机距离，拖拽不误触面板 | R1 | F1 | T4 | 通过 |
| C8 | 面板关闭与空白返回：关闭按钮/点击空白均收起面板并回总览相机位 | R2 | F2 | T5 | 通过 |
| C9 | 指标卡片数值：入驻率 87.5%、能耗 36,050 kWh/日、告警数 0 与 mock 一致 | R3 | F3 | T6 | 通过 |
| C10 | 告警触发：点击“模拟告警”→告警面板出现、计数 0→1、场景单楼红色高亮 + 红色圆环 | R4 | F4 | T7 | 通过 |
| C11 | 告警处理：点击“处理完毕”→面板收起、计数 1→0、高亮与圆环清空 | R4 | F4 | T7 | 通过 |
| C12 | 漫游巡航：进入后按钮切“退出漫游”、相机 y=120 且位置变化；退出后 1s 补间回总览 | R5 | F5 | T8 | 通过 |
| C13 | 状态互斥全流程：巡航中点楼退出巡航并聚焦→聚焦态触发告警→告警态点楼先收回告警→点空白回总览 | R1/R2/R4/R5 | F1/F2/F4/F5 | T9 | 通过 |
| C14 | 性能验收：桌面浏览器 ≥30fps | R1/R5 | F1/F5 | T9/T3 | 阻塞（用户确认暂不验收） |
| C15 | 巡航近景视觉复核：湖面/道路/草坪无贴图透出、深度穿插、裂缝或水印；园区轮廓不规则 | R1 | F1 | T10（纳入本期）/T3 | 通过 |
| C16 | 多体块告警隔离：告警只高亮 1 栋楼的全部体块，场景仅 1 个红色圆环，不污染其他楼 | R4 | F4 | T7/T10（纳入本期） | 通过 |

> 覆盖核对：F1→C1/C3/C4/C5/C7/C8/C13/C14/C15，F2→C6/C8/C13，F3→C2/C3/C9，F4→C2/C10/C11/C13/C16，F5→C2/C12/C13/C14；T1~T9 均有对应用例；T10 经用户确认纳入本期测试与归档基线，由 C5/C15/C16 覆盖。

## 执行环境

- 项目：`3d-park/code`，Node 22.22.2，Vite 5.4.21，React 18.3.1，Three.js 0.170.0。
- 服务：`npm run dev -- --host 127.0.0.1 --port 5173`，HTTP 200；构建：`npm run build` 成功（仅有 Vite chunk >500kB 提示，不影响运行）。
- 浏览器：Playwright API 驱动 Chromium，1600×900；主测试使用 headless 参数 `--no-sandbox --disable-dev-shm-usage --use-gl=swiftshader --enable-webgl`。
- C14 复测：headless ANGLE-GL、headed ANGLE-GL、headless SwiftShader 三种配置均识别为 SwiftShader 软件渲染（ANGLE/Vulkan SwiftShader Device），采样分别 11/10/13fps；本机无可用 GPU 加速。
- 证据：默认生成，逐用例断言文本与截图见 `.docs/assets/test/`；控制台错误合计 0。

## 执行结果

- 通过：15；失败：0；阻塞：1（C14，用户确认暂不考虑，不阻断本期确认）
- 快照：已生成（`.docs/assets/test/`）

| 编号 | 结果 | 证据 |
|---|---|---|
| C1 | 通过 | `.docs/assets/test/C1-result.txt`（含 build 尾部、画布状态、控制台错误） |
| C2 | 通过 | `.docs/assets/test/C2-result.txt` |
| C3 | 通过 | `.docs/assets/test/C3-result.png`、`.docs/assets/test/C3-result.txt` |
| C4 | 通过 | `.docs/assets/test/C4-result.txt` |
| C5 | 通过 | `.docs/assets/test/C5-result.png`、`.docs/assets/test/C5-result.txt` |
| C6 | 通过 | `.docs/assets/test/C6-result.png`、`.docs/assets/test/C6-result.txt` |
| C7 | 通过 | `.docs/assets/test/C7-result.txt` |
| C8 | 通过 | `.docs/assets/test/C8-result.txt` |
| C9 | 通过 | `.docs/assets/test/C9-result.png`、`.docs/assets/test/C9-result.txt` |
| C10 | 通过 | `.docs/assets/test/C10-result.png`、`.docs/assets/test/C10-result.txt` |
| C11 | 通过 | `.docs/assets/test/C11-result.txt` |
| C12 | 通过 | `.docs/assets/test/C12-result.png`、`.docs/assets/test/C12-result.txt` |
| C13 | 通过 | `.docs/assets/test/C13-result.txt` |
| C14 | 阻塞（暂不验收） | `.docs/assets/test/C14-result.txt`（初测 14/14/13fps；复测 11/10/13fps，均为 SwiftShader） |
| C15 | 通过 | `.docs/assets/test/C15-result.png`（巡航近景目视复核） |
| C16 | 通过 | `.docs/assets/test/C16-result.txt` |

## 缺陷清单

| 编号 | 缺陷 | 严重度 | 关联任务 | 状态 |
|---|---|---|---|---|
| — | 未发现产品缺陷；C14 为测试环境阻塞，用户确认暂不验收，不计 BUG | — | — | — |

## 待确认项

（无——`retry test` 已收敛三项：① C14 用户确认“暂时不考虑”，保留阻塞证据但不阻断本期确认；② T10 用户确认“纳入”，作为本期测试与归档基线的一部分，由 C5/C15/C16 覆盖；③ 用户确认“科技蓝深色 + 发光线条”不再适用，视觉基准以已确认 SD-03 的“拟态生活环境/拟真园区鸟瞰”及当前渲染为准，SD-02 文本回写另走 `change`。）
