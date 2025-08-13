<?php

namespace Drupal\seo_plus\Form;

use Drupal\Core\Form\ConfigFormBase;
use Drupal\Core\Form\FormStateInterface;

/**
 * 配置性能优化设置。
 */
class PerformanceSettingsForm extends ConfigFormBase {

  /**
   * {@inheritdoc}
   */
  protected function getEditableConfigNames() {
    return [
      'seo_plus.performance',
    ];
  }

  /**
   * {@inheritdoc}
   */
  public function getFormId() {
    return 'seo_plus_performance_settings';
  }

  /**
   * {@inheritdoc}
   */
  public function buildForm(array $form, FormStateInterface $form_state) {
    $config = $this->config('seo_plus.performance');

    $form['image_optimization'] = [
      '#type' => 'details',
      '#title' => $this->t('图片优化'),
      '#open' => TRUE,
    ];

    $form['image_optimization']['enable_image_optimization'] = [
      '#type' => 'checkbox',
      '#title' => $this->t('启用图片优化'),
      '#description' => $this->t('自动优化上传的图片，减小文件大小。'),
      '#default_value' => $config->get('enable_image_optimization') !== NULL ? $config->get('enable_image_optimization') : TRUE,
    ];

    $form['image_optimization']['image_quality'] = [
      '#type' => 'number',
      '#title' => $this->t('图片质量'),
      '#description' => $this->t('JPEG和WebP图片的质量（1-100）。'),
      '#min' => 1,
      '#max' => 100,
      '#default_value' => $config->get('image_quality') ?: 85,
      '#states' => [
        'visible' => [
          ':input[name="enable_image_optimization"]' => ['checked' => TRUE],
        ],
      ],
    ];

    $form['image_optimization']['convert_to_webp'] = [
      '#type' => 'checkbox',
      '#title' => $this->t('转换为WebP格式'),
      '#description' => $this->t('将JPEG和PNG图片转换为WebP格式（如果浏览器支持）。'),
      '#default_value' => $config->get('convert_to_webp') !== NULL ? $config->get('convert_to_webp') : TRUE,
      '#states' => [
        'visible' => [
          ':input[name="enable_image_optimization"]' => ['checked' => TRUE],
        ],
      ],
    ];

    $form['lazy_loading'] = [
      '#type' => 'details',
      '#title' => $this->t('延迟加载'),
      '#open' => TRUE,
    ];

    $form['lazy_loading']['enable_lazy_loading'] = [
      '#type' => 'checkbox',
      '#title' => $this->t('启用延迟加载'),
      '#description' => $this->t('为图片和iframe启用延迟加载。'),
      '#default_value' => $config->get('enable_lazy_loading') !== NULL ? $config->get('enable_lazy_loading') : TRUE,
    ];

    $form['lazy_loading']['lazy_loading_offset'] = [
      '#type' => 'number',
      '#title' => $this->t('延迟加载偏移量'),
      '#description' => $this->t('在元素进入视口前多少像素开始加载（提前加载）。'),
      '#min' => 0,
      '#max' => 1000,
      '#default_value' => $config->get('lazy_loading_offset') ?: 200,
      '#states' => [
        'visible' => [
          ':input[name="enable_lazy_loading"]' => ['checked' => TRUE],
        ],
      ],
    ];

    $form['lazy_loading']['lazy_loading_elements'] = [
      '#type' => 'checkboxes',
      '#title' => $this->t('延迟加载元素'),
      '#options' => [
        'img' => $this->t('图片'),
        'iframe' => $this->t('iframe'),
        'video' => $this->t('视频'),
      ],
      '#default_value' => $config->get('lazy_loading_elements') ?: ['img', 'iframe', 'video'],
      '#states' => [
        'visible' => [
          ':input[name="enable_lazy_loading"]' => ['checked' => TRUE],
        ],
      ],
    ];

    $form['script_optimization'] = [
      '#type' => 'details',
      '#title' => $this->t('脚本优化'),
      '#open' => TRUE,
    ];

    $form['script_optimization']['enable_script_optimization'] = [
      '#type' => 'checkbox',
      '#title' => $this->t('启用脚本优化'),
      '#description' => $this->t('优化JavaScript脚本加载。'),
      '#default_value' => $config->get('enable_script_optimization') !== NULL ? $config->get('enable_script_optimization') : TRUE,
    ];

    $form['script_optimization']['defer_scripts'] = [
      '#type' => 'checkbox',
      '#title' => $this->t('延迟加载脚本'),
      '#description' => $this->t('为非关键脚本添加defer属性。'),
      '#default_value' => $config->get('defer_scripts') !== NULL ? $config->get('defer_scripts') : TRUE,
      '#states' => [
        'visible' => [
          ':input[name="enable_script_optimization"]' => ['checked' => TRUE],
        ],
      ],
    ];

    $form['script_optimization']['preload_scripts'] = [
      '#type' => 'textarea',
      '#title' => $this->t('预加载脚本'),
      '#description' => $this->t('需要预加载的关键脚本路径，每行一个。'),
      '#default_value' => $config->get('preload_scripts') ?: "/themes/custom/hospital_theme/js/main.js\n/core/misc/drupal.js",
      '#rows' => 5,
      '#states' => [
        'visible' => [
          ':input[name="enable_script_optimization"]' => ['checked' => TRUE],
        ],
      ],
    ];

    $form['css_optimization'] = [
      '#type' => 'details',
      '#title' => $this->t('CSS优化'),
      '#open' => TRUE,
    ];

    $form['css_optimization']['enable_css_optimization'] = [
      '#type' => 'checkbox',
      '#title' => $this->t('启用CSS优化'),
      '#description' => $this->t('优化CSS加载。'),
      '#default_value' => $config->get('enable_css_optimization') !== NULL ? $config->get('enable_css_optimization') : TRUE,
    ];

    $form['css_optimization']['critical_css'] = [
      '#type' => 'textarea',
      '#title' => $this->t('关键CSS'),
      '#description' => $this->t('内联到页面头部的关键CSS。'),
      '#default_value' => $config->get('critical_css') ?: "/* 关键CSS */\nbody { font-family: Arial, sans-serif; }\n.header { background-color: #fff; }",
      '#rows' => 10,
      '#states' => [
        'visible' => [
          ':input[name="enable_css_optimization"]' => ['checked' => TRUE],
        ],
      ],
    ];

    $form['css_optimization']['preload_fonts'] = [
      '#type' => 'textarea',
      '#title' => $this->t('预加载字体'),
      '#description' => $this->t('需要预加载的字体路径，每行一个。'),
      '#default_value' => $config->get('preload_fonts') ?: "/themes/custom/hospital_theme/fonts/main.woff2",
      '#rows' => 5,
      '#states' => [
        'visible' => [
          ':input[name="enable_css_optimization"]' => ['checked' => TRUE],
        ],
      ],
    ];

    $form['cache_control'] = [
      '#type' => 'details',
      '#title' => $this->t('缓存控制'),
      '#open' => TRUE,
    ];

    $form['cache_control']['enable_cache_control'] = [
      '#type' => 'checkbox',
      '#title' => $this->t('启用缓存控制'),
      '#description' => $this->t('添加缓存控制头。'),
      '#default_value' => $config->get('enable_cache_control') !== NULL ? $config->get('enable_cache_control') : TRUE,
    ];

    $form['cache_control']['cache_max_age'] = [
      '#type' => 'number',
      '#title' => $this->t('最大缓存时间'),
      '#description' => $this->t('静态资源的最大缓存时间（秒）。'),
      '#min' => 0,
      '#default_value' => $config->get('cache_max_age') ?: 2592000, // 30天
      '#states' => [
        'visible' => [
          ':input[name="enable_cache_control"]' => ['checked' => TRUE],
        ],
      ],
    ];

    $form['cache_control']['cache_s_maxage'] = [
      '#type' => 'number',
      '#title' => $this->t('共享缓存最大时间'),
      '#description' => $this->t('CDN等共享缓存的最大缓存时间（秒）。'),
      '#min' => 0,
      '#default_value' => $config->get('cache_s_maxage') ?: 604800, // 7天
      '#states' => [
        'visible' => [
          ':input[name="enable_cache_control"]' => ['checked' => TRUE],
        ],
      ],
    ];

    return parent::buildForm($form, $form_state);
  }

  /**
   * {@inheritdoc}
   */
  public function submitForm(array &$form, FormStateInterface $form_state) {
    $this->config('seo_plus.performance')
      ->set('enable_image_optimization', $form_state->getValue('enable_image_optimization'))
      ->set('image_quality', $form_state->getValue('image_quality'))
      ->set('convert_to_webp', $form_state->getValue('convert_to_webp'))
      ->set('enable_lazy_loading', $form_state->getValue('enable_lazy_loading'))
      ->set('lazy_loading_offset', $form_state->getValue('lazy_loading_offset'))
      ->set('lazy_loading_elements', $form_state->getValue('lazy_loading_elements'))
      ->set('enable_script_optimization', $form_state->getValue('enable_script_optimization'))
      ->set('defer_scripts', $form_state->getValue('defer_scripts'))
      ->set('preload_scripts', $form_state->getValue('preload_scripts'))
      ->set('enable_css_optimization', $form_state->getValue('enable_css_optimization'))
      ->set('critical_css', $form_state->getValue('critical_css'))
      ->set('preload_fonts', $form_state->getValue('preload_fonts'))
      ->set('enable_cache_control', $form_state->getValue('enable_cache_control'))
      ->set('cache_max_age', $form_state->getValue('cache_max_age'))
      ->set('cache_s_maxage', $form_state->getValue('cache_s_maxage'))
      ->save();

    parent::submitForm($form, $form_state);
  }

}