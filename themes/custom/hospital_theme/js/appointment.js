/**
 * 预约按钮功能
 * 实现悬浮预约按钮和预约表单的交互
 */

(function ($, Drupal, once) {
  'use strict';

  /**
   * 初始化预约按钮功能
   */
  Drupal.behaviors.appointmentButton = {
    attach: function (context, settings) {
      once('appointmentButton', '.appointment-button', context).forEach(function (button) {
        initAppointmentButton(button);
      });
    }
  };

  /**
   * 初始化预约按钮
   * @param {HTMLElement} button - 预约按钮元素
   */
  function initAppointmentButton(button) {
    const $button = $(button);
    
    // 点击预约按钮显示预约表单
    $button.on('click', function(e) {
      e.preventDefault();
      
      // 检查是否已经存在预约表单
      if ($('.appointment-form-modal').length) {
        $('.appointment-form-modal').addClass('visible');
        return;
      }
      
      // 创建预约表单模态框
      createAppointmentModal();
    });
  }

  /**
   * 创建预约表单模态框
   */
  function createAppointmentModal() {
    // 获取用户语言和地域
    const userLang = $('html').attr('lang') || 'zh-hans';
    const userRegion = localStorage.getItem('userRegion') || (userLang === 'zh-hant' ? 'HK' : 'CN');
    
    // 根据用户地域选择不同的表单字段和验证方式
    const isHongKong = userRegion === 'HK';
    
    // 表单标题
    const formTitle = isHongKong ? '預約診症' : '预约就诊';
    
    // 创建模态框HTML
    const modalHtml = `
      <div class="appointment-form-modal">
        <div class="appointment-form-container">
          <button class="close-modal" aria-label="关闭">&times;</button>
          <h2>${formTitle}</h2>
          <form id="appointment-form" class="appointment-form">
            <div class="form-item">
              <label for="name">${isHongKong ? '姓名' : '姓名'} <span class="required">*</span></label>
              <input type="text" id="name" name="name" required>
            </div>
            
            <div class="form-item">
              <label for="phone">${isHongKong ? '電話' : '手机'} <span class="required">*</span></label>
              <input type="tel" id="phone" name="phone" required>
            </div>
            
            <div class="form-item">
              <label for="email">${isHongKong ? '電郵' : '邮箱'}</label>
              <input type="email" id="email" name="email">
            </div>
            
            ${isHongKong ? `
              <div class="form-item">
                <label for="hkid">香港身份證號碼 (首4位) <span class="required">*</span></label>
                <input type="text" id="hkid" name="hkid" placeholder="例如: A123" required maxlength="4">
              </div>
            ` : `
              <div class="form-item">
                <label for="id-card">身份证号码 (选填)</label>
                <input type="text" id="id-card" name="id_card">
              </div>
            `}
            
            <div class="form-item">
              <label for="department">${isHongKong ? '專科' : '科室'} <span class="required">*</span></label>
              <select id="department" name="department" required>
                <option value="">${isHongKong ? '請選擇' : '请选择'}</option>
                <option value="cardiology">${isHongKong ? '心臟科' : '心血管科'}</option>
                <option value="obgyn">${isHongKong ? '婦產科' : '妇产科'}</option>
                <option value="pediatrics">${isHongKong ? '兒科' : '儿科'}</option>
                <option value="dermatology">${isHongKong ? '皮膚科' : '皮肤科'}</option>
                <option value="orthopedics">${isHongKong ? '骨科' : '骨科'}</option>
                <option value="oncology">${isHongKong ? '腫瘤科' : '肿瘤科'}</option>
                <option value="neurology">${isHongKong ? '神經科' : '神经科'}</option>
                <option value="checkup">${isHongKong ? '體檢' : '体检'}</option>
              </select>
            </div>
            
            <div class="form-item">
              <label for="preferred-date">${isHongKong ? '期望日期' : '期望日期'} <span class="required">*</span></label>
              <input type="date" id="preferred-date" name="preferred_date" required min="${new Date().toISOString().split('T')[0]}">
            </div>
            
            <div class="form-item">
              <label for="preferred-time">${isHongKong ? '期望時間' : '期望时间'} <span class="required">*</span></label>
              <select id="preferred-time" name="preferred_time" required>
                <option value="">${isHongKong ? '請選擇' : '请选择'}</option>
                <option value="morning">${isHongKong ? '上午 (9:00-12:00)' : '上午 (9:00-12:00)'}</option>
                <option value="afternoon">${isHongKong ? '下午 (14:00-17:00)' : '下午 (14:00-17:00)'}</option>
                <option value="evening">${isHongKong ? '晚上 (18:00-20:00)' : '晚上 (18:00-20:00)'}</option>
              </select>
            </div>
            
            <div class="form-item">
              <label for="message">${isHongKong ? '備註' : '备注'}</label>
              <textarea id="message" name="message" rows="3"></textarea>
            </div>
            
            ${isHongKong ? '' : `
              <div class="form-item checkbox-item">
                <input type="checkbox" id="medical-insurance" name="medical_insurance">
                <label for="medical-insurance">使用医保</label>
              </div>
              
              <div class="insurance-details" style="display: none;">
                <div class="form-item">
                  <label for="insurance-type">医保类型 <span class="required">*</span></label>
                  <select id="insurance-type" name="insurance_type">
                    <option value="">请选择</option>
                    <option value="social">社会医疗保险</option>
                    <option value="commercial">商业医疗保险</option>
                    <option value="both">社保+商保</option>
                  </select>
                </div>
                
                <div class="form-item">
                  <label for="insurance-id">医保卡号 <span class="required">*</span></label>
                  <input type="text" id="insurance-id" name="insurance_id">
                </div>
              </div>
            `}
            
            <div class="form-item checkbox-item">
              <input type="checkbox" id="privacy-policy" name="privacy_policy" required>
              <label for="privacy-policy">
                ${isHongKong ? 
                  '我已閱讀並同意<a href="/zh-hant/privacy-policy" target="_blank">私隱政策</a>' : 
                  '我已阅读并同意<a href="/zh-hans/privacy-policy" target="_blank">隐私政策</a>'}
                <span class="required">*</span>
              </label>
            </div>
            
            <div class="form-actions">
              <button type="submit" class="button button-accent">${isHongKong ? '提交預約' : '提交预约'}</button>
            </div>
          </form>
        </div>
      </div>
    `;
    
    // 添加模态框到页面
    $('body').append(modalHtml);
    
    // 显示模态框
    setTimeout(function() {
      $('.appointment-form-modal').addClass('visible');
    }, 10);
    
    // 关闭模态框
    $('.close-modal').on('click', function() {
      $('.appointment-form-modal').removeClass('visible');
      setTimeout(function() {
        $('.appointment-form-modal').remove();
      }, 300);
    });
    
    // 点击模态框外部关闭
    $('.appointment-form-modal').on('click', function(e) {
      if ($(e.target).hasClass('appointment-form-modal')) {
        $('.appointment-form-modal').removeClass('visible');
        setTimeout(function() {
          $('.appointment-form-modal').remove();
        }, 300);
      }
    });
    
    // 医保选项切换
    $('#medical-insurance').on('change', function() {
      if ($(this).is(':checked')) {
        $('.insurance-details').slideDown();
        $('#insurance-type, #insurance-id').prop('required', true);
      } else {
        $('.insurance-details').slideUp();
        $('#insurance-type, #insurance-id').prop('required', false);
      }
    });
    
    // 表单提交处理
    $('#appointment-form').on('submit', function(e) {
      e.preventDefault();
      
      // 收集表单数据
      const formData = $(this).serialize();
      
      // 显示加载状态
      const $submitButton = $(this).find('button[type="submit"]');
      const originalText = $submitButton.text();
      $submitButton.prop('disabled', true).text(isHongKong ? '處理中...' : '处理中...');
      
      // 模拟表单提交
      setTimeout(function() {
        // 隐藏表单，显示成功消息
        $('.appointment-form-container').html(`
          <div class="appointment-success">
            <div class="success-icon">✓</div>
            <h2>${isHongKong ? '預約成功！' : '预约成功！'}</h2>
            <p>${isHongKong ? 
              '感謝您的預約。我們的工作人員將在24小時內與您聯繫確認詳情。' : 
              '感谢您的预约。我们的工作人员将在24小时内与您联系确认详情。'}</p>
            ${isHongKong ? 
              '<p>您亦可通過WhatsApp <a href="https://wa.me/85212345678" target="_blank">+852 1234 5678</a> 聯繫我們。</p>' : 
              '<p>您也可以通过微信扫描下方二维码关注我们的公众号获取更多信息。</p><div class="qrcode-container"><img src="/themes/custom/hospital_theme/images/wechat-qrcode.png" alt="微信二维码" class="wechat-qrcode"></div>'}
            <button class="button close-success">${isHongKong ? '關閉' : '关闭'}</button>
          </div>
        `);
        
        // 绑定关闭按钮事件
        $('.close-success').on('click', function() {
          $('.appointment-form-modal').removeClass('visible');
          setTimeout(function() {
            $('.appointment-form-modal').remove();
          }, 300);
        });
      }, 1500);
    });
  }

})(jQuery, Drupal, once);