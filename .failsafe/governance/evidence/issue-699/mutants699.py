"""#699 mutation check for the source-binding guard (plan-699, mutants M1-M18).

Copies tools/governance/ into a temporary directory without any __pycache__,
applies one textual mutant at a time (each original text must occur exactly
once), runs both test modules there in a child started as
[sys.executable, "-X", "pycache_prefix=<fresh empty dir>", "-m", "unittest", ...]
with its own fresh prefix (LD16), and records killed or survived plus whether
the plan's named killer test is among the failures. An unmutated control run
must pass first. The repository copy is never edited. Prints no absolute path.

Run from the repository root (LD16):
    python -X pycache_prefix="$(mktemp -d)" .failsafe/governance/evidence/issue-699/mutants699.py
"""
from __future__ import annotations

import os
import re
import shutil
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

SOURCE = Path("tools/governance")
EMIT, BIND = "ssdf_governance_emit.py", "ssdf_source_binding.py"
HEAD_LINE = "    _binding.check_head(run, repo_root, args.expect_head)\n"
PENDING_LINE = "    pending = _binding.pending_paths(run, repo_root)\n"
STATE_LINE = "    _binding.check_state(pending, _binding.flagged_paths(run, repo_root), prefixes)\n"
LOAD_OLD = ('    source = Path(__file__).with_name("ssdf_source_binding.py").read_bytes().decode("utf-8")\n'
            '    return _exec_source("failsafe_ssdf_source_binding", source)\n')
LOAD_NEW = ('    spec = importlib.util.spec_from_file_location("failsafe_ssdf_source_binding",\n'
            '                                                  Path(__file__).with_name("ssdf_source_binding.py"))\n'
            '    module = importlib.util.module_from_spec(spec)\n'
            '    spec.loader.exec_module(module)\n'
            '    return module\n')
RENAME_PARSE = ("    paths, index = [], 0\n    while index < len(records):\n"
                "        paths.append(records[index][3:])\n"
                "        index += 2 if records[index][0] in \"RC\" else 1\n    return paths\n")
MUTANTS = {
    "M1": ([(EMIT, HEAD_LINE, "")], ["test_head_pin"]),
    "M2": ([(BIND, "if result.returncode != 0 or head != expected:", "if result.returncode != 0:")],
           ["test_head_pin"]),
    "M3": ([(EMIT, STATE_LINE, "")],
           ["test_untracked_source", "test_staged_source", "test_modified_tracked_source"]),
    "M4": ([(BIND, '"--untracked-files=all"', '"--untracked-files=no"')], ["test_untracked_source"]),
    "M5": ([(BIND, "path.startswith(prefixes)", 'path.startswith(prefixes + ("docs/",))')],
           ["test_near_miss_paths_are_refused"]),
    "M6": ([(BIND, 'f".failsafe/governance/evidence/issue-{issue}/"', '".failsafe/governance/evidence/"')],
           ["test_near_miss_paths_are_refused"]),
    "M7": ([(BIND, "return path in ADMISSIBLE_FILES or", "return path.startswith(tuple(ADMISSIBLE_FILES)) or")],
           ["test_near_miss_paths_are_refused"]),
    "M8": ([(BIND, '    if result.returncode != 0:\n        raise Refusal(f"git status failed',
             '    if False:\n        raise Refusal(f"git status failed')], ["test_verification_order"]),
    "M9": ([(EMIT, HEAD_LINE + PENDING_LINE, PENDING_LINE + HEAD_LINE)], ["test_verification_order"]),
    "M10": ([(BIND, '"--untracked-files=all", "--no-renames")', '"--untracked-files=all")'),
             (BIND, "    return [record[3:] for record in records]\n", RENAME_PARSE)],
            ["test_staged_rename_out_of_the_admissible_set"]),
    "M11": ([(EMIT, "files_touched(repo_root, base_commit), tagger", "files_touched(repo_root, base_commit) + pending, tagger")],
            ["test_substantiation_lifecycle"]),
    "M12": ([(EMIT, "_binding.flagged_paths(run, repo_root)", "[]")], ["test_index_flags"]),
    "M13": ([(BIND, 'if record[0] == "S" or record[0].islower()]', 'if record[0] == "S"]')], ["test_index_flags"]),
    "M14": ([(EMIT, "    _binding.check_plan(run, repo_root, args.plan, args.expect_plan_sha256)\n", "")],
            ["test_plan_pin"]),
    "M15": ([(EMIT, "    _binding.check_base(base_commit, args.expect_base)\n", "")], ["test_base_pin"]),
    "M16": ([(BIND, 'f".qor/gates/{session}/"', '".qor/gates/"')], ["test_near_miss_paths_are_refused"]),
    "M17": ([(BIND, 'r"[1-9][0-9]{0,5}"', 'r"[0-9]+"'), (BIND, 'issue-{issue}/"', 'issue-{issue}"')],
            ["test_near_miss_paths_are_refused", "test_argument_validation"]),
    "M18": ([(EMIT, LOAD_OLD, LOAD_NEW)], ["test_planted_binding_bytecode_is_never_executed"]),
}
_FAILED = re.compile(r"^(?:FAIL|ERROR): (test_\w+) ", re.MULTILINE)


def run_suite(label: str, edits: list[tuple[str, str, str]]) -> tuple[str, int, set[str], str]:
    work = Path(tempfile.mkdtemp(prefix="m699-"))
    copy = work / "governance"
    shutil.copytree(SOURCE, copy, ignore=shutil.ignore_patterns("__pycache__"))
    for name, old, new in edits:
        text = (copy / name).read_text(encoding="utf-8")
        if text.count(old) != 1:
            raise SystemExit(f"{label}: original text occurs {text.count(old)} times in {name}")
        (copy / name).write_text(text.replace(old, new), encoding="utf-8", newline="\n")
    fresh = tempfile.mkdtemp(prefix="m699-pyc-")
    empty = "empty" if not os.listdir(fresh) else "NOT-EMPTY"
    cmd = [sys.executable, "-X", f"pycache_prefix={fresh}", "-m", "unittest", "discover", "-s", str(copy),
           "-p", "test_ssdf_governance_emit*.py", "-v"]
    result = subprocess.run(cmd, capture_output=True, text=True, cwd=work)
    shutil.rmtree(work, ignore_errors=True)
    shutil.rmtree(fresh, ignore_errors=True)
    return label, result.returncode, set(_FAILED.findall(result.stderr)), f"{Path(fresh).name} {empty}"


def main() -> int:
    label, code, failed, prefix = run_suite("control", [])
    print(f"control: exit {code}, failures {sorted(failed)}, prefix {prefix}")
    if code != 0:
        return 1
    with ThreadPoolExecutor(max_workers=4) as pool:
        results = list(pool.map(lambda item: run_suite(item[0], item[1][0]), MUTANTS.items()))
    ok = True
    for label, code, failed, prefix in results:
        killers = MUTANTS[label][1]
        named = all(killer in failed for killer in killers)
        verdict = "SURVIVED"
        if code != 0:
            verdict = "killed" if named else "killed-other"
        ok = ok and verdict == "killed"
        print(f"{label}: {verdict}; named killers {killers} failed={named}; failures {sorted(failed)}; prefix {prefix}")
    print("ALL KILLED BY NAMED KILLERS" if ok else "MUTATION CHECK FAILED")
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
