/**
 * Custom New Tab — Firefox Extension
 * Главная страница с закладками, часами, погодой и RSS
 */

(function() {
  'use strict';

  let config = {};

  // === Загрузка конфигурации ===
  async function loadConfig() {
    try {
      // Загружаем основной конфиг и закладки параллельно
      const [configResponse, bookmarksResponse] = await Promise.all([
        fetch('config.json'),
        fetch('bookmarks.json')
      ]);
      
      config = await configResponse.json();
      const bookmarksData = await bookmarksResponse.json();
      config.bookmarks = bookmarksData.bookmarks || [];
      
      init();
    } catch (error) {
      console.error('Ошибка загрузки конфигурации:', error);
      // Используем дефолтные настройки
      config = getDefaultConfig();
      init();
    }
  }

  function getDefaultConfig() {
    return {
      bookmarks: [],
      weather: { city: 'Moscow', units: 'metric', lang: 'ru' },
      rss: [],
      settings: {
        showClock: true,
        showDate: true,
        showWeather: true,
        showRSS: true,
        showBookmarks: true,
        greeting: 'Добро пожаловать!',
        backgroundType: 'gradient',
        backgroundGradient: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)'
      }
    };
  }

  // === Инициализация ===
  function init() {
    applySettings();
    initClock();
    if (config.settings.showBookmarks) initBookmarks();
    if (config.settings.showWeather) initWeather();
    if (config.settings.showRSS) initRSS();
    initSearch();
  }

  // === Настройки ===
  function applySettings() {
    const settings = config.settings;
    
    // Приветствие
    document.getElementById('greeting-text').textContent = settings.greeting || 'Добро пожаловать!';
    
    // Фон
    if (settings.backgroundType === 'gradient' && settings.backgroundGradient) {
      document.body.style.background = settings.backgroundGradient;
    }
    
    // Видимость секций
    if (!settings.showClock) {
      document.getElementById('datetime').style.display = 'none';
    }
    if (!settings.showWeather) {
      document.getElementById('weather-widget').style.display = 'none';
    }
    if (!settings.showBookmarks) {
      document.getElementById('bookmarks-section').style.display = 'none';
    }
    if (!settings.showRSS) {
      document.getElementById('rss-section').style.display = 'none';
    }
  }

  // === Часы ===
  function initClock() {
    updateClock();
    setInterval(updateClock, 1000);
  }

  function updateClock() {
    const now = new Date();
    
    // Время
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    document.getElementById('clock').textContent = `${hours}:${minutes}:${seconds}`;
    
    // Дата
    const days = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
    const months = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 
                    'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
    
    const dayName = days[now.getDay()];
    const day = now.getDate();
    const month = months[now.getMonth()];
    const year = now.getFullYear();
    
    document.getElementById('date').textContent = `${dayName}, ${day} ${month} ${year}`;
  }

  // === Закладки ===
  function initBookmarks() {
    const container = document.getElementById('bookmarks-categories');
    const bookmarks = config.bookmarks || [];
    
    if (bookmarks.length === 0) {
      container.innerHTML = '<div style="color: #666; text-align: center; padding: 20px;">Нет закладок. Добавьте их в bookmarks.json</div>';
      return;
    }
    
    // Группируем по категориям
    const categories = {};
    bookmarks.forEach(bookmark => {
      const cat = bookmark.category || 'Общее';
      if (!categories[cat]) categories[cat] = [];
      categories[cat].push(bookmark);
    });
    
    // Рендерим
    Object.keys(categories).forEach(catName => {
      const catDiv = document.createElement('div');
      catDiv.className = 'bookmark-category';
      
      const title = document.createElement('div');
      title.className = 'bookmark-category-title';
      title.textContent = catName;
      catDiv.appendChild(title);
      
      const grid = document.createElement('div');
      grid.className = 'bookmarks-grid';
      
      categories[catName].forEach(bookmark => {
        const item = document.createElement('a');
        item.className = 'bookmark-item';
        item.href = bookmark.url;
        item.target = '_blank';
        item.rel = 'noopener noreferrer';
        
        // Иконка — локальный файл из icons/bookmarks/
        const icon = document.createElement('img');
        icon.className = 'bookmark-icon';
        icon.src = resolveIconPath(bookmark.icon, bookmark.url);
        icon.alt = bookmark.title;
        icon.onerror = function() {
          this.src = getFallbackIcon();
        };
        
        // Название
        const titleSpan = document.createElement('span');
        titleSpan.className = 'bookmark-title';
        titleSpan.textContent = bookmark.title;
        
        item.appendChild(icon);
        item.appendChild(titleSpan);
        grid.appendChild(item);
      });
      
      catDiv.appendChild(grid);
      container.appendChild(catDiv);
    });
  }

  /**
   * Разрешает путь к иконке.
   * Поддерживает:
   * - Локальные пути: "icons/bookmarks/my-icon.svg"
   * - Внешние URL: "https://example.com/icon.png"
   * - Data URI: "data:image/png;base64,..."
   * - Пустое значение — fallback (favicon сайта)
   */
  function resolveIconPath(icon, url) {
    // Если иконка не указана — пробуем favicon сайта
    if (!icon || icon.trim() === '') {
      return getDefaultIcon(url);
    }
    
    // Если это data URI — возвращаем как есть
    if (icon.startsWith('data:')) {
      return icon;
    }
    
    // Если это внешний URL — возвращаем как есть
    if (icon.startsWith('http://') || icon.startsWith('https://')) {
      return icon;
    }
    
    // Локальный путь — возвращаем как есть (относительно корня расширения)
    return icon;
  }

  function getDefaultIcon(url) {
    try {
      const domain = new URL(url).hostname;
      return `https://${domain}/favicon.ico`;
    } catch {
      return getFallbackIcon();
    }
  }

  function getFallbackIcon() {
    // SVG fallback иконка
    return 'data:image/svg+xml,' + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%2364c8ff"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>'
    );
  }

  // === Погода ===
  async function initWeather() {
    const content = document.getElementById('weather-content');
    const city = config.weather?.city || 'Moscow';
    
    try {
      // Используем wttr.in — бесплатный API без ключа
      const response = await fetch(`https://wttr.in/${encodeURIComponent(city)}?format=j1`);
      
      if (!response.ok) throw new Error('Ошибка загрузки погоды');
      
      const data = await response.json();
      const current = data.current_condition[0];
      
      const temp = current.temp_C;
      const feelsLike = current.FeelsLikeC;
      const desc = translateWeatherDesc(current.lang_ru?.[0]?.value || current.weatherDesc[0].value);
      const humidity = current.humidity;
      const wind = current.windspeedKmph;
      const weatherCode = parseInt(current.weatherCode);
      
      content.innerHTML = `
        <div class="weather-content">
          <div class="weather-icon-large">${getWeatherEmoji(weatherCode)}</div>
          <div class="weather-temp">${temp}°C</div>
          <div class="weather-details">
            <div class="weather-city">${city}</div>
            <div class="weather-desc">${desc}</div>
            <div class="weather-extra">
              <span>💧 ${humidity}%</span>
              <span>💨 ${wind} км/ч</span>
              <span>🌡️ Ощущается: ${feelsLike}°C</span>
            </div>
          </div>
        </div>
      `;
    } catch (error) {
      console.error('Ошибка погоды:', error);
      content.innerHTML = '<div class="weather-error">⚠️ Не удалось загрузить погоду</div>';
    }
  }

  function getWeatherEmoji(code) {
    if (code === 113) return '☀️';
    if (code === 116) return '⛅';
    if (code === 119 || code === 122) return '☁️';
    if (code >= 176 && code <= 266) return '🌧️';
    if (code >= 266 && code <= 299) return '🌧️';
    if (code >= 300 && code <= 399) return '⛈️';
    if (code >= 200 && code <= 232) return '🌩️';
    if (code >= 179 && code <= 185) return '🌨️';
    if (code >= 227 && code <= 248) return '🌫️';
    return '🌤️';
  }

  function translateWeatherDesc(desc) {
    const translations = {
      'Sunny': 'Солнечно',
      'Clear': 'Ясно',
      'Partly cloudy': 'Переменная облачность',
      'Cloudy': 'Облачно',
      'Overcast': 'Пасмурно',
      'Light rain': 'Небольшой дождь',
      'Rain': 'Дождь',
      'Heavy rain': 'Сильный дождь',
      'Thunder': 'Гроза',
      'Snow': 'Снег',
      'Fog': 'Туман',
      'Mist': 'Дымка',
      'Солнечно': 'Солнечно',
      'Ясно': 'Ясно'
    };
    return translations[desc] || desc;
  }

  // === RSS ===
  let rssData = {};
  let activeRssTab = 0;

  async function initRSS() {
    const feeds = config.rss || [];
    if (feeds.length === 0) {
      document.getElementById('rss-section').style.display = 'none';
      return;
    }

    // Создаём табы
    const tabsContainer = document.getElementById('rss-tabs');
    feeds.forEach((feed, index) => {
      const tab = document.createElement('div');
      tab.className = `rss-tab ${index === 0 ? 'active' : ''}`;
      tab.textContent = feed.title;
      tab.addEventListener('click', () => switchRssTab(index));
      tabsContainer.appendChild(tab);
    });

    // Загружаем все фиды
    for (let i = 0; i < feeds.length; i++) {
      loadRssFeed(feeds[i], i);
    }

    // Показываем первый
    displayRssFeed(0);
  }

  async function loadRssFeed(feed, index) {
    const content = document.getElementById('rss-content');
    
    try {
      // Используем публичный CORS-прокси для RSS
      const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(feed.url)}`;
      const response = await fetch(proxyUrl);
      
      if (!response.ok) throw new Error('Ошибка загрузки RSS');
      
      const text = await response.text();
      const parser = new DOMParser();
      const xml = parser.parseFromString(text, 'text/xml');
      
      // Парсим RSS или Atom
      let items = [];
      
      // RSS формат
      const rssItems = xml.querySelectorAll('item');
      if (rssItems.length > 0) {
        rssItems.forEach((item, i) => {
          if (i >= 15) return; // Максимум 15 записей
          items.push({
            title: item.querySelector('title')?.textContent || 'Без заголовка',
            link: item.querySelector('link')?.textContent || '#',
            description: stripHtml(item.querySelector('description')?.textContent || ''),
            date: item.querySelector('pubDate')?.textContent || ''
          });
        });
      } else {
        // Atom формат
        const atomEntries = xml.querySelectorAll('entry');
        atomEntries.forEach((entry, i) => {
          if (i >= 15) return;
          const link = entry.querySelector('link')?.getAttribute('href') || '#';
          items.push({
            title: entry.querySelector('title')?.textContent || 'Без заголовка',
            link: link,
            description: stripHtml(entry.querySelector('summary')?.textContent || entry.querySelector('content')?.textContent || ''),
            date: entry.querySelector('published')?.textContent || entry.querySelector('updated')?.textContent || ''
          });
        });
      }
      
      rssData[index] = { items, error: null };
    } catch (error) {
      console.error(`Ошибка загрузки RSS (${feed.title}):`, error);
      rssData[index] = { items: [], error: 'Не удалось загрузить ленту' };
    }
    
    // Обновляем если активный таб
    if (activeRssTab === index) {
      displayRssFeed(index);
    }
  }

  function switchRssTab(index) {
    activeRssTab = index;
    
    // Обновляем активный таб
    document.querySelectorAll('.rss-tab').forEach((tab, i) => {
      tab.classList.toggle('active', i === index);
    });
    
    displayRssFeed(index);
  }

  function displayRssFeed(index) {
    const content = document.getElementById('rss-content');
    const data = rssData[index];
    
    if (!data) {
      content.innerHTML = '<div class="rss-loading">Загрузка...</div>';
      return;
    }
    
    if (data.error) {
      content.innerHTML = `<div class="rss-error">⚠️ ${data.error}</div>`;
      return;
    }
    
    if (data.items.length === 0) {
      content.innerHTML = '<div class="rss-loading">Нет записей</div>';
      return;
    }
    
    const list = document.createElement('ul');
    list.className = 'rss-list';
    
    data.items.forEach(item => {
      const li = document.createElement('li');
      li.className = 'rss-item';
      
      const link = document.createElement('a');
      link.href = item.link;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = item.title;
      
      li.appendChild(link);
      
      if (item.description) {
        const desc = document.createElement('div');
        desc.className = 'rss-item-desc';
        desc.textContent = item.description.substring(0, 150) + (item.description.length > 150 ? '...' : '');
        li.appendChild(desc);
      }
      
      if (item.date) {
        const date = document.createElement('div');
        date.className = 'rss-item-date';
        date.textContent = formatDate(item.date);
        li.appendChild(date);
      }
      
      list.appendChild(li);
    });
    
    content.innerHTML = '';
    content.appendChild(list);
  }

  function stripHtml(html) {
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
  }

  function formatDate(dateStr) {
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return dateStr;
      
      const now = new Date();
      const diff = now - date;
      const hours = Math.floor(diff / (1000 * 60 * 60));
      
      if (hours < 1) return 'Только что';
      if (hours < 24) return `${hours} ч. назад`;
      
      const days = Math.floor(hours / 24);
      if (days < 7) return `${days} дн. назад`;
      
      return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
    } catch {
      return dateStr;
    }
  }

  // === Поиск ===
  function initSearch() {
    const input = document.getElementById('search-input');
    const btn = document.getElementById('search-btn');
    
    function search() {
      const query = input.value.trim();
      if (query) {
        window.location.href = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
      }
    }
    
    btn.addEventListener('click', search);
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') search();
    });
    
    // Автофокус
    input.focus();
  }

  // === Запуск ===
  document.addEventListener('DOMContentLoaded', loadConfig);

})();
