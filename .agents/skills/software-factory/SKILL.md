---
name: software-factory
description: 管理软件项目从需求、产品设计、计划、编码执行到测试、部署、运维、版本定论与归档的全生命周期开发工作流。当用户发出 create project、gen/retry/confirm 某阶段、Tn 任务、change、release、archive、resume 等指令，或提出"开始新项目""澄清需求""生成产品设计""制定开发计划""执行任务""处理变更""版本定论""归档"等意图时，应使用本 Skill；它按需读取核心规则与阶段规则，维护统一状态机与确认门，保证每一阶段经用户确认后才推进。
---

# Software Factory（软件交付工厂）

## 唯一入口

本目录是本 Skill 唯一对外暴露的入口。`core/`、`templates/`、`scripts/`、`references/` 均为内部资源，**不是平级 Skill**，不得脱离本入口单独触发。加载本 Skill 后，先读本文件的命令分发表，把用户意图路由到对应规则文件；只读取本次需要的规则，避免上下文污染。

## 核心原则（不可违背）

1. **只有用户显式指令才推进阶段**。不得自行推断用户已同意，不得合并需要用户分别触发的阶段。
2. **每阶段走"起草 → 澄清 → 确认"循环**：`gen` 起草（AI 推断标 `[待确认]`）→ `retry` 反复澄清 → 用户声明放行 → `confirm` 关闭本门并生成下游草案。
3. **门不可跳跃、不可合并**。`confirm` 是唯一跨阶段动作。
4. **只追加不覆盖**。变更写新编号，归档移入 `archive/` 留索引行，历史记录不重写。（例外：归档残壳——仅索引行的顶层文档——在续期 `gen` 时按模板重建不在此限，见 `archive-rules.md`「归档残壳重建」。）
5. **回写顺序固定**：正式文档 → `SD-CHANGELOG.md` → `SD-00-CONTEXT.md`。
6. **改码前先出方案**：说明文件、范围、思路、影响，获用户认可后才写代码；自检 + Review 双写后才允许回写 `✅`。
7. **一阶段一会话，CONTEXT 是交接枢纽**：阶段 `confirm` 落盘后，主动建议用户开启新会话；会话上下文过长时也主动建议开新会话。新会话以 `resume` + CONTEXT 无缝接续。不同阶段借助"新会话 + 按需加载规则文件"实现上下文隔离，等效于子 Skill 而不增加入口复杂度。
8. **流程命令留痕**：每个流程命令（gen/retry/confirm/T/change/release/archive/resume 及脚本调用）实际执行后，向 `.docs/COMMAND-LOG.md` 追加一行（时间、命令、作用、结果），保证生成资料有迹可循。

## 命令分发表

自然语言等价意图按语义映射到下表命令（如"再细化一下产品范围" = `retry product`）。

| 命令 | 读取规则 | 执行内容 | 推进条件 |
|---|---|---|---|
| `create project <name>` | `core/engine-rules.md` | 建项目工作区（全部生成资料归拢 `.docs/`），生成 `SD-00-CONTEXT.md`、`SD-01-REQUIREMENT.md` 模板，初始化 CHANGELOG 与 COMMAND-LOG | 初始动作 |
| `gen <stage>` | `core/stages/<对应>.md` | 起草该阶段文档，AI 推断一律标 `[待确认]` | 上一阶段已 confirm |
| `retry <stage>` | `core/stages/<对应>.md` | 按用户反馈澄清，只改本次范围；完成后声明"可以 confirm <stage>" | 处于该阶段起草态 |
| `confirm <stage>` | `core/engine-rules.md` + 对应阶段规则 | 校验门 → 冻结本阶段 → 生成下游草案 | 无残留 `[待确认]` + 放行声明 |
| `T<n>` / `T<n>-T<m>` | `core/stages/s7-execution.md` | 逐任务实现 + Review 双写 | `SD-06-PLAN.md` 已 confirm |
| `change <描述>` | `core/change-rules.md` + `core/archive-rules.md` | 产出影响分析；触及已归档基线时按变更性质判别续期模式（新页面/新功能 → 完整周期续期；纯小修补 → 增量续期） | 任意阶段 |
| `release <version>` | `core/archive-rules.md` | 版本定论，生成版本快照，落盘后 commit `.docs/`（引擎回写第④步） | 阶段达到发布条件 |
| `archive <期次>` | `core/archive-rules.md` | 归档冻结，主文档留索引行，未走完的下游草案（SD-09/10）内容移入 `archive/<期次>/` 且顶层保留索引行残壳文件，落盘后 commit `.docs/`（引擎回写第④步） | 该期次任务全 `✅`/`⏸` 且已交付（SD-09/10 非前置） |
| `resume` | `core/engine-rules.md` | 读 CONTEXT 核对正式文档，向用户复述当前状态 | 任意时刻 |

归档后新一期需求：通过 `change` 产出影响分析，按变更性质判别续期模式——涉及**新页面/新功能**（含混合需求）统一走**完整周期续期**，在 `.docs/` 顶层新建一整套 SD 文档重走 `gen requirement → … → confirm test`（开发仍在同一项目 `code/` 上进行）；纯小修补走增量续期。续期前必须先做**续期初始化**：一次性回写主 CONTEXT（当前阶段重置 `SD-01 需求`、待确认项清空、版本态 `续期中`、工作模式与 `基线期次` 落位），续期是新一轮阶段态，确认门按新一轮判定；`gen` 时归档残壳按模板重建（见 `archive-rules.md`）。完整周期续期必须做溯源三层标注（文档级继承声明 / 条目级新增·改造基线编号 / CONTEXT 续期索引表），编号接续基线最大值；完成后 `release <新版本>` 并 `archive <新期次>` 平级归档入 `archive/`，不修改已归档快照。`resume` 发现版本态"已归档"时主动提示此入口。

`<stage>` 取值由 `core/stages/_registry.json` 的 `cmd` 字段定义，当前**全部 10 个阶段已启用**：`requirement`、`product`、`ui`、`tech`、`arch`、`plan`、`execution`、`test`、`deploy`、`ops`。若某阶段被标记 `enabled:false`，`resolve` 会提示"该阶段尚未启用，按六段协议补齐后再用"。

## 状态机

**阶段态**（记于 `SD-00-CONTEXT.md`）：收集 / 起草 / 澄清 / 规划 / 执行 / 测试 / 部署 / 运维 / 已交付。
**任务态**（记于 `SD-06-PLAN.md` 与 `SD-07-TASK.md`，双写一致）：`⬜` 未完成、`🔁` 返工中、`✅` Review 通过、`⏸` 已交付但暂不上线。
**版本态**（记于 `SD-00-CONTEXT.md` 的版本态字段，CHANGELOG / archive 留痕）：开发中 / 已定论 / 已归档 / 续期中。

**四道硬门**：
1. `SD-01` 残留 `[待确认]` → 禁止 `gen` 下游。
2. `retry` 未声明"可以 confirm <stage>" → 禁止 `confirm`。
3. 改码前未输出方案并获认可 → 禁止写代码；受影响任务未先置 `🔁` → 禁止改码。
4. 未自检 + 未写 Review 双写 → 禁止回写 `✅`。

## 阶段注册表与扩展

阶段以注册表驱动，见 `core/stages/_registry.json` 与 `scripts/stage_registry.py`。新增阶段 = 放一个 `core/stages/<id>-<slug>.md`（遵守六段协议）+ 一个 `templates/SD-<id>-*.md` + 注册表加一行，引擎无需改动。六段协议与扩展步骤见 `references/lifecycle-guide.md`。

## 资源

- `core/engine-rules.md`：阶段推进、确认门、回写顺序、状态符号、`create project`/`resume`/`confirm` 的通用流程。
- `core/stages/*.md`：各阶段规则（六段协议），仅在处理对应阶段时读取。
- `core/change-rules.md` / `core/archive-rules.md`：变更治理与归档续期。
- `templates/SD-*.md`：各阶段文档模板；`templates/COMMAND-LOG.md`：流程命令留痕模板（原则 8）；`templates/source-README.md`：`source/` 只读原始材料说明模板。
- `scripts/stage_registry.py` 可列可用阶段与进度。
- `scripts/validate_docs.py`：文档回写后运行，只校验结构不判断语义（PASS/WARN/FAIL，退出码 0/1/2）。调用：`python3 scripts/validate_docs.py <project_dir> <skill_root>`。
- `references/lifecycle-guide.md`：状态机图、六段协议、扩展新阶段指南。
