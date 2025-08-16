# نظام سير عمل الموافقات (واجهة عربية فخمة)

مشروع **React + Vite + Tailwind + Zustand** يطبّق سير العمل:
**الموظف → المشرف → المدير** مع تقارير ورسوم بيانية مبدئية.

## التشغيل على CodeSandbox أو محليًا
1) ارفع هذا المشروع إلى GitHub.
2) في CodeSandbox اختر **Import from GitHub**.
3) سيتم تثبيت الاعتمادات تلقائيًا وتشغيل `vite`.

محليًا:
```bash
npm i
npm run dev
```

## بيانات الدخول (تجريبية)
- مدير: `manager@demo.local` / `password`
- مشرف 1: `sup1@demo.local` / `password`
- مشرف 2: `sup2@demo.local` / `password`
- موظفون: `emp1@demo.local` .. `emp5@demo.local` / `password`

> يمكن تعديل السياسات من `app.config.json` (العملة، اتجاه الواجهة، سياسات المراجعة...).


## تشغيل محلي (مع واجهة عربية + API وهمي)
1) تثبيت الحزم:
```bash
npm install
```
2) تشغيل API (json-server) على منفذ 3001:
```bash
npm run server
```
3) تشغيل الواجهة (Vite) على منفذ 5173:
```bash
npm run dev
```
### نقاط مهمة
- بيانات المستخدمين موجودة في `db.json` وتُحفظ تلقائياً عند أي تعديل.
- الأدوار: `ADMIN`, `USER_MANAGER`, `USER`.
- قيود الأمان في الواجهة: لا يمكن لـ `USER_MANAGER` تعديل أو حذف مستخدم بدور `ADMIN` أو ترقية مستخدم إلى `ADMIN`.