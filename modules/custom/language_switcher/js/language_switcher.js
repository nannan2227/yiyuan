/**
 * @file
 * 语言切换器JavaScript。
 */

(function ($, Drupal, once) {
  'use strict';

  /**
   * 语言切换器行为。
   */
  Drupal.behaviors.languageSwitcher = {
    attach: function (context, settings) {
      // 语言切换器下拉菜单
      once('languageSwitcherDropdown', '.language-switcher-block', context).forEach(function (element) {
        const $switcher = $(element);
        const $current = $switcher.find('.language-switcher-current');
        const $dropdown = $switcher.find('.language-switcher-dropdown');
        
        // 点击当前语言显示/隐藏下拉菜单
        $current.on('click', function (e) {
          e.stopPropagation();
          $switcher.toggleClass('active');
        });
        
        // 点击页面其他地方关闭下拉菜单
        $(document).on('click', function (e) {
          if (!$(e.target).closest('.language-switcher-block').length) {
            $switcher.removeClass('active');
          }
        });
      });
      
      // 语言地区提示
      once('languageRegionNotice', '.language-region-notice', context).forEach(function (element) {
        const $notice = $(element);
        const $switchButton = $notice.find('.region-switch-button');
        const $closeButton = $notice.find('.region-notice-close');
        
        // 切换按钮点击事件
        $switchButton.on('click', function () {
          // 获取目标语言
          const targetLanguage = $notice.hasClass('hk-region') ? 'zh-hant' : 'zh-hans';
          
          // 获取当前路径
          const currentPath = window.location.pathname;
          
          // 构建目标URL - 简化URL构建逻辑，避免错误的语言路径
          let targetUrl = '/' + targetLanguage;
          
          // 如果当前URL已经包含语言前缀，则提取不包含语言的路径部分
          if (currentPath.match(/^\/(zh-hans|zh-hant|en)\//)) {
            const pathWithoutLang = currentPath.replace(/^\/(zh-hans|zh-hant|en)/, '');
            targetUrl = '/' + targetLanguage + pathWithoutLang;
          } else if (currentPath !== '/') {
            // 如果当前路径不是根路径且没有语言前缀，直接添加
            targetUrl = '/' + targetLanguage + currentPath;
          }
          
          // 添加当前查询参数
          const queryString = window.location.search;
          if (queryString) {
            targetUrl += queryString;
          }
          
          // 跳转到目标URL
          window.location.href = targetUrl;
        });
        
        // 关闭按钮点击事件
        $closeButton.on('click', function () {
          $notice.slideUp(300, function () {
            $notice.remove();
          });
          
          // 记住用户的选择，使用localStorage
          localStorage.setItem('languageRegionNoticeDismissed', 'true');
        });
        
        // 如果用户已经关闭过提示，则不再显示
        if (localStorage.getItem('languageRegionNoticeDismissed') === 'true') {
          $notice.remove();
        }
      });
      
      // 增强语言切换器
      once('enhancedLanguageSwitcher', '.enhanced-language-switcher', context).forEach(function (element) {
        // 添加语言图标
        const $links = $(element).find('a');
        
        $links.each(function () {
          const $link = $(this);
          const hreflang = $link.attr('hreflang');
          
          // 如果链接没有图标，则添加图标
          if (!$link.find('.language-icon').length) {
            $link.prepend(`<span class="language-icon language-icon-${hreflang}"></span>`);
          }
        });
      });
      
      // 医生职称自动转换
      once('doctorTitleConverter', '.hk-doctor-title, .cn-doctor-title', context).forEach(function (element) {
        const $title = $(element);
        const titleText = $title.text().trim();
        
        // 职称映射表
        const titleMap = {
          // 内地职称 -> 香港职称
          '主任医师': '顾问医生',
          '副主任医师': '副顾问医生',
          '主治医师': '专科医生',
          '住院医师': '驻院医生',
          // 香港职称 -> 内地职称
          '顾问医生': '主任医师',
          '副顾问医生': '副主任医师',
          '专科医生': '主治医师',
          '驻院医生': '住院医师'
        };
        
        // 如果当前职称在映射表中，则显示对应的职称
        if ($title.hasClass('hk-doctor-title') && titleMap[titleText]) {
          // 添加原职称作为提示
          $title.html(`${titleMap[titleText]} <span class="original-title">(${titleText})</span>`);
        } else if ($title.hasClass('cn-doctor-title') && titleMap[titleText]) {
          // 添加原职称作为提示
          $title.html(`${titleMap[titleText]} <span class="original-title">(${titleText})</span>`);
        }
      });
      
      // 价格格式自动转换
      once('priceFormatter', '.hk-price, .cn-price', context).forEach(function (element) {
        const $price = $(element);
        const priceText = $price.text().trim();
        
        // 提取数字
        const priceMatch = priceText.match(/(\d+(\.\d+)?)/);
        
        if (priceMatch) {
          const priceValue = parseFloat(priceMatch[1]);
          
          if ($price.hasClass('hk-price')) {
            // 格式化为港币
            $price.html(`HK$ ${priceValue.toFixed(2)}`);
          } else if ($price.hasClass('cn-price')) {
            // 格式化为人民币
            $price.html(`￥ ${priceValue.toFixed(2)}`);
          }
        }
      });
    }
  };
})(jQuery, Drupal, once);