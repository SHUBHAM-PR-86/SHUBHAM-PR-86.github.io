# Mirror skills: .agents/skills (source of truth) -> .claude/skills (Claude Code). Windows PowerShell version.
# Usage:  powershell -ExecutionPolicy Bypass -File scripts/ai/sync-skills.ps1
$ErrorActionPreference = 'Stop'
$root = (git rev-parse --show-toplevel 2>$null)
if (-not $root) { $root = (Get-Location).Path }
$src = Join-Path $root '.agents/skills'
$dst = Join-Path $root '.claude/skills'

if (-not (Test-Path $src)) { throw "No $src found" }
if (Test-Path $dst) { Remove-Item $dst -Recurse -Force }
New-Item -ItemType Directory -Path $dst | Out-Null
Copy-Item -Path (Join-Path $src '*') -Destination $dst -Recurse
$count = (Get-ChildItem $dst -Recurse -Filter SKILL.md).Count
Write-Host "Synced $count skills: .agents/skills -> .claude/skills"
