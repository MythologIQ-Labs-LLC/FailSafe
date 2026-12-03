#!/usr/bin/env bash
# Evidence for plan-723 iteration 5: does each pre-consent Git invocation start any program?
# usage: probe.sh <workdir>   (Git Bash; node on PATH)
set -u
W="$1"; rm -rf "$W"; mkdir -p "$W"; cd "$W"
export GIT_CONFIG_NOSYSTEM=1 GIT_CONFIG_GLOBAL="$W/empty.gitconfig" GIT_TERMINAL_PROMPT=0
: > "$W/empty.gitconfig"
WM=$(cygpath -m "$W" 2>/dev/null || echo "$W")
MARK="$WM/MARKER"
cat > "$W/marker.cjs" <<JS
const fs = require('fs');
fs.appendFileSync(process.argv[2], process.argv.slice(3).join(' ') + '\n');
if (process.argv[3] !== 'clean') process.exit(1);
process.stdin.on('data', d => process.stdout.write(d)); process.stdin.on('end', () => process.exit(0));
JS
NODE=$(cygpath -m "$(command -v node)" 2>/dev/null || command -v node)
CMD="\"$NODE\" \"$WM/marker.cjs\" \"$MARK\""
git -c init.defaultBranch=main init -q r && cd r
git config user.name fixture; git config user.email fixture@failsafe.invalid; git config core.autocrlf false
mkdir -p docs; echo base > docs/a.txt; echo '* filter=mark' > .gitattributes
git -c filter.mark.clean= add -A && git -c filter.mark.clean= commit -qm base
git update-index --chmod=+x docs/a.txt && git -c filter.mark.clean= commit -qm exec
git remote add origin https://example.invalid/fixture/repo.git
git update-ref refs/remotes/origin/main HEAD
# program-running configuration in the repository's own config
git config core.fsmonitor "$CMD fsmonitor"
git config filter.mark.clean "$CMD clean"; git config filter.mark.smudge "$CMD smudge"
git config core.pager "$CMD pager"; git config diff.external "$CMD diffext"
mkdir -p "$W/hooks"
for h in applypatch-msg pre-applypatch post-applypatch pre-commit pre-merge-commit prepare-commit-msg commit-msg post-commit pre-rebase post-checkout post-merge pre-push pre-receive update proc-receive post-receive post-update reference-transaction push-to-checkout pre-auto-gc post-rewrite sendemail-validate fsmonitor-watchman p4-changelist p4-prepare-changelist p4-post-changelist p4-pre-submit post-index-change; do
  printf '#!/bin/sh\necho "hook %s" >> "%s"\n' "$h" "$MARK" > "$W/hooks/$h"; chmod +x "$W/hooks/$h"; done
git config core.hooksPath "$WM/hooks"
DRV=(-c filter.mark.clean= -c filter.mark.process= -c filter.mark.required=false)
GUARD=(--no-optional-locks -c core.fsmonitor=false "${DRV[@]}")
dirty() { echo "edit $RANDOM" > docs/a.txt; echo new > docs/n.txt; touch -d '+5 seconds' docs/a.txt 2>/dev/null || touch docs/a.txt; }
run() { local label="$1"; shift; rm -f "$MARK"; dirty
  local trace; trace=$(GIT_TRACE=1 git "$@" 2>&1 >/dev/null | grep -cE "trace: (run_command|start_command)")
  local m="none"; [ -f "$MARK" ] && m="RAN: $(tr '\n' ';' < "$MARK" | sed "s#$WM#<work>#g")"
  printf '%-64s children=%s marker=%s\n' "$label" "$trace" "$m"; }
echo "git: $(git --version)"
run "01 config -z --name-only --get-regexp ^filter\." config -z --name-only --get-regexp '^filter\.'
run "02 -c core.fsmonitor=false ls-files -z -- :(literal)docs/x" -c core.fsmonitor=false ls-files -z -- ':(literal)docs/x'
run "03 rev-parse --is-inside-work-tree" rev-parse --is-inside-work-tree
run "04 rev-parse --show-prefix" rev-parse --show-prefix
run "05 [guard] status ... --ignore-submodules=all -- docs/" "${GUARD[@]}" status --porcelain=v1 -z --untracked-files=all --ignore-submodules=all -- ':(literal)docs/'
run "06 hash-object --no-filters -- docs/a.txt" hash-object --no-filters -- docs/a.txt
run "07 ls-files --stage -z -- :(literal)docs/a.txt (d7877bbc)" ls-files --stage -z -- ':(literal)docs/a.txt'
run "07' -c core.fsmonitor=false ls-files --stage (proposed)" -c core.fsmonitor=false ls-files --stage -z -- ':(literal)docs/a.txt'
run "07'' [guard] ls-files --stage (alternative)" "${GUARD[@]}" ls-files --stage -z -- ':(literal)docs/a.txt'
run "08a [guard] rev-parse --show-prefix (statusPaths)" "${GUARD[@]}" rev-parse --show-prefix
run "08b [guard] status --porcelain=v1 -z --ignore-submodules=all -- ." "${GUARD[@]}" status --porcelain=v1 -z --ignore-submodules=all -- .
run "09 remote get-url origin" remote get-url origin
run "10 remote get-url --push --all origin" remote get-url --push --all origin
run "11 check-ref-format refs/heads/fix/organize-1" check-ref-format refs/heads/fix/organize-1
run "12a --no-replace-objects rev-parse --verify --quiet refs/remotes/origin/main" --no-replace-objects rev-parse --verify --quiet refs/remotes/origin/main
run "12b --no-replace-objects rev-parse --verify --quiet HEAD" --no-replace-objects rev-parse --verify --quiet HEAD
run "12c --no-replace-objects rev-parse --verify --quiet refs/heads/fix/x" --no-replace-objects rev-parse --verify --quiet refs/heads/fix/x
run "13 config --type=bool --get core.filemode (proposed F3)" config --type=bool --get core.filemode
run "13' [guard] config --type=bool --get core.filemode (proposed F3)" "${GUARD[@]}" config --type=bool --get core.filemode
echo "core.filemode value: $(git config --type=bool --get core.filemode; echo rc=$?)"
run "C1 control: status without guard" status --porcelain=v1 -z --untracked-files=all -- ':(literal)docs/'
run "C2 control: ls-files (no --stage) without -c" ls-files -z -- ':(literal)docs/a.txt'
# core.filemode values: how Git itself treats them (LD16)
for v in maybe 2 ""; do git config core.filemode "$v"
  printf "core.filemode='%s': rev-parse rc=%s; config --type=bool --get -> '%s' rc=%s\n" "$v" \
    "$(git rev-parse --is-inside-work-tree >/dev/null 2>&1; echo $?)" "$(git config --type=bool --get core.filemode 2>/dev/null)" \
    "$(git config --type=bool --get core.filemode >/dev/null 2>&1; echo $?)"; done
git config core.filemode false
