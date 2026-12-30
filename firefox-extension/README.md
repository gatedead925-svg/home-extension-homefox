# Custom New Tab — Расширение Firefox

Замена главной страницы с закладками, часами, погодой и RSS-лентой.

## 📦 Установка

### Временная установка (для разработки):

1. Откройте Firefox
2. Перейдите на `about:debugging#/runtime/this-firefox`
3. Нажмите **"Загрузить временное дополнение..."**
4. Выберите файл `manifest.json` из папки `firefox-extension/`

### Постоянная установка:

1. Откройте `about:config`
2. Найдите `xpinstall.signatures.required` и установите в `false`
3. Упакуйте расширение в .xpi файл
4. Перетащите .xpi файл в окно Firefox

## ⚙️ Конфигурация

Все настройки находятся в файле `config.json`.

### Закладки

Добавьте свои закладки в массив `bookmarks`:

```json
{
  "bookmarks": [
    {
      "title": "Название сайта",
      "url": "https://example.com",
      "icon": "https://example.com/favicon.ico",
      "category": "Категория"
    }
  ]
}
```

**Поля:**
- `title` — отображаемое название
- `url` — ссылка на сайт
- `icon` — URL кастомной иконки (можно использовать любой URL или data URI)
- `category` — категория для группировки

### Кастомные иконки

Для иконок можно использовать:
- URL с любого сайта: `"icon": "https://example.com/icon.png"`
- Favicon сайта: `"icon": "https://example.com/favicon.ico"`
- Base64: `"icon": "data:image/png;base64,iVBOR..."`
- Emoji SVG: `"icon": "data:image/svg+xml,..."`

Если иконка не загружается — автоматически используется fallback.

### Погода

```json
{
  "weather": {
    "city": "Moscow",
    "units": "metric",
    "lang": "ru"
  }
}
```

- `city` — город (на английском)
- Данные берутся из бесплатного API wttr.in (без ключа)

### RSS-лента

```json
{
  "rss": [
    {
      "title": "Название ленты",
      "url": "https://example.com/rss",
      "icon": "https://example.com/favicon.ico"
    }
  ]
}
```

Поддерживаются форматы RSS 2.0 и Atom.

### Общие настройки

```json
{
  "settings": {
    "showClock": true,
    "showDate": true,
    "showWeather": true,
    "showRSS": true,
    "showBookmarks": true,
    "greeting": "Добро пожаловать!",
    "backgroundType": "gradient",
    "backgroundGradient": "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)"
  }
}
```

## 📁 Структура файлов

```
firefox-extension/
├── manifest.json      # Манифест расширения
├── config.json        # Конфигурация (закладки, RSS, настройки)
├── newtab.html        # HTML страницы новой вкладки
├── newtab.css         # Стили
├── newtab.js          # Логика
├── icons/
│   ├── icon-48.png    # Иконка 48x48
│   └── icon-96.png    # Иконка 96x96
└── README.md          # Этот файл
```

## 🔧 Разработка

После изменения `config.json` нужно перезагрузить расширение:
1. Перейдите на `about:debugging#/runtime/this-firefox`
2. Нажмите "Перезагрузить" рядом с расширением

## 📝 Лицензия

MIT
