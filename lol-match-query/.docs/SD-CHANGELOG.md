# SD-CHANGELOG（变更历史）

> 四段式，一行一条，只追加不覆盖。格式：`- [YYYY-MM-DD] 类型：内容｜原因｜影响范围｜关联文档与任务号`
> 实质变更立即记录；唯一豁免：不改布局/字段/交互/类型且不触及共享文件的纯样式修正。

## 变更记录
- [2026-11-25] 初始化：创建项目 lol-match-query（英雄联盟战绩查询）｜原因：用户新建项目，要求从需求到研发全自动执行｜影响范围：无｜关联：create project
- [2026-11-25] 需求确认：SD-01 需求基准冻结（R1~R6），拍板 Q1~Q3（mock 数据源、国服 5 大区、国服 8 段位、R2 默认 10 局、R4 每页 5 局）｜原因：全自动模式用户预授权，AI 代为澄清拍板｜影响范围：SD-01 及全部下游｜关联：gen/retry/confirm requirement
- [2026-11-25] 产品确认：SD-02 产品设计冻结（F1~F7 映射 R1~R6），范围冻结，无推断缺口｜原因：需求→产品映射确定｜影响范围：SD-02 及下游 UI/方案/计划｜关联：gen/confirm product
- [2026-11-25] UI 确认：SD-03 界面方案冻结（P1~P7，暗色海克斯主题，穿透面板一层嵌套规则）｜原因：产品→界面落定｜影响范围：SD-03 及下游方案/计划｜关联：gen/confirm ui
- [2026-11-25] 选型确认：SD-04 技术栈冻结（D1~D7：React 18+Vite 5+TS+Tailwind 3，自绘 SVG 雷达图，无路由/状态库，mock DataSource 抽象）｜原因：SD-01 约束映射｜影响范围：SD-04 及下游方案/计划/执行｜关联：gen/confirm tech
- [2026-11-25] 方案确认：SD-05 技术方案冻结（M1~M8 模块、A1~A4 数据源接口契约、seed 确定性数据模型、40 局/玩家历史、榜单 20 条/段位）｜原因：选型→实施方案落定｜影响范围：SD-05 及 SD-06/07 全部任务｜关联：gen/confirm arch
- [2026-11-25] 计划确认：SD-06 计划冻结（T1~T8 覆盖 F1~F7，四里程碑），生成 SD-07 草案双写；SD-07 各任务方案块留痕（门 3 由用户预授权代为确认）｜原因：方案→任务拆解｜影响范围：SD-06/SD-07｜关联：gen/confirm plan
- [2026-11-25] 执行完成：T1~T8 全部 ✅（门 4 自检 + Review 双写完成）；开发期修复 BUG1（KDA 不一致，T2 自返工 🔁→✅）与 BUG2（favicon 404，T1）｜原因：任务实现与自测｜影响范围：code/ 全部、SD-06/07｜关联：T1-T8
- [2026-11-25] 测试确认：SD-08 纵览测试 C1~C14 全通过、缺陷清零，放行部署｜原因：交付级验收｜影响范围：SD-08｜关联：gen/confirm test
- [2026-11-25] 部署记录：DEP1 v0.1.0 本地 preview 发布（HTTP 200）；DEP2 线上托管 ⏸ 待用户决定｜原因：产物交付｜影响范围：SD-09｜关联：gen/confirm deploy
- [2026-11-25] 运维确认：SD-10 O1~O3 监控/SLO/响应流程定稿，INC1 已关闭｜原因：上线保障｜影响范围：SD-10｜关联：gen/confirm ops
- [2026-11-25] 变更（change）：接入 Riot 国际服真实 API（用户提供了开发者密钥并确认"修改世界服务器的查询"）｜原因：用户提供 Riot key，授权切真实数据；国服不在 Riot 公共 API 覆盖范围｜影响范围：SD-01 追加 R7、SD-02 追加 F8、SD-04 追加 D8、SD-05 追加 A5、SD-06/07 追加 T9；T3/T4/T5 受波及置 🔁 重开；密钥经环境变量注入 Vite 代理（不进 bundle），无密钥自动降级 mock；实测能力边界：apex 榜单与玩家段位对开发者密钥 403，榜单限钢铁~钻石｜关联：change 真实数据接入
- [2026-11-25] 变更执行完成：T9 ✅，T3/T4/T5 返工后回 ✅；Faker（Hide on bush#KR1）真实数据全链路实测通过（概览/对局/雷达/穿透翻页/apex 空态/429 提示）；修复 BUG3（fetch 超时）、BUG4（穿透 puuid 直连）、BUG5（对局错误提示）；终态 tsc+build 通过（gzip JS 54.56 kB）；SD-08 追加 C15~C20 全通过、缺陷清零，放行；DEP3 本地真实模式发布｜原因：change 实施与验证｜影响范围：SD-06/07/08/09、code/ 全部｜关联：change 真实数据接入
- [2026-11-25] 缺陷修复：vite.config.ts IDE 类型报错 5 处（用户反馈）——tsconfig.node.json 补 target/lib ES2022 + types:["node"]，安装 @types/node；headers 三元联合类型与 ProxyOptions 不兼容改为条件展开。终态 lint 0、双 tsc 通过、build 通过｜原因：用户报告类型错误｜影响范围：code/tsconfig.node.json、code/vite.config.ts、package.json（@types/node devDep）｜关联：BUG6
