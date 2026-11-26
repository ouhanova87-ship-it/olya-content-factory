Olya Content Factory v0.36 — тестовая сборка с Cloudflare Pages Functions для Pixabay.

ВНИМАНИЕ: это не статический архив. Папка functions/api обязательна: она содержит серверные обработчики /api/stock и /api/stock-file.

Секрет Cloudflare Pages:
Name: PIXABAY_API_KEY
Value: ваш личный API-ключ Pixabay
Добавлять в настройках Pages проекта → Settings → Variables and Secrets → Add → Secret.
Не вставляйте ключ в index.html и не публикуйте его.

Развертывание:
Нужно развернуть проект Pages вместе с папкой functions. Простая загрузка трёх статических файлов через drag-and-drop не включает Pages Functions. Используйте подключение Git или Wrangler Pages deployment с каталогом проекта; build output directory должен указывать на корень этой папки. После добавления секрета запустите новое развертывание.

Проверка после развертывания:
1. Откройте https://ВАШ-ДОМЕН.pages.dev/api/stock?q=woman%20working&orientation=vertical
2. При корректной настройке ответ должен быть JSON с hits.
3. В интерфейсе выберите Pixabay и выполните поиск.

Ключ хранится только в Cloudflare env и не передается браузеру.
