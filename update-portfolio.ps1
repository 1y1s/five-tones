# 更新在线作品集：把「作品集」里的页面同步到 gh-pages 发布目录并推送到 GitHub
# 用法：直接双击 更新作品集网页.bat
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$git  = "D:\1-软件\Git for windows\Git\cmd\git.exe"
$src  = Join-Path $root "作品集"
$dst  = Join-Path $root "作品集-发布"

Write-Host "==== 更新在线作品集 ====" -ForegroundColor Cyan
Write-Host "https://1y1s.github.io/five-tones/"
Write-Host ""

if (-not (Test-Path $dst)) {
    Write-Host "找不到发布目录：$dst" -ForegroundColor Red
    Write-Host "（它是 gh-pages 分支的检出目录，不能删）"
    Read-Host "按回车退出"; exit 1
}

Write-Host "[1/4] 复制页面..."
Copy-Item (Join-Path $src "index.html")  (Join-Path $dst "index.html")  -Force
Copy-Item (Join-Path $src "resume.html") (Join-Path $dst "resume.html") -Force
$pdf = Join-Path $src "吕欣雨-简历.pdf"
if (Test-Path $pdf) { Copy-Item $pdf (Join-Path $dst "吕欣雨-简历.pdf") -Force }
$shotSrc = Join-Path $src "screenshots"
$shotDst = Join-Path $dst "screenshots"
if (Test-Path $shotSrc) {
    if (-not (Test-Path $shotDst)) { New-Item -ItemType Directory -Path $shotDst | Out-Null }
    Copy-Item (Join-Path $shotSrc "*") $shotDst -Force -Recurse
}

# 可交互演示站：把「网站」整个同步到发布目录的 site/ 子目录
# 注意排除 server/（后端代码不在静态站里）和 .vscode/（编辑器配置）
Write-Host "    同步演示站 site/ ..."
$siteSrc = Join-Path $root "网站"
$siteDst = Join-Path $dst "site"
if (Test-Path $siteSrc) {
    robocopy $siteSrc $siteDst /E /XD "server" ".vscode" /XF *.log /NFL /NDL /NJH /NJS | Out-Null
    # robocopy 的退出码 0-7 都算成功，8 以上才是出错
    if ($LASTEXITCODE -ge 8) { Write-Host "    演示站复制失败（robocopy $LASTEXITCODE）" -ForegroundColor Red }
    $global:LASTEXITCODE = 0
}

Write-Host "[2/4] 检查改动..."
& $git -C $dst add -A
& $git -C $dst diff --cached --quiet
if ($LASTEXITCODE -eq 0) {
    Write-Host "    页面没有变化，不用发布。" -ForegroundColor Yellow
    Read-Host "按回车退出"; exit 0
}

Write-Host "[3/4] 提交..."
& $git -C $dst -c user.name="吕欣雨" -c user.email="107660291+1y1s@users.noreply.github.com" commit -m "更新在线作品集"

# 国内直连 github.com 常被墙，逐个尝试可用 IP，成功就停
Write-Host "[4/4] 推送到 GitHub..."
$ips = @("140.82.113.3","140.82.121.4","20.27.177.113","20.200.245.247")
$pushed = $false
foreach ($ip in $ips) {
    & $git -C $dst config http.curloptResolve "github.com:443:$ip"
    & $git -C $dst push 2>$null | Out-Null
    if ($LASTEXITCODE -eq 0) { $pushed = $true; Write-Host "    推送成功（线路 $ip）" -ForegroundColor Green; break }
    Write-Host "    线路 $ip 不通，换下一个..." -ForegroundColor DarkYellow
}

Write-Host ""
if ($pushed) {
    Write-Host "已发布。等 1 分钟左右刷新 https://1y1s.github.io/five-tones/ 就能看到新内容。" -ForegroundColor Green
} else {
    Write-Host "推送失败：四条线路都不通，通常是网络问题。过几分钟再双击一次本文件。" -ForegroundColor Red
}
Read-Host "按回车退出"