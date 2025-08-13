# PowerShell 脚本：自动下载 PHP 扩展

$phpVersion = "8.2.9"
$architecture = "x64"  # 或 "x86" 根据系统架构
$threadSafe = ""       # 或 "-nts" 用于非线程安全版本

# 下载 URL
$downloadUrl = "https://windows.php.net/downloads/releases/php-$phpVersion$threadSafe-Win32-vs16-$architecture.zip"
$tempFile = "$env:TEMP\php-$phpVersion.zip"
$extractPath = "$env:TEMP\php-$phpVersion"

Write-Host "正在下载 PHP $phpVersion..."
Invoke-WebRequest -Uri $downloadUrl -OutFile $tempFile

Write-Host "正在解压..."
Expand-Archive -Path $tempFile -DestinationPath $extractPath -Force

# 复制扩展文件到当前 PHP 安装目录
$currentPhpPath = Split-Path (php --ini | Select-String "Loaded Configuration File" | ForEach-Object { $_.ToString().Split(":")[1].Trim() })
$extPath = Join-Path $currentPhpPath "ext"

# 复制 GD 和 PDO 扩展
$extensions = @("php_gd.dll", "php_pdo_mysql.dll")
foreach ($ext in $extensions) {
    $sourcePath = Join-Path "$extractPath\php-$phpVersion\ext" $ext
    $destPath = Join-Path $extPath $ext
    
    if (Test-Path $sourcePath) {
        Copy-Item $sourcePath $destPath -Force
        Write-Host "✅ 已复制 $ext"
    } else {
        Write-Host "❌ 未找到 $ext"
    }
}

# 清理临时文件
Remove-Item $tempFile -Force
Remove-Item $extractPath -Recurse -Force

Write-Host "下载完成！请重启 Web 服务器。"