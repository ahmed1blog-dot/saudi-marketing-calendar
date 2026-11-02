<div dir="rtl">

<p align="center"><img src="docs/demo.gif" alt="عرض التقويم التسويقي السعودي: الموسم القادم، بطاقة الحدث، الفلترة، والاشتراك" width="800"></p>

<h1 align="center">التقويم التسويقي السعودي</h1>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/github/license/ahmed1blog-dot/saudi-marketing-calendar"></a>
  <a href="https://ahmedqa.com/saudi-marketing-calendar/"><img alt="Live Demo" src="https://img.shields.io/badge/demo-live-0ea5e9"></a>
  <a href="https://github.com/ahmed1blog-dot/saudi-marketing-calendar/stargazers"><img alt="Stars" src="https://img.shields.io/github/stars/ahmed1blog-dot/saudi-marketing-calendar"></a>
  <a href="https://github.com/ahmed1blog-dot/saudi-marketing-calendar/releases"><img alt="Release" src="https://img.shields.io/github/v/release/ahmed1blog-dot/saudi-marketing-calendar"></a>
</p>

<p align="center"><b>كل مواسم التسويق في السعودية — هجري وميلادي — أضفها لتقويمك بضغطة وابدأ حملتك في وقتها</b></p>

<p align="center">
  <a href="https://ahmedqa.com/saudi-marketing-calendar/"><b>🚀 جرّبها الآن</b></a> ·
  <a href="https://github.com/ahmed1blog-dot/saudi-marketing-calendar/stargazers"><b>⭐ أعطها نجمة</b></a>
</p>

## المشكلة

الحملات تتأخر لأن المواعيد موزعة بين تقويمين، والمسوّق يكتشف العودة للمدارس أو يوم التأسيس قبلها بأيام.
هذه الأداة تجمع المواسم في مكان واحد، وتنبّهك في **بداية نافذة التحضير** — لا يوم الحدث.

## الميزات

- **19 موسماً** في 5 فئات: ديني، وطني، تجاري، مواسم، رواتب ودعم — للسنة الحالية وسنتين قادمتين.
- **تقويم أم القرى** لحساب المناسبات الهجرية (مع شارة «تقريبي» لأنها تُحدَّد برؤية الهلال).
- **نافذة تحضير** لكل موسم وتنبيه في بدايتها (مثلاً رمضان: قبل 30 يوماً).
- **3 أفكار تسويقية** مختصرة في بطاقة كل حدث.
- **اشتراك بضغطة** في Google Calendar وApple وOutlook عبر `webcal://` — يتحدّث تلقائياً.
- **بيانات مفتوحة**: JSON للمطورين، CSV للجداول، ICS لكل فئة.
- عرض سنوي بشبكة 12 شهراً + قائمة «القادم»، عربي/إنجليزي، ووضع ليلي.
- **تحديث سنوي تلقائي** كل 1 يناير عبر GitHub Actions.

## الاستخدام في 3 خطوات

1. افتح [الأداة](https://ahmedqa.com/saudi-marketing-calendar/) واختر الفئات التي تهمك.
2. اضغط «أضف لتقويم Google» أو «Apple / Outlook».
3. انتظر التنبيه في بداية نافذة التحضير، وافتح البطاقة للأفكار.

### روابط البيانات

| الملف | الرابط |
|---|---|
| كل المواسم (ICS) | `https://ahmedqa.com/saudi-marketing-calendar/ics/all.ics` |
| فئة واحدة (ICS) | `…/ics/religious.ics` · `national` · `commercial` · `season` · `payday` |
| سنة كاملة (JSON) | `…/data/calendar-2027.json` |
| سنة كاملة (CSV) | `…/data/calendar-2027.csv` |
| قائمة السنوات | `…/data/index.json` |

> ⚠️ **ملاحظة:** المناسبات الدينية تُحدَّد رسمياً برؤية الهلال، والتاريخ المحسوب تقريبي (± يوم). مواعيد المواسم الدراسية من التقويم المعتمد لوزارة التعليم، والسنة التي لا يتوفر لها مصدر لا تُدرج.

## 🔒 الخصوصية

كل شيء يعمل داخل متصفحك: ملفات ثابتة، بلا حسابات، بلا متتبعات، وبلا إرسال أي بيانات. الطلب الخارجي الوحيد هو عدد النجوم من GitHub API.

## التشغيل محلياً

```bash
npm i
npm run build:data   # يولّد public/data و public/ics من data/events.yaml
npm run dev
```

الاختبارات: `npm test` (Vitest) · `npm run test:e2e` (Playwright).

لإضافة موسم: عدّل [`data/events.yaml`](data/events.yaml) (مع `source_url` أو `approximate: true`) ثم `npm run build:data`.

## التقنيات

Vite · TypeScript (strict) بدون framework · `Intl` بتقويم `islamic-umalqura` (بدون مكتبات تواريخ) · `yaml` للسكربت فقط · Vitest · Playwright · GitHub Actions.

## خارطة الطريق

- [ ] موسم التخرج (عند توفر مصدر رسمي لمواعيده)
- [ ] مواسم دول الخليج الأخرى — **مساهمات مرحب بها**
- [ ] رابط لإضافة حدث واحد فقط للتقويم

## المساهمة

اقرأ [CONTRIBUTING.md](CONTRIBUTING.md). أي تصحيح لتاريخ يحتاج مصدراً رسمياً.

## أدوات أخرى من نفس العائلة

- [التقويم التسويقي السعودي](https://ahmedqa.com/saudi-marketing-calendar/) — هذه الأداة
- بقية الأدوات العشر في الطريق: [ahmedqa.com](https://ahmedqa.com)

## المؤلف

**أحمد مروان** — [ahmedqa.com](https://ahmedqa.com) · hi@ahmedqa.com · [@qqad7](https://instagram.com/qqad7)

</div>

---

## English

**Every Saudi marketing season (Hijri + Gregorian) as JSON, ICS and a live calendar you can subscribe to.**

[🚀 Try it now](https://ahmedqa.com/saudi-marketing-calendar/) · [⭐ Star it](https://github.com/ahmed1blog-dot/saudi-marketing-calendar/stargazers)

### The problem

Campaigns start late because dates live in two calendars, and marketers discover back-to-school or Founding Day a few days before. This tool puts every season in one place and alerts you **when the prep window opens**, not on the day.

### Features

- **19 seasons** in 5 categories (religious, national, commercial, seasons, payday) for the current year and the next two.
- **Umm al-Qura** calendar for Hijri occasions, flagged *approximate* because they are set by moon sighting.
- A **prep window** per season with a calendar alert at its start (e.g. Ramadan: 30 days ahead).
- **3 short marketing ideas** on every event card.
- **One-tap subscription** for Google Calendar, Apple and Outlook via `webcal://`; it updates itself.
- **Open data**: JSON for developers, CSV for spreadsheets, an ICS feed per category.
- 12-month year view + "Upcoming" list, Arabic/English, dark mode.
- **Automatic yearly refresh** every 1 January via GitHub Actions.

### Use it in 3 steps

1. Open [the tool](https://ahmedqa.com/saudi-marketing-calendar/) and pick the categories you care about.
2. Tap "Add to Google Calendar" or "Apple / Outlook".
3. Get the alert when the prep window opens and open the card for ideas.

Data URLs: `https://ahmedqa.com/saudi-marketing-calendar/ics/all.ics`, `…/ics/<category>.ics`, `…/data/calendar-<year>.json`, `…/data/calendar-<year>.csv`, `…/data/index.json`.

> ⚠️ Religious occasions are officially set by moon sighting; computed dates are approximate (± 1 day). School-season dates come from the Ministry of Education's approved calendar; years without an official source are left out.

### 🔒 Privacy

Everything runs in your browser: static files, no accounts, no trackers, nothing sent anywhere. The only external request is the star count from the GitHub API.

### Run locally

```bash
npm i
npm run build:data
npm run dev
```

Tests: `npm test` (Vitest) · `npm run test:e2e` (Playwright). To add a season, edit [`data/events.yaml`](data/events.yaml) (with a `source_url` or `approximate: true`) and run `npm run build:data`.

### Tech

Vite · strict TypeScript, no framework · `Intl` with the `islamic-umalqura` calendar (no date libraries) · `yaml` (build script only) · Vitest · Playwright · GitHub Actions.

### Roadmap

- [ ] Graduation season (once an official schedule exists)
- [ ] Other Gulf countries — **contributions welcome**
- [ ] Add a single event to your calendar

### Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Date corrections need an official source.

### More tools from the same family

- [Saudi Marketing Calendar](https://ahmedqa.com/saudi-marketing-calendar/) — this tool
- The rest of the ten-tool family is on the way: [ahmedqa.com](https://ahmedqa.com)

### Author

**Ahmed Marwan** — [ahmedqa.com](https://ahmedqa.com) · hi@ahmedqa.com · [@qqad7](https://instagram.com/qqad7)

Licensed under [MIT](LICENSE).
