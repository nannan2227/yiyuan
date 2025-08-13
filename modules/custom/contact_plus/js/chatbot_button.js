/**
 * @file
 * 聊天机器人悬浮按钮JavaScript。
 */

(function ($, Drupal, once) {
  'use strict';

  /**
   * 聊天机器人悬浮按钮行为。
   */
  Drupal.behaviors.contactPlusChatbotButton = {
    attach: function (context, settings) {
      // 确保只在非联络我们页面添加悬浮按钮
      const currentPath = window.location.pathname;
      const isContactPage = currentPath.includes('contact') || currentPath.includes('联络我们');
      
      if (isContactPage) {
        return;
      }
      
      // 添加悬浮按钮到页面
      once('contactPlusChatbotButton', 'body', context).forEach(function (element) {
        // 创建聊天机器人容器
        const $chatbotContainer = $('<div class="chatbot-container"></div>');
        
        // 创建聊天机器人按钮
        const $chatbotButton = $(`
          <div class="chatbot-floating-button" aria-label="聊天客服">
            <div class="chatbot-icon"></div>
          </div>
        `);
        
        // 将按钮添加到页面
        $('body').append($chatbotButton);
        $('body').append($chatbotContainer);
        
        // 加载聊天机器人内容
        loadChatbotContent($chatbotContainer);
        
        // 按钮点击事件
        $chatbotButton.on('click', function () {
          toggleChatbot($chatbotButton, $chatbotContainer);
        });
      });
      
      /**
       * 加载聊天机器人内容。
       */
      function loadChatbotContent($container) {
        // 使用AJAX加载聊天机器人内容
        $.ajax({
          url: Drupal.url('contact-plus/chatbot'),
          type: 'GET',
          dataType: 'html',
          success: function (response) {
            // 如果成功获取内容，则添加到容器中
            if (response) {
              $container.html(response);
            } else {
              // 如果没有获取到内容，则创建一个简单的聊天机器人界面
              createSimpleChatbot($container);
            }
            
            // 确保聊天机器人行为被附加到新内容
            Drupal.attachBehaviors($container[0]);
          },
          error: function () {
            // 如果AJAX请求失败，则创建一个简单的聊天机器人界面
            createSimpleChatbot($container);
            
            // 确保聊天机器人行为被附加到新内容
            Drupal.attachBehaviors($container[0]);
          }
        });
      }
      
      /**
       * 创建简单的聊天机器人界面。
       */
      function createSimpleChatbot($container) {
        const $chatbot = $(`
          <div class="contact-plus-chatbot-block">
            <div class="chatbot-header">
              <h3>智能客服</h3>
              <div class="chatbot-controls">
                <button class="chatbot-minimize" aria-label="最小化">-</button>
                <button class="chatbot-close" aria-label="关闭">×</button>
              </div>
            </div>
            
            <div class="chatbot-description">
              您好！我是智能客服助手，请问有什么可以帮您？
            </div>
            
            <div class="chatbot-conversation">
              <div class="chatbot-messages">
                <div class="message bot-message">
                  <div class="message-avatar">
                    <img src="/themes/custom/hospital_theme/images/bot-avatar.png" alt="机器人头像">
                  </div>
                  <div class="message-content">
                    <p>您好！我是医院智能助手，很高兴为您服务。请问您需要了解哪方面的信息？</p>
                    <span class="message-time">${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div class="chatbot-quick-replies">
              <button class="quick-reply" data-query="预约挂号">预约挂号</button>
              <button class="quick-reply" data-query="医生团队">医生团队</button>
              <button class="quick-reply" data-query="就医指南">就医指南</button>
              <button class="quick-reply" data-query="联系方式">联系方式</button>
            </div>
            
            <div class="chatbot-input">
              <form class="chatbot-form">
                <input type="text" class="chatbot-message-input" placeholder="请输入您的问题..." aria-label="聊天输入框">
                <button type="submit" class="chatbot-send-button" aria-label="发送">
                  <span class="send-icon">➤</span>
                </button>
              </form>
            </div>
          </div>
        `);
        
        $container.html($chatbot);
      }
      
      /**
       * 切换聊天机器人显示状态。
       */
      function toggleChatbot($button, $container) {
        $button.toggleClass('active');
        $container.toggleClass('active');
        
        // 如果是首次打开，确保聊天机器人行为被附加
        if ($container.hasClass('active')) {
          Drupal.attachBehaviors($container[0]);
        }
      }
    }
  };
})(jQuery, Drupal, once);