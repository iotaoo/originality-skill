#!/usr/bin/env python3
"""校验项目文档结构一致性（只校结构，不判断业务语义）。

用法：python3 validate_docs.py <project_dir> <skill_root>
退出码：0=PASS 1=WARN 2=FAIL
"""
import json
import os
import re
import sys

WARNINGS = []
ERRORS = []

VALID_STATES = ("⬜", "🔁", "✅", "⏸")
ILLEGAL_STATE_MARKS = ("❌", "🚫", "❎", "⭕", "✔", "☑", "✖", "🟢", "🟡", "🔴")


def read(path):
    if not os.path.exists(path):
        return None
    with open(path, encoding="utf-8") as f:
        return f.read()


def doc_dir(project):
    """生成资料目录：优先 .docs/，兼容旧布局（项目根）。"""
    d = os.path.join(project, ".docs")
    return d if os.path.isdir(d) else project


def active_docs(main_docs):
    """活跃阶段文档根：v1.6 起 SD 文档固定在 .docs/ 顶层（活跃期次）；此处仅兼容存量项目 CONTEXT 中
    遗留的 当前文档根 字段，缺省为 .docs/ 根。"""
    ctx = read(os.path.join(main_docs, "SD-00-CONTEXT.md"))
    if ctx:
        m = re.search(r"^-\s*当前文档根：\s*(\S+)", ctx, re.M)
        if m:
            rel = m.group(1).strip()
            if rel not in ("", ".", "./"):
                candidate = os.path.normpath(os.path.join(main_docs, rel))
                if os.path.isdir(candidate):
                    return candidate
    return main_docs


def strip_comments(text):
    return re.sub(r"<!--.*?-->", "", text, flags=re.S)


def plan_ids(text):
    """PLAN 任务编号：只取任务表首列 `| T<n> |`；里程碑行、基线列、归档索引行均不计入。"""
    return set(re.findall(r"(?m)^\s*\|\s*T(\d+)\s*\|", text or ""))


def task_ids(text):
    """TASK 任务编号：取 `## T<n>` 标题、表格首列、行首 `- T<n>：` 条目；正文引用（影响=T4~T7 等）不计入。"""
    t = text or ""
    ids = set(re.findall(r"(?m)^#{1,6}\s*T(\d+)\b", t))
    ids |= set(re.findall(r"(?m)^\s*\|\s*T(\d+)\s*\|", t))
    ids |= set(re.findall(r"(?m)^\s*[-*]\s*T(\d+)\s*[:：]", t))
    return ids


def table_column(text, header_key):
    """返回 [(行原文, 表头列单元格值)]：定位含 header_key 的表头列，取后续表格行该列内容；无该表头返回 []。"""
    rows = []
    col = None
    for line in (text or "").splitlines():
        s = line.strip()
        if not (s.startswith("|") and s.endswith("|")):
            continue
        cells = [c.strip() for c in s.strip("|").split("|")]
        if col is None:
            for i, c in enumerate(cells):
                if header_key in c:
                    col = i
                    break
            continue  # 表头行本身不作为数据行
        rows.append((line, cells[col] if col is not None and col < len(cells) else ""))
    return rows if col is not None else []


def main():
    if len(sys.argv) < 3:
        print("用法：python3 validate_docs.py <project_dir> <skill_root>")
        return 2
    project, skill_root = sys.argv[1], sys.argv[2]
    main_docs = doc_dir(project)
    docs = active_docs(main_docs)

    reg_path = os.path.join(skill_root, "core", "stages", "_registry.json")
    with open(reg_path, encoding="utf-8") as f:
        reg = json.load(f)
    enabled = [s for s in reg["stages"] if s["enabled"]]

    # 1. 启用阶段文档齐全（SD-00 主 CONTEXT 始终在 .docs/ 根；增量续期豁免——顶层仅要求受影响文档存在）
    ctx_text = read(os.path.join(main_docs, "SD-00-CONTEXT.md"))
    incremental = bool(ctx_text) and bool(re.search(r"本次工作模式：[^\n]*增量", ctx_text))
    for s in enabled:
        base = main_docs if s["id"] == "SD-00" else docs
        if read(os.path.join(base, s["template"])) is None and not (incremental and s["id"] != "SD-00"):
            ERRORS.append(f'缺少启用阶段文档：{s["template"]}')

    # 2. CHANGELOG 存在且四段式
    log = read(os.path.join(main_docs, "SD-CHANGELOG.md"))
    if log is None:
        ERRORS.append("缺少 SD-CHANGELOG.md")
    else:
        for line in log.splitlines():
            if re.match(r"^[-*]\s", line) and "｜" in line and "：" not in line:
                ERRORS.append(f"CHANGELOG 行缺少四段式分隔：{line[:40]}")

    # 3. CONTEXT 六字段
    ctx = read(os.path.join(main_docs, "SD-00-CONTEXT.md"))
    if ctx is None:
        ERRORS.append("缺少 SD-00-CONTEXT.md")
    else:
        for field in ["最后核对时间", "本次工作模式", "当前阶段", "当前任务", "整体状态", "下一步"]:
            if field not in ctx:
                ERRORS.append(f"CONTEXT 缺少字段：{field}")

    # 4. 已确认阶段不得残留 [待确认]（依据 CONTEXT 当前阶段判定；解析不到时保守只查 SD-01）
    confirmed_order = None
    if ctx:
        m = re.search(r"当前阶段：\s*<?\s*SD-(\d{2})", ctx)
        if m:
            confirmed_order = int(m.group(1))
    for s in enabled:
        if s["order"] < 1:
            continue
        if confirmed_order is not None and s["order"] >= confirmed_order:
            continue  # 未到达 confirm 的阶段允许 [待确认]
        doc = read(os.path.join(docs, s["template"]))
        if doc and "[待确认]" in strip_comments(doc):
            ERRORS.append(f'{s["template"]} 仍有未消除的 [待确认]（阶段应已确认）')

    # 5. PLAN 与 TASK 编号一致、状态合法（编号只取任务表首列 / TASK 标题行，基线列等引用不计入）
    plan = read(os.path.join(docs, "SD-06-PLAN.md")) or ""
    task = read(os.path.join(docs, "SD-07-TASK.md")) or ""
    plan_ids_set, task_ids_set = plan_ids(plan), task_ids(task)
    archive_dir = os.path.join(main_docs, "archive")
    all_archived = os.path.isdir(archive_dir) and bool(os.listdir(archive_dir))
    if all_archived and not plan_ids_set and not task_ids_set:
        pass  # 全部归档：PLAN/TASK 可无任务行
    elif plan_ids_set != task_ids_set:
        ERRORS.append(f"PLAN/TASK 编号不一致：仅PLAN={sorted(plan_ids_set-task_ids_set)} 仅TASK={sorted(task_ids_set-plan_ids_set)}")
    # 5b. 任务状态合法性：状态行取值必须在合法集合；任务行禁止出现已知非法符号
    for line in task.splitlines():
        stripped = line.strip()
        m = re.search(r"状态：\s*(\S+)", stripped)
        if m and m.group(1) not in VALID_STATES:
            ERRORS.append(f"任务状态非法（状态行应为 ⬜/🔁/✅/⏸）：{stripped[:40]}")
        if re.search(r"\bT\d+\b", stripped) and any(mark in stripped for mark in ILLEGAL_STATE_MARKS):
            ERRORS.append(f"任务行使用了非法状态符号：{stripped[:40]}")
    for line in plan.splitlines():
        stripped = line.strip()
        if re.match(r"\|\s*T\d+\s*\|", stripped):
            if not any(s in stripped for s in VALID_STATES):
                ERRORS.append(f"PLAN 任务行缺少合法状态（⬜/🔁/✅/⏸）：{stripped[:40]}")
            if any(mark in stripped for mark in ILLEGAL_STATE_MARKS):
                ERRORS.append(f"PLAN 任务行使用了非法状态符号：{stripped[:40]}")

    # 6. ✅ 任务必须有 Review 双写（✅ 状态按任务表行判定；Review 行兼容表格行与列表项 `- T<n> ✅ Review：…`）
    for n in sorted(plan_ids_set, key=int):
        if re.search(rf"(?m)^\s*\|\s*T{n}\s*\|[^\n]*✅", plan):
            if not re.search(rf"\bT{n}\b\s*✅\s*Review", plan):
                WARNINGS.append(f"PLAN 缺少 T{n} ✅ Review 记录行")
            if not re.search(rf"T{n}.*?(Review 记录)", task, flags=re.S):
                WARNINGS.append(f"TASK 缺少 T{n} Review 记录小节")

    # 7. 续期期次溯源标注（基线期次非"无"时；按表头列解析，不靠全文关键词；WARN 级。
    #    覆盖范围：SD-02 功能行溯源列、PLAN 任务行基线列；SD-01 条目标注与文档级继承声明暂为渐进覆盖，不做结构校验）
    baseline = None
    if ctx:
        m = re.search(r"^-\s*基线期次：\s*(\S+)", ctx, re.M)
        if m:
            baseline = m.group(1).strip()
    if baseline and baseline not in ("无", "无（首期）", "-"):
        prod = read(os.path.join(docs, "SD-02-PRODUCT.md")) or ""
        trace_rows = table_column(prod, "溯源")
        if not trace_rows and re.search(r"(?m)^\s*\|\s*F\d+", prod):
            WARNINGS.append("续期期次 SD-02 功能清单缺少「溯源」列（新增 / 改造F<n>）")
        for line, cell in trace_rows:
            if not re.match(r"\|\s*F\d+", line.strip()):
                continue
            if not (re.fullmatch(r"新增", cell) or re.fullmatch(r"改造F\d+", cell)):
                WARNINGS.append(f"续期期次 SD-02 功能行溯源列应为 新增/改造F<n>：{cell or '空'}｜{line.strip()[:40]}")
        base_rows = table_column(plan, "基线")
        if not base_rows and re.search(r"(?m)^\s*\|\s*T\d+\s*\|", plan):
            WARNINGS.append("续期期次 PLAN 任务表缺少「基线」列（改造类填基线 T<n>，新增填 —）")
        for line, cell in base_rows:
            if not re.match(r"\|\s*T\d+\s*\|", line.strip()):
                continue
            if not (re.fullmatch(r"T\d+", cell) or re.fullmatch(r"—+", cell)):
                WARNINGS.append(f"续期期次 PLAN 任务行基线列应为 基线T<n>/—：{cell or '空'}｜{line.strip()[:40]}")

    for w in WARNINGS:
        print(f"WARN: {w}")
    for e in ERRORS:
        print(f"FAIL: {e}")
    if ERRORS:
        print(f"结果：FAIL（{len(ERRORS)} 错误，{len(WARNINGS)} 警告）")
        return 2
    if WARNINGS:
        print(f"结果：WARN（{len(WARNINGS)} 警告）")
        return 1
    print("结果：PASS")
    return 0


if __name__ == "__main__":
    sys.exit(main())
