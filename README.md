# PRICEWISE — Aqlli Bozor Razvedkasi Platformasi

> **Narx ortidan quvmang. Aqlli biznes qarorlarini qabul qiling.**  
> *Stop chasing prices. Start making smarter business decisions.*

**PRICEWISE** — kichik va o'rta bizneslar uchun yetkazib beruvchilar narxlarini solishtirish, raqobatchilarni kuzatish, tarixiy dinamikani tahlil qilish va sof foydani hisoblashga mo'ljallangan zamonaviy SaaS platforma (**Algorix Team**).

## Asosiy Imkoniyatlar

- **Bosh sahifa va Jonli Bozor Namoyishi** — interaktiv grafiklar, 4 bosqichli razvedka jarayoni va 8 modulli tizim taqdimoti.
- **Ikki tilli interfeys (`UZ / EN`)** va **Tun / Kunduz (Dark / Light)** rejimi (navbar'da tezkor almashtirish).
- **Valyuta almashtirish (`UZS / USD`)** va **Umumiy qidiruv (`Ctrl+K`)**.
- **Aqlli Narx Solishtirish** — dona narxi, yetkazish xarajati, MOQ va yakuniy tannarx bo'yicha eng yaxshi taklifni aniqlash.
- **Raqobatchilar Monitoringi** — qo'lda kiritish, CSV import va API-tayyor arxitektura.
- **Mahsulotlar va Yetkazib Beruvchilar CRUD** — yaratish, tahrirlash, o'chirish, filtrlar va jonli narxnoma yangilash.
- **Narx Tarixi, Aqlli Ogohlantirishlar, AI Maslahatchi, Foyda Kalkulyatori, Hisobotlar (CSV eksport) va Sozlamalar**.

## Texnologiyalar

- React 18 + TypeScript + Vite 6
- Tailwind CSS + Framer Motion
- Recharts + Lucide Icons

## Lokal ishga tushirish

```bash
npm install
npm run dev
```

## Vercel'da Deploy Qilish

Loyiha [`vercel.json`](./vercel.json) orqali **Vercel** uchun to'liq moslangan:

- **Framework Preset:** `Vite`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Install Command:** `npm install`

GitHub repozitoriyni Vercel'ga import qilganingizda barcha sozlamalar avtomatik aniqlanadi.
