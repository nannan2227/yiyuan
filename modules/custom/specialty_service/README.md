# 专科服务内容类型与字段配置说明

本目录下为 specialty_service（专科服务）内容类型的 YAML 配置示例，可通过 Drupal 配置管理导入实现自动化建模。

- specialty_service.info.yml：模块声明文件。
- specialty_service.module：自定义模块主文件。
- content_type.specialty_service.yml：内容类型定义。
- taxonomy_vocabulary.specialty_category.yml：科室分类法。
- field.field.node.specialty_service.*.yml：各字段定义。

导入方法：
1. 将本目录下 YAML 文件放入 config/sync 目录。
2. 通过 Drupal 后台“配置管理”导入。
3. 启用 specialty_service 模块。

如需自动化批量导入、字段扩展或功能增强，可在 specialty_service.module 中添加 hook 实现。
