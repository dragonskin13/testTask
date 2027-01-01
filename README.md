Тестовое задание для ООО Мир Технологий

# Telegram chat через GREEN-API

Прототип простого чата для отправки и получения текстовых сообщений Telegram через [GREEN-API Telegram API](https://green-api.com/telegram/docs/).

## Стек

- React + TypeScript
- Vite
- Redux Toolkit + React Redux
- Sass (SCSS)
- Vitest для unit-тестов

## Запуск

Требуются Node.js 18+ и Yarn 1.22+.

```bash
yarn install
yarn start
```

## Проверка сборки и тестов

```bash
yarn build
yarn test
```

`yarn build` выполняет проверку типов TypeScript и production-сборку Vite. Результат собирается в каталог `dist/`.

## Основная структура приложения

```text
src/
  components/
    ConnectionForm.tsx   — форма apiUrl, idInstance и apiTokenInstance
    NewChatForm.tsx      — ввод номера получателя и создание чата
    ChatView.tsx         — список сообщений и поле отправки
    Icons.tsx            — SVG-иконки интерфейса
  hooks/
    useNotifications.ts  — автоматический опрос GREEN-API
  services/
    greenApi.ts          — HTTP-запросы GREEN-API
  store/
    chatSlice.ts         — состояние чата и async-thunks
    store.ts             — Redux store
  utils/
    phone.ts             — нормализация и форматирование номера
    format.ts            — форматирование времени
  App.tsx                — переключение между формами и чатом
  main.tsx               — точка входа React
  styles.scss            — стили на Sass
  types.ts               — типы
  vite-env.d.ts          — типы окружения Vite
```

Тесты находятся рядом с соответствующими модулями:

```text
src/utils/phone.test.ts
src/store/chatSlice.test.ts
```