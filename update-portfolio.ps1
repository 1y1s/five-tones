# 更新在线作品集：把「作品集」里的页面同步到 gh-pages 发布目录并推送到 GitHub
$ErrorActionPreference = "Continue"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$git  = "D:\1-软件\Git for windows\Git\cmd\git.exe"
$src  = Join-Path $root "作品集"
$dst  = Join-Path $root "作品集-发布"

Write-Host "==== 更新在线作品集 ====" -ForegroundColor Cyan
Write-Host "https://1y1s.github.io/five-tones/"
Write-Host ""

if (-not (Test-Path $dst)) {
    Write-Host "找不到发布目录：$dst" -ForegroundColor Red
    Write-Host "请确认「作品集-发布」文件夹存在（它是 gh-pages 分支的工作目录）。"
    Read-Host "按回车退出"
    exit 1
}

Write-Host "[1/4] 复制页面..."
Copy-Item (Join-Path $src "index.html")  (Join-Path $dst "index.html")  -Force
Copy-Item (Join-Path $src "resume.html") (Join-Path $dst "resume.html") -Force
$shotSrc = Join-Path $src "screenshots"
$shotDst = Join-Path $dst "screenshots"
if (Test-Path $shotSrc) {
    if (-not (Test-Path $shotDst)) { New-Item -ItemType Directory -Path $shotDst | Out-Null }
    Copy-Item (Join-Path $shotSrc "*") $shotDst -Force -Recurse
}

Write-Host "[2/4] 检查改动..."
& $git -C $dst add -A
& $git -C $dst diff --cached --quiet
if ($LASTEXITCODE -eq 0) {
    Write-Host "    页面没有变化，不用发布。" -ForegroundColor Yellow
    Read-Host "按回车退出"
    exit 0
}

Write-Host "[3/4] 提交..."
& $git -C $dst -c user.name="吕欣雨" -c user.email="107660291+1y1s@users.noreply.github.com" commit -m "更新在线作品集"

Write-Host "[4/4] 推送到 GitHub..."
& $git -C $dst push
if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "推送失败：多半是网络问题，过一会儿再试一次。" -ForegroundColor Red
} else {
    Write-Host ""
    Write-Host "已推送。等 1 分钟左右刷新网页就能看到新内容。" -ForegroundColor Green
}
Read-Host "按回车退出"