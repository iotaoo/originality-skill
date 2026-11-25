# Software Factory Skill 自身版本日志

- [2026-11-25] v1.0 初始化：建立单入口 Skill + 引擎稳定层 + 阶段注册表 + 六段协议｜原因：按 base.idear.md 创建软件开发全流程 Skill，用户确认 D1-D4（单一大 Skill / 独立新建 / 最小闭环 / Markdown 链）｜影响范围：全新 Skill｜关联：DESIGN-DISCUSSION.md v1.0
- [2026-11-25] v1.0 最小闭环：实现引擎、SD-1/2/6/7 阶段规则与模板、CHANGELOG/CONTEXT、变更与归档续期规则、validate_docs.py 与 stage_registry.py｜原因：先跑通一条端到端链路验证范式｜影响范围：SD-3/4/5/8/9/10 预留为 enabled:false 样板位｜关联：批次 1-3
- [2026-11-25] v1.1 全量阶段：按六段协议补齐 SD-3 UI / SD-4 技术选型 / SD-5 技术方案 / SD-8 测试 / SD-9 部署 / SD-10 运维的规则与模板，注册表全部 enabled:true，SKILL.md/engine-rules 同步｜原因：验证扩展性——加阶段仅加文件+注册，引擎零改动｜影响范围：阶段从 4 个扩到 10 个，validate_docs 自动覆盖无需改｜关联：批次 4
- [2026-11-25] v1.2 编号对齐与会话交接：模板/文档编号改两位数对齐（SD-00~SD-10），全量引用同步；明确测试两层（SD-07 任务级开发自测 vs SD-08 测试人员视角的交付级纵览测试）；新增"一阶段一会话"交接机制——阶段 confirm 后建议开新会话、上下文过长主动提示、SD-00-CONTEXT 为跨会话交接唯一枢纽｜原因：用户反馈三点设计澄清｜影响范围：全部模板/规则文件编号引用、SKILL.md 原则 7、engine-rules 会话交接节、s7/s8 测试分层、CONTEXT 模板｜关联：用户评审意见
