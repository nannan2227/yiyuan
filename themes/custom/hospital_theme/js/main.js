/**
 * 医院官网主题JavaScript
 * 实现网站的交互功能和用户体验增强
 */

(function ($, Drupal, once) {
  'use strict';

  /**
   * 初始化医院网站功能
   */
  Drupal.behaviors.hospitalTheme = {
    attach: function (context, settings) {
      // 使用once确保代码只执行一次
      once('hospitalTheme', 'html', context).forEach(function () {
        // 初始化导航菜单
        initMobileMenu();
        
        // 初始化地域检测和语言切换
        initGeoLocationDetection();
        
        // 初始化滚动效果
        initScrollEffects();
        
        // 初始化图片延迟加载
        initLazyLoading();
        
        // 初始化医生证书悬停预览
        initDoctorCertificatePreview();
        
        // 初始化合规标识
        initComplianceBadges();
      });
    }
  };

  /**
   * 初始化移动端菜单
   */
  function initMobileMenu() {
    // 创建菜单切换按钮
    const $menuToggle = $('<button class="menu-toggle" aria-label="菜单"><span></span></button>');
    $('body').append($menuToggle);

    // 点击菜单按钮时切换菜单状态
    $menuToggle.on('click', function() {
      $('.region-primary-menu').toggleClass('active');
      $(this).toggleClass('active');
      $('body').toggleClass('menu-open');
    });

    // 点击菜单外区域关闭菜单
    $(document).on('click', function(event) {
      if (!$(event.target).closest('.region-primary-menu').length && 
          !$(event.target).closest('.menu-toggle').length && 
          $('.region-primary-menu').hasClass('active')) {
        $('.region-primary-menu').removeClass('active');
        $('.menu-toggle').removeClass('active');
        $('body').removeClass('menu-open');
      }
    });
  }

  /**
   * 初始化地域检测和语言切换
   */
  /**
   * 初始化地域检测和语言切换
   */
  function initGeoLocationDetection() {
    // 检查是否已经有语言偏好设置
    if (!localStorage.getItem('languagePreference')) {
      // 使用浏览器语言检测替代IP API
      const browserLang = navigator.language || navigator.userLanguage;
      
      if (browserLang.includes('zh-TW') || browserLang.includes('zh-HK')) {
        switchLanguage('zh-hant');
      } else if (browserLang.includes('zh-CN') || browserLang.includes('zh')) {
        switchLanguage('zh-hans');
      } else {
        switchLanguage('en');
      }
    }

    // 语言切换器点击事件
    $('.language-switcher-item').on('click', function(e) {
      e.preventDefault();
      const lang = $(this).data('language');
      switchLanguage(lang);
    });
  }

  /**
   * 切换语言
   * @param {string} lang - 语言代码 (zh-hans, zh-hant, en)
   */
  function switchLanguage(lang) {
    // 存储语言偏好
    localStorage.setItem('languagePreference', lang);
    
    // 获取当前URL
    const currentPath = window.location.pathname;
    
    // 检查URL是否已包含语言前缀
    const langPattern = /^\/(zh-hans|zh-hant|en)\//;
    const match = currentPath.match(langPattern);
    
    if (match) {
      // 替换现有语言前缀
      const newPath = currentPath.replace(langPattern, `/${lang}/`);
      window.location.href = newPath;
    } else {
      // 添加语言前缀
      window.location.href = `/${lang}${currentPath}`;
    }
  }

  /**
   * 初始化滚动效果
   */
  function initScrollEffects() {
    // 滚动时显示/隐藏返回顶部按钮
    $(window).on('scroll', function() {
      if ($(this).scrollTop() > 300) {
        $('.back-to-top').fadeIn();
      } else {
        $('.back-to-top').fadeOut();
      }
      
      // 滚动时固定导航栏
      if ($(this).scrollTop() > 100) {
        $('.region-header').addClass('fixed');
      } else {
        $('.region-header').removeClass('fixed');
      }
    });

    // 点击返回顶部按钮
    $('.back-to-top').on('click', function(e) {
      e.preventDefault();
      $('html, body').animate({scrollTop: 0}, 800);
    });

    // 平滑滚动到锚点
    $('a[href^="#"]:not([href="#"])').on('click', function(e) {
      e.preventDefault();
      const target = $(this.hash);
      if (target.length) {
        $('html, body').animate({
          scrollTop: target.offset().top - 100
        }, 800);
      }
    });
  }

  /**
   * 初始化图片延迟加载
   */
  function initLazyLoading() {
    // 检查浏览器是否支持IntersectionObserver
    if ('IntersectionObserver' in window) {
      const lazyImageObserver = new IntersectionObserver(function(entries, observer) {
        entries.forEach(function(entry) {
          if (entry.isIntersecting) {
            const lazyImage = entry.target;
            lazyImage.src = lazyImage.dataset.src;
            if (lazyImage.dataset.srcset) {
              lazyImage.srcset = lazyImage.dataset.srcset;
            }
            lazyImage.classList.remove('lazy');
            lazyImageObserver.unobserve(lazyImage);
          }
        });
      });

      // 观察所有懒加载图片
      document.querySelectorAll('img.lazy').forEach(function(lazyImage) {
        lazyImageObserver.observe(lazyImage);
      });
    } else {
      // 回退方案：简单的滚动事件监听
      let lazyImages = [].slice.call(document.querySelectorAll('img.lazy'));
      let active = false;

      const lazyLoad = function() {
        if (active === false) {
          active = true;

          setTimeout(function() {
            lazyImages.forEach(function(lazyImage) {
              if ((lazyImage.getBoundingClientRect().top <= window.innerHeight && lazyImage.getBoundingClientRect().bottom >= 0) && getComputedStyle(lazyImage).display !== 'none') {
                lazyImage.src = lazyImage.dataset.src;
                if (lazyImage.dataset.srcset) {
                  lazyImage.srcset = lazyImage.dataset.srcset;
                }
                lazyImage.classList.remove('lazy');

                lazyImages = lazyImages.filter(function(image) {
                  return image !== lazyImage;
                });

                if (lazyImages.length === 0) {
                  document.removeEventListener('scroll', lazyLoad);
                  window.removeEventListener('resize', lazyLoad);
                  window.removeEventListener('orientationchange', lazyLoad);
                }
              }
            });

            active = false;
          }, 200);
        }
      };

      document.addEventListener('scroll', lazyLoad);
      window.addEventListener('resize', lazyLoad);
      window.addEventListener('orientationchange', lazyLoad);
      lazyLoad();
    }
  }

  /**
   * 初始化医生证书悬停预览
   */
  function initDoctorCertificatePreview() {
    $('.doctor-certificate-trigger').hover(
      function() {
        const certificateId = $(this).data('certificate');
        $(`#${certificateId}`).addClass('visible');
      },
      function() {
        const certificateId = $(this).data('certificate');
        $(`#${certificateId}`).removeClass('visible');
      }
    );
  }

  /**
   * 初始化合规标识
   */
  function initComplianceBadges() {
    // 根据用户地域显示相应的合规标识
    const userRegion = localStorage.getItem('userRegion') || 'CN';
    
    if (userRegion === 'HK') {
      // 香港地区显示PDPO和GDPR标识
      $('.compliance-badge.pdpo, .compliance-badge.gdpr').show();
      $('.compliance-badge.gb, .compliance-badge.security-level-2').hide();
    } else {
      // 内地地区显示GB/T和等保2.0标识
      $('.compliance-badge.pdpo, .compliance-badge.gdpr').hide();
      $('.compliance-badge.gb, .compliance-badge.security-level-2').show();
    }
    
    // 点击标识显示详细信息
    $('.compliance-badge').on('click', function() {
      const badgeType = $(this).data('badge-type');
      showComplianceInfo(badgeType);
    });
  }

  /**
   * 显示合规信息弹窗
   * @param {string} badgeType - 标识类型
   */
  function showComplianceInfo(badgeType) {
    // 合规信息内容
    const complianceInfo = {
      'pdpo': {
        title: '香港个人资料私隐条例 (PDPO)',
        content: '本网站遵循香港《个人资料私隐条例》(PDPO)，保护您的个人资料安全。我们只会收集必要的个人资料，并采取适当的安全措施保护这些资料。'
      },
      'gdpr': {
        title: '通用数据保护条例 (GDPR)',
        content: '本网站符合欧盟《通用数据保护条例》(GDPR)的要求，尊重并保护您的数据隐私权。您有权访问、更正、删除您的个人数据，以及限制或反对我们处理您的数据。'
      },
      'gb': {
        title: '信息安全技术个人信息安全规范 (GB/T 35273)',
        content: '本网站遵循中国国家标准GB/T 35273《信息安全技术个人信息安全规范》，采取严格的技术和管理措施保护您的个人信息安全。'
      },
      'security-level-2': {
        title: '网络安全等级保护2.0',
        content: '本网站已通过网络安全等级保护2.0级别认证，确保系统安全稳定运行，保障您的数据安全。'
      }
    };
    
    // 创建弹窗
    const info = complianceInfo[badgeType];
    const $modal = $(`
      <div class="compliance-modal">
        <div class="compliance-modal-content">
          <span class="close-modal">&times;</span>
          <h3>${info.title}</h3>
          <p>${info.content}</p>
        </div>
      </div>
    `);
    
    // 添加到页面
    $('body').append($modal);
    
    // 显示弹窗
    setTimeout(function() {
      $modal.addClass('visible');
    }, 10);
    
    // 关闭弹窗
    $modal.find('.close-modal').on('click', function() {
      $modal.removeClass('visible');
      setTimeout(function() {
        $modal.remove();
      }, 300);
    });
    
    // 点击弹窗外区域关闭
    $modal.on('click', function(e) {
      if ($(e.target).hasClass('compliance-modal')) {
        $modal.removeClass('visible');
        setTimeout(function() {
          $modal.remove();
        }, 300);
      }
    });
  }

})(jQuery, Drupal, once);