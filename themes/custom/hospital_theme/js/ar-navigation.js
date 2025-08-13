/**
 * AR导航功能
 * 实现医院内部AR导航和位置指引
 */

(function ($, Drupal, once) {
  'use strict';

  /**
   * 初始化AR导航功能
   */
  Drupal.behaviors.arNavigation = {
    attach: function (context, settings) {
      once('arNavigation', '.ar-navigation-trigger', context).forEach(function (trigger) {
        initARNavigation(trigger);
      });
    }
  };

  /**
   * 初始化AR导航
   * @param {HTMLElement} trigger - AR导航触发按钮
   */
  function initARNavigation(trigger) {
    const $trigger = $(trigger);
    
    // 点击AR导航按钮
    $trigger.on('click', function(e) {
      e.preventDefault();
      
      // 检查设备是否支持AR
      if (!isARSupported()) {
        showARNotSupportedMessage();
        return;
      }
      
      // 检查是否已授权摄像头权限
      checkCameraPermission()
        .then(function(hasPermission) {
          if (hasPermission) {
            launchARNavigation();
          } else {
            requestCameraPermission();
          }
        })
        .catch(function(error) {
          console.error('Camera permission check failed:', error);
          showPermissionErrorMessage();
        });
    });
  }

  /**
   * 检查设备是否支持AR
   * @return {boolean} 是否支持AR
   */
  function isARSupported() {
    // 检查WebXR支持
    if ('xr' in navigator) {
      return true;
    }
    
    // 检查ARCore/ARKit支持（通过用户代理字符串）
    const userAgent = navigator.userAgent.toLowerCase();
    const isIOS = /iphone|ipad|ipod/.test(userAgent);
    const isAndroid = /android/.test(userAgent);
    
    if (isIOS) {
      // iOS 11+支持ARKit
      const match = userAgent.match(/os (\d+)_/);
      if (match && parseInt(match[1], 10) >= 11) {
        return true;
      }
    }
    
    if (isAndroid) {
      // Android 7.0+可能支持ARCore
      const match = userAgent.match(/android (\d+)\.(\d+)/);
      if (match && (parseInt(match[1], 10) > 7 || (parseInt(match[1], 10) === 7 && parseInt(match[2], 10) >= 0))) {
        return true;
      }
    }
    
    return false;
  }

  /**
   * 显示设备不支持AR的消息
   */
  function showARNotSupportedMessage() {
    const userLang = $('html').attr('lang') || 'zh-hans';
    const isHongKong = userLang === 'zh-hant';
    
    const title = isHongKong ? '設備不支持AR導航' : '设备不支持AR导航';
    const message = isHongKong ? 
      '您的設備不支持AR功能。請使用支持AR的設備（如較新的iPhone或Android手機）訪問此功能。' : 
      '您的设备不支持AR功能。请使用支持AR的设备（如较新的iPhone或Android手机）访问此功能。';
    const alternativeTitle = isHongKong ? '替代方案' : '替代方案';
    const alternativeMessage = isHongKong ? 
      '您可以使用我們的2D互動地圖來導航醫院。' : 
      '您可以使用我们的2D互动地图来导航医院。';
    const buttonText = isHongKong ? '查看2D地圖' : '查看2D地图';
    
    showModal(title, `
      <p>${message}</p>
      <h4>${alternativeTitle}</h4>
      <p>${alternativeMessage}</p>
      <div class="modal-actions">
        <button class="button view-2d-map">${buttonText}</button>
      </div>
    `);
    
    // 绑定2D地图按钮事件
    $('.view-2d-map').on('click', function() {
      window.location.href = `/${userLang}/hospital-map`;
    });
  }

  /**
   * 检查摄像头权限
   * @return {Promise<boolean>} 是否已授权摄像头权限
   */
  function checkCameraPermission() {
    return new Promise(function(resolve, reject) {
      // 检查权限API是否可用
      if ('permissions' in navigator) {
        navigator.permissions.query({ name: 'camera' })
          .then(function(permissionStatus) {
            resolve(permissionStatus.state === 'granted');
          })
          .catch(function(error) {
            // 如果权限查询失败，尝试直接请求摄像头
            resolve(false);
          });
      } else {
        // 如果权限API不可用，尝试直接请求摄像头
        resolve(false);
      }
    });
  }

  /**
   * 请求摄像头权限
   */
  function requestCameraPermission() {
    navigator.mediaDevices.getUserMedia({ video: true })
      .then(function(stream) {
        // 获取权限成功，停止所有轨道
        stream.getTracks().forEach(track => track.stop());
        // 启动AR导航
        launchARNavigation();
      })
      .catch(function(error) {
        console.error('Camera permission denied:', error);
        showPermissionErrorMessage();
      });
  }

  /**
   * 显示权限错误消息
   */
  function showPermissionErrorMessage() {
    const userLang = $('html').attr('lang') || 'zh-hans';
    const isHongKong = userLang === 'zh-hant';
    
    const title = isHongKong ? '需要攝像頭權限' : '需要摄像头权限';
    const message = isHongKong ? 
      'AR導航需要訪問您的攝像頭。請在瀏覽器設置中允許攝像頭權限，然後重試。' : 
      'AR导航需要访问您的摄像头。请在浏览器设置中允许摄像头权限，然后重试。';
    const buttonText = isHongKong ? '我知道了' : '我知道了';
    
    showModal(title, `
      <p>${message}</p>
      <div class="modal-actions">
        <button class="button close-modal">${buttonText}</button>
      </div>
    `);
  }

  /**
   * 启动AR导航
   */
  function launchARNavigation() {
    const userLang = $('html').attr('lang') || 'zh-hans';
    const isHongKong = userLang === 'zh-hant';
    
    // 创建AR导航界面
    const arInterface = `
      <div class="ar-navigation-interface">
        <div class="ar-header">
          <button class="ar-close-button">&times;</button>
          <h2>${isHongKong ? 'AR醫院導航' : 'AR医院导航'}</h2>
        </div>
        <div class="ar-viewport">
          <video id="ar-camera-feed" autoplay playsinline></video>
          <canvas id="ar-overlay"></canvas>
          <div class="ar-loading">
            <div class="ar-spinner"></div>
            <p>${isHongKong ? '正在加載AR導航...' : '正在加载AR导航...'}</p>
          </div>
        </div>
        <div class="ar-controls">
          <div class="ar-destination-selector">
            <label for="ar-destination">${isHongKong ? '選擇目的地' : '选择目的地'}</label>
            <select id="ar-destination">
              <option value="">${isHongKong ? '請選擇' : '请选择'}</option>
              <option value="reception">${isHongKong ? '接待處' : '接待处'}</option>
              <option value="cardiology">${isHongKong ? '心臟科' : '心血管科'}</option>
              <option value="obgyn">${isHongKong ? '婦產科' : '妇产科'}</option>
              <option value="pediatrics">${isHongKong ? '兒科' : '儿科'}</option>
              <option value="dermatology">${isHongKong ? '皮膚科' : '皮肤科'}</option>
              <option value="orthopedics">${isHongKong ? '骨科' : '骨科'}</option>
              <option value="oncology">${isHongKong ? '腫瘤科' : '肿瘤科'}</option>
              <option value="neurology">${isHongKong ? '神經科' : '神经科'}</option>
              <option value="radiology">${isHongKong ? '放射科' : '放射科'}</option>
              <option value="laboratory">${isHongKong ? '化驗室' : '化验室'}</option>
              <option value="pharmacy">${isHongKong ? '藥房' : '药房'}</option>
              <option value="cafeteria">${isHongKong ? '餐廳' : '餐厅'}</option>
              <option value="restroom">${isHongKong ? '洗手間' : '洗手间'}</option>
            </select>
          </div>
          <button class="ar-start-navigation button button-accent">${isHongKong ? '開始導航' : '开始导航'}</button>
        </div>
        <div class="ar-navigation-info">
          <div class="ar-distance">${isHongKong ? '距離' : '距离'}: <span>--</span></div>
          <div class="ar-eta">${isHongKong ? '預計到達時間' : '预计到达时间'}: <span>--</span></div>
        </div>
      </div>
    `;
    
    // 添加AR界面到页面
    $('body').append(arInterface);
    
    // 初始化摄像头
    initCamera();
    
    // 绑定关闭按钮事件
    $('.ar-close-button').on('click', function() {
      closeARNavigation();
    });
    
    // 绑定开始导航按钮事件
    $('.ar-start-navigation').on('click', function() {
      const destination = $('#ar-destination').val();
      if (destination) {
        startNavigation(destination);
      } else {
        alert(isHongKong ? '請選擇目的地' : '请选择目的地');
      }
    });
  }

  /**
   * 初始化摄像头
   */
  function initCamera() {
    const video = document.getElementById('ar-camera-feed');
    
    // 获取摄像头流
    navigator.mediaDevices.getUserMedia({ 
      video: { 
        facingMode: 'environment',
        width: { ideal: 1280 },
        height: { ideal: 720 }
      } 
    })
    .then(function(stream) {
      video.srcObject = stream;
      video.onloadedmetadata = function() {
        video.play();
        $('.ar-loading').fadeOut();
        initAROverlay();
      };
    })
    .catch(function(error) {
      console.error('Camera initialization failed:', error);
      $('.ar-loading p').text('摄像头初始化失败');
    });
  }

  /**
   * 初始化AR覆盖层
   */
  function initAROverlay() {
    const canvas = document.getElementById('ar-overlay');
    const video = document.getElementById('ar-camera-feed');
    
    // 设置画布尺寸与视频相同
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    // 获取画布上下文
    const ctx = canvas.getContext('2d');
    
    // 模拟AR标记（在实际应用中，这里会使用ARCore/ARKit或WebXR API）
    function drawARMarkers() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // 绘制指南针
      drawCompass(ctx, 50, 50, 30);
      
      // 请求下一帧
      requestAnimationFrame(drawARMarkers);
    }
    
    // 开始绘制AR标记
    drawARMarkers();
  }

  /**
   * 绘制指南针
   * @param {CanvasRenderingContext2D} ctx - 画布上下文
   * @param {number} x - X坐标
   * @param {number} y - Y坐标
   * @param {number} radius - 半径
   */
  function drawCompass(ctx, x, y, radius) {
    // 获取设备方向（如果可用）
    if ('DeviceOrientationEvent' in window) {
      // 使用设备方向API获取方向
      // 这里只是模拟，实际应用中需要监听设备方向事件
    }
    
    // 绘制指南针背景
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.fill();
    ctx.strokeStyle = '#0066cc';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // 绘制指南针指针
    const angle = Math.PI / 4; // 模拟45度方向
    
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.sin(angle) * radius, y - Math.cos(angle) * radius);
    ctx.strokeStyle = '#ff6b6b';
    ctx.lineWidth = 3;
    ctx.stroke();
    
    // 绘制N标记
    ctx.fillStyle = '#0066cc';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('N', x, y - radius - 10);
  }

  /**
   * 开始导航
   * @param {string} destination - 目的地ID
   */
  function startNavigation(destination) {
    const userLang = $('html').attr('lang') || 'zh-hans';
    const isHongKong = userLang === 'zh-hant';
    
    // 获取目的地名称
    const destinationName = $('#ar-destination option:selected').text();
    
    // 模拟导航数据
    const navigationData = {
      distance: Math.floor(Math.random() * 200) + 50, // 50-250米
      eta: Math.floor(Math.random() * 5) + 1 // 1-6分钟
    };
    
    // 更新导航信息
    $('.ar-distance span').text(`${navigationData.distance}${isHongKong ? '米' : '米'}`);
    $('.ar-eta span').text(`${navigationData.eta}${isHongKong ? '分鐘' : '分钟'}`);
    
    // 显示导航路径（在实际应用中，这里会使用ARCore/ARKit或WebXR API绘制实际路径）
    const canvas = document.getElementById('ar-overlay');
    const ctx = canvas.getContext('2d');
    
    // 绘制导航路径
    drawNavigationPath(ctx, destination);
    
    // 显示导航提示
    showNavigationToast(isHongKong ? 
      `正在導航至${destinationName}，請跟隨箭頭指示` : 
      `正在导航至${destinationName}，请跟随箭头指示`);
  }

  /**
   * 绘制导航路径
   * @param {CanvasRenderingContext2D} ctx - 画布上下文
   * @param {string} destination - 目的地ID
   */
  function drawNavigationPath(ctx, destination) {
    const canvas = ctx.canvas;
    const width = canvas.width;
    const height = canvas.height;
    
    // 清除画布
    ctx.clearRect(0, 0, width, height);
    
    // 绘制指南针
    drawCompass(ctx, 50, 50, 30);
    
    // 绘制导航箭头
    const arrowWidth = 60;
    const arrowHeight = 100;
    const centerX = width / 2;
    const centerY = height / 2;
    
    // 绘制箭头
    ctx.beginPath();
    ctx.moveTo(centerX, centerY - arrowHeight / 2);
    ctx.lineTo(centerX + arrowWidth / 2, centerY + arrowHeight / 2);
    ctx.lineTo(centerX, centerY + arrowHeight / 4);
    ctx.lineTo(centerX - arrowWidth / 2, centerY + arrowHeight / 2);
    ctx.closePath();
    
    ctx.fillStyle = 'rgba(0, 102, 204, 0.7)';
    ctx.fill();
    ctx.strokeStyle = '#0066cc';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // 绘制距离标记
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.fillRect(centerX - 50, centerY + arrowHeight / 2 + 10, 100, 30);
    
    ctx.fillStyle = '#0066cc';
    ctx.font = '16px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText($('.ar-distance span').text(), centerX, centerY + arrowHeight / 2 + 25);
    
    // 绘制目的地标记点（在实际应用中，这会根据AR定位来确定位置）
    const markerRadius = 20;
    const markerX = centerX + Math.random() * 100 - 50;
    const markerY = centerY - arrowHeight / 2 - 100 - Math.random() * 50;
    
    ctx.beginPath();
    ctx.arc(markerX, markerY, markerRadius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 107, 107, 0.7)';
    ctx.fill();
    ctx.strokeStyle = '#ff6b6b';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // 绘制目的地图标
    const iconSize = markerRadius * 1.2;
    ctx.fillStyle = 'white';
    
    // 根据目的地类型绘制不同图标
    switch (destination) {
      case 'restroom':
        // 洗手间图标
        drawRestroomIcon(ctx, markerX, markerY, iconSize);
        break;
      case 'pharmacy':
        // 药房图标
        drawPharmacyIcon(ctx, markerX, markerY, iconSize);
        break;
      default:
        // 默认位置图标
        drawLocationIcon(ctx, markerX, markerY, iconSize);
    }
  }

  /**
   * 绘制位置图标
   * @param {CanvasRenderingContext2D} ctx - 画布上下文
   * @param {number} x - X坐标
   * @param {number} y - Y坐标
   * @param {number} size - 图标大小
   */
  function drawLocationIcon(ctx, x, y, size) {
    const s = size / 2;
    ctx.beginPath();
    ctx.moveTo(x, y - s);
    ctx.lineTo(x + s, y);
    ctx.lineTo(x, y + s);
    ctx.lineTo(x - s, y);
    ctx.closePath();
    ctx.fillStyle = 'white';
    ctx.fill();
  }

  /**
   * 绘制洗手间图标
   * @param {CanvasRenderingContext2D} ctx - 画布上下文
   * @param {number} x - X坐标
   * @param {number} y - Y坐标
   * @param {number} size - 图标大小
   */
  function drawRestroomIcon(ctx, x, y, size) {
    const s = size / 2;
    
    // 男女图标
    ctx.beginPath();
    ctx.arc(x - s/2, y, s/2, 0, Math.PI * 2);
    ctx.fillStyle = 'white';
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(x + s/4, y - s/2);
    ctx.lineTo(x + s/4 + s/2, y - s/2);
    ctx.lineTo(x + s/4 + s/4, y + s/2);
    ctx.closePath();
    ctx.fillStyle = 'white';
    ctx.fill();
  }

  /**
   * 绘制药房图标
   * @param {CanvasRenderingContext2D} ctx - 画布上下文
   * @param {number} x - X坐标
   * @param {number} y - Y坐标
   * @param {number} size - 图标大小
   */
  function drawPharmacyIcon(ctx, x, y, size) {
    const s = size / 2;
    
    // 十字图标
    ctx.beginPath();
    ctx.moveTo(x - s, y);
    ctx.lineTo(x + s, y);
    ctx.moveTo(x, y - s);
    ctx.lineTo(x, y + s);
    ctx.strokeStyle = 'white';
    ctx.lineWidth = s / 2;
    ctx.stroke();
  }

  /**
   * 显示导航提示
   * @param {string} message - 提示消息
   */
  function showNavigationToast(message) {
    // 移除现有提示
    $('.ar-toast').remove();
    
    // 创建新提示
    const $toast = $(`<div class="ar-toast">${message}</div>`);
    $('.ar-navigation-interface').append($toast);
    
    // 显示提示
    setTimeout(function() {
      $toast.addClass('visible');
    }, 10);
    
    // 3秒后隐藏提示
    setTimeout(function() {
      $toast.removeClass('visible');
      setTimeout(function() {
        $toast.remove();
      }, 300);
    }, 3000);
  }

  /**
   * 关闭AR导航
   */
  function closeARNavigation() {
    // 停止摄像头
    const video = document.getElementById('ar-camera-feed');
    if (video && video.srcObject) {
      const tracks = video.srcObject.getTracks();
      tracks.forEach(track => track.stop());
    }
    
    // 移除AR界面
    $('.ar-navigation-interface').remove();
  }

  /**
   * 显示模态框
   * @param {string} title - 标题
   * @param {string} content - 内容HTML
   */
  function showModal(title, content) {
    // 移除现有模态框
    $('.ar-modal').remove();
    
    // 创建新模态框
    const $modal = $(`
      <div class="ar-modal">
        <div class="ar-modal-content">
          <button class="ar-modal-close">&times;</button>
          <h3>${title}</h3>
          <div class="ar-modal-body">
            ${content}
          </div>
        </div>
      </div>
    `);
    
    // 添加到页面
    $('body').append($modal);
    
    // 显示模态框
    setTimeout(function() {
      $modal.addClass('visible');
    }, 10);
    
    // 绑定关闭按钮事件
    $('.ar-modal-close, .close-modal').on('click', function() {
      $modal.removeClass('visible');
      setTimeout(function() {
        $modal.remove();
      }, 300);
    });
    
    // 点击模态框外部关闭
    $modal.on('click', function(e) {
      if ($(e.target).hasClass('ar-modal')) {
        $modal.removeClass('visible');
        setTimeout(function() {
          $modal.remove();
        }, 300);
      }
    });
  }

})(jQuery, Drupal, once);