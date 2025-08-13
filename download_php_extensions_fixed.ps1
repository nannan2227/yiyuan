# PowerShell 脚本：自动下载 PHP 扩展（修复版）

# 设置执行策略（如果需要）
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser -Force

$phpVersion = "8.2.9"
$architecture = "x64"  # 或 "x86" 根据系统架构
$threadSafe = ""       # 或 "-nts" 用于非线程安全版本

# 修复后的下载 URL（移除多余的反引号和空格）
$downloadUrl = "https://windows.php.net/downloads/releases/php-$phpVersion$threadSafe-Win32-vs16-$architecture.zip"
$tempFile = "$env:TEMP\php-$phpVersion.zip"
$extractPath = "$env:TEMP\php-$phpVersion"

Write-Host "=== PHP 扩展自动下载脚本 ===" -ForegroundColor Green
Write-Host "PHP 版本: $phpVersion"
Write-Host "架构: $architecture"
Write-Host "下载 URL: $downloadUrl"
Write-Host ""

try {
    # 检查网络连接
    Write-Host "检查网络连接..." -ForegroundColor Yellow
    Test-NetConnection -ComputerName "windows.php.net" -Port 443 -InformationLevel Quiet
    
    # 下载文件
    Write-Host "正在下载 PHP $phpVersion..." -ForegroundColor Yellow
    $ProgressPreference = 'SilentlyContinue'  # 隐藏进度条以提高性能
    Invoke-WebRequest -Uri $downloadUrl -OutFile $tempFile -UseBasicParsing
    
    if (Test-Path $tempFile) {
        $fileSize = (Get-Item $tempFile).Length / 1MB
        Write-Host "✅ 下载完成，文件大小: $([math]::Round($fileSize, 2)) MB" -ForegroundColor Green
    } else {
        throw "下载失败：文件不存在"
    }
    
    # 解压文件
    Write-Host "正在解压..." -ForegroundColor Yellow
    if (Test-Path $extractPath) {
        Remove-Item $extractPath -Recurse -Force
    }
    Expand-Archive -Path $tempFile -DestinationPath $extractPath -Force
    Write-Host "✅ 解压完成" -ForegroundColor Green
    
    # 获取当前 PHP 安装路径
    Write-Host "获取 PHP 安装路径..." -ForegroundColor Yellow
    
    # 方法1：通过 php --ini 获取
    $phpIniOutput = php --ini 2>$null
    if ($phpIniOutput) {
        $configLine = $phpIniOutput | Select-String "Loaded Configuration File"
        if ($configLine) {
            $iniPath = $configLine.ToString().Split(":", 2)[1].Trim()
            $currentPhpPath = Split-Path $iniPath
            Write-Host "通过 php --ini 找到路径: $currentPhpPath" -ForegroundColor Cyan
        }
    }
    
    # 方法2：如果方法1失败，尝试从环境变量获取
    if (-not $currentPhpPath -or -not (Test-Path $currentPhpPath)) {
        $phpExePath = (Get-Command php -ErrorAction SilentlyContinue).Source
        if ($phpExePath) {
            $currentPhpPath = Split-Path $phpExePath
            Write-Host "通过环境变量找到路径: $currentPhpPath" -ForegroundColor Cyan
        }
    }
    
    # 方法3：手动指定常见路径
    if (-not $currentPhpPath -or -not (Test-Path $currentPhpPath)) {
        $commonPaths = @(
            "C:\php",
            "C:\xampp\php",
            "C:\wamp64\bin\php\php$phpVersion",
            "C:\laragon\bin\php\php$phpVersion"
        )
        
        foreach ($path in $commonPaths) {
            if (Test-Path $path) {
                $currentPhpPath = $path
                Write-Host "在常见路径找到: $currentPhpPath" -ForegroundColor Cyan
                break
            }
        }
    }
    
    if (-not $currentPhpPath -or -not (Test-Path $currentPhpPath)) {
        throw "无法找到 PHP 安装路径，请手动指定"
    }
    
    $extPath = Join-Path $currentPhpPath "ext"
    
    # 检查扩展目录是否存在
    if (-not (Test-Path $extPath)) {
        Write-Host "创建扩展目录: $extPath" -ForegroundColor Yellow
        New-Item -ItemType Directory -Path $extPath -Force
    }
    
    Write-Host "PHP 路径: $currentPhpPath" -ForegroundColor Cyan
    Write-Host "扩展路径: $extPath" -ForegroundColor Cyan
    Write-Host ""
    
    # 复制扩展文件
    Write-Host "复制扩展文件..." -ForegroundColor Yellow
    $extensions = @(
        "php_gd.dll",
        "php_pdo_mysql.dll",
        "php_curl.dll",
        "php_mbstring.dll",
        "php_openssl.dll",
        "php_zip.dll",
        "php_fileinfo.dll"
    )
    
    $successCount = 0
    $failCount = 0
    
    foreach ($ext in $extensions) {
        $sourcePath = Join-Path "$extractPath\php-$phpVersion\ext" $ext
        $destPath = Join-Path $extPath $ext
        
        if (Test-Path $sourcePath) {
            try {
                Copy-Item $sourcePath $destPath -Force
                Write-Host "✅ 已复制 $ext" -ForegroundColor Green
                $successCount++
            } catch {
                Write-Host "❌ 复制失败 $ext : $($_.Exception.Message)" -ForegroundColor Red
                $failCount++
            }
        } else {
            Write-Host "❌ 源文件不存在 $ext" -ForegroundColor Red
            $failCount++
        }
    }
    
    Write-Host ""
    Write-Host "=== 复制结果 ===" -ForegroundColor Green
    Write-Host "成功: $successCount 个扩展"
    Write-Host "失败: $failCount 个扩展"
    
    # 更新 php.ini 文件
    Write-Host "\n检查 php.ini 配置..." -ForegroundColor Yellow
    $iniPath = Join-Path $currentPhpPath "php.ini"
    
    if (-not (Test-Path $iniPath)) {
        # 尝试在项目目录找到 php.ini
        $projectIniPath = "c:\code\yiyuan\php.ini"
        if (Test-Path $projectIniPath) {
            $iniPath = $projectIniPath
            Write-Host "使用项目目录的 php.ini: $iniPath" -ForegroundColor Cyan
        } else {
            Write-Host "⚠️  未找到 php.ini 文件，请手动配置扩展" -ForegroundColor Yellow
        }
    }
    
    if (Test-Path $iniPath) {
        $iniContent = Get-Content $iniPath -Raw
        $extensionsToAdd = @(
            "extension=gd",
            "extension=pdo_mysql",
            "extension=curl",
            "extension=mbstring",
            "extension=openssl",
            "extension=zip",
            "extension=fileinfo"
        )
        
        $modified = $false
        foreach ($ext in $extensionsToAdd) {
            if ($iniContent -notmatch [regex]::Escape($ext)) {
                $iniContent += "`n$ext"
                $modified = $true
                Write-Host "添加到 php.ini: $ext" -ForegroundColor Cyan
            }
        }
        
        if ($modified) {
            Set-Content -Path $iniPath -Value $iniContent
            Write-Host "✅ php.ini 已更新" -ForegroundColor Green
        } else {
            Write-Host "✅ php.ini 已包含所需扩展" -ForegroundColor Green
        }
    }
    
} catch {
    Write-Host "❌ 错误: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "详细错误信息: $($_.Exception.ToString())" -ForegroundColor Red
} finally {
    # 清理临时文件
    Write-Host "\n清理临时文件..." -ForegroundColor Yellow
    if (Test-Path $tempFile) {
        Remove-Item $tempFile -Force
        Write-Host "✅ 已删除临时下载文件" -ForegroundColor Green
    }
    if (Test-Path $extractPath) {
        Remove-Item $extractPath -Recurse -Force
        Write-Host "✅ 已删除临时解压目录" -ForegroundColor Green
    }
}

Write-Host "\n=== 脚本执行完成 ===" -ForegroundColor Green
Write-Host "请重启 Web 服务器以使更改生效。" -ForegroundColor Yellow
Write-Host "\n按任意键继续..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")