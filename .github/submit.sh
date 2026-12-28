#!/usr/bin/env bash
# Invoked by the agent as `git submit`. Git runs shell aliases at the repo root.
set -euo pipefail

[[ "$ISSUE_NUMBER" =~ ^[0-9]+$ && "$GITHUB_RUN_ID" =~ ^[0-9]+$ && "$GITHUB_RUN_ATTEMPT" =~ ^[0-9]+$ ]]
[[ "$GITHUB_EVENT_NAME" == issue_comment && "$GITHUB_REF" == refs/heads/main ]]
branch="opencode/issue-$ISSUE_NUMBER-$GITHUB_RUN_ID-$GITHUB_RUN_ATTEMPT"
result="$RUNNER_TEMP/pr-url"
if [[ -s "$result" ]]; then
  cat "$result"
  exit 0
fi

[[ "$(git rev-parse HEAD)" == "$GITHUB_SHA" ]]
git add -A -- .
if git diff --cached --quiet; then
  echo "No changes to submit."
  exit 1
fi

# Check the actual index, including new files, deletions and both sides of renames.
kind=docs
git diff --cached --no-renames --name-only -z > "$RUNNER_TEMP/changed-paths"
while IFS= read -r -d '' path; do
  case "$path" in
    README.md|docs/*.md) ;;
    src/*.ts) kind=feat ;;
    *) echo "Unexpected path in agent changes" >&2; exit 1 ;;
  esac
  if [[ "$path" == */.* || -L "$path" || -x "$path" ]]; then
    echo "Hidden files, links and executables cannot be submitted" >&2
    exit 1
  fi
done < "$RUNNER_TEMP/changed-paths"
git diff --cached --check
git switch -c "$branch"
title="$kind(agent): update project for issue #$ISSUE_NUMBER"
git commit -m "$title"

# Only the fixed publishing command needs the repository credential.
export GH_TOKEN
GH_TOKEN=$(cat "$SUBMIT_DIR/token")
git -c credential.helper= -c 'credential.helper=!gh auth git-credential' \
  push origin "HEAD:refs/heads/$branch"
gh pr create --repo "$GITHUB_REPOSITORY" --base main --head "$branch" \
  --title "$title" --body "Closes #$ISSUE_NUMBER" > "$result"
cat "$result"
