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
    return set(re.findall(r"\bT(\d+)\b", text or ""))


def cmd_next(reg, project_dir):
    if not os.path.isdir(project_dir):
        print(f"项目目录不存在：{project_dir}")
        return 2
    enabled = [s for s in reg["stages"] if s["enabled"] and s["order"] > 0]
    docs = os.path.join(project_dir, ".docs")
    if not os.path.isdir(docs):
        docs = project_dir  # 兼容旧布局
    plan_path = os.path.join(docs, "SD-06-PLAN.md")
    task_path = os.path.join(docs, "SD-07-TASK.md")
    plan_text = open(plan_path, encoding="utf-8").read() if os.path.exists(plan_path) else ""
    task_text = open(task_path, encoding="utf-8").read() if os.path.exists(task_path) else ""
    plan_ids = task_id_set(plan_text)
    task_ids = task_id_set(task_text)
    print("阶段进度（启用阶段）：")
    for s in enabled:
        doc = os.path.join(project_dir, s["template"])
        exists = os.path.exists(doc)
        print(f'  {s["id"]} {s["name"]:<8} 文档{"存在" if exists else "缺失"}')
    done = [n for n in sorted(plan_ids, key=int) if re.search(rf"\bT{n}\b[^\n]*✅", plan_text)]
    todo = sorted(plan_ids - set(done), key=int)
    print(f"任务：计划 {len(plan_ids)} 项，任务表 {len(task_ids)} 项，已Review {len(done)} 项，待办 {len(todo)} 项")
    if plan_ids != task_ids:
        print(f"  警告：编号不一致，仅计划={sorted(plan_ids-task_ids,key=int)} 仅任务表={sorted(task_ids-plan_ids,key=int)}")
    if todo:
        print(f"  下一步建议：T{todo[0]}")
    elif plan_ids:
        print("  全部任务已 Review，建议 release <version>")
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
