# Software Factory 使用手册

> 本文是 Skill 的使用说明，不是规则源。规则以 `SKILL.md` + `core/` 为准；本手册帮助你快速上手与日常查阅。

## 一、这是什么

`software-factory` 是一个管理软件交付全生命周期的 Skill：从需求 → 产品设计 → UI / 技术选型 / 技术方案 → 开发计划 → 编码执行 → 测试 → 部署 → 运维，以及版本定论、变更治理与归档续期。

核心节奏是 **沟通磨合 → 确认 → 放行下一阶段**：每个阶段由 AI 起草（推断项标 `[待确认]`），你反复纠偏（`retry`），显式确认（`confirm`）后才生成下游草案。AI 不会替你拍板，也不会跳过任何确认门。

## 二、开始使用

### 1. 安装位置

Skill 位于项目级 `.agents/skills/software-factory/`。加载本 Skill 后，直接用自然语言或命令与 AI 对话即可，无需手动读内部文件——AI 按命令分发表按需加载规则。

### 2. 创建项目

```
create project my-app
```

AI 会在指定根目录建工作区：

```
my-app/
├── SD-00-CONTEXT.md          # 跨会话导航摘要（交接枢纽）
├── SD-01-REQUIREMENT.md      # 需求基准
├── SD-02-PRODUCT.md          # 产品设计
├── SD-03-UI.md               # UI 设计
├── SD-04-TECH-SELECT.md      # 技术选型
├── SD-05-ARCHITECTURE.md     # 技术方案
├── SD-06-PLAN.md             # 开发计划
├── SD-07-TASK.md             # 任务执行
├── SD-08-TEST.md             # 测试
├── SD-09-DEPLOY.md           # 部署
├── SD-10-OPS.md              # 运维
├── SD-CHANGELOG.md           # 变更历史
├── source/                   # 只读原始材料
├── code/                     # 代码（仅 SD-07 阶段可写）
└── archive/<期次>/           # 归档快照
```

### 3. 一个典型项目的完整走法

```
create project my-app
  ↓
gen requirement        → AI 起草需求，推断项标 [待确认]，并列出 Q<n> 疑问清单
retry requirement      → 你逐条纠偏；澄清完成时 AI 声明"需求澄清完成，可以 confirm requirement"
confirm requirement    → 你确认后冻结需求基准，生成产品草案
  ↓
gen / retry / confirm product    → 功能清单 F<n>（可追溯到 R<n>）、范围冻结
  ↓
gen / retry / confirm ui         → 页面与交互方案 P<n>
gen / retry / confirm tech       → 技术选型 D<n>
gen / retry / confirm arch       → 技术方案
  ↓
gen / retry / confirm plan       → 里程碑 + 任务表 T<n>（验收标准引用 F<n>）
  ↓
T1                               → 执行任务 1（也可 T1-T3 批量）
    AI 先出方案块（文件/范围/思路/影响）→ 你认可 → 实现 → 自检 → Review 双写 → 回写 ✅
T2、T3 …                          → 逐任务推进
  ↓
release v1.0.0          → 版本定论，生成快照
archive 2026Q4          → 归档冻结（可选）
  ↓
—— 一期完成归档后，二期在同一项目继续 ——
change 夜景模式 + 改造园区建模    → 影响分析 → 判别走完整周期续期
                                     （描述自由填写，无需"二期需求："之类前缀；
                                       归档态下 AI 自动进入续期链）
gen / retry / confirm requirement → 二期需求基准（R21（改造R5）/ R22（新增），编号接续一期）
gen / retry / confirm …           → 重走产品/UI/…/测试，功能清单与任务表带溯源列
T21、T22 …                        → 在原 code/ 上继续开发，任务表"基线"列标注改造自一期哪个任务
  ↓
release v2.0.0          → 二期定论，形成 基线 → 续期 → 新基线 链
archive 2027Q1          → 二期平级归档入 archive/2027Q1/
```

**不需要某个阶段？** 引擎按注册表顺序校验"上一启用阶段必须已 confirm"，不能口头跳过。若项目确实没有 UI/运维等环节，先在 `_registry.json` 把对应阶段 `enabled` 置 `false`（裁剪），流水线会自动跳过；小型项目可只保留 `requirement / product / plan / execution` 四个启用阶段。

### 4. 用自然语言也行

命令表支持语义映射，不必逐字输入：

| 你说 | 等价命令 |
|---|---|
| "我要做一个记账小程序，先理一下需求" | `create project` / `gen requirement` |
| "再细化一下产品范围" | `retry product` |
| "没问题了，进入下一步" | `confirm <当前阶段>` |
| "开始做任务 2" | `T2` |
| "需求变了，要加导出功能" | `change 需求变更：新增导出` |

## 三、命令速查

| 命令 | 作用 | 前置条件 |
|---|---|---|
| `create project <name>` | 建工作区，生成模板 | 无 |
| `gen <stage>` | 起草该阶段文档 | 上一阶段已 confirm |
| `retry <stage>` | 按你的反馈澄清修改 | 处于起草态 |
| `confirm <stage>` | 校验门 → 冻结 → 生成下游草案 | 无残留 `[待确认]` + 放行声明 |
| `T<n>` / `T<n>-T<m>` | 执行任务（唯一写代码的入口） | SD-06 已 confirm |
| `change <描述>` | 变更：先影响分析，确认后才动 | 任意阶段 |
| `release <version>` | 版本定论 | 达到发布条件 |
| `archive <期次>` | 归档冻结（SD-09/10 非前置，未走完的下游草案内容移入 archive、顶层保留索引行残壳） | 该期次任务全 `✅`/`⏸` 且已交付 |
| `resume` | 新会话接续 | 任意时刻 |

`<stage>` 取值：`requirement` / `product` / `ui` / `tech` / `arch` / `plan` / `execution` / `test` / `deploy` / `ops`。

## 四、必须知道的规则

### 四道硬门（AI 会主动拦截你）

1. 上游残留 `[待确认]` → 禁止生成下游草案
2. `retry` 未出放行声明 → 禁止 `confirm`
3. 改码前没有你认可的方案 → 禁止写代码
4. 未自检 + Review 双写 → 禁止把任务标 `✅`

### 三套状态

- **阶段态**：收集 / 起草 / 澄清 / … / 已交付（记于 `SD-00-CONTEXT.md`）
- **任务态**：`⬜` 未完成 / `🔁` 返工中 / `✅` Review 通过 / `⏸` 暂不上线（PLAN 与 TASK 双写一致）
- **版本态**：开发中 / 已定论 / 已归档 / 续期中（记于 CHANGELOG）

### 回写顺序（每次实质变更）

正式文档（SD-x）→ `SD-CHANGELOG.md` 追加一行 → `SD-00-CONTEXT.md` 更新导航。

### 变更怎么办

- **开发中**：`change <描述>` → AI 出影响分析 → 你确认 → 受影响的 `✅` 任务先置 `🔁` → 只追加新编号（需求M 变更需求N），旧记录不删
- **已归档，开始新一期（如二期）**：`change <描述>`（描述自由填写，如"夜景模式 + 改造园区建模"，无需"二期需求："前缀——AI 依 CONTEXT 版本态=已归档自动进入续期链）→ AI 按变更性质判别续期模式 →
  - 涉及**新页面/新功能**（含"改造旧功能 + 新增页面"的混合需求）：统一走**完整周期续期**——在 `.docs/` 顶层新建一整套 SD 文档，重走 `gen requirement → … → confirm test`，开发仍在同一项目的 `code/` 上进行
  - **纯小修补**：走增量续期，把受影响的基线文档拷回顶层追加变更条目
- **二期溯源（全程有迹可循）**：编号接续一期最大值（R/F/T/C 不复用），逐条标注是改造还是新增——需求条目标 `R21（改造R5）`、产品功能清单加"溯源"列（`新增`/`改造F<n>`）、计划任务表加"基线"列；CONTEXT 的"续期索引"表汇总全貌。一期归档快照始终不动
- **二期做完**：`release v2.0.0` → `archive <二期>` 平级移入 `archive/<二期>/`，各期次在 `archive/` 下平级排列（`archive/一期/、archive/二期/…`），不嵌套
- **纯样式修正**可豁免 `change`（不改布局/字段/交互/类型、不触及共享文件）

## 五、跨会话使用（重要）

Skill 遵循"一阶段一会话"：上下文隔离靠**新会话 + 按需加载规则文件**，而不是把所有历史塞进一个会话。

- 阶段 `confirm` 落盘后，AI 会建议你开新会话；上下文过长时也会主动提示
- 新会话开场只需说 `resume`，AI 读 `SD-00-CONTEXT.md` 核对状态后向你复述当前进度，无需重复背景
- 所有需要跨会话延续的信息都落在 CONTEXT 里，不依赖聊天记录

## 六、脚本工具

```bash
# 校验文档结构（每次回写后建议运行；PASS/WARN/FAIL 对应退出码 0/1/2）
python3 scripts/validate_docs.py <项目目录> <skill根目录>

# 列出全部阶段与启用状态
python3 scripts/stage_registry.py <skill根目录> list

# 查询某阶段/命令对应的规则与模板
python3 scripts/stage_registry.py <skill根目录> resolve plan

# 查看项目进度与下一步建议
python3 scripts/stage_registry.py <skill根目录> next <项目目录>
```

脚本只校结构（文档齐全、编号一致、状态合法、Review 双写），不判断业务语义；`FAIL` 必须先修复再推进。

## 七、扩展与维护

- **加阶段**：在 `core/stages/` 放规则文件（遵守六段协议：定位/输入/输出/确认门/状态字段/上下游）+ `templates/` 放模板 + `_registry.json` 注册一行，引擎零改动。详见 `references/lifecycle-guide.md`
- **裁剪阶段**：注册表把 `enabled` 改为 `false`，流水线自动跳过
- **规则与说明的分层**：`SKILL.md` + `core/` 是唯一规则源；本 README、`DESIGN-DISCUSSION.md`、`changelog.md` 是说明与记录，冲突时以规则源为准
- **Skill 自身版本日志**：见 `changelog.md`（只追加不回改）

## 八、常见问题

- **AI 拒绝 confirm？** 通常是无放行声明或有残留 `[待确认]`，按提示先 `retry` 消除
- **T 编号对不上？** PLAN 与 TASK 必须双写一致，跑 `validate_docs.py` 看具体差异
- **想改已 `✅` 的任务？** 必须走 `change`，先置 `🔁` 再动
- **一期做完，二期怎么继续？** 新会话 `resume` 后说 `change <描述>`（描述自由填写，无需前缀）：涉及新页面/新功能走完整周期续期（顶层重建 SD 文档重走全流程，逐条标注改造/新增与基线编号）；纯小修补走增量续期。**续期初始化会重置阶段态**（当前阶段回到 SD-01 需求），二期与一期走同样的 gen/retry/confirm 门；一期归档快照始终不动，二期完成后平级归档
- **归档后又要改？** 走续期链，不要碰归档快照
- **更多细节**：状态机图与扩展指南见 `references/lifecycle-guide.md`；设计决策背景见仓库根的 `DESIGN-DISCUSSION.md`
