#!/usr/bin/env bash
# Install these skills for Cursor, Codex, and Claude Code.
#
#   git clone https://github.com/sandor-g/skills.git ~/skills
#   ~/skills/install.sh               # link into every agent found
#   ~/skills/install.sh ~/.cursor/skills   # or name the target folders yourself
#
# Run from outside a checkout and it clones to ~/skills first, or updates the
# checkout already there.
#
# Skills are symlinked rather than copied, so `git pull` in the checkout updates
# every agent at once.
set -euo pipefail

REPO_URL="${SKILLS_REPO:-https://github.com/sandor-g/skills.git}"
CHECKOUT="${SKILLS_DIR:-$HOME/skills}"

# Piped into bash, BASH_SOURCE is empty and there is nothing beside us to link,
# so fetch the skills first.
source_dir="$(cd "$(dirname "${BASH_SOURCE[0]:-$0}")/skills" 2>/dev/null && pwd || true)"
if [ -z "$source_dir" ] || ! compgen -G "$source_dir/*/SKILL.md" > /dev/null; then
  if [ -d "$CHECKOUT/.git" ]; then
    git -C "$CHECKOUT" pull --ff-only --quiet
    echo "updated  $CHECKOUT"
  else
    git clone --quiet "$REPO_URL" "$CHECKOUT"
    echo "cloned   $CHECKOUT"
  fi
  source_dir="$CHECKOUT/skills"
fi

targets=("$@")
if [ ${#targets[@]} -eq 0 ]; then
  # Every agent that reads a personal skills folder. Cursor and Claude Code are
  # created if missing; Codex only when it is installed, so a machine without it
  # does not grow an empty folder.
  targets=("$HOME/.cursor/skills" "$HOME/.claude/skills")
  [ -d "$HOME/.codex" ] && targets+=("$HOME/.codex/skills")
fi

linked=0
for skill in "$source_dir"/*/; do
  [ -f "$skill/SKILL.md" ] || continue
  name="$(basename "$skill")"
  for target in "${targets[@]}"; do
    mkdir -p "$target"
    link="$target/$name"
    if [ -e "$link" ] && [ ! -L "$link" ]; then
      echo "skip     $link (a real folder is already there — move it aside first)"
      continue
    fi
    ln -sfn "${skill%/}" "$link"
    echo "linked   $link"
    linked=$((linked + 1))
  done
done

echo
echo "$linked skill link(s) ready. Start a new agent chat to pick them up."
