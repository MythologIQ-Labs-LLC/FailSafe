"""#463 PR-1 (LD3) maintainer tool, not run by the build.

Run INSIDE the pinned embedded interpreter with the pinned wheels on its site-packages:

    <runtime>/python.exe -I -B derive-stdlib-allowlist.py > stdlib-names.json

Prints the sorted top-level standard-library names Qor-logic 0.176.1 needs: every module
loaded after importing each qor submodule (the import closure), plus every top-level
standard-library name an `import` statement in qor or its dependencies names (AST scan, which
catches lazy imports such as `pwd` inside functions), plus the always-included names. The
output is reviewed and copied into stdlib-allowlist.json by hand; the build never derives it.
"""
import ast
import importlib
import json
import pathlib
import pkgutil
import sys

ALWAYS = {"encodings", "runpy", "site"}
EXCLUDED = {"ensurepip", "pip", "venv", "idlelib", "tkinter", "turtledemo", "test", "lib2to3",
            "pydoc_data", "readline", "curses", "sqlite3", "ssl", "_ssl", "_hashlib", "_tkinter"}
THIRD_PARTY = {"qor", "jsonschema", "jsonschema_specifications", "referencing", "rpds", "attr", "attrs",
               "typing_extensions", "yaml", "_yaml", "coverage", "doc_integrity_strict"}


def closure():
    import qor
    failures = []
    for m in pkgutil.walk_packages(qor.__path__, "qor."):
        try:
            importlib.import_module(m.name)
        except BaseException as exc:  # noqa: BLE001 - maintainer measurement
            failures.append(f"{m.name}: {exc!r}"[:160])
    return {n.split(".")[0] for n in sys.modules}, failures


def ast_names(roots):
    names = set()
    for root in roots:
        for py in pathlib.Path(root).rglob("*.py"):
            try:
                tree = ast.parse(py.read_text(encoding="utf-8"))
            except (SyntaxError, UnicodeDecodeError):
                continue
            for node in ast.walk(tree):
                if isinstance(node, ast.Import):
                    names.update(a.name.split(".")[0] for a in node.names)
                elif isinstance(node, ast.ImportFrom) and node.module and node.level == 0:
                    names.add(node.module.split(".")[0])
    return names


def stdlib_names():
    return set(sys.stdlib_module_names)


def main():
    loaded, failures = closure()
    import qor, jsonschema, referencing, yaml, attr  # noqa: E401
    roots = [pathlib.Path(m.__file__).parent for m in (qor, jsonschema, referencing, yaml, attr)]
    std = stdlib_names()
    wanted = ((loaded | ast_names(roots)) & std) | ALWAYS
    wanted -= EXCLUDED
    wanted -= set(sys.builtin_module_names)
    wanted -= {n for n in wanted if n.startswith("_frozen")}
    json.dump({"failures": failures, "names": sorted(wanted - THIRD_PARTY)}, sys.stdout, indent=1)


if __name__ == "__main__":
    main()
