/**
 * @file
 * 关于我们模块JavaScript。
 */

(function ($, Drupal, once) {
  'use strict';

  /**
   * 关于我们模块行为。
   */
  Drupal.behaviors.aboutPlus = {
    attach: function (context, settings) {
      // 跨境医疗服务增强
      once('aboutPlusCrossborder', '.about-plus-crossborder-block', context).forEach(function (element) {
        const $block = $(element);
        const $serviceItems = $block.find('.service-item');
        
        // 添加鼠标悬停效果
        $serviceItems.hover(
          function () {
            $(this).addClass('service-item-hover');
          },
          function () {
            $(this).removeClass('service-item-hover');
          }
        );
        
        // 添加点击效果
        $serviceItems.on('click', function () {
          const serviceName = $(this).find('h4').text();
          // 跟踪点击事件
          if (typeof gtag !== 'undefined') {
            gtag('event', 'service_click', {
              'event_category': 'crossborder',
              'event_label': serviceName
            });
          }
        });
      });
      
      // 认证与合规增强
      once('aboutPlusCompliance', '.about-plus-compliance-block', context).forEach(function (element) {
        const $block = $(element);
        const $certificationItems = $block.find('.certification-item');
        
        // 添加鼠标悬停效果
        $certificationItems.hover(
          function () {
            $(this).addClass('certification-item-hover');
          },
          function () {
            $(this).removeClass('certification-item-hover');
          }
        );
        
        // 添加点击效果，显示更多信息
        $certificationItems.on('click', function () {
          const $content = $(this).find('.certification-content');
          const certName = $(this).find('h4').text();
          
          if ($content.hasClass('expanded')) {
            $content.removeClass('expanded');
            $(this).removeClass('expanded');
          } else {
            $certificationItems.find('.certification-content').removeClass('expanded');
            $certificationItems.removeClass('expanded');
            $content.addClass('expanded');
            $(this).addClass('expanded');
            
            // 跟踪点击事件
            if (typeof gtag !== 'undefined') {
              gtag('event', 'certification_click', {
                'event_category': 'compliance',
                'event_label': certName
              });
            }
          }
        });
      });
      
      // 医院使命与价值观增强
      once('aboutPlusMission', '.about-plus-mission-block', context).forEach(function (element) {
        const $block = $(element);
        const $valueItems = $block.find('.value-item');
        
        // 添加鼠标悬停效果
        $valueItems.hover(
          function () {
            $(this).addClass('value-item-hover');
          },
          function () {
            $(this).removeClass('value-item-hover');
          }
        );
        
        // 添加国际合作伙伴轮播效果
        const $partners = $block.find('.partner');
        let currentPartner = 0;
        
        // 如果有多于4个合作伙伴，则启用轮播
        if ($partners.length > 4) {
          setInterval(function () {
            $partners.eq(currentPartner).fadeOut(500, function () {
              currentPartner = (currentPartner + 1) % $partners.length;
              $partners.eq(currentPartner).fadeIn(500);
            });
          }, 3000);
        }
      });
    }
  };
})(jQuery, Drupal, once);