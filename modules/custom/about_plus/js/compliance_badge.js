/**
 * @file
 * 合规标识JavaScript。
 */

(function ($, Drupal, once) {
  'use strict';

  /**
   * 合规标识行为。
   */
  Drupal.behaviors.aboutPlusComplianceBadge = {
    attach: function (context, settings) {
      // 添加合规标识到页面
      once('aboutPlusComplianceBadge', 'body', context).forEach(function (element) {
        // 获取当前语言
        const language = $('html').attr('lang');
        const isHK = language === 'zh-hant';
        
        // 创建合规标识
        const $complianceBadge = $(`
          <div class="compliance-badge ${isHK ? 'hk-specific-badge' : 'cn-specific-badge'}">
            <div class="compliance-badge-icon">🔒</div>
            <div class="compliance-badge-text">${isHK ? '資料加密保護' : '数据加密保护'}</div>
          </div>
        `);
        
        // 创建展开的合规信息
        const $complianceBadgeExpanded = $(`
          <div class="compliance-badge-expanded ${isHK ? 'hk-specific-badge' : 'cn-specific-badge'}">
            <button class="compliance-badge-close" aria-label="${isHK ? '關閉' : '关闭'}">×</button>
            <div class="compliance-badge-header">
              <div class="compliance-badge-header-icon">🔒</div>
              <div class="compliance-badge-header-text">${isHK ? '資料安全與隱私保護' : '数据安全与隐私保护'}</div>
            </div>
            <div class="compliance-badge-content">
              <p>${isHK ? '我們採用業界領先的加密技術保護患者數據，所有醫療記錄均經過加密存儲和傳輸。' : '我们采用业界领先的加密技术保护患者数据，所有医疗记录均经过加密存储和传输。'}</p>
              <p>${isHK ? '我們嚴格遵守醫療數據保護法規，未經患者授權絕不向第三方披露任何個人信息。' : '我们严格遵守医疗数据保护法规，未经患者授权绝不向第三方披露任何个人信息。'}</p>
            </div>
            <div class="compliance-badge-certifications">
              <div class="compliance-badge-certification">
                <div class="compliance-badge-certification-icon">✓</div>
                <div class="compliance-badge-certification-text">AES-256${isHK ? '加密' : '加密'}</div>
              </div>
              <div class="compliance-badge-certification">
                <div class="compliance-badge-certification-icon">✓</div>
                <div class="compliance-badge-certification-text">SSL${isHK ? '安全傳輸' : '安全传输'}</div>
              </div>
              <div class="compliance-badge-certification">
                <div class="compliance-badge-certification-icon">✓</div>
                <div class="compliance-badge-certification-text">${isHK ? '訪問控制' : '访问控制'}</div>
              </div>
              <div class="compliance-badge-certification">
                <div class="compliance-badge-certification-icon">✓</div>
                <div class="compliance-badge-certification-text">${isHK ? '安全審計' : '安全审计'}</div>
              </div>
            </div>
            <div class="compliance-badge-footer">
              <a href="/about-us" class="compliance-badge-footer-link">${isHK ? '了解更多' : '了解更多'}</a>
              <a href="/privacy-policy" class="compliance-badge-footer-link">${isHK ? '隱私政策' : '隐私政策'}</a>
            </div>
          </div>
        `);
        
        // 将合规标识添加到页面
        $('body').append($complianceBadge);
        $('body').append($complianceBadgeExpanded);
        
        // 点击合规标识显示详细信息
        $complianceBadge.on('click', function () {
          $complianceBadgeExpanded.toggleClass('active');
          
          // 跟踪点击事件
          if (typeof gtag !== 'undefined') {
            gtag('event', 'compliance_badge_click', {
              'event_category': 'compliance',
              'event_label': 'badge'
            });
          }
        });
        
        // 点击关闭按钮隐藏详细信息
        $complianceBadgeExpanded.find('.compliance-badge-close').on('click', function (e) {
          e.stopPropagation();
          $complianceBadgeExpanded.removeClass('active');
        });
        
        // 点击详细信息内部不关闭
        $complianceBadgeExpanded.on('click', function (e) {
          e.stopPropagation();
        });
        
        // 点击页面其他地方关闭详细信息
        $(document).on('click', function (e) {
          if (!$(e.target).closest('.compliance-badge').length && !$(e.target).closest('.compliance-badge-expanded').length) {
            $complianceBadgeExpanded.removeClass('active');
          }
        });
        
        // 在特定页面隐藏合规标识
        const currentPath = window.location.pathname;
        const hideBadgePaths = ['/privacy-policy', '/terms-of-service', '/about-us'];
        
        if (hideBadgePaths.some(path => currentPath.includes(path))) {
          $complianceBadge.hide();
        }
      });
    }
  };
})(jQuery, Drupal, once);