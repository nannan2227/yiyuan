# 同步代码脚本
param(
    [Parameter(Mandatory=$true)]
    [string]$TargetRepoPath
)

# 检查目标仓库路径是否存在
if (-not (Test-Path $TargetRepoPath)) {
    Write-Host "错误：目标仓库路径 '$TargetRepoPath' 不存在！" -ForegroundColor Red
    Write-Host "是否要创建此目录？(Y/N)" -ForegroundColor Yellow
    $createDir = Read-Host
    if ($createDir -eq "Y" -or $createDir -eq "y") {
        New-Item -Path $TargetRepoPath -ItemType Directory -Force | Out-Null
        Write-Host "已创建目录: $TargetRepoPath" -ForegroundColor Green
    } else {
        exit 1
    }
}

# 定义当前工作目录
$currentDir = "D:\yiyuan"
$modulesDir = "$currentDir\modules\custom"

# 检查模块目录是否存在
if (-not (Test-Path $modulesDir)) {
    Write-Host "错误：模块目录 '$modulesDir' 不存在！" -ForegroundColor Red
    exit 1
}

# 定义目标目录
$targetModulesDir = "$TargetRepoPath\modules\custom"

# 检查目标模块目录是否存在，如果不存在则创建
if (-not (Test-Path $targetModulesDir)) {
    Write-Host "创建目标模块目录: $targetModulesDir" -ForegroundColor Yellow
    New-Item -Path $targetModulesDir -ItemType Directory -Force | Out-Null
}

# 获取所有自定义模块
$modules = Get-ChildItem -Path $modulesDir -Directory

# 同步每个模块
foreach ($module in $modules) {
    $moduleName = $module.Name
    $sourceModulePath = "$modulesDir\$moduleName"
    $targetModulePath = "$targetModulesDir\$moduleName"
    
    Write-Host "正在同步模块: $moduleName" -ForegroundColor Cyan
    
    # 如果目标模块目录不存在，则创建
    if (-not (Test-Path $targetModulePath)) {
        Write-Host "  创建目标模块目录: $targetModulePath" -ForegroundColor Yellow
        New-Item -Path $targetModulePath -ItemType Directory -Force | Out-Null
    }
    
# 使用robocopy同步文件
    # /E - 复制子目录，包括空目录
    # /PURGE - 删除目标中存在但源中不存在的文件
    # /XO - 排除较旧的文件
    # /NP - 不显示进度
    # /NFL - 不显示文件名
    # /NDL - 不显示目录名
    $robocopyArgs = @(
        "$sourceModulePath",
        "$targetModulePath",
        "/E",
        "/PURGE",
        "/XO",
        "/NP",
        "/NFL",
        "/NDL"
    )
    
    & robocopy $robocopyArgs
    
    # robocopy返回特殊的退出代码，0-7都表示成功
    if ($LASTEXITCODE -lt 8) {
        Write-Host "  模块 $moduleName 同步成功！" -ForegroundColor Green
    } else {
        Write-Host "  模块 $moduleName 同步过程中出现错误，退出代码: $LASTEXITCODE" -ForegroundColor Red
    }
}

# 同步其他重要文件
Write-Host "`n正在同步其他重要文件..." -ForegroundColor Cyan

# 同步根目录下的重要文件
$rootFiles = @(
    "composer.json",
    "composer.lock",
    "README.md",
    ".htaccess"
)

foreach ($file in $rootFiles) {
    $sourcePath = "$currentDir\$file"
    $targetPath = "$TargetRepoPath\$file"
    
    if (Test-Path $sourcePath) {
        Write-Host "  正在同步文件: $file" -ForegroundColor Cyan
        Copy-Item -Path $sourcePath -Destination $targetPath -Force
        Write-Host "  文件 $file 同步成功！" -ForegroundColor Green
    }
}

Write-Host "`n所有文件同步完成！" -ForegroundColor Green
Write-Host "当前目录 D:\yiyuan 已成功同步到 $TargetRepoPath" -ForegroundColor Green
