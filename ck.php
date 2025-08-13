<?php
// 检查Drupal 10.2.0必需扩展
$required_extensions = [
    'pdo', 'pdo_mysql', 'gd', 'curl', 'mbstring', 
    'xml', 'dom', 'json', 'openssl', 'zip', 
    'fileinfo', 'tokenizer', 'filter', 'hash'
];

echo "<h2>Drupal 10.2.0 扩展检查</h2>";
foreach ($required_extensions as $ext) {
    if (extension_loaded($ext)) {
        echo "✅ {$ext} - 已加载<br>";
    } else {
        echo "❌ {$ext} - 未加载<br>";
    }
}

// 检查GD功能
echo "<h3>GD库功能检查</h3>";
if (extension_loaded('gd')) {
    $gd_info = gd_info();
    echo "GD版本: " . $gd_info['GD Version'] . "<br>";
    echo "JPEG支持: " . ($gd_info['JPEG Support'] ? '是' : '否') . "<br>";
    echo "PNG支持: " . ($gd_info['PNG Support'] ? '是' : '否') . "<br>";
    echo "WebP支持: " . (isset($gd_info['WebP Support']) && $gd_info['WebP Support'] ? '是' : '否') . "<br>";
}

// 检查PDO驱动
echo "<h3>PDO驱动检查</h3>";
if (extension_loaded('pdo')) {
    echo "可用PDO驱动: " . implode(', ', PDO::getAvailableDrivers()) . "<br>";
}
?>