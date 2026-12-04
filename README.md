This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Редактор и заявки

На VPS для одного процесса Next.js задайте переменные окружения через закрытый
файл службы. Для редактора на `/admin` нужны `SITE_ADMIN_PASSWORD` (не менее 20
символов), `SITE_SESSION_SECRET` (случайная строка от 32 символов) и
`SITE_CONTENT_DIR` (абсолютный путь вне папки сборки, доступный на запись
пользователю службы). В резервную копию включите этот каталог.

Форма записи и закрытый раздел `/admin/requests` включаются вместе с редактором.
Имя и email сохраняются в подкаталоге `consultation-requests` внутри
`SITE_CONTENT_DIR`. Для уведомлений через Resend задайте `CONTACT_NOTIFICATION_FROM`
(адрес на подтверждённом домене отправки) и `CONTACT_NOTIFICATION_TO` (ящик
для уведомлений). Ключ с разрешением на отправку подключите к службе через
`LoadCredential=contact-notification-key:/путь/к/закрытому-файлу`. В письме
только ссылка на раздел заявок. Если уведомление не отправилось, заявка
остаётся в редакторе и отправку уведомления можно повторить вручную.

Для Telegram-бота задайте `TELEGRAM_BOT_TOKEN`, `TELEGRAM_RECIPIENT_ID`
(числовой ID личного чата) и `TELEGRAM_WEBHOOK_SECRET` (случайная строка от 24
символов из букв, цифр, дефисов и подчёркиваний). После публикации обработчика
запустите `node --env-file=/путь/к/закрытому-файлу scripts/telegram-webhook.mjs`.
Проверьте `/start` и доставку заявок из диалога.

Для запуска готовой сборки скопируйте `public` и `.next/static` в
`.next/standalone/public` и `.next/standalone/.next/static` соответственно.
Запустите `node server.js` из каталога сборки. За Caddy процесс должен слушать
локальный адрес. Рабочий сайт можно переключить после проверки сборки на
отдельном локальном порту.
