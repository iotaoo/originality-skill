# SD-00 CONTEXT（跨会话导航摘要，非事实来源）

> 本文件是**跨会话交接的唯一枢纽**：新会话通过 `resume` 读本文件接续，交接所需信息必须落在本文件，不依赖聊天记录。
> 本文件只做导航与状态摘要，事实以各正式文档为准。回写顺序：正式文档 → CHANGELOG → 本文件。
> "下一步"必须写到新会话可直接执行的命令粒度。阶段 confirm 后或上下文过长时，建议用户开启新会话。

- 最后核对时间：2026-11-27
- 本次工作模式：归档
- 当前阶段：SD-09 部署方案起草（T1-T10 一期已归档）
- 当前任务：无（SD-09 待 `retry deploy` / `confirm deploy`）
- 整体状态：版本态=已归档；归档编号 T1~T10 / C1~C16 冻结不复用；SD-09/SD-10 仍在未归档链路
- 下一步：用户发 `retry deploy` 澄清目标环境、DEP1 执行人、回滚基线、C14 是否补测；澄清后发 `confirm deploy` 生成 SD-10 运维草案；SD-02 回写与 T10 编号登记另发 `change`（归档后走续期链，不改冻结快照）

## 活跃条目索引
- 需求基准：archive/T1-T10/SD-01-REQUIREMENT.md（R1~R5，已归档）
- 产品范围：archive/T1-T10/SD-02-PRODUCT.md（F1~F5，已归档；视觉表述差异以 SD-03 为准，后续 change 走续期）
- 界面方案：archive/T1-T10/SD-03-UI.md（P1~P3 已归档；参考图与 SVG 线框在 archive/T1-T10/assets/ui/）
- 技术栈：archive/T1-T10/SD-04-TECH-SELECT.md（D1~D6 已归档；D5 经 change 修订为 mock 配置模块 + jotai）
- 技术方案：archive/T1-T10/SD-05-ARCHITECTURE.md（五层架构、M1~M9、A1~A5、B01~B10，已归档）
- 任务表：archive/T1-T10/SD-06-PLAN.md / SD-07-TASK.md（T1~T9 全部 ✅；T10 纳入本期测试与归档基线，编号登记走续期 change）
- 测试：archive/T1-T10/SD-08-TEST.md（C1~C16 已确认冻结；15 通过/0 失败/1 阻塞但 C14 暂不验收；证据在 archive/T1-T10/assets/test/）
- 部署：SD-09-DEPLOY.md（DEP1 草案，待澄清，未归档）
- 运维：SD-10-OPS.md（O/INC 编号，未生成，未归档）
- 变更与版本：SD-CHANGELOG.md；archive/T1-T10/（T1-T10 一期已归档）

## 待确认项
- SD-09：目标客户环境（本地开发机直接演示 / 独立演示机 / 离线静态托管）及地址端口是否固定。
- SD-09：DEP1 的实际发布时间与执行人。
- SD-09：回滚基线提交号/标签（`324a645` T10 前 / `2831e1f` 含 T10）。
- SD-09：是否在客户带 GPU 机器补测 C14 ≥30fps；用户已确认暂不验收，不阻断部署方案确认。
