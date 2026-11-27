#!/usr/bin/env python3
"""阶段注册表工具：列出阶段、查询规则/模板、展示进度。

用法：
  python3 stage_registry.py <skill_root> list
  python3 stage_registry.py <skill_root> resolve <cmd|SD-id>
  python3 stage_registry.py <skill_root> next <project_dir>
"""
import json
import os
import re
import sys

VALID_TASK_STATES = {"⬜", "🔁", "✅", "⏸"}


def load_registry(skill_root):
    path = os.path.join(skill_root, "core", "stages", "_registry.json")
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def active_docs(main_docs):
    """活跃阶段文档根：v1.6 起 SD 文档固定在 .docs/ 顶层（活跃期次）；此处仅兼容存量项目 CONTEXT 中
    遗留的 当前文档根 字段，缺省为 .docs/ 根。"""
    ctx_path = os.path.join(main_docs, "SD-00-CONTEXT.md")
    if os.path.exists(ctx_path):
        with open(ctx_path, encoding="utf-8") as f:
            ctx = f.read()
        m = re.search(r"^-\s*当前文档根：\s*(\S+)", ctx, re.M)
        if m:
            rel = m.group(1).strip()
            if rel not in ("", ".", "./"):
                candidate = os.path.normpath(os.path.join(main_docs, rel))
                if os.path.isdir(candidate):
                    return candidate
    return main_docs


def cmd_list(reg):
    print("id      阶段        命令          启用  规则文件")
    for s in reg["stages"]:
        print(f'{s["id"]:<8}{s["name"]:<12}{str(s["cmd"]):<14}{"是" if s["enabled"] else "否":<5}{s["rule"] or "-"}')


def cmd_resolve(reg, key):
    for s in reg["stages"]:
        if key in (s["id"], s["cmd"]) and key:
            if not s["enabled"]:
                print(f'阶段 {key} 尚未启用（enabled:false），请按六段协议补齐规则、模板并注册后再用。')
                return 2
            print(json.dumps({
                "id": s["id"], "name": s["name"], "cmd": s["cmd"],
                "rule": os.path.join("core", "stages", s["rule"]) if s["rule"] else None,
                "template": os.path.join("templates", s["template"]),
            }, ensure_ascii=False))
            return 0
    print(f"未找到阶段或命令：{key}")
    return 2


def task_id_set(text):
    """TASK 任务编号：取 `## T<n>` 标题、表格首列、行首 `- T<n>：` 条目；正文引用（影响=T4~T7 等）不计入。"""
    t = text or ""
    ids = set(re.findall(r"(?m)^#{1,6}\s*T(\d+)\b", t))
    ids |= set(re.findall(r"(?m)^\s*\|\s*T(\d+)\s*\|", t))
    ids |= set(re.findall(r"(?m)^\s*[-*]\s*T(\d+)\s*[:：]", t))
    return ids


def plan_id_set(text):
    """PLAN 任务编号：只取任务表首列 `| T<n> |`；里程碑行、基线列、归档索引行均不计入。"""
    return set(re.findall(r"(?m)^\s*\|\s*T(\d+)\s*\|", text or ""))


def cmd_next(reg, project_dir):
    if not os.path.isdir(project_dir):
        print(f"项目目录不存在：{project_dir}")
        return 2
    enabled = [s for s in reg["stages"] if s["enabled"] and s["order"] > 0]
    main_docs = os.path.join(project_dir, ".docs")
    if not os.path.isdir(main_docs):
        main_docs = project_dir  # 兼容旧布局
    docs = active_docs(main_docs)
    baseline = None
    ctx_path = os.path.join(main_docs, "SD-00-CONTEXT.md")
    if os.path.exists(ctx_path):
        with open(ctx_path, encoding="utf-8") as f:
            m = re.search(r"^-\s*基线期次：\s*(\S+)", f.read(), re.M)
        if m:
            baseline = m.group(1).strip()
    print(f"文档目录：{os.path.relpath(docs, project_dir)}　基线期次：{baseline or '无（首期）'}")
    plan_path = os.path.join(docs, "SD-06-PLAN.md")
    task_path = os.path.join(docs, "SD-07-TASK.md")
    plan_text = open(plan_path, encoding="utf-8").read() if os.path.exists(plan_path) else ""
    task_text = open(task_path, encoding="utf-8").read() if os.path.exists(task_path) else ""
    plan_ids = plan_id_set(plan_text)
    task_ids = task_id_set(task_text)
    print("阶段进度（启用阶段）：")
    for s in enabled:
        doc = os.path.join(docs, s["template"])
        exists = os.path.exists(doc)
        print(f'  {s["id"]} {s["name"]:<8} 文档{"存在" if exists else "缺失"}')
    archived = os.path.isdir(os.path.join(main_docs, "archive")) and bool(os.listdir(os.path.join(main_docs, "archive")))
    # in_renewal 需同时满足：基线期次非"无" 且 CONTEXT 版本态=续期中——续期完成归档后版本态已置"已归档"，
    # 基线期次虽指向旧期次也不得再提示"续期起草中"（v2→v3 接缝）
    vm = None
    if os.path.exists(ctx_path):
        with open(ctx_path, encoding="utf-8") as f:
            vm = re.search(r"^-\s*版本态：\s*(\S+)", f.read(), re.M)
    baseline_set = bool(baseline) and baseline not in ("无", "无（首期）", "-")
    renewal_state = bool(vm) and "续期中" in vm.group(1)
    vm_missing = baseline_set and vm is None  # 缺版本态字段：判别不可靠，给中性提示而非归档/续期结论
    in_renewal = baseline_set and renewal_state
    if archived and not plan_ids and not task_ids:
        if in_renewal:
            print("  续期起草中：下一步 gen requirement 起草新一期需求（澄清后 confirm requirement；见 core/archive-rules.md）")
        elif vm_missing:
            print('  检测到基线期次但 CONTEXT 缺少「版本态」字段，无法判别续期中/已归档；请按 CONTEXT 模板补齐版本态（开发中/已定论/已归档/续期中）后重试')
        else:
            print("  项目已归档。开始新一期（续期）：change <新一期需求描述>，走归档续期流程（见 core/archive-rules.md）")
        return 0
    done = [n for n in sorted(plan_ids, key=int) if re.search(rf"(?m)^\s*\|\s*T{n}\s*\|[^\n]*✅", plan_text)]
    todo = sorted(plan_ids - set(done), key=int)
    print(f"任务：计划 {len(plan_ids)} 项，任务表 {len(task_ids)} 项，已Review {len(done)} 项，待办 {len(todo)} 项")
    if plan_ids != task_ids:
        print(f"  警告：编号不一致，仅计划={sorted(plan_ids-task_ids,key=int)} 仅任务表={sorted(task_ids-plan_ids,key=int)}")
    if todo:
        print(f"  下一步建议：T{todo[0]}")
    elif plan_ids:
        print("  全部任务已 Review，建议 release <version>")
    else:
        if in_renewal:
            print("  续期起草中：下一步 gen requirement 起草新一期需求（澄清后 confirm requirement；见 core/archive-rules.md）")
        elif vm_missing:
            print('  检测到基线期次但 CONTEXT 缺少「版本态」字段，无法判别续期中/已归档；请按 CONTEXT 模板补齐版本态（开发中/已定论/已归档/续期中）后重试')
        elif archived:
            print('  项目已归档。开始新一期（续期）：change <新一期需求描述>，走归档续期流程（见 core/archive-rules.md）')
        else:
            print("  尚未生成任务，先确认 SD-06-PLAN")
    return 0


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        return 2
    skill_root, action = sys.argv[1], sys.argv[2]
    reg = load_registry(skill_root)
    if action == "list":
        return cmd_list(reg)
    if action == "resolve" and len(sys.argv) >= 4:
        return cmd_resolve(reg, sys.argv[3])
    if action == "next" and len(sys.argv) >= 4:
        return cmd_next(reg, sys.argv[3])
    print(f"未知操作或参数不足：{action}")
    print(__doc__)
    return 2


if __name__ == "__main__":
    sys.exit(main())
