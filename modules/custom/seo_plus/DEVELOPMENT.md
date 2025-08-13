# SEO优化模块开发文档

## 模块结构

```
seo_plus/
├── config/
│   ├── install/
│   │   ├── seo_plus.settings.yml
│   │   ├── seo_plus.structured_data.yml
│   │   └── seo_plus.performance.yml
│   └── schema/
│       └── seo_plus.schema.yml
├── css/
│   └── seo_plus.css
├── images/
│   └── pubmed-logo.png
├── js/
│   └── seo_plus.js
├── src/
│   └── Form/
│       ├── SeoSettingsForm.php
│       ├── StructuredDataSettingsForm.php
│       └── PerformanceSettingsForm.php
├── templates/
│   ├── seo-plus-pubmed-block.html.twig
│   └── seo-plus-article-meta-block.html.twig
├── tests/
│   ├── src/
│   │   ├── Functional/
│   │   │   └── SeoSettingsFormTest.php
│   │   └── Unit/
│   │       └── SeoStructuredDataTest.php
├── seo_plus.info.yml
├── seo_plus.install
├── seo_plus.libraries.yml
├── seo_plus.links.menu.yml
├── seo_plus.module
├── seo_plus.permissions.yml
├── seo_plus.routing.yml
├── README.md
├── CHANGELOG.md
└── DEVELOPMENT.md
```

## 开发指南

### 添加新的结构化数据类型

1. 在`seo_plus.module`文件的`seo_plus_entity_view_alter()`函数中添加新的条件分支
2. 在`StructuredDataSettingsForm.php`文件中添加相应的配置选项
3. 在`seo_plus.structured_data.yml`文件中添加默认配置
4. 在`seo_plus.schema.yml`文件中添加配置结构定义

### 添加新的性能优化功能

1. 在`seo_plus.module`文件的相应钩子函数中添加新的功能
2. 在`PerformanceSettingsForm.php`文件中添加相应的配置选项
3. 在`seo_plus.performance.yml`文件中添加默认配置
4. 在`seo_plus.schema.yml`文件中添加配置结构定义
5. 如果需要，在`seo_plus.js`文件中添加相应的JavaScript代码

### 添加新的模板

1. 在`templates/`目录中创建新的Twig模板文件
2. 在`seo_plus.module`文件的`seo_plus_theme()`函数中注册新的主题钩子
3. 在相应的预处理函数中准备模板变量

## 已知问题和解决方案

### 1. 硬编码的路径

**问题**: 模块中存在硬编码的路径，如logo路径和图片路径。

**解决方案**: 使用配置系统和Drupal的文件URL生成服务。

```php
// 替换
'logo' => \Drupal::request()->getSchemeAndHttpHost() . '/themes/custom/hospital_theme/logo.png',

// 为
'logo' => \Drupal::request()->getSchemeAndHttpHost() . $this->config('seo_plus.settings')->get('site_logo'),
```

### 2. 兼容性问题

**问题**: 使用了已弃用的`file_create_url()`函数。

**解决方案**: 使用`\Drupal::service('file_url_generator')->generateAbsoluteString()`。

```php
// 替换
$doctor_data['image'] = file_create_url($image_uri);

// 为
$doctor_data['image'] = \Drupal::service('file_url_generator')->generateAbsoluteString($image_uri);
```

### 3. 实体字段检查

**问题**: 在访问实体字段时没有充分检查字段是否存在和是否为空。

**解决方案**: 添加额外的检查。

```php
// 替换
'medicalSpecialty' => $entity->hasField('field_doctor_specialty') ? $entity->get('field_doctor_specialty')->entity->getName() : '',

// 为
'medicalSpecialty' => ($entity->hasField('field_doctor_specialty') && !$entity->get('field_doctor_specialty')->isEmpty() && $entity->get('field_doctor_specialty')->entity) ? $entity->get('field_doctor_specialty')->entity->getName() : '',
```

### 4. 外部库依赖

**问题**: 微信二维码生成依赖未定义的QRCode库。

**解决方案**: 使用Drupal的库管理系统添加外部库依赖。

```yaml
# 在seo_plus.libraries.yml中添加
qrcode:
  remote: https://github.com/davidshimjs/qrcodejs
  version: 0.0.1
  license:
    name: MIT
    url: https://github.com/davidshimjs/qrcodejs/blob/master/LICENSE
  js:
    https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js: { type: external, minified: true }
```

## 测试指南

### 单元测试

运行单元测试：

```bash
cd /path/to/drupal
./vendor/bin/phpunit -c core modules/custom/seo_plus/tests/src/Unit
```

### 功能测试

运行功能测试：

```bash
cd /path/to/drupal
./vendor/bin/phpunit -c core modules/custom/seo_plus/tests/src/Functional
```

## 性能考虑

- 结构化数据生成可能会增加页面渲染时间，考虑使用缓存
- 社交分享按钮的JavaScript应该延迟加载
- 图片优化应该在上传时进行，而不是在渲染时进行

## 安全考虑

- 所有用户输入应该经过适当的过滤和转义
- 配置表单应该使用适当的权限控制
- 外部库应该从可信源加载，并定期更新