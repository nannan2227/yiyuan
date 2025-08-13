<?php

namespace Drupal\seo_plus\Form;

use Drupal\Core\Form\ConfigFormBase;
use Drupal\Core\Form\FormStateInterface;

/**
 * 配置结构化数据设置。
 */
class StructuredDataSettingsForm extends ConfigFormBase {

  /**
   * {@inheritdoc}
   */
  protected function getEditableConfigNames() {
    return [
      'seo_plus.structured_data',
    ];
  }

  /**
   * {@inheritdoc}
   */
  public function getFormId() {
    return 'seo_plus_structured_data_settings';
  }

  /**
   * {@inheritdoc}
   */
  public function buildForm(array $form, FormStateInterface $form_state) {
    $config = $this->config('seo_plus.structured_data');

    $form['organization'] = [
      '#type' => 'details',
      '#title' => $this->t('医疗机构结构化数据'),
      '#open' => TRUE,
    ];

    $form['organization']['org_type'] = [
      '#type' => 'select',
      '#title' => $this->t('机构类型'),
      '#options' => [
        'MedicalOrganization' => $this->t('医疗机构 (MedicalOrganization)'),
        'Hospital' => $this->t('医院 (Hospital)'),
        'Pharmacy' => $this->t('药房 (Pharmacy)'),
        'Physician' => $this->t('医生诊所 (Physician)'),
        'MedicalClinic' => $this->t('医疗诊所 (MedicalClinic)'),
      ],
      '#default_value' => $config->get('org_type') ?: 'MedicalOrganization',
      '#required' => TRUE,
    ];

    $form['organization']['address'] = [
      '#type' => 'details',
      '#title' => $this->t('地址信息'),
      '#open' => TRUE,
    ];

    $form['organization']['address']['street_address'] = [
      '#type' => 'textfield',
      '#title' => $this->t('街道地址'),
      '#default_value' => $config->get('street_address') ?: '',
    ];

    $form['organization']['address']['address_locality'] = [
      '#type' => 'textfield',
      '#title' => $this->t('城市'),
      '#default_value' => $config->get('address_locality') ?: '',
    ];

    $form['organization']['address']['address_region'] = [
      '#type' => 'textfield',
      '#title' => $this->t('省/自治区/直辖市'),
      '#default_value' => $config->get('address_region') ?: '',
    ];

    $form['organization']['address']['postal_code'] = [
      '#type' => 'textfield',
      '#title' => $this->t('邮政编码'),
      '#default_value' => $config->get('postal_code') ?: '',
    ];

    $form['organization']['address']['address_country'] = [
      '#type' => 'textfield',
      '#title' => $this->t('国家'),
      '#default_value' => $config->get('address_country') ?: '中国',
    ];

    $form['organization']['geo'] = [
      '#type' => 'details',
      '#title' => $this->t('地理位置'),
      '#open' => TRUE,
    ];

    $form['organization']['geo']['latitude'] = [
      '#type' => 'textfield',
      '#title' => $this->t('纬度'),
      '#default_value' => $config->get('latitude') ?: '',
    ];

    $form['organization']['geo']['longitude'] = [
      '#type' => 'textfield',
      '#title' => $this->t('经度'),
      '#default_value' => $config->get('longitude') ?: '',
    ];

    $form['doctor'] = [
      '#type' => 'details',
      '#title' => $this->t('医生结构化数据'),
      '#open' => TRUE,
    ];

    $form['doctor']['doctor_type'] = [
      '#type' => 'select',
      '#title' => $this->t('医生类型'),
      '#options' => [
        'Physician' => $this->t('医师 (Physician)'),
        'Person' => $this->t('个人 (Person)'),
      ],
      '#default_value' => $config->get('doctor_type') ?: 'Physician',
    ];

    $form['doctor']['doctor_fields'] = [
      '#type' => 'checkboxes',
      '#title' => $this->t('包含的医生字段'),
      '#options' => [
        'name' => $this->t('姓名'),
        'description' => $this->t('描述'),
        'medicalSpecialty' => $this->t('专业'),
        'image' => $this->t('照片'),
        'jobTitle' => $this->t('职称'),
        'alumniOf' => $this->t('学历'),
      ],
      '#default_value' => $config->get('doctor_fields') ?: ['name', 'description', 'medicalSpecialty', 'image', 'jobTitle', 'alumniOf'],
    ];

    $form['article'] = [
      '#type' => 'details',
      '#title' => $this->t('健康资讯结构化数据'),
      '#open' => TRUE,
    ];

    $form['article']['article_type'] = [
      '#type' => 'select',
      '#title' => $this->t('文章类型'),
      '#options' => [
        'MedicalWebPage' => $this->t('医疗网页 (MedicalWebPage)'),
        'Article' => $this->t('文章 (Article)'),
        'NewsArticle' => $this->t('新闻文章 (NewsArticle)'),
        'BlogPosting' => $this->t('博客文章 (BlogPosting)'),
      ],
      '#default_value' => $config->get('article_type') ?: 'MedicalWebPage',
    ];

    $form['article']['article_fields'] = [
      '#type' => 'checkboxes',
      '#title' => $this->t('包含的文章字段'),
      '#options' => [
        'headline' => $this->t('标题'),
        'datePublished' => $this->t('发布日期'),
        'dateModified' => $this->t('修改日期'),
        'publisher' => $this->t('发布者'),
        'description' => $this->t('摘要'),
        'image' => $this->t('图片'),
        'reviewedBy' => $this->t('审核人'),
      ],
      '#default_value' => $config->get('article_fields') ?: ['headline', 'datePublished', 'dateModified', 'publisher', 'description', 'image', 'reviewedBy'],
    ];

    $form['service'] = [
      '#type' => 'details',
      '#title' => $this->t('专科服务结构化数据'),
      '#open' => TRUE,
    ];

    $form['service']['service_type'] = [
      '#type' => 'select',
      '#title' => $this->t('服务类型'),
      '#options' => [
        'MedicalProcedure' => $this->t('医疗程序 (MedicalProcedure)'),
        'MedicalTest' => $this->t('医疗检查 (MedicalTest)'),
        'Service' => $this->t('服务 (Service)'),
      ],
      '#default_value' => $config->get('service_type') ?: 'MedicalProcedure',
    ];

    $form['service']['service_fields'] = [
      '#type' => 'checkboxes',
      '#title' => $this->t('包含的服务字段'),
      '#options' => [
        'name' => $this->t('名称'),
        'description' => $this->t('描述'),
        'performedBy' => $this->t('执行者'),
        'offers' => $this->t('价格'),
      ],
      '#default_value' => $config->get('service_fields') ?: ['name', 'description', 'performedBy', 'offers'],
    ];

    return parent::buildForm($form, $form_state);
  }

  /**
   * {@inheritdoc}
   */
  public function submitForm(array &$form, FormStateInterface $form_state) {
    $this->config('seo_plus.structured_data')
      ->set('org_type', $form_state->getValue('org_type'))
      ->set('street_address', $form_state->getValue('street_address'))
      ->set('address_locality', $form_state->getValue('address_locality'))
      ->set('address_region', $form_state->getValue('address_region'))
      ->set('postal_code', $form_state->getValue('postal_code'))
      ->set('address_country', $form_state->getValue('address_country'))
      ->set('latitude', $form_state->getValue('latitude'))
      ->set('longitude', $form_state->getValue('longitude'))
      ->set('doctor_type', $form_state->getValue('doctor_type'))
      ->set('doctor_fields', $form_state->getValue('doctor_fields'))
      ->set('article_type', $form_state->getValue('article_type'))
      ->set('article_fields', $form_state->getValue('article_fields'))
      ->set('service_type', $form_state->getValue('service_type'))
      ->set('service_fields', $form_state->getValue('service_fields'))
      ->save();

    parent::submitForm($form, $form_state);
  }

}