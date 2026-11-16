param([ValidateSet('preview','publish','push')][string]$Action='preview', [string]$Message='')
# 课程网站的预览与发布入口，由“预览网站.cmd”“发布网站.cmd”“推送到GitHub.cmd”调用。
$ErrorActionPreference = 'Continue'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$env:PYTHONIOENCODING = 'utf-8'
$root = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $root

function Find-Python {
  $candidates = @()
  # 平台记录的 Python：新结构 D:\智慧课程教学平台\platform，旧结构为课程文件夹中的 homework-system
  foreach ($rel in '../../platform/.private/python-path.txt', 'homework-system/.private/python-path.txt') {
    $saved = Join-Path $root $rel
    if (Test-Path -LiteralPath $saved) { $candidates += (Get-Content -LiteralPath $saved -Raw -Encoding UTF8).Trim() }
  }
  foreach ($name in 'python', 'python3') {
    $cmd = Get-Command $name -ErrorAction SilentlyContinue
    if ($cmd -and $cmd.Source -notlike '*WindowsApps*') { $candidates += $cmd.Source }
  }
  $candidates += 'D:/Tools/anaconda/python.exe'
  $candidates += "$env:USERPROFILE/anaconda3/python.exe"
  $candidates += "$env:USERPROFILE/miniconda3/python.exe"
  $candidates += "$env:LOCALAPPDATA/Programs/Python/Python313/python.exe"
  $candidates += "$env:LOCALAPPDATA/Programs/Python/Python312/python.exe"
  $candidates += "$env:LOCALAPPDATA/Programs/Python/Python311/python.exe"
  $candidates += "$env:LOCALAPPDATA/Programs/Python/Python310/python.exe"
  foreach ($c in $candidates) {
    if ($c -and (Test-Path -LiteralPath $c -PathType Leaf)) {
      & $c -c "import sys; sys.exit(0 if sys.version_info >= (3, 8) else 1)" 2>$null
      if ($LASTEXITCODE -eq 0) { return $c }
    }
  }
  $py = Get-Command py -ErrorAction SilentlyContinue
  if ($py) { $p = & $py.Source -3 -c "import sys; print(sys.executable)" 2>$null; if ($LASTEXITCODE -eq 0 -and $p) { return $p.Trim() } }
  return $null
}

function Test-Port([int]$port) {
  $client = New-Object System.Net.Sockets.TcpClient
  try { $client.Connect('127.0.0.1', $port); return $true } catch { return $false } finally { $client.Close() }
}

# 端口上运行的是否就是本课程的预览服务
function Get-PreviewRoot([int]$port) {
  try { return (Invoke-RestMethod -Uri "http://127.0.0.1:$port/__preview__" -TimeoutSec 2 -UseBasicParsing).root } catch { return $null }
}

$python = Find-Python
if (-not $python) {
  Write-Host '没有找到 Python 3。请先安装 Python（https://www.python.org/），安装时勾选 “Add python.exe to PATH”。' -ForegroundColor Red
  exit 1
}

if ($Action -eq 'push') {
  $git = Get-Command git -ErrorAction SilentlyContinue
  if (-not $git) { Write-Host '没有找到 Git。请先安装 Git for Windows（https://git-scm.com/）。' -ForegroundColor Red; exit 1 }
  Write-Host '第 1 步：生成并检查课程网站……'
  & $python (Join-Path $root 'tools/build_course.py')
  if ($LASTEXITCODE -ne 0) { Write-Host '生成失败，没有推送。请先处理上面的问题。' -ForegroundColor Red; exit 1 }
  Write-Host ''
  Write-Host '第 2 步：记录修改（作业系统 homework-system 和 tmp 文件夹不包含在内）……'
  & git add -A -- . ':!homework-system' ':!tmp'
  # GitHub 单个文件上限 100 MB：过大的视频先压缩，否则整次推送会失败
  $big = @(& git -c core.quotepath=false diff --cached --name-only --diff-filter=AM | Where-Object { (Test-Path -LiteralPath $_) -and ((Get-Item -LiteralPath $_).Length -gt 95MB) })
  if ($big.Count -gt 0) {
    Write-Host '以下文件超过 95 MB，GitHub 无法接收，请先压缩（例如降低视频分辨率或码率）后再推送：' -ForegroundColor Red
    $big | ForEach-Object { Write-Host "  $_" }
    & git reset -q
    exit 1
  }
  & git diff --cached --quiet
  if ($LASTEXITCODE -ne 0) {
    if (-not $Message) { $Message = '更新课程网站 ' + (Get-Date -Format 'yyyy-MM-dd HH:mm') }
    & git commit -m $Message
    if ($LASTEXITCODE -ne 0) { Write-Host '记录修改失败，请查看上面的提示。' -ForegroundColor Red; exit 1 }
  } else {
    Write-Host '没有新的修改需要记录。'
  }
  Write-Host ''
  Write-Host '第 3 步：推送到 GitHub（如弹出 GitHub 登录窗口，请按提示登录）……'
  & git push origin HEAD
  if ($LASTEXITCODE -ne 0) { Write-Host '推送失败，请查看上面的提示（常见原因：网络不通，或需要先拉取别人推送的修改）。' -ForegroundColor Red; exit 1 }
  Write-Host ''
  Write-Host '推送成功。GitHub 会在 1–2 分钟内自动生成并发布网站，可在仓库的 Actions 页面查看进度。' -ForegroundColor Green
  $remote = (& git remote get-url origin) -replace '\.git$', ''
  if ($remote -match '^https://github\.com/') { Start-Process "$remote/actions" }
  exit 0
}

if ($Action -eq 'publish') {
  Write-Host "使用 Python：$python"
  Write-Host '正在生成课程网站……'
  & $python (Join-Path $root 'tools/build_course.py')
  if ($LASTEXITCODE -ne 0) { Write-Host '生成失败，请查看上面的提示。' -ForegroundColor Red; exit 1 }
  Write-Host ''
  Write-Host '网站已生成到 dist 文件夹。上面以 ! 开头的行是需要注意的问题，请先处理后再发布。'
  Write-Host ''
  Write-Host '发布方式：'
  Write-Host '  1. 使用 GitHub：提交并推送本文件夹的修改，GitHub 会自动生成并发布网站。'
  Write-Host '  2. 使用学校或学院服务器：把 dist 文件夹中的全部内容上传到网站目录。'
  Start-Process explorer.exe (Join-Path $root 'dist')
  exit 0
}

# ---- 预览：已在运行就直接打开浏览器；否则在后台启动预览服务 ----
$port = 0
for ($p = 8081; $p -lt 8100; $p++) {
  if (-not (Test-Port $p)) { if ($port -eq 0) { $port = $p }; continue }
  $r = Get-PreviewRoot $p
  if ($r -and ((Resolve-Path -LiteralPath $r).Path -ieq (Resolve-Path -LiteralPath $root).Path)) {
    $url = "http://127.0.0.1:$p/index.html"
    Write-Host "预览已在运行，正在打开：$url" -ForegroundColor Green
    Start-Process $url
    Start-Sleep -Seconds 2
    exit 0
  }
}
if ($port -eq 0) { Write-Host '8081–8099 端口都被占用，无法启动预览。' -ForegroundColor Red; exit 1 }

$log = Join-Path $env:TEMP "course-preview-$port.log"
Write-Host '正在生成课程网站并启动预览（第一次需要几秒钟）……'
$server = Start-Process -FilePath $python -ArgumentList "`"$(Join-Path $root 'tools/preview_server.py')`"", "$port" `
  -WindowStyle Hidden -RedirectStandardOutput $log -RedirectStandardError "$log.err" -PassThru
$ready = $false
for ($i = 0; $i -lt 240; $i++) {
  Start-Sleep -Milliseconds 250
  if ($server.HasExited) { break }
  if (Test-Port $port) { $ready = $true; break }
}
if (-not $ready) {
  Write-Host '预览服务没有启动成功：' -ForegroundColor Red
  if (Test-Path $log) { Get-Content $log -Encoding UTF8 }
  if (Test-Path "$log.err") { Get-Content "$log.err" -Encoding UTF8 }
  exit 1
}
$url = "http://127.0.0.1:$port/index.html"
Write-Host ''
Write-Host "预览地址：$url" -ForegroundColor Green
Write-Host '浏览器已打开，本窗口可以直接关闭，预览会在后台继续运行。'
Write-Host '修改 pages 文件夹中的正文并保存后，在浏览器里刷新页面即可看到新内容。'
Write-Host '一小时内没有访问时预览会自动停止；之后再双击“预览网站.cmd”即可。'
Start-Process $url
Start-Sleep -Seconds 6
exit 0
