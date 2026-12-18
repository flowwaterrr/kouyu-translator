#!/usr/bin/env sh
# 安裝口語翻譯機 skill 到 Claude Code 和 Codex（macOS / Linux / Git Bash）
set -e
SRC="$(cd "$(dirname "$0")" && pwd)/skills/kouyu-translator"
for DEST in "$HOME/.claude/skills" "$HOME/.codex/skills"; do
  mkdir -p "$DEST"
  rm -rf "$DEST/kouyu-translator"
  cp -R "$SRC" "$DEST/kouyu-translator"
  echo "裝好了 -> $DEST/kouyu-translator"
done
echo "重啟 Claude Code / Codex，然後照平時說話就行。"
