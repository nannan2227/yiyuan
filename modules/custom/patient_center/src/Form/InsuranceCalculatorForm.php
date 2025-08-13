<?php

namespace Drupal\patient_center\Form;

use Drupal\Core\Form\FormBase;
use Drupal\Core\Form\FormStateInterface;
use Drupal\Core\Language\LanguageManagerInterface;
use Symfony\Component\DependencyInjection\ContainerInterface;

/**
 * 医保计算器表单类。
 */
class InsuranceCalculatorForm extends FormBase {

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
    return 'insurance_calculator_form';
  }

  /**
   * {@inheritdoc}
   */
  public function buildForm(array $form, FormStateInterface $form_state) {
    // 获取当前语言
    $language = $this->languageManager->getCurrentLanguage()->getId();
    
    $form['#prefix'] = '<div id="insurance-calculator-form-wrapper" class="patient-center-form">';
    $form['#suffix'] = '</div>';
    
    // 根据语言调整表单
    if ($language == 'zh-hant') {
      // 香港版表单
      $form['insurance_type'] = [
        '#type' => 'select',
        '#title' => $this->t('保險類型'),
        '#options' => [
          'private' => $this->t('私人醫療保險'),
          'employer' => $this->t('僱主醫療保險'),
          'travel' => $this->t('旅遊保險'),
        ],
        '#required' => TRUE,
      ];
      
      $form['amount'] = [
        '#type' => 'number',
        '#title' => $this->t('醫療費用總額 (HK$)'),
        '#required' => TRUE,
        '#min' => 0,
        '#step' => 0.01,
      ];
      
      $form['deductible'] = [
        '#type' => 'number',
        '#title' => $this->t('自付額 (HK$)'),
        '#default_value' => 0,
        '#min' => 0,
        '#step' => 0.01,
      ];
      
      $form['rate'] = [
        '#type' => 'number',
        '#title' => $this->t('保險賠償比例(%)'),
        '#default_value' => 80,
        '#min' => 0,
        '#max' => 100,
        '#required' => TRUE,
      ];
    } else {
      // 内地版表单
      $form['insurance_type'] = [
        '#type' => 'select',
        '#title' => $this->t('医保类型'),
        '#options' => [
          'social' => $this->t('社会医疗保险'),
          'commercial' => $this->t('商业医疗保险'),
          'both' => $this->t('社保+商保'),
        ],
        '#required' => TRUE,
        '#ajax' => [
          'callback' => '::updateRateCallback',
          'wrapper' => 'insurance-calculator-form-wrapper',
          'event' => 'change',
        ],
      ];
      
      $form['amount'] = [
        '#type' => 'number',
        '#title' => $this->t('医疗费用总额 (¥)'),
        '#required' => TRUE,
        '#min' => 0,
        '#step' => 0.01,
      ];
      
      $form['deductible'] = [
        '#type' => 'number',
        '#title' => $this->t('起付线 (¥)'),
        '#default_value' => 0,
        '#min' => 0,
        '#step' => 0.01,
      ];
      
      // 根据保险类型设置默认报销比例
      $insurance_type = $form_state->getValue('insurance_type');
      $default_rate = 70; // 默认值
      
      if ($insurance_type == 'social') {
        $default_rate = 70;
      } elseif ($insurance_type == 'commercial') {
        $default_rate = 85;
      } elseif ($insurance_type == 'both') {
        $default_rate = 90;
      }
      
      $form['rate'] = [
        '#type' => 'number',
        '#title' => $this->t('报销比例(%)'),
        '#default_value' => $default_rate,
        '#min' => 0,
        '#max' => 100,
        '#required' => TRUE,
      ];
    }
    
    $form['submit'] = [
      '#type' => 'submit',
      '#value' => $language == 'zh-hant' ? $this->t('計算可賠償金額') : $this->t('计算可报销金额'),
      '#attributes' => [
        'class' => ['btn', 'btn-primary'],
      ],
    ];
    
    if ($form_state->has('result')) {
      $result = $form_state->get('result');
      $currency = $language == 'zh-hant' ? 'HK$' : '¥';
      
      $form['result_container'] = [
        '#type' => 'container',
        '#attributes' => [
          'class' => ['calculator-result'],
        ],
      ];
      
      $form['result_container']['result'] = [
        '#markup' => '<div class="result-amount"><strong>' . 
          ($language == 'zh-hant' ? 
            $this->t('可賠償金額：@currency @amount', ['@currency' => $currency, '@amount' => $result]) : 
            $this->t('可报销金额：@currency @amount', ['@currency' => $currency, '@amount' => $result])) . 
          '</strong></div>',
      ];
      
      $form['result_container']['note'] = [
        '#markup' => '<div class="result-note">' . 
          ($language == 'zh-hant' ? 
            $this->t('註：此計算結果僅供參考，實際賠償金額以保險公司審核為準。') : 
            $this->t('注：此计算结果仅供参考，实际报销金额以医保部门或保险公司审核为准。')) . 
          '</div>',
      ];
    }
    
    return $form;
  }
  
  /**
   * AJAX回调函数，根据保险类型更新报销比例。
   */
  public function updateRateCallback(array &$form, FormStateInterface $form_state) {
    return $form;
  }
  
  /**
   * {@inheritdoc}
   */
  public function submitForm(array &$form, FormStateInterface $form_state) {
    $amount = $form_state->getValue('amount');
    $rate = $form_state->getValue('rate');
    $deductible = $form_state->getValue('deductible');
    
    // 计算可报销金额
    $reimbursable_amount = max(0, $amount - $deductible);
    $result = round($reimbursable_amount * $rate / 100, 2);
    
    $form_state->set('result', $result);
    $form_state->setRebuild();
  }
}