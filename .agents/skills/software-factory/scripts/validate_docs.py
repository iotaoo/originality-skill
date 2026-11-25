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


def strip_comments(text):
    return re.sub(r"<!--.*?-->", "", text, flags=re.S)


def task_ids(text):
    return set(re.findall(r"\bT(\d+)\b", text or ""))


def main():
    if len(sys.argv) < 3:
        print("用法：python3 validate_docs.py <project_dir> <skill_root>")
        return 2
    project, skill_root = sys.argv[1], sys.argv[2]
    docs = doc_dir(project)

    reg_path = os.path.join(skill_root, "core", "stages", "_registry.json")
    with open(reg_path, encoding="utf-8") as f:
        reg = json.load(f)
    enabled = [s for s in reg["stages"] if s["enabled"]]

    # 1. 启用阶段文档齐全
    for s in enabled:
        if read(os.path.join(docs, s["template"])) is None:
            ERRORS.append(f'缺少启用阶段文档：{s["template"]}')

    # 2. CHANGELOG 存在且四段式
    log = read(os.path.join(docs, "SD-CHANGELOG.md"))
    if log is None:
        ERRORS.append("缺少 SD-CHANGELOG.md")
    else:
        for line in log.splitlines():
            if re.match(r"^[-*]\s", line) and "｜" in line and "：" not in line:
                ERRORS.append(f"CHANGELOG 行缺少四段式分隔：{line[:40]}")

    # 3. CONTEXT 六字段
    ctx = read(os.path.join(docs, "SD-00-CONTEXT.md"))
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

    # 5. PLAN 与 TASK 编号一致、状态合法
    plan = read(os.path.join(docs, "SD-06-PLAN.md")) or ""
    task = read(os.path.join(docs, "SD-07-TASK.md")) or ""
    plan_ids, task_ids_set = task_ids(plan), task_ids(task)
    archive_dir = os.path.join(docs, "archive")
    all_archived = os.path.isdir(archive_dir) and bool(os.listdir(archive_dir))
    if all_archived and not plan_ids and not task_ids_set:
        pass  # 全部归档：PLAN/TASK 可无任务行
    elif plan_ids != task_ids_set:
        ERRORS.append(f"PLAN/TASK 编号不一致：仅PLAN={sorted(plan_ids-task_ids_set)} 仅TASK={sorted(task_ids_set-plan_ids)}")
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

    # 6. ✅ 任务必须有 Review 双写
    for n in sorted(plan_ids, key=int):
        if re.search(rf"\bT{n}\b[^\n]*✅", plan):
            if not re.search(rf"T{n}[^\n]*✅\s*Review", plan):
                WARNINGS.append(f"PLAN 缺少 T{n} ✅ Review 记录行")
            if not re.search(rf"T{n}.*?(Review 记录)", task, flags=re.S):
                WARNINGS.append(f"TASK 缺少 T{n} Review 记录小节")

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
