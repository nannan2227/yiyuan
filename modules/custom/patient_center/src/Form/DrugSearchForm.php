<?php

namespace Drupal\patient_center\Form;

use Drupal\Core\Form\FormBase;
use Drupal\Core\Form\FormStateInterface;
use Drupal\Core\Language\LanguageManagerInterface;
use Symfony\Component\DependencyInjection\ContainerInterface;

/**
 * 药物查询表单类。
 */
class DrugSearchForm extends FormBase {

  /**
   * 语言管理器服务。
   *
   * @var \Drupal\Core\Language\LanguageManagerInterface
   */
  protected $languageManager;

  /**
   * 构造函数。
   *
   * @param \Drupal\Core\Language\LanguageManagerInterface $language_manager
   *   语言管理器服务。
   */
  public function __construct(LanguageManagerInterface $language_manager) {
    $this->languageManager = $language_manager;
  }

  /**
   * {@inheritdoc}
   */
  public static function create(ContainerInterface $container) {
    return new static(
      $container->get('language_manager')
    );
  }

  /**
   * {@inheritdoc}
   */
  public function getFormId() {
    return 'drug_search_form';
  }

  /**
   * {@inheritdoc}
   */
  public function buildForm(array $form, FormStateInterface $form_state) {
    // 获取当前语言
    $language = $this->languageManager->getCurrentLanguage()->getId();
    
    $form['#prefix'] = '<div id="drug-search-form-wrapper" class="patient-center-form">';
    $form['#suffix'] = '</div>';
    
    $form['drug_name'] = [
      '#type' => 'textfield',
      '#title' => $language == 'zh-hant' ? $this->t('藥物名稱') : $this->t('药物名称'),
      '#required' => TRUE,
      '#autocomplete_route_name' => 'patient_center.drug_autocomplete',
    ];
    
    $form['submit'] = [
      '#type' => 'submit',
      '#value' => $language == 'zh-hant' ? $this->t('搜索') : $this->t('搜索'),
      '#attributes' => [
        'class' => ['btn', 'btn-primary'],
      ],
    ];
    
    if ($form_state->has('result')) {
      $drug = $form_state->get('result');
      
      $form['result_container'] = [
        '#type' => 'container',
        '#attributes' => [
          'class' => ['drug-result'],
        ],
      ];
      
      $form['result_container']['name'] = [
        '#markup' => '<h3>' . $drug['name'] . '</h3>',
      ];
      
      $form['result_container']['details'] = [
        '#type' => 'container',
        '#attributes' => [
          'class' => ['drug-details'],
        ],
      ];
      
      $form['result_container']['details']['generic_name'] = [
        '#markup' => '<div><strong>' . ($language == 'zh-hant' ? $this->t('通用名稱') : $this->t('通用名称')) . '：</strong> ' . $drug['generic_name'] . '</div>',
      ];
      
      $form['result_container']['details']['manufacturer'] = [
        '#markup' => '<div><strong>' . ($language == 'zh-hant' ? $this->t('生產廠家') : $this->t('生产厂家')) . '：</strong> ' . $drug['manufacturer'] . '</div>',
      ];
      
      $form['result_container']['details']['category'] = [
        '#markup' => '<div><strong>' . ($language == 'zh-hant' ? $this->t('藥物分類') : $this->t('药物分类')) . '：</strong> ' . $drug['category'] . '</div>',
      ];
      
      $form['result_container']['details']['insurance'] = [
        '#markup' => '<div><strong>' . ($language == 'zh-hant' ? $this->t('醫保類別') : $this->t('医保类别')) . '：</strong> ' . $drug['insurance'] . '</div>',
      ];
      
      $form['result_container']['details']['description'] = [
        '#markup' => '<div><strong>' . ($language == 'zh-hant' ? $this->t('藥物說明') : $this->t('药物说明')) . '：</strong></div><div class="drug-description">' . $drug['description'] . '</div>',
      ];
    }
    
    return $form;
  }
  
  /**
   * {@inheritdoc}
   */
  public function submitForm(array &$form, FormStateInterface $form_state) {
    $drug_name = $form_state->getValue('drug_name');
    
    // 模拟药物查询结果
    $drug = [
      'name' => $drug_name,
      'generic_name' => '模拟通用名',
      'manufacturer' => '模拟制药有限公司',
      'category' => '处方药',
      'insurance' => '医保乙类',
      'description' => '这是一段模拟的药物说明，包含用法用量、适应症、禁忌症等信息。实际应用中应当连接到药物数据库获取真实信息。',
    ];
    
    $form_state->set('result', $drug);
    $form_state->setRebuild();
  }
}