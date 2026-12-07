# ТЁПЛЫЕ ЛАПЫ — Figma-плагин

Плагин создаёт редактируемый Figma-макет приюта для животных: обложку, дизайн-систему, компоненты, desktop- и mobile-экраны.

## Как открыть

1. Откройте **Figma Desktop** (не браузер).
2. Создайте **новый файл**.
3. `Plugins → Development → Import plugin from manifest…`.
4. Выберите `manifest.json` из этой папки.
5. Запустите `Plugins → Development → ТЁПЛЫЕ ЛАПЫ — Animal Shelter Design`.

Интернет, токены и API не нужны: все фотографии встроены в `code.js`.

## Что появится

- `00 · Cover` — обложка проекта, палитра, примеры карточек.
- `01 · Foundations` — цвета, типографика, кнопки, поля, отступы, радиусы, фото-маски, иконки. Создаются paint styles, text styles и переменные `ТЁПЛЫЕ ЛАПЫ / Tokens`.
- `02 · Components` — header, footer, карточка животного desktop/mobile, кнопки, фильтры, поля, stat card, step card, donation panel, story card, FAQ.
- `03 · Desktop` — Home 1440 px, Catalog 1440 px, Pet modal 1060 px.
- `04 · Mobile` — Home 390 px, Catalog 390 px, Pet modal 390 px.

## Фотографии

Использованы фотографии с Wikimedia Commons. Авторы, лицензии и ссылки — в `CREDITS.md`. Права принадлежат авторам; в макете фотографии используются как демонстрационные материалы.

## Шрифты

**Lora** (display), **Manrope** (body), **Caveat** (рукописные заметки). Если шрифт недоступен, плагин откатится на Georgia / Inter. Для точного совпадения установите шрифты или включите их в Figma.

## Повторный запуск

Плагин создаёт новые страницы с суффиксом, старые не удаляет. Для обновления запускайте в новом файле или удаляйте старые страницы вручную.

## Если что-то пошло не так

`Plugins → Development → Show console` — пришлите текст ошибки. Плагин написан под Figma Desktop, Plugin API 1.0.0, `documentAccess: dynamic-page`.
