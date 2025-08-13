/**
 * @file
 * 患者中心模块JavaScript。
 */

(function ($, Drupal, once) {
  'use strict';

  /**
   * 患者中心功能行为。
   */
  Drupal.behaviors.patientCenter = {
    attach: function (context, settings) {
      // 医保计算器表单增强
      once('insuranceCalculatorForm', '#insurance-calculator-form-wrapper', context).forEach(function (element) {
        // 添加输入值实时计算功能
        const $form = $(element);
        const $amount = $form.find('input[name="amount"]');
        const $rate = $form.find('input[name="rate"]');
        const $deductible = $form.find('input[name="deductible"]');
        const $insuranceType = $form.find('select[name="insurance_type"]');
        
        // 监听保险类型变化，自动调整报销比例
        $insuranceType.on('change', function () {
          const type = $(this).val();
          
          // 仅在未通过AJAX更新时手动更新比例
          if (!$form.hasClass('ajax-processing')) {
            if (type === 'social') {
              $rate.val(70);
            } else if (type === 'commercial') {
              $rate.val(85);
            } else if (type === 'both') {
              $rate.val(90);
            } else if (type === 'private') {
              $rate.val(80);
            } else if (type === 'employer') {
              $rate.val(85);
            } else if (type === 'travel') {
              $rate.val(70);
            }
          }
        });
      });
      
      // 药物查询表单增强
      once('drugSearchForm', '#drug-search-form-wrapper', context).forEach(function (element) {
        const $form = $(element);
        
        // 添加搜索结果高亮
        if ($form.find('.drug-result').length) {
          $form.find('.drug-result').addClass('highlight');
          setTimeout(function () {
            $form.find('.drug-result').removeClass('highlight');
          }, 500);
        }
      });
      
      // 就诊指南增强
      once('patientGuide', '.patient-center-guide-block', context).forEach(function (element) {
        const $guideItems = $(element).find('.guide-item');
        
        // 添加鼠标悬停效果
        $guideItems.hover(
          function () {
            $(this).addClass('guide-item-hover');
          },
          function () {
            $(this).removeClass('guide-item-hover');
          }
        );
        
        // 添加点击展开/收起效果
        $guideItems.find('h4').on('click', function () {
          const $content = $(this).siblings('.guide-text');
          if ($content.hasClass('expanded')) {
            $content.slideUp(200).removeClass('expanded');
            $(this).removeClass('expanded');
          } else {
            $content.slideDown(200).addClass('expanded');
            $(this).addClass('expanded');
          }
        });
        
        // 初始状态为收起
        $guideItems.find('.guide-text').hide();
      });
    }
  };
})(jQuery, Drupal, once);