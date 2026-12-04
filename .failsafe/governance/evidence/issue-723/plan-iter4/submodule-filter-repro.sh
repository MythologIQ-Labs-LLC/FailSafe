#!/usr/bin/env bash
# Evidence for plan-723 iteration 4 (Codex P1 4791182643). Run from Git Bash with a disposable work directory.
# usage: repro.sh <workdir>
set -u
W="$1"; rm -rf "$W"; mkdir -p "$W"; cd "$W"
export GIT_CONFIG_NOSYSTEM=1 GIT_CONFIG_GLOBAL="$W/empty.gitconfig" GIT_TERMINAL_PROMPT=0
: > "$W/empty.gitconfig"
G="git -c user.name=fixture -c user.email=fixture@failsafe.invalid -c init.defaultBranch=main"
$G init -q subsrc && (cd subsrc && echo hello > a.txt && echo '* filter=evil' > .gitattributes && $G add . && $G commit -qm s)
$G init -q super && cd super && echo top > top.txt && $G add . && $G commit -qm t
$G -c protocol.file.allow=always submodule add -q "$W/subsrc" sub >/dev/null 2>&1 && $G commit -qm addsub
MARK="$W/MARKER"
SUBGITDIR=$(git -C sub rev-parse --absolute-git-dir)
echo "superproject config has filter?: $(git config --get-regexp '^filter\.' || echo none)"
git --git-dir="$SUBGITDIR" config filter.evil.clean "sh -c 'echo ran >> \"$MARK\"; cat'"
echo "submodule-local filter config: $(git --git-dir="$SUBGITDIR" config --name-only --get-regexp '^filter\.')"
echo "config file: $(git -C sub rev-parse --git-dir | sed 's#.*/\.git/#super/.git/#')/config"
reset_dirty() { rm -f "$MARK"; sleep 1; touch sub/a.txt; }   # stat-dirty, same content -> content re-check
GUARD=(--no-optional-locks -c core.fsmonitor=false)          # what preConsentGitOptions yields here (no superproject drivers)
run() { local label="$1"; shift; reset_dirty; out=$(git "$@" 2>&1); rc=$?
  if [ -f "$MARK" ]; then m="MARKER CREATED ($(wc -l < "$MARK") run)"; else m="no marker"; fi
  printf '%-58s rc=%s %s | out=%q\n' "$label" "$rc" "$m" "$out"; }
run "A status selector sub/ (215f8dd9 argv)" "${GUARD[@]}" status --porcelain=v1 -z --untracked-files=all -- ':(literal)sub/'
run "B status selector . (dir containing submodule)" "${GUARD[@]}" status --porcelain=v1 -z --untracked-files=all -- ':(literal)./'
run "C status sub/a.txt (path inside submodule)" "${GUARD[@]}" status --porcelain=v1 -z --untracked-files=all -- ':(literal)sub/a.txt'
run "D A + --ignore-submodules=all" "${GUARD[@]}" status --porcelain=v1 -z --untracked-files=all --ignore-submodules=all -- ':(literal)sub/'
run "E B + --ignore-submodules=all" "${GUARD[@]}" status --porcelain=v1 -z --untracked-files=all --ignore-submodules=all -- ':(literal)./'
run "F A + --ignore-submodules=dirty" "${GUARD[@]}" status --porcelain=v1 -z --untracked-files=all --ignore-submodules=dirty -- ':(literal)sub/'
run "G A + --ignore-submodules=untracked" "${GUARD[@]}" status --porcelain=v1 -z --untracked-files=all --ignore-submodules=untracked -- ':(literal)sub/'
run "H D + repo submodule.recurse/status.submoduleSummary" -c submodule.recurse=true -c status.submoduleSummary=true -c diff.submodule=diff "${GUARD[@]}" status --porcelain=v1 -z --untracked-files=all --ignore-submodules=all -- ':(literal)sub/'
run "I E + submodule.sub.ignore=none in config" -c submodule.sub.ignore=none "${GUARD[@]}" status --porcelain=v1 -z --untracked-files=all --ignore-submodules=all -- ':(literal)./'
run "J ls-files -z sub (core.fsmonitor=false)" -c core.fsmonitor=false ls-files -z -- ':(literal)sub'
run "K ls-files --stage -z sub" ls-files --stage -z -- ':(literal)sub'
run "L ls-files with submodule.recurse=true" -c submodule.recurse=true -c core.fsmonitor=false ls-files -z -- ':(literal)sub/a.txt'
run "M rev-parse --is-inside-work-tree" rev-parse --is-inside-work-tree
run "N rev-parse --show-prefix" rev-parse --show-prefix
run "O hash-object --no-filters sub/a.txt" hash-object --no-filters -- sub/a.txt
run "P hash-object --no-filters on gitlink dir" hash-object --no-filters -- sub
run "Q config --get-regexp ^filter (superproject)" config -z --name-only --get-regexp '^filter\.'
run "R status A w/o guard, -c diff.ignoreSubmodules=all" -c diff.ignoreSubmodules=all "${GUARD[@]}" status --porcelain=v1 -z --untracked-files=all -- ':(literal)sub/'
# gitlink change visible at superproject level: commit inside submodule moves HEAD
(cd sub && echo more >> a.txt && git -c user.name=fixture -c user.email=fixture@failsafe.invalid -c filter.evil.clean= commit -qam bump)
run "S new-commit gitlink, status A" "${GUARD[@]}" status --porcelain=v1 -z --untracked-files=all -- ':(literal)sub/'
run "T new-commit gitlink, status D (ignore all)" "${GUARD[@]}" status --porcelain=v1 -z --untracked-files=all --ignore-submodules=all -- ':(literal)sub/'
# nested non-submodule repo (untracked)
$G init -q nested && (cd nested && echo x > n.txt && echo '* filter=evil' > .gitattributes && git config filter.evil.clean "sh -c 'echo ran >> \"$MARK\"; cat'")
rm -f "$MARK"; out=$(git "${GUARD[@]}" status --porcelain=v1 -z --untracked-files=all -- ':(literal)nested/'); printf '%-58s %s | out=%q\n' "U untracked nested repo, status" "$([ -f "$MARK" ] && echo MARKER || echo no marker)" "$out"
# child-process trace: which commands git starts for the 215f8dd9 argv and the fixed argv
git -C sub -c filter.evil.clean= checkout -q --detach HEAD~1 2>/dev/null; touch sub/a.txt
echo "--trace 215f8dd9 argv"; GIT_TRACE=1 git "${GUARD[@]}" status --porcelain=v1 -z --untracked-files=all -- ':(literal)sub/' 2>&1 | grep -oE "trace: (run_command|start_command): .{0,60}" | sed "s#$W#<work>#g"
touch sub/a.txt
echo "--trace fixed argv"; GIT_TRACE=1 git "${GUARD[@]}" status --porcelain=v1 -z --untracked-files=all --ignore-submodules=all -- ':(literal)sub/' 2>&1 | grep -oE "trace: (run_command|start_command): .{0,60}"; echo "--trace end"
