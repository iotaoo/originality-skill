# Software Factory Skill 自身版本日志

- [2026-11-25] v1.0 初始化：建立单入口 Skill + 引擎稳定层 + 阶段注册表 + 六段协议｜原因：按 base.idear.md 创建软件开发全流程 Skill，用户确认 D1-D4（单一大 Skill / 独立新建 / 最小闭环 / Markdown 链）｜影响范围：全新 Skill｜关联：DESIGN-DISCUSSION.md v1.0
- [2026-11-25] v1.0 最小闭环：实现引擎、SD-01/02/06/07 阶段规则与模板、CHANGELOG/CONTEXT、变更与归档续期规则、validate_docs.py 与 stage_registry.py｜原因：先跑通一条端到端链路验证范式｜影响范围：SD-03/04/05/08/09/10 预留为 enabled:false 样板位｜关联：批次 1-3
- [2026-11-25] v1.1 全量阶段：按六段协议补齐 SD-03 UI / SD-04 技术选型 / SD-05 技术方案 / SD-08 测试 / SD-09 部署 / SD-10 运维的规则与模板，注册表全部 enabled:true，SKILL.md/engine-rules 同步｜原因：验证扩展性——加阶段仅加文件+注册，引擎零改动｜影响范围：阶段从 4 个扩到 10 个，validate_docs 自动覆盖无需改｜关联：批次 4
- [2026-11-25] v1.2 编号对齐与会话交接：模板/文档编号改两位数对齐（SD-00~SD-10），全量引用同步；明确测试两层（SD-07 任务级开发自测 vs SD-08 测试人员视角的交付级纵览测试）；新增"一阶段一会话"交接机制——阶段 confirm 后建议开新会话、上下文过长主动提示、SD-00-CONTEXT 为跨会话交接唯一枢纽｜原因：用户反馈三点设计澄清｜影响范围：全部模板/规则文件编号引用、SKILL.md 原则 7、engine-rules 会话交接节、s7/s8 测试分层、CONTEXT 模板｜关联：用户评审意见
- [2026-11-25] v1.2.1 审核修复：①SD-06/SD-07 模板示例行改 T<n> 占位，空模板不再被 next/validate 当真实编号；②validate_docs 状态校验重写（原恒真死代码），状态行严格校验 + 非法符号黑名单（拦 ❌ 等）；③[待确认] 校验按 CONTEXT"当前阶段"扩展到所有已确认阶段，未确认阶段不误报；④标题/引用/注册表 id 单数字全量补零与文件名对齐；⑤注册表 note 更新为全启用态与裁剪说明｜原因：审核窗口 5 项意见｜影响范围：SD-06/07 模板、validate_docs.py、_registry.json、全部标题引用、设计文档｜关联：审核意见
- [2026-11-25] v1.2.1 审核收尾：注册表 version 同步升为 1.2.1｜原因：审核遗留——changelog 已记 v1.2.1 而注册表仍为 1.2，两处版本号不一致｜影响范围：_registry.json｜关联：审核意见
- [2026-11-25] 原则澄清：v1.2 全局编号补零时曾回改 changelog 历史条目（v1.0/v1.1 中的旧文件名），审核认定属存量对齐式改写、可接受；自本条起 changelog 历史条目只追加不回改｜原因：审核遗留提示｜影响范围：无（流程原则）｜关联：审核意见
- [2026-11-25] v1.3 工作区归拢 .docs/：项目全部生成资料（SD-00~SD-10、CHANGELOG、COMMAND-LOG、archive/）归拢至 .docs/ 目录，项目根仅留 code/ 与 .docs/；source/ 改为按需创建（用户有只读原始材料时才建）；validate_docs.py 与 stage_registry.py 适配 .docs/ 并兼容旧布局｜原因：试跑用户反馈——文档散落根目录不清晰、source/ 用途困惑｜影响范围：engine-rules 工作区结构、两脚本路径、未来 create project 布局｜关联：试跑反馈
- [2026-11-25] v1.3 补充：COMMAND-LOG 纳入引擎正式约定——SKILL.md 新增核心原则 8（流程命令留痕），create project 行同步；engine-rules 明确随 create project 创建并逐命令追加；新增 templates/COMMAND-LOG.md 模板｜原因：用户要求"每个环节用的命令记录到项目中"并再次测试｜影响范围：SKILL.md、engine-rules、新增模板｜关联：试跑反馈
- [2026-11-25] v1.3 补充：source/ 改回预建并内置 README 说明文件（templates/source-README.md，create project 拷入 source/README.md），说明目录用途与只读规则；推翻本版本早前"不预建"决策｜原因：用户反馈——预建可以，但要有说明文件避免"创建了不知道是什么"｜影响范围：engine-rules 工作区结构、新增模板｜关联：试跑反馈
