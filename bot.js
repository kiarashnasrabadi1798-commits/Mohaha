const TelegramBot = require('node-telegram-bot-api');
const axios = require('axios');
const xml2js = require('xml2js');

// توکن فیک تو
const BOT_TOKEN = '8875896876:AAHK4FYfhNumU_9sX9CUBJmZ6yBm4DA4gTw';

// آیدی کانال تو
const CHAT_ID = '@achbarjadid';

// لینک‌های RSS
const RSS_FEEDS = [
  'https://feeds.bbci.co.uk/persian/rss.xml',
  'https://www.iranintl.com/rss',
  'https://www.radiofarda.com/rss',
  'https://parsi.euronews.com/rss',
  'https://www.aljazeera.com/xml/rss/all.xml'
];

// ساخت بات
const bot = new TelegramBot(BOT_TOKEN, { polling: true });

// جلوگیری از تکرار
let sentTitles = new Set();

// خوندن RSS
async function fetchRSS(url) {
  try {
    const response = await axios.get(url);
    const xml = response.data;

    return new Promise((resolve, reject) => {
      xml2js.parseString(xml, (err, result) => {
        if (err) reject(err);
        else resolve(result.rss.channel[0].item);
      });
    });
  } catch (error) {
    console.error('RSS Error:', error);
    return [];
  }
}

// چک کردن خبرها
async function checkNews() {
  for (const feed of RSS_FEEDS) {
    const items = await fetchRSS(feed);

    items.forEach(item => {
      const title = item.title[0];
      const description = item.description ? item.description[0] : '';

      if (sentTitles.has(title)) return;
      sentTitles.add(title);

      const message = `فووووووررررریییییی 📰 خبر جدید\n\nعنوان: ${title}\n\nخلاصه: ${description}`;

      bot.sendMessage(CHAT_ID, message).catch(err => {
        console.error('Send Error:', err);
      });
    });
  }
}

// هر ۶۰ ثانیه
setInterval(checkNews, 60 * 1000);

// تست
bot.onText(/\/test/, msg => {
  bot.sendMessage(msg.chat.id, 'ربات روی Render فعاله و داره خبر می‌کشه 🔥');
});

