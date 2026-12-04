#!/usr/bin/env bash
# Evidence for plan-723 iteration 6 (audit #1085 V1): the mode Git stages for a
# content edit of a tracked 100755 file, per core.filemode setting.
# usage: filemode-staging-probe.sh <workdir>   (Git Bash)
set -u
W="$1"; rm -rf "$W"; mkdir -p "$W"; cd "$W"
export GIT_CONFIG_NOSYSTEM=1 GIT_CONFIG_GLOBAL="$W/empty.gitconfig" GIT_TERMINAL_PROMPT=0
: > "$W/empty.gitconfig"
echo "git: $(git --version)"
for v in true unset false; do
  git -c init.defaultBranch=main init -q "r_$v"; cd "r_$v"
  echo "init wrote core.filemode=$(git config core.filemode || echo '(none)')"
  git config user.name fixture; git config user.email fixture@failsafe.invalid
  echo a > run.sh; git add run.sh; git update-index --chmod=+x run.sh; git commit -qm base
  if [ "$v" = unset ]; then git config --unset core.filemode; else git config core.filemode "$v"; fi
  echo edit >> run.sh
  node -e "const m=require('fs').lstatSync('run.sh').mode; console.log('node lstat exec bits: ' + ((m & 0o111) ? 'set' : 'none'))"
  git add run.sh
  printf 'core.filemode=%s: index before 100755, staged after git add %s; config --type=bool --get -> %s\n' \
    "$v" "$(git ls-files -s run.sh | cut -d' ' -f1)" "$(git config --type=bool --get core.filemode || echo 'rc=1 (unset)')"
  cd ..
done
