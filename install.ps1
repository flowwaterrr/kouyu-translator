# 安裝口語翻譯機 skill 到 Claude Code 和 Codex（Windows PowerShell）
$ErrorActionPreference = "Stop"
$Src = Join-Path $PSScriptRoot "skills\kouyu-translator"
foreach ($Dest in @("$HOME\.claude\skills", "$HOME\.codex\skills")) {
  New-Item -ItemType Directory -Force -Path $Dest | Out-Null
  $Target = Join-Path $Dest "kouyu-translator"
  if (Test-Path $Target) { Remove-Item -Recurse -Force $Target }
  Copy-Item -Recurse $Src $Target
  Write-Host "裝好了 -> $Target"
}
Write-Host "重啟 Claude Code / Codex，然後照平時說話就行。"
