<div dir="rtl">

# فرانت‌اند فروشگاه کتاب | Bookshop

فرانت‌اند پروژه‌ی فروشگاه کتاب — ساخته‌شده با **React 19**، **Vite**، **Redux Toolkit** و **React Router**.

## نصب و اجرا

```bash
npm install
npm run dev
```

## تنظیم آدرس API

```bash
cp .env.example .env
```

پیش‌فرض: `VITE_API_URL=http://localhost:4000` (سرور بک‌اند را جداگانه اجرا کنید — به پوشه‌ی `back` مراجعه کنید).

> ⚠️ فایل `.env` در git نادیده گرفته می‌شود؛ فقط `.env.example` commit می‌شود.

## صفحات

| مسیر | صفحه |
|---|---|
| `/` | صفحه‌ی اصلی |
| `/books` | لیست کتاب‌ها با فیلتر/مرتب‌سازی/صفحه‌بندی |
| `/books/:id` | جزئیات کتاب |
| `/categories/:slug` | دسته‌بندی‌ها |
| `/favorites` | علاقه‌مندی‌ها |
| `/cart` | سبد خرید |

## اسکریپت‌ها

| دستور | کار |
|---|---|
| `npm run dev` | اجرای توسعه |
| `npm run build` | ساخت نسخه‌ی تولید |
| `npm run lint` | بررسی کد با ESLint |
| `npm run preview` | پیش‌نمایش خروجی build |

</div>