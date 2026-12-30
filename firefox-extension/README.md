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
3. Упакуйте расширение в .xpi файл (ZIP с расширением .xpi)
4. Перетащите .xpi файл в окно Firefox

---

## 🔖 Управление закладками

Все закладки настраиваются в **одном файле**: `bookmarks.json`

### Формат закладки:

```json
{
  "title": "Название сайта",
  "url": "https://example.com",
  "icon": "icons/bookmarks/mysite.svg",
  "category": "Категория"
}
```

### Поля:

| Поле | Описание | Обязательное |
|------|----------|:---:|
| `title` | Отображаемое название | ✅ |
| `url` | Ссылка на сайт | ✅ |
| `icon` | Путь к иконке (см. ниже) | ❌ |
| `category` | Категория для группировки | ❌ |

### Пример добавления новой закладки:

1. Откройте `bookmarks.json`
2. Добавьте новую запись в массив `bookmarks`:

```json
{
  "bookmarks": [
    ... существующие закладки ...
    
    {
      "title": "Мой сайт",
      "url": "https://mysite.com",
      "icon": "icons/bookmarks/mysite.svg",
      "category": "Личное"
    }
  ]
}
```

3. Сохраните файл
4. Перезагрузите расширение в `about:debugging`

---

## 🎨 Кастомные иконки

### Директория для иконок:

```
icons/bookmarks/
```

Все ваши нарисованные иконки кладите в эту папку.

### Поддерживаемые форматы:

- **SVG** (рекомендуется) — масштабируется без потерь
- **PNG** — растровый формат
- **JPG** — растровый формат

### Рекомендуемые размеры:

- SVG: любой (масштабируется автоматически)
- PNG/JPG: 32x32 px или 48x48 px

### Как использовать свою иконку:

1. Нарисуйте иконку в любом редакторе (Figma, Inkscape, Illustrator и т.д.)
2. Сохраните в `icons/bookmarks/` (например: `mysite.svg`)
3. В `bookmarks.json` укажите путь:

```json
{
  "title": "Мой сайт",
  "url": "https://mysite.com",
  "icon": "icons/bookmarks/mysite.svg",
  "category": "Личное"
}
```

### Шаблон иконки:

В папке `icons/bookmarks/` есть файл `_TEMPLATE.svg` — скопируйте его и измените под свой сайт.

### Варианты указания иконки:

```json
// Локальный файл (рекомендуется)
"icon": "icons/bookmarks/google.svg"

// Внешний URL
"icon": "https://example.com/favicon.ico"

// Пустое значение — автоматически подтянется favicon сайта
"icon": ""

// Не указывать поле — тоже подтянется favicon
```

---

## ⚙️ Основные настройки

Файл: `config.json`

### Погода:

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
- Данные из бесплатного API wttr.in (без ключа)

### RSS-лента:

```json
{
  "rss": [
    {
      "title": "Habr",
      "url": "https://habr.com/ru/rss/all/all/?fl=ru",
      "icon": "icons/bookmarks/habr.svg"
    }
  ]
}
```

Поддерживаются форматы RSS 2.0 и Atom.

### Общие настройки:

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

---

## 📁 Структура файлов

```
firefox-extension/
├── manifest.json              # Манифест расширения
├── config.json                # Настройки (погода, RSS, виджеты)
├── bookmarks.json             # ⭐ ЗАКЛАДКИ (редактируйте здесь)
├── newtab.html                # HTML страницы
├── newtab.css                 # Стили
├── newtab.js                  # Логика
├── icons/
│   ├── icon-48.svg            # Иконка расширения
│   ├── icon-96.svg            # Иконка расширения
│   └── bookmarks/             # ⭐ ИКОНКИ ЗАКЛАДОК (кладите сюда)
│       ├── _TEMPLATE.svg      # Шаблон для новых иконок
│       ├── google.svg         # Примеры иконок
│       ├── github.svg
│       ├── youtube.svg
│       └── ...
└── README.md                  # Этот файл
```

---

## 🔧 Разработка

После изменения `config.json` или `bookmarks.json` нужно перезагрузить расширение:

1. Перейдите на `about:debugging#/runtime/this-firefox`
2. Нажмите **"Перезагрузить"** рядом с расширением

---

## 💡 Советы

- **Группируйте закладки** по категориям — они будут отображаться отдельными блоками
- **Используйте SVG** для иконок — они выглядят чётко на любом экране
- **Не удаляйте `_TEMPLATE.svg`** — он поможет быстро создать новую иконку
- **Если иконка не загружается** — автоматически покажется favicon сайта или заглушка

---

## 📝 Лицензия

MIT
