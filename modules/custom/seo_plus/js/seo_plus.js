/**
 * @file
 * SEO优化模块JavaScript。
 */

(function ($, Drupal, once) {
  'use strict';

  /**
   * 为社交分享按钮添加行为。
   */
  Drupal.behaviors.seoSocialShare = {
    attach: function (context, settings) {
      // 处理微信分享
      once('wechat-share', '.wechat-share', context).forEach(function (element) {
        $(element).on('click', function (e) {
          e.preventDefault();
          
          // 创建QR码弹窗
          var url = $(this).data('url');
          var overlay = $('<div class="wechat-qr-overlay"></div>');
          var container = $('<div class="wechat-qr-container"></div>');
          var title = $('<h3>' + Drupal.t('微信扫码分享') + '</h3>');
          var qrContainer = $('<div class="wechat-qr-code"></div>');
          var closeBtn = $('<button class="wechat-qr-close">' + Drupal.t('关闭') + '</button>');
          
          // 添加到DOM
          container.append(title).append(qrContainer).append(closeBtn);
          overlay.append(container);
          $('body').append(overlay);
          
          // 生成QR码 (使用Drupal的QR码库)
          if (typeof QRCode !== 'undefined') {
            new QRCode(qrContainer[0], {
              text: url,
              width: 200,
              height: 200
            });
          } else {
            qrContainer.html('<p>' + Drupal.t('请长按链接并选择"复制链接"，然后在微信中粘贴分享。') + '</p><p>' + url + '</p>');
          }
          
          // 关闭按钮事件
          closeBtn.on('click', function() {
            overlay.remove();
          });
          
          // 点击背景关闭
          overlay.on('click', function(e) {
            if ($(e.target).hasClass('wechat-qr-overlay')) {
              overlay.remove();
            }
          });
        });
      });
    }
  };

  /**
   * 添加结构化数据标记。
   */
  Drupal.behaviors.seoStructuredData = {
    attach: function (context, settings) {
      once('structured-data-badge', 'article.node--type-doctor, article.node--type-health-article, article.node--type-specialty-service', context).forEach(function (element) {
        var badge = $('<div class="structured-data-badge">' + Drupal.t('此页面包含结构化数据') + '</div>');
        $(element).find('.node__content').append(badge);
      });
    }
  };

  /**
   * 延迟加载非关键资源。
   */
  Drupal.behaviors.seoLazyLoad = {
    attach: function (context, settings) {
      // 延迟加载图片
      if ('loading' in HTMLImageElement.prototype) {
        // 浏览器支持原生懒加载
        once('lazy-load', 'img[data-src]', context).forEach(function (img) {
          img.src = img.dataset.src;
          img.loading = 'lazy';
        });
      } else {
        // 回退方案：使用Intersection Observer
        if ('IntersectionObserver' in window) {
          var lazyImageObserver = new IntersectionObserver(function(entries, observer) {
            entries.forEach(function(entry) {
              if (entry.isIntersecting) {
                var lazyImage = entry.target;
                lazyImage.src = lazyImage.dataset.src;
                lazyImageObserver.unobserve(lazyImage);
              }
            });
          });
          
          once('lazy-load', 'img[data-src]', context).forEach(function (img) {
            lazyImageObserver.observe(img);
          });
        }
      }
      
      // 延迟加载iframe
      if ('IntersectionObserver' in window) {
        var lazyIframeObserver = new IntersectionObserver(function(entries, observer) {
          entries.forEach(function(entry) {
            if (entry.isIntersecting) {
              var lazyIframe = entry.target;
              lazyIframe.src = lazyIframe.dataset.src;
              lazyIframeObserver.unobserve(lazyIframe);
            }
          });
        });
        
        once('lazy-load', 'iframe[data-src]', context).forEach(function (iframe) {
          lazyIframeObserver.observe(iframe);
        });
      }
    }
  };

  /**
   * 添加医疗相关的Schema.org标记。
   */
  Drupal.behaviors.seoMedicalSchema = {
    attach: function (context, settings) {
      try {
        // 为医疗术语添加标记
        once('medical-term', '.medical-term', context).forEach(function (element) {
          var term = $(element).text();
          $(element).attr({
            'data-schema-type': 'MedicalCondition',
            'data-schema-name': term
          });
        });
        
        // 为药物名称添加标记
        once('drug-name', '.drug-name', context).forEach(function (element) {
          var drug = $(element).text();
          $(element).attr({
            'data-schema-type': 'Drug',
            'data-schema-name': drug
          });
        });
        
        // 为医疗程序添加标记
        once('medical-procedure', '.medical-procedure', context).forEach(function (element) {
          var procedure = $(element).text();
          $(element).attr({
            'data-schema-type': 'MedicalProcedure',
            'data-schema-name': procedure
          });
        });
      } catch (e) {
        console.error('SEO Plus: Error in seoMedicalSchema behavior', e);
      }
    }
  };

  /**
   * 添加面包屑导航增强。
   */
  Drupal.behaviors.seoBreadcrumbEnhance = {
    attach: function (context, settings) {
      once('breadcrumb-enhance', '.breadcrumb', context).forEach(function (element) {
        // 添加结构化数据属性
        $(element).attr('itemscope', '');
        $(element).attr('itemtype', 'https://schema.org/BreadcrumbList');
        
        // 为每个面包屑项添加结构化数据属性
        $(element).find('li').each(function(index) {
          $(this).attr({
            'itemprop': 'itemListElement',
            'itemscope': '',
            'itemtype': 'https://schema.org/ListItem'
          });
          
          var link = $(this).find('a');
          if (link.length) {
            link.attr('itemprop', 'item');
            var position = $('<meta itemprop="position" content="' + (index + 1) + '">');
            var name = $('<meta itemprop="name" content="' + link.text() + '">');
            $(this).append(position).append(name);
          } else {
            // 当前页面（无链接）
            var span = $('<span itemprop="item"></span>').text($(this).text());
            var position = $('<meta itemprop="position" content="' + (index + 1) + '">');
            var name = $('<meta itemprop="name" content="' + $(this).text() + '">');
            $(this).empty().append(span).append(position).append(name);
          }
        });
      });
    }
  };

})(jQuery, Drupal, once);