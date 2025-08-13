/**
 * @file
 * 智能聊天机器人JavaScript。
 */

(function ($, Drupal, once) {
  'use strict';

  /**
   * 智能聊天机器人行为。
   */
  Drupal.behaviors.contactPlusChatbot = {
    attach: function (context, settings) {
      once('contactPlusChatbot', '.contact-plus-chatbot-block', context).forEach(function (element) {
        const $chatbot = $(element);
        const $messages = $chatbot.find('.chatbot-messages');
        const $input = $chatbot.find('.chatbot-message-input');
        const $form = $chatbot.find('.chatbot-form');
        const $minimizeBtn = $chatbot.find('.chatbot-minimize');
        const $closeBtn = $chatbot.find('.chatbot-close');
        const $quickReplies = $chatbot.find('.quick-reply');
        
        // 初始化滚动到底部
        scrollToBottom();
        
        // 表单提交处理
        $form.on('submit', function (e) {
          e.preventDefault();
          const message = $input.val().trim();
          if (message) {
            addUserMessage(message);
            $input.val('');
            processUserMessage(message);
          }
        });
        
        // 快速回复按钮点击
        $quickReplies.on('click', function () {
          const query = $(this).data('query');
          addUserMessage(query);
          processUserMessage(query);
        });
        
        // 最小化按钮
        $minimizeBtn.on('click', function () {
          $chatbot.toggleClass('minimized');
          $(this).text($chatbot.hasClass('minimized') ? '+' : '-');
        });
        
        // 关闭按钮
        $closeBtn.on('click', function () {
          if ($chatbot.parent().hasClass('chatbot-container')) {
            $chatbot.parent().removeClass('active');
            $('.chatbot-floating-button').removeClass('active');
          } else {
            $chatbot.hide();
          }
        });
        
        /**
         * 添加用户消息到聊天窗口。
         */
        function addUserMessage(message) {
          const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          const $messageElement = $(`
            <div class="message user-message">
              <div class="message-content">
                <p>${escapeHtml(message)}</p>
                <span class="message-time">${time}</span>
              </div>
              <div class="message-avatar">
                <img src="/themes/custom/hospital_theme/images/user-avatar.png" alt="用户头像">
              </div>
            </div>
          `);
          
          $messages.append($messageElement);
          scrollToBottom();
        }
        
        /**
         * 添加机器人消息到聊天窗口。
         */
        function addBotMessage(message, delay = 500) {
          // 添加"正在输入"指示器
          const $typingIndicator = $(`
            <div class="message bot-message typing-indicator">
              <div class="message-avatar">
                <img src="/themes/custom/hospital_theme/images/bot-avatar.png" alt="机器人头像">
              </div>
              <div class="message-content">
                <p>...</p>
              </div>
            </div>
          `);
          
          $messages.append($typingIndicator);
          scrollToBottom();
          
          // 延迟后显示实际消息
          setTimeout(function () {
            $typingIndicator.remove();
            
            const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            const $messageElement = $(`
              <div class="message bot-message">
                <div class="message-avatar">
                  <img src="/themes/custom/hospital_theme/images/bot-avatar.png" alt="机器人头像">
                </div>
                <div class="message-content">
                  <p>${message}</p>
                  <span class="message-time">${time}</span>
                </div>
              </div>
            `);
            
            $messages.append($messageElement);
            scrollToBottom();
          }, delay);
        }
        
        /**
         * 处理用户消息并生成回复。
         */
        function processUserMessage(message) {
          // 简单的关键词匹配逻辑
          message = message.toLowerCase();
          
          if (message.includes('预约') || message.includes('挂号')) {
            addBotMessage('您可以通过以下方式预约挂号：<br>1. 官方网站在线预约<br>2. 拨打预约热线<br>3. 微信小程序预约<br><br>请问您需要预约哪个科室的医生？');
          } else if (message.includes('医生') || message.includes('专家')) {
            addBotMessage('我们医院拥有众多专业医生团队，包括内科、外科、妇产科、儿科等。您可以在"医生团队"页面查看详细信息。您想了解哪个科室的医生信息？');
          } else if (message.includes('地址') || message.includes('位置') || message.includes('在哪')) {
            const language = $('html').attr('lang');
            if (language === 'zh-hant') {
              addBotMessage('我們的地址是：<br>香港中環皇后大道中100號15樓<br><br>您可以使用AR導航功能，獲取實時路線指引。');
            } else {
              addBotMessage('我们的地址是：<br>北京市朝阳区建国路88号<br><br>您可以使用AR导航功能，获取实时路线指引。');
            }
          } else if (message.includes('电话') || message.includes('联系') || message.includes('热线')) {
            const language = $('html').attr('lang');
            if (language === 'zh-hant') {
              addBotMessage('您可以通過以下方式聯繫我們：<br>預約專線：+852 2345 6790<br>醫療諮詢：+852 2345 6791<br>緊急熱線：+852 2345 6789');
            } else {
              addBotMessage('您可以通过以下方式联系我们：<br>预约专线：010-12345679<br>医疗咨询：010-12345680<br>紧急热线：010-12345678');
            }
          } else if (message.includes('费用') || message.includes('价格') || message.includes('收费')) {
            addBotMessage('我们医院的收费标准根据不同科室和服务项目有所不同。您可以在"患者中心"页面使用医保计算器估算费用。您想了解哪项服务的收费情况？');
          } else if (message.includes('时间') || message.includes('营业') || message.includes('上班')) {
            addBotMessage('我们医院的门诊时间为：<br>周一至周五：上午8:00-12:00，下午13:30-17:30<br>周六至周日：上午8:00-12:00<br><br>节假日门诊时间可能有调整，请关注官方通知。');
          } else if (message.includes('谢谢') || message.includes('感谢')) {
            addBotMessage('不客气，很高兴能帮到您！如果您还有其他问题，随时可以咨询我。');
          } else if (message.includes('再见') || message.includes('拜拜')) {
            addBotMessage('感谢您的咨询，祝您健康愉快！再见！');
          } else {
            // 默认回复
            addBotMessage('感谢您的咨询。您可以询问关于预约挂号、医生团队、医院地址、联系方式等问题，我会尽力为您解答。如需更专业的帮助，建议您联系我们的客服人员。');
          }
        }
        
        /**
         * 滚动聊天窗口到底部。
         */
        function scrollToBottom() {
          $messages.scrollTop($messages[0].scrollHeight);
        }
        
        /**
         * HTML转义函数，防止XSS攻击。
         */
        function escapeHtml(unsafe) {
          return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
        }
      });
    }
  };
})(jQuery, Drupal, once);