<?php

namespace Drupal\patient_center\Controller;

use Drupal\Core\Controller\ControllerBase;
use Drupal\Core\Language\LanguageManagerInterface;
use Symfony\Component\DependencyInjection\ContainerInterface;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;

/**
 * 患者中心控制器类。
 */
class PatientCenterController extends ControllerBase {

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
   * 就诊指南页面。
   *
   * @return array
   *   渲染数组。
   */
  public function guide() {
    // 获取当前语言
    $language = $this->languageManager->getCurrentLanguage()->getId();
    
    // 获取就诊指南
    $guides = $this->getGuides($language);
    
    // 构建渲染数组
    $build = [
      '#theme' => 'patient_center_guide_block',
      '#title' => $language == 'zh-hant' ? $this->t('就診指南') : $this->t('就诊指南'),
      '#description' => $language == 'zh-hant' ? 
        $this->t('以下是您在我院就診時需要了解的重要信息。') : 
        $this->t('以下是您在我院就诊时需要了解的重要信息。'),
      '#guides' => $guides,
      '#attached' => [
        'library' => [
          'patient_center/patient_center',
        ],
      ],
    ];
    
    return $build;
  }

  /**
   * 药物自动完成回调。
   *
   * @param \Symfony\Component\HttpFoundation\Request $request
   *   请求对象。
   *
   * @return \Symfony\Component\HttpFoundation\JsonResponse
   *   JSON响应。
   */
  public function drugAutocomplete(Request $request) {
    $results = [];
    $input = $request->query->get('q');
    
    if ($input) {
      // 模拟药物数据
      $drugs = [
        '阿司匹林' => '阿司匹林',
        '阿莫西林' => '阿莫西林',
        '奥美拉唑' => '奥美拉唑',
        '布洛芬' => '布洛芬',
        '辛伐他汀' => '辛伐他汀',
        '氯雷他定' => '氯雷他定',
        '二甲双胍' => '二甲双胍',
        '甲硝唑' => '甲硝唑',
        '氨氯地平' => '氨氯地平',
        '硝苯地平' => '硝苯地平',
      ];
      
      // 过滤匹配的药物
      foreach ($drugs as $key => $value) {
        if (stripos($key, $input) !== FALSE) {
          $results[] = [
            'value' => $key,
            'label' => $value,
          ];
        }
      }
    }
    
    return new JsonResponse($results);
  }

  /**
   * 获取就诊指南。
   *
   * @param string $language
   *   语言代码。
   *
   * @return array
   *   就诊指南数组。
   */
  protected function getGuides($language = 'zh-hans') {
    $guides = [];
    
    if ($language == 'zh-hant') {
      // 香港版就诊指南
      $guides = [
        [
          'title' => '預約流程',
          'content' => '1. 通過網站/電話預約<br>2. 選擇專科及醫生<br>3. 選擇就診時間<br>4. 確認預約信息<br>5. 收取預約確認短信',
          'icon' => 'calendar',
        ],
        [
          'title' => '就診須知',
          'content' => '1. 請提前15分鐘到達醫院<br>2. 攜帶香港身份證/護照<br>3. 如有醫療保險，請攜帶相關證明<br>4. 初診患者請提前填寫病史表',
          'icon' => 'info-circle',
        ],
        [
          'title' => '付款方式',
          'content' => '本診所接受以下付款方式：<br>- 現金(港幣)<br>- 信用卡(Visa/MasterCard/銀聯)<br>- 醫療保險直付(需提前確認)',
          'icon' => 'credit-card',
        ],
      ];
    } else {
      // 内地版就诊指南
      $guides = [
        [
          'title' => '预约流程',
          'content' => '1. 通过网站/微信预约<br>2. 选择科室及医生<br>3. 选择就诊时间<br>4. 确认预约信息<br>5. 收取预约确认短信',
          'icon' => 'calendar',
        ],
        [
          'title' => '就诊须知',
          'content' => '1. 请提前15分钟到达医院<br>2. 携带身份证/医保卡<br>3. 如有医疗保险，请携带相关证明<br>4. 初诊患者请提前填写病史表',
          'icon' => 'info-circle',
        ],
        [
          'title' => '医保报销',
          'content' => '本医院支持以下医保类型：<br>- 社会医疗保险<br>- 城乡居民医保<br>- 商业医疗保险理赔',
          'icon' => 'credit-card',
        ],
      ];
    }
    
    return $guides;
  }
}