# 引擎通用规则（稳定层）

本文件定义不随具体阶段变化的流转机制。处理 `create project`、`confirm <stage>`、`resume` 及任何阶段切换时读取本文件。

## 项目工作区

`create project <name>` 时在用户指定根目录建。**全部生成资料归拢 `.docs/`，让项目根目录只留 `code/` 与 `.docs/`，有迹可循**：

```
<name>/
├── .docs/                    # 所有流程生成资料（文档有迹可循）
│   ├── SD-00-CONTEXT.md      # 跨会话导航摘要（交接枢纽）
│   ├── SD-01-REQUIREMENT.md
│   ├── SD-02-PRODUCT.md
│   ├── SD-03-UI.md
│   ├── SD-04-TECH-SELECT.md
│   ├── SD-05-ARCHITECTURE.md
│   ├── SD-06-PLAN.md
│   ├── SD-07-TASK.md
│   ├── SD-08-TEST.md
│   ├── SD-09-DEPLOY.md
│   ├── SD-10-OPS.md
│   ├── SD-CHANGELOG.md
│   ├── COMMAND-LOG.md        # 本项目流程命令留痕（逐命令追加）
│   ├── assets/ui/            # gen ui 生成的 SVG 线框评审物料（P<n>-<slug>.svg）
│   ├── assets/test/          # gen test 默认生成的测试快照证据（C<n>-result.png 等，--no-snapshot 可关闭）
│   └── archive/<期次>/       # release/archive 归档（文档类，各期次平级排列）
│       ├── <基期>/
│       └── <新期次>/         # 续期期次完成后归档，平级不嵌套
├── source/                   # 只读原始材料存放处（预建，含 README 说明用途）
│   └── README.md
└── code/                     # SD-07 执行阶段落地的代码（仅此阶段可写）
```

- `source/` **预建**并内置 `README.md` 说明文件（按模板 `source-README.md` 拷入），用途写明"用户提供的只读原始材料（需求原文、参考截图、旧版本文档等），流程文档只引用不改写"；无原始材料时目录保留说明文件即可。
- `.docs/COMMAND-LOG.md` 随 `create project` 按模板创建：每个流程命令执行后追加一行（时间、命令、作用、结果），只追加不回改——生成资料有迹可循。
- 各阶段文档在 `gen <stage>` 时按模板创建（注册表 `enabled` 的阶段才可 gen）。全部阶段当前已启用。
- 期次与续期：`.docs/` 顶层永远是**活跃期次**的 SD-xx 文档；每期完成后 `release <版本>` + `archive <期次>` 把顶层 SD 文档整体平级移入 `archive/<期次>/`，各期次平级排列、不嵌套。归档后开始新一期（续期）时直接在 `.docs/` 顶层新建 SD 文档，主 CONTEXT 的 `基线期次` 记为 `archive/<基期>/`，编号接续基线最大值；`SD-CHANGELOG.md`、`COMMAND-LOG.md`、主 CONTEXT 与 `assets/` 始终留在 `.docs/` 根，不随期次迁移。续期溯源标注见 `archive-rules.md`。
- 兼容：校验脚本对根目录直接放 SD 文档的旧布局同样识别（优先 `.docs/`）。

## 阶段推进流程

1. 解析用户意图 → 查 `core/stages/_registry.json` 得到 `stage` 的 `rule` 与 `template`；阶段文档读写 `.docs/` 顶层（活跃期次）。
2. 前置校验：上一启用阶段必须已 `confirm`（阶段态已越过该阶段）；否则拒绝并说明缺哪道门。
3. 读取 `core/stages/<rule>`，按其"六段协议"执行。
4. `gen`：从上游文档与用户对话提取内容，推断项一律写 `[待确认]`，不得编造用户未表达的事实。
5. `retry`：只修改用户本次指出的范围，追加澄清结论，不重写已确认内容；完成后输出固定声明"需求/产品/计划澄清完成，可以 confirm <stage>"。
6. `confirm`：按下述确认门校验；通过后冻结本阶段（移除 `[待确认]`、标记阶段态），生成下游阶段草案，并回写 CHANGELOG 与 CONTEXT。

## 确认门细则

- 门 1（`gen` 下游前）：扫描上游文档，若含未消除的 `[待确认]`（HTML 注释内除外），列出这些条目并停在原地。
- 门 2（`confirm` 前）：本阶段 `retry` 未输出放行声明，或用户未明确确认，则不得 confirm；历史已确认的需求不因后续变更自动回退。
- 门 3（改码前）：`T<n>` 前必须以方案块输出（文件 / 范围 / 思路 / 影响），获用户认可；若任务曾 `✅` 且被变更波及，先置 `🔁`。
- 门 4（回写 `✅` 前）：自检 + 在 `SD-06-PLAN.md` 写 `T<n> ✅ Review` 行 + 在 `SD-07-TASK.md` 写"Review 记录"小节，双写齐全。

## 回写顺序

任何实质变更按固定顺序落盘：① 改正式文档（SD-x）→ ② 追加 `SD-CHANGELOG.md` 一行 → ③ 更新 `SD-00-CONTEXT.md` 的阶段/当前任务/整体状态/下一步 → ④ 提交（见下）。禁止只改 CONTEXT 不改正式文档。

**第④步 · `.docs` 批量式提交**：项目根存在 git 仓库（`.git/` 存在）时——

- **触发时机**：`SD-06-PLAN.md` 全部任务达到终态（`✅`/`⏸`，无 `⬜`/`🔁`）且本轮 `validate_docs.py` 通过后，对 `.docs/` 做一次定稿提交：`git add .docs/ && git commit -m "docs: SD-00~10 全链路文档定稿（T1-T<n>）"`。
- **release / archive 落盘后**：版本快照与归档必须入库，追加一次 `git add .docs/ && git commit -m "docs: release <version> 快照"` 或 `"docs: archive <期次>"`（续期期次完成后的 release/archive 同样适用）。
- **中途不提交**：阶段性的 `.docs` 变更（gen/retry/confirm/change 产生）不做单独提交，统一攒到上述时机；s7 的任务级 `git add -A` 提交会顺带带上当时文档状态，属正常现象，`.docs` 定稿以本步为准。
- **提交动作记入 `.docs/COMMAND-LOG.md`**。项目无 git 仓库时跳过本步。

## 状态符号

- 任务态：`⬜` 未完成 / `🔁` 返工中 / `✅` Review 通过 / `⏸` 已交付但暂不上线。
- 阶段态：收集 / 起草 / 澄清 / 规划 / 执行 / 测试 / 部署 / 运维 / 已交付。
- 版本态：开发中 / 已定论 / 已归档 / 续期中。

## `resume` 恢复会话

1. 读 `SD-00-CONTEXT.md`。
2. 打开 CONTEXT 索引到的正式文档，核对状态字段与 CONTEXT 是否一致。
3. 向用户复述：当前阶段、当前任务、整体状态、待确认项、下一步；不一致处以正式文档为准并提示用户。
4. 版本态为"已归档"且用户想继续开发时，主动提示：可开始新一期——说 `change <新一期需求描述>` 走归档续期流程（见 `archive-rules.md`），并在同一项目 `code/` 上继续开发。

## 上下文与会话交接

`SD-00-CONTEXT.md` 是跨会话、跨阶段交接的**唯一枢纽**。规则：

1. **交接时机（建议开新会话）**：
   - 阶段 `confirm` 落盘并校验通过后，向用户提示："本阶段已确认，建议开启新会话；新会话中说 `resume` 即可接续。"
   - 会话上下文已经过长（多轮 `retry`、大量文件读写、连续多任务执行）时，主动提示开新会话，并在提示前**先把 CONTEXT 更新到最新状态**。
   - 用户进入新阶段（如需求做完进入测试视角的 SD-08）时，建议新会话承载新阶段的视角切换。
2. **交接前检查**：确认 CONTEXT 的"当前阶段 / 当前任务 / 整体状态 / 下一步"与正式文档一致；"下一步"必须写到"新会话可直接执行的命令"粒度（如 `gen product`）。
3. **交接原则**：所有需要跨会话延续的信息都落在 CONTEXT 的索引与待确认项里，不依赖聊天记录；CONTEXT 缺失或过期时以正式文档为准并补齐。
4. **新会话开场**：加载本 Skill 后用户说 `resume`，按上节"resume 恢复会话"流程接续，无需用户重复背景。

## 校验

每次正式文档回写后运行 `python3 scripts/validate_docs.py <project_dir> <skill_root>`；出现 FAIL 必须先修复结构再推进。
