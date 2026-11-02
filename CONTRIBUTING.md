# المساهمة / Contributing

<div dir="rtl">

شكراً لاهتمامك! أكثر مساهمة مفيدة: **تصحيح تاريخ أو إضافة موسم بمصدر رسمي.**

1. افتح Issue بالقالب المناسب، أو أرسل Pull Request مباشرة.
2. كل البيانات في ملف واحد: `data/events.yaml`.
3. كل حدث يحتاج `source_url` (مصدر رسمي أو موثوق) أو `approximate: true` إن كان يعتمد على رؤية الهلال.
4. المواسم التي تتغيّر سنوياً تُضاف بنوع `manual` مع تاريخ كل سنة من مصدر رسمي — ولا تُخمَّن سنة بلا مصدر.
5. شغّل قبل الإرسال:

```bash
npm run build:data && npm test
```

الـ commits بصيغة Conventional Commits: `feat:` · `fix:` · `docs:` · `chore:`.

</div>

---

Thanks for helping! The most useful contribution is **a date fix or a new season with an official source.**

1. Open an issue with the matching template, or send a pull request.
2. All data lives in one file: `data/events.yaml`.
3. Every event needs a `source_url` (official or reliable) or `approximate: true` when it depends on moon sighting.
4. Seasons that move every year use the `manual` rule with a date per year from an official source — never guess a year without one.
5. Before sending, run `npm run build:data && npm test`.

Commits follow Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`).
