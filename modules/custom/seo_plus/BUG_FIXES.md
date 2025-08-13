# SEO优化模块 - BUG修复文档

本文档详细记录了SEO优化模块中发现的BUG及其修复方法，供开发团队参考。

## 1. 模块主文件 (seo_plus.module)

### 1.1 硬编码的配置值

**问题描述**：
模块主文件中存在多处硬编码的配置值，如logo路径、联系电话和可用语言等。这些值应该从配置系统中获取。

**修复方法**：
使用配置系统获取这些值，例如：

```php
// 修改前
'logo' => \Drupal::request()->getSchemeAndHttpHost() . '/themes/custom/hospital_theme/logo.png',
'contactPoint' => [
  '@type' => 'ContactPoint',
  'telephone' => '+86-10-12345678',
  'contactType' => 'customer service',
  'availableLanguage' => ['Chinese', 'English'],
],

// 修改后
'logo' => \Drupal::request()->getSchemeAndHttpHost() . \Drupal::config('seo_plus.settings')->get('site_logo'),
'contactPoint' => [
  '@type' => 'ContactPoint',
  'telephone' => \Drupal::config('seo_plus.settings')->get('contact_phone'),
  'contactType' => 'customer service',
  'availableLanguage' => array_values(array_filter(\Drupal::config('seo_plus.settings')->get('available_languages'))),
],
```

### 1.2 已弃用的函数

**问题描述**：
使用了已弃用的`file_create_url()`函数，这在Drupal 10中已被移除。

**修复方法**：
使用新的文件URL生成服务：

```php
// 修改前
$doctor_data['image'] = file_create_url($image_uri);

// 修改后
$doctor_data['image'] = \Drupal::service('file_url_generator')->generateAbsoluteString($image_uri);
```

### 1.3 实体字段检查不完整

**问题描述**：
在访问实体字段时，没有充分检查字段是否存在、是否为空以及实体是否存在。

**修复方法**：
添加更完整的检查：

```php
// 修改前
'medicalSpecialty' => $entity->hasField('field_doctor_specialty') ? $entity->get('field_doctor_specialty')->entity->getName() : '',

// 修改后
'medicalSpecialty' => ($entity->hasField('field_doctor_specialty') && !$entity->get('field_doctor_specialty')->isEmpty() && $entity->get('field_doctor_specialty')->entity) ? $entity->get('field_doctor_specialty')->entity->getName() : '',
```

### 1.4 缺少功能开关检查

**问题描述**：
模块中的功能没有根据配置中的开关设置进行检查，可能导致即使功能被禁用也会执行相关代码。

**修复方法**：
在相关函数中添加配置检查：

```php
// 添加配置检查
$config = \Drupal::config('seo_plus.settings');
if (!$config->get('enable_structured_data')) {
  return;
}
```

### 1.5 缺少地址信息

**问题描述**：
结构化数据中缺少地址信息，这对于医疗机构的SEO非常重要。

**修复方法**：
添加地址信息处理函数：

```php
/**
 * 获取地址结构化数据。
 */
function _seo_plus_get_address_data() {
  $config = \Drupal::config('seo_plus.structured_data');
  
  // 如果没有设置街道地址，则返回空数组
  if (empty($config->get('street_address'))) {
    return [];
  }
  
  $address = [
    '@type' => 'PostalAddress',
    'streetAddress' => $config->get('street_address'),
  ];
  
  // 添加可选字段
  if (!empty($config->get('address_locality'))) {
    $address['addressLocality'] = $config->get('address_locality');
  }
  
  // ... 其他地址字段
  
  return $address;
}
```

## 2. 模板文件

### 2.1 错误的图片路径

**问题描述**：
在`seo-plus-pubmed-block.html.twig`模板中，使用了不正确的图片路径：

```twig
<img src="/{{ base_path ~ directory }}/images/pubmed-logo.png" alt="PubMed" class="pubmed-logo">
```

这个路径假设图片位于主题目录中，但实际上它应该位于模块目录中。

**修复方法**：
修改为使用模块路径：

```twig
<img src="{{ base_path }}modules/custom/seo_plus/images/pubmed-logo.png" alt="PubMed" class="pubmed-logo">
```

## 3. JavaScript文件

### 3.1 缺少QRCode库依赖

**问题描述**：
在`seo_plus.js`文件中，微信二维码生成功能依赖于未定义的QRCode库：

```javascript
if (typeof QRCode !== 'undefined') {
  new QRCode(qrContainer[0], {
    text: url,
    width: 200,
    height: 200
  });
}
```

**修复方法**：
在`seo_plus.libraries.yml`文件中添加QRCode库依赖：

```yaml
qrcode:
  remote: https://github.com/davidshimjs/qrcodejs
  version: 0.0.1
  license:
    name: MIT
    url: https://github.com/davidshimjs/qrcodejs/blob/master/LICENSE
  js:
    https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js: { type: external, minified: true }
```

## 4. 安装文件

### 4.1 缺少图片目录和默认图片

**问题描述**：
安装文件中缺少创建图片目录和添加默认PubMed logo图片的代码。

**修复方法**：
在安装文件中添加相关代码：

```php
// 在seo_plus_install()函数中添加
// 创建模块所需的目录
$directories = [
  'public://seo_plus',
  'public://seo_plus/images',
];

foreach ($directories as $directory) {
  if (!file_exists($directory)) {
    \Drupal::service('file_system')->prepareDirectory($directory, FileSystemInterface::CREATE_DIRECTORY | FileSystemInterface::MODIFY_PERMISSIONS);
  }
}

// 复制默认的PubMed logo
$module_path = \Drupal::service('extension.list.module')->getPath('seo_plus');
$pubmed_logo_source = $module_path . '/images/pubmed-logo.png';
$pubmed_logo_destination = 'public://seo_plus/images/pubmed-logo.png';

if (file_exists($pubmed_logo_source)) {
  \Drupal::service('file_system')->copy($pubmed_logo_source, $pubmed_logo_destination, FileSystemInterface::EXISTS_REPLACE);
}
```

## 5. 配置文件

### 5.1 缺少配置Schema

**问题描述**：
缺少配置Schema文件，这会导致配置系统无法正确验证配置值。

**修复方法**：
创建`config/schema/seo_plus.schema.yml`文件，定义配置结构。

## 6. 性能优化

### 6.1 缺少性能优化功能

**问题描述**：
虽然模块声称提供性能优化功能，但缺少相关实现代码。

**修复方法**：
添加`hook_page_attachments_alter()`实现，提供以下功能：
- 延迟加载设置
- 脚本优化（预加载、延迟加载）
- CSS优化（关键CSS、预加载字体）
- 缓存控制

```php
/**
 * Implements hook_page_attachments_alter().
 */
function seo_plus_page_attachments_alter(array &$attachments) {
  $config = \Drupal::config('seo_plus.performance');
  
  // 如果启用了延迟加载
  if ($config->get('enable_lazy_loading')) {
    // 添加延迟加载偏移量设置
    $attachments['#attached']['drupalSettings']['seoPlus']['lazyLoading'] = [
      'offset' => $config->get('lazy_loading_offset') ?: 200,
      'elements' => array_values(array_filter($config->get('lazy_loading_elements'))),
    ];
  }
  
  // ... 其他性能优化代码
}
```

## 7. 面包屑导航增强

### 7.1 缺少面包屑导航增强功能

**问题描述**：
虽然模块声称提供面包屑导航增强功能，但缺少相关实现代码。

**修复方法**：
添加`hook_preprocess_html()`实现：

```php
/**
 * Implements hook_preprocess_html().
 */
function seo_plus_preprocess_html(&$variables) {
  $config = \Drupal::config('seo_plus.settings');
  
  // 如果启用了面包屑导航增强
  if ($config->get('enable_breadcrumb_enhance')) {
    $variables['attributes']['class'][] = 'seo-plus-breadcrumb-enhance';
  }
}
```

## 8. 缺失的文件

### 8.1 缺少PubMed Logo图片

**问题描述**：
模块引用了`pubmed-logo.png`文件，但该文件不存在。

**修复方法**：
在`images`目录中添加PubMed Logo图片。

## 9. 总结

通过以上修复，SEO优化模块的主要BUG已经得到解决，模块功能更加完整和稳定。这些修复包括：

1. 使用配置系统替代硬编码值
2. 更新已弃用的函数
3. 完善实体字段检查
4. 添加功能开关检查
5. 修复模板文件中的路径问题
6. 添加缺失的功能实现
7. 添加缺失的文件

这些修复将确保模块在Drupal 9和10环境中正常工作，并提供更好的用户体验和SEO效果。