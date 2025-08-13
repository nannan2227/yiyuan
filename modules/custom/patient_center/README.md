# 患者中心功能说明

本目录为 patient_center（患者中心）自定义模块，包含医保计算器、药物查询、就诊指南等功能扩展。

- patient_center.info.yml：模块声明文件。
- patient_center.module：主文件，内含医保计算器表单示例。

医保计算器表单类 InsuranceCalculatorForm 可注册为菜单路由或区块，供前端调用。

如需扩展药物查询、就诊指南等功能，可在 patient_center.module 中继续添加表单类、API 集成等。
