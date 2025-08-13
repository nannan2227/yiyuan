/**
 * @file
 * AR院区导航JavaScript。
 */

(function ($, Drupal, once) {
  'use strict';

  /**
   * AR院区导航行为。
   */
  Drupal.behaviors.contactPlusArNavigation = {
    attach: function (context, settings) {
      once('contactPlusArNavigation', '.contact-plus-ar-navigation-block', context).forEach(function (element) {
        const $arNavigation = $(element);
        const $arViewer = $arNavigation.find('.ar-navigation-viewer');
        const $arViewerContainer = $arNavigation.find('.ar-viewer-container');
        const $arViewerClose = $arNavigation.find('.ar-viewer-close');
        const $startButtons = $arNavigation.find('.ar-start-button');
        
        // 生成二维码
        generateQRCodes();
        
        // AR导航按钮点击事件
        $startButtons.on('click', function () {
          const hospitalId = $(this).data('hospital-id');
          const arModel = $(this).data('ar-model');
          const coordinates = $(this).data('coordinates').split(',');
          
          startARNavigation(hospitalId, arModel, coordinates);
        });
        
        // 关闭AR查看器
        $arViewerClose.on('click', function () {
          closeARViewer();
        });
        
        /**
         * 生成医院AR导航二维码。
         */
        function generateQRCodes() {
          const $qrCodes = $arNavigation.find('.ar-qrcode');
          
          $qrCodes.each(function () {
            const hospitalId = $(this).data('hospital-id');
            const baseUrl = window.location.origin;
            const arUrl = `${baseUrl}/ar-navigation/${hospitalId}`;
            
            // 使用纯CSS生成QR码的占位符
            // 实际项目中应使用真实的QR码生成库
            const $qrPlaceholder = $(`
              <div class="qr-placeholder">
                <div class="qr-header"></div>
                <div class="qr-body">
                  <div class="qr-center"></div>
                </div>
                <div class="qr-text">扫描访问AR导航</div>
              </div>
            `);
            
            $(this).append($qrPlaceholder);
          });
        }
        
        /**
         * 启动AR导航。
         */
        function startARNavigation(hospitalId, arModel, coordinates) {
          // 显示AR查看器
          $arViewer.show();
          
          // 在实际项目中，这里应该加载AR库（如AR.js或8thWall）
          // 并初始化AR体验
          
          // 创建AR体验的占位符
          const $arPlaceholder = $(`
            <div class="ar-experience-placeholder">
              <div class="ar-loading">
                <div class="ar-spinner"></div>
                <p>正在加载AR导航体验...</p>
              </div>
              <div class="ar-instructions">
                <h4>使用AR导航</h4>
                <ol>
                  <li>允许使用相机权限</li>
                  <li>将相机对准医院标识或地面</li>
                  <li>按照箭头指示前进</li>
                </ol>
              </div>
              <div class="ar-hospital-info">
                <p>目的地: 医院 #${hospitalId}</p>
                <p>坐标: ${coordinates[0]}, ${coordinates[1]}</p>
                <p>模型: ${arModel}</p>
              </div>
              <div class="ar-camera-placeholder">
                <div class="camera-overlay">
                  <div class="ar-direction-arrow">↑</div>
                  <div class="ar-distance">前方 50 米</div>
                </div>
              </div>
            </div>
          `);
          
          $arViewerContainer.empty().append($arPlaceholder);
          
          // 模拟AR加载完成
          setTimeout(function () {
            $arPlaceholder.find('.ar-loading').fadeOut();
            $arPlaceholder.find('.ar-camera-placeholder').addClass('active');
            
            // 模拟行走导航
            simulateNavigation();
          }, 2000);
        }
        
        /**
         * 模拟AR导航过程。
         */
        function simulateNavigation() {
          const $arrow = $arViewerContainer.find('.ar-direction-arrow');
          const $distance = $arViewerContainer.find('.ar-distance');
          let distance = 50;
          let directions = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'];
          let currentDirection = 0;
          
          // 模拟导航变化
          const navigationInterval = setInterval(function () {
            distance -= 5;
            if (distance <= 0) {
              clearInterval(navigationInterval);
              $distance.text('已到达目的地');
              $arrow.text('✓');
              $arrow.addClass('destination-reached');
              return;
            }
            
            $distance.text(`前方 ${distance} 米`);
            
            // 随机改变方向
            if (Math.random() > 0.7) {
              currentDirection = (currentDirection + 1) % directions.length;
              $arrow.text(directions[currentDirection]);
            }
          }, 2000);
        }
        
        /**
         * 关闭AR查看器。
         */
        function closeARViewer() {
          $arViewer.hide();
          $arViewerContainer.empty();
        }
      });
    }
  };
})(jQuery, Drupal, once);