/**
 * 医保计算器功能
 * 实现医保报销计算和费用估算
 */

(function ($, Drupal, once) {
  'use strict';

  /**
   * 初始化医保计算器功能
   */
  Drupal.behaviors.medicalCalculator = {
    attach: function (context, settings) {
      once('medicalCalculator', '.medical-calculator', context).forEach(function (calculator) {
        initMedicalCalculator(calculator);
      });
    }
  };

  /**
   * 初始化医保计算器
   * @param {HTMLElement} calculator - 医保计算器元素
   */
  function initMedicalCalculator(calculator) {
    const $calculator = $(calculator);
    const $form = $calculator.find('form');
    
    // 初始化表单字段显示/隐藏逻辑
    initFormFieldsVisibility($form);
    
    // 绑定表单提交事件
    $form.on('submit', function(e) {
      e.preventDefault();
      calculateReimbursement($form);
    });
    
    // 绑定重置按钮事件
    $form.find('.reset-calculator').on('click', function() {
      resetCalculator($form);
    });
  }

  /**
   * 初始化表单字段显示/隐藏逻辑
   * @param {jQuery} $form - 表单jQuery对象
   */
  function initFormFieldsVisibility($form) {
    // 根据保险类型显示/隐藏相关字段
    $form.find('[name="insurance_type"]').on('change', function() {
      const insuranceType = $(this).val();
      
      // 隐藏所有条件性字段
      $form.find('.social-insurance-fields, .commercial-insurance-fields').hide();
      
      // 根据选择显示相关字段
      if (insuranceType === 'social' || insuranceType === 'both') {
        $form.find('.social-insurance-fields').show();
      }
      
      if (insuranceType === 'commercial' || insuranceType === 'both') {
        $form.find('.commercial-insurance-fields').show();
      }
    });
    
    // 根据是否有商业保险显示/隐藏相关字段
    $form.find('[name="has_commercial_insurance"]').on('change', function() {
      if ($(this).is(':checked')) {
        $form.find('.commercial-insurance-fields').show();
      } else {
        $form.find('.commercial-insurance-fields').hide();
      }
    });
    
    // 根据是否有社保显示/隐藏相关字段
    $form.find('[name="has_social_insurance"]').on('change', function() {
      if ($(this).is(':checked')) {
        $form.find('.social-insurance-fields').show();
      } else {
        $form.find('.social-insurance-fields').hide();
      }
    });
    
    // 根据是否有医保卡显示/隐藏相关字段
    $form.find('[name="has_medical_card"]').on('change', function() {
      if ($(this).is(':checked')) {
        $form.find('.medical-card-fields').show();
      } else {
        $form.find('.medical-card-fields').hide();
      }
    });
  }

  /**
   * 计算医保报销金额
   * @param {jQuery} $form - 表单jQuery对象
   */
  function calculateReimbursement($form) {
    // 获取表单数据
    const formData = {
      region: $form.find('[name="region"]').val(),
      insuranceType: $form.find('[name="insurance_type"]').val(),
      treatmentType: $form.find('[name="treatment_type"]').val(),
      hospitalLevel: $form.find('[name="hospital_level"]').val(),
      totalCost: parseFloat($form.find('[name="total_cost"]').val()) || 0,
      hasSocialInsurance: $form.find('[name="has_social_insurance"]').is(':checked'),
      socialInsuranceType: $form.find('[name="social_insurance_type"]').val(),
      hasCommercialInsurance: $form.find('[name="has_commercial_insurance"]').is(':checked'),
      commercialInsuranceLimit: parseFloat($form.find('[name="commercial_insurance_limit"]').val()) || 0,
      hasMedicalCard: $form.find('[name="has_medical_card"]').is(':checked'),
      medicalCardBalance: parseFloat($form.find('[name="medical_card_balance"]').val()) || 0
    };
    
    // 计算结果
    const result = performCalculation(formData);
    
    // 显示结果
    displayResult($form, result);
  }

  /**
   * 执行医保报销计算
   * @param {Object} data - 表单数据
   * @return {Object} 计算结果
   */
  function performCalculation(data) {
    // 初始化结果对象
    const result = {
      totalCost: data.totalCost,
      socialReimbursement: 0,
      commercialReimbursement: 0,
      medicalCardPayment: 0,
      selfPayment: data.totalCost,
      reimbursementRate: 0
    };
    
    // 社保报销计算
    if (data.hasSocialInsurance) {
      let socialReimbursementRate = 0;
      let deductible = 0;
      let maxReimbursement = 0;
      
      // 根据地区、医院等级和社保类型确定报销比例和起付线
      switch (data.region) {
        case 'beijing':
          if (data.hospitalLevel === 'tertiary') {
            socialReimbursementRate = data.socialInsuranceType === 'employee' ? 0.85 : 0.75;
            deductible = 1800;
            maxReimbursement = 300000;
          } else if (data.hospitalLevel === 'secondary') {
            socialReimbursementRate = data.socialInsuranceType === 'employee' ? 0.9 : 0.8;
            deductible = 1300;
            maxReimbursement = 300000;
          } else {
            socialReimbursementRate = data.socialInsuranceType === 'employee' ? 0.95 : 0.85;
            deductible = 800;
            maxReimbursement = 300000;
          }
          break;
        case 'shanghai':
          if (data.hospitalLevel === 'tertiary') {
            socialReimbursementRate = data.socialInsuranceType === 'employee' ? 0.85 : 0.75;
            deductible = 2000;
            maxReimbursement = 500000;
          } else if (data.hospitalLevel === 'secondary') {
            socialReimbursementRate = data.socialInsuranceType === 'employee' ? 0.9 : 0.8;
            deductible = 1500;
            maxReimbursement = 500000;
          } else {
            socialReimbursementRate = data.socialInsuranceType === 'employee' ? 0.95 : 0.85;
            deductible = 1000;
            maxReimbursement = 500000;
          }
          break;
        case 'guangzhou':
          if (data.hospitalLevel === 'tertiary') {
            socialReimbursementRate = data.socialInsuranceType === 'employee' ? 0.8 : 0.7;
            deductible = 1500;
            maxReimbursement = 400000;
          } else if (data.hospitalLevel === 'secondary') {
            socialReimbursementRate = data.socialInsuranceType === 'employee' ? 0.85 : 0.75;
            deductible = 1200;
            maxReimbursement = 400000;
          } else {
            socialReimbursementRate = data.socialInsuranceType === 'employee' ? 0.9 : 0.8;
            deductible = 800;
            maxReimbursement = 400000;
          }
          break;
        case 'shenzhen':
          if (data.hospitalLevel === 'tertiary') {
            socialReimbursementRate = data.socialInsuranceType === 'employee' ? 0.8 : 0.7;
            deductible = 1500;
            maxReimbursement = 450000;
          } else if (data.hospitalLevel === 'secondary') {
            socialReimbursementRate = data.socialInsuranceType === 'employee' ? 0.85 : 0.75;
            deductible = 1200;
            maxReimbursement = 450000;
          } else {
            socialReimbursementRate = data.socialInsuranceType === 'employee' ? 0.9 : 0.8;
            deductible = 800;
            maxReimbursement = 450000;
          }
          break;
        default:
          if (data.hospitalLevel === 'tertiary') {
            socialReimbursementRate = data.socialInsuranceType === 'employee' ? 0.75 : 0.65;
            deductible = 1500;
            maxReimbursement = 200000;
          } else if (data.hospitalLevel === 'secondary') {
            socialReimbursementRate = data.socialInsuranceType === 'employee' ? 0.8 : 0.7;
            deductible = 1000;
            maxReimbursement = 200000;
          } else {
            socialReimbursementRate = data.socialInsuranceType === 'employee' ? 0.85 : 0.75;
            deductible = 500;
            maxReimbursement = 200000;
          }
      }
      
      // 根据治疗类型调整报销比例
      if (data.treatmentType === 'outpatient') {
        socialReimbursementRate *= 0.5; // 门诊报销比例通常较低
        deductible = Math.max(deductible / 2, 300); // 门诊起付线通常较低
        maxReimbursement = Math.min(maxReimbursement, 20000); // 门诊最高报销限额通常较低
      } else if (data.treatmentType === 'emergency') {
        socialReimbursementRate *= 0.7; // 急诊报销比例介于门诊和住院之间
        deductible = Math.max(deductible / 1.5, 500);
        maxReimbursement = Math.min(maxReimbursement, 50000);
      }
      
      // 计算社保报销金额
      if (data.totalCost > deductible) {
        const reimbursableCost = Math.min(data.totalCost - deductible, maxReimbursement);
        result.socialReimbursement = reimbursableCost * socialReimbursementRate;
      }
    }
    
    // 商业保险报销计算
    if (data.hasCommercialInsurance) {
      // 商业保险通常报销社保报销后的剩余部分，但不超过保额
      const remainingCost = data.totalCost - result.socialReimbursement;
      result.commercialReimbursement = Math.min(remainingCost, data.commercialInsuranceLimit);
    }
    
    // 医保卡支付计算
    if (data.hasMedicalCard) {
      // 医保卡可以支付剩余自付部分，但不超过卡内余额
      const remainingCost = data.totalCost - result.socialReimbursement - result.commercialReimbursement;
      result.medicalCardPayment = Math.min(remainingCost, data.medicalCardBalance);
    }
    
    // 计算最终自付金额
    result.selfPayment = Math.max(0, data.totalCost - result.socialReimbursement - result.commercialReimbursement - result.medicalCardPayment);
    
    // 计算总报销比例
    result.reimbursementRate = data.totalCost > 0 ? 
      ((data.totalCost - result.selfPayment) / data.totalCost * 100).toFixed(2) : 0;
    
    return result;
  }

  /**
   * 显示计算结果
   * @param {jQuery} $form - 表单jQuery对象
   * @param {Object} result - 计算结果
   */
  function displayResult($form, result) {
    // 获取或创建结果容器
    let $resultContainer = $form.next('.calculator-result');
    if (!$resultContainer.length) {
      $resultContainer = $('<div class="calculator-result"></div>');
      $form.after($resultContainer);
    }
    
    // 格式化金额
    const formatCurrency = (amount) => {
      return '¥' + amount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,');
    };
    
    // 更新结果内容
    $resultContainer.html(`
      <h3>报销估算结果</h3>
      <div class="result-item">
        <span class="result-label">总费用:</span>
        <span class="result-value">${formatCurrency(result.totalCost)}</span>
      </div>
      <div class="result-item">
        <span class="result-label">社保报销:</span>
        <span class="result-value">${formatCurrency(result.socialReimbursement)}</span>
      </div>
      <div class="result-item">
        <span class="result-label">商保报销:</span>
        <span class="result-value">${formatCurrency(result.commercialReimbursement)}</span>
      </div>
      <div class="result-item">
        <span class="result-label">医保卡支付:</span>
        <span class="result-value">${formatCurrency(result.medicalCardPayment)}</span>
      </div>
      <div class="result-item total">
        <span class="result-label">个人自付:</span>
        <span class="result-value">${formatCurrency(result.selfPayment)}</span>
      </div>
      <div class="result-item">
        <span class="result-label">报销比例:</span>
        <span class="result-value">${result.reimbursementRate}%</span>
      </div>
      <div class="result-note">
        <p>注意: 此结果仅供参考，实际报销金额以医院和保险公司最终核定为准。</p>
      </div>
    `);
    
    // 显示结果容器
    $resultContainer.slideDown();
    
    // 滚动到结果区域
    $('html, body').animate({
      scrollTop: $resultContainer.offset().top - 100
    }, 500);
  }

  /**
   * 重置计算器
   * @param {jQuery} $form - 表单jQuery对象
   */
  function resetCalculator($form) {
    // 重置表单
    $form[0].reset();
    
    // 隐藏条件性字段
    $form.find('.social-insurance-fields, .commercial-insurance-fields, .medical-card-fields').hide();
    
    // 隐藏结果
    const $resultContainer = $form.next('.calculator-result');
    if ($resultContainer.length) {
      $resultContainer.slideUp(function() {
        $resultContainer.empty();
      });
    }
  }

})(jQuery, Drupal, once);