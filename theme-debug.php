<?php
/**
 * 主题诊断工具
 */

// 检查主题状态
echo "<h2>主题诊断报告</h2>";

// 检查主题文件
$theme_path = 'themes/custom/hospital_theme';
echo "<h3>主题文件检查</h3>";

$required_files = [
    'hospital_theme.info.yml',
    'hospital_theme.libraries.yml',
    'css/style.css',
    'css/responsive.css',
    'js/main.js',
    'templates/page/page.html.twig'
];

foreach ($required_files as $file) {
    $full_path = $theme_path . '/' . $file;
    if (file_exists($full_path)) {
        echo "✅ {$file} - 存在<br>";
    } else {
        echo "❌ {$file} - 缺失<br>";
    }
}

// 检查CSS/JS文件大小
echo "<h3>资源文件大小</h3>";
$css_file = $theme_path . '/css/style.css';
if (file_exists($css_file)) {
    echo "style.css: " . filesize($css_file) . " bytes<br>";
}

$js_file = $theme_path . '/js/main.js';
if (file_exists($js_file)) {
    echo "main.js: " . filesize($js_file) . " bytes<br>";
}

echo "<h3>PHP错误检查</h3>";
if (function_exists('error_get_last')) {
    $error = error_get_last();
    if ($error) {
        echo "最后错误: " . $error['message'] . "<br>";
        echo "文件: " . $error['file'] . "<br>";
        echo "行号: " . $error['line'] . "<br>";
    } else {
        echo "✅ 无PHP错误<br>";
    }
}
?>