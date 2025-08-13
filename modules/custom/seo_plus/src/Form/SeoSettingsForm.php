<?php

namespace Drupal\seo_plus\Form;

use Drupal\Core\Form\ConfigFormBase;
use Drupal\Core\Form\FormStateInterface;

/**
 * 配置SEO优化模块的设置。
 */
class SeoSettingsForm extends ConfigFormBase {

  /**
   * {@inheritdoc}
   */
  protected function getEditableConfigNames() {
    return [
      'seo_plus.settings',
    ];
  }

  /**
   * {@inheritdoc}
   */
  public function getFormId() {
    return 'seo_plus_settings';
  }

  /**
   * {@inheritdoc}
   */
  public function buildForm(array $form, FormStateInterface $form_state) {
    $config = $this->config('seo_plus.settings');

    $form['general'] = [
      '#type' => 'details',
      '#title' => $this->t('一般设置'),
      '#open' => TRUE,
    ];

    $form['general']['site_name'] = [
      '#type' => 'textfield',
      '#title' => $this->t('医院名称'),
      '#description' => $this->t('用于结构化数据中的组织名称。'),
      '#default_value' => $config->get('site_name') ?: \Drupal::config('system.site')->get('name'),
      '#required' => TRUE,
    ];

    $form['general']['site_logo'] = [
      '#type' => 'textfield',
      '#title' => $this->t('医院Logo URL'),
      '#description' => $this->t('用于结构化数据中的组织Logo。'),
      '#default_value' => $config->get('site_logo') ?: '/themes/custom/hospital_theme/logo.png',
    ];

    $form['general']['contact_phone'] = [
      '#type' => 'textfield',
      '#title' => $this->t('联系电话'),
      '#description' => $this->t('用于结构化数据中的联系点。'),
      '#default_value' => $config->get('contact_phone') ?: '+86-10-12345678',
    ];

    $form['general']['available_languages'] = [
      '#type' => 'checkboxes',
      '#title' => $this->t('可用语言'),
      '#description' => $this->t('用于结构化数据中的可用语言。'),
      '#options' => [
        'Chinese' => $this->t('中文'),
        'English' => $this->t('英文'),
      ],
      '#default_value' => $config->get('available_languages') ?: ['Chinese', 'English'],
    ];

    $form['features'] = [
      '#type' => 'details',
      '#title' => $this->t('功能设置'),
      '#open' => TRUE,
    ];

    $form['features']['enable_structured_data'] = [
      '#type' => 'checkbox',
      '#title' => $this->t('启用结构化数据'),
      '#description' => $this->t('为医院、医生、健康资讯和专科服务添加结构化数据。'),
      '#default_value' => $config->get('enable_structured_data') !== NULL ? $config->get('enable_structured_data') : TRUE,
    ];

    $form['features']['enable_social_share'] = [
      '#type' => 'checkbox',
      '#title' => $this->t('启用社交分享'),
      '#description' => $this->t('为医生和健康资讯页面添加社交分享按钮。'),
      '#default_value' => $config->get('enable_social_share') !== NULL ? $config->get('enable_social_share') : TRUE,
    ];

    $form['features']['enable_pubmed_links'] = [
      '#type' => 'checkbox',
      '#title' => $this->t('启用PubMed链接'),
      '#description' => $this->t('为医生页面添加PubMed学术文献链接。'),
      '#default_value' => $config->get('enable_pubmed_links') !== NULL ? $config->get('enable_pubmed_links') : TRUE,
    ];

    $form['features']['enable_article_meta'] = [
      '#type' => 'checkbox',
      '#title' => $this->t('启用文章元数据'),
      '#description' => $this->t('为健康资讯页面添加医学审核人和参考文献。'),
      '#default_value' => $config->get('enable_article_meta') !== NULL ? $config->get('enable_article_meta') : TRUE,
    ];

    $form['features']['enable_lazy_loading'] = [
      '#type' => 'checkbox',
      '#title' => $this->t('启用延迟加载'),
      '#description' => $this->t('为图片和iframe启用延迟加载，提高页面加载速度。'),
      '#default_value' => $config->get('enable_lazy_loading') !== NULL ? $config->get('enable_lazy_loading') : TRUE,
    ];

    $form['features']['enable_breadcrumb_enhance'] = [
      '#type' => 'checkbox',
      '#title' => $this->t('启用面包屑导航增强'),
      '#description' => $this->t('为面包屑导航添加结构化数据。'),
      '#default_value' => $config->get('enable_breadcrumb_enhance') !== NULL ? $config->get('enable_breadcrumb_enhance') : TRUE,
    ];

    return parent::buildForm($form, $form_state);
  }

  /**
   * {@inheritdoc}
   */
  public function submitForm(array &$form, FormStateInterface $form_state) {
    $this->config('seo_plus.settings')
      ->set('site_name', $form_state->getValue('site_name'))
      ->set('site_logo', $form_state->getValue('site_logo'))
      ->set('contact_phone', $form_state->getValue('contact_phone'))
      ->set('available_languages', $form_state->getValue('available_languages'))
      ->set('enable_structured_data', $form_state->getValue('enable_structured_data'))
      ->set('enable_social_share', $form_state->getValue('enable_social_share'))
      ->set('enable_pubmed_links', $form_state->getValue('enable_pubmed_links'))
      ->set('enable_article_meta', $form_state->getValue('enable_article_meta'))
      ->set('enable_lazy_loading', $form_state->getValue('enable_lazy_loading'))
      ->set('enable_breadcrumb_enhance', $form_state->getValue('enable_breadcrumb_enhance'))
      ->save();

    parent::submitForm($form, $form_state);
  }

}