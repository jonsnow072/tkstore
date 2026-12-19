# TKSTORE

A premium 3D clothing store website for TKSTORE — tailored waistcoats and double-breasted coats, presented on an interactive curved clothing rail.

## Features

- **3D curved clothing rail** — drag, scroll, swipe, or use arrow keys; the center garment faces you, side garments rotate in 3D perspective
- **Background-removed garment cutouts** on the rail; original product photos in the collection grid, cart, and product details
- Colour switching, size selection (S / M / L / XL), wishlist, and search
- Cart drawer with quantity controls and Cash on Delivery checkout
- WhatsApp ordering, JazzCash / EasyPaisa payment options
- Mobile-first responsive design

## Tech Stack

- React 19 + TypeScript
- Vite
- Tailwind CSS 4
- Lucide icons

## Run Locally

**Prerequisites:** Node.js 18+

```bash
npm install --legacy-peer-deps
npm run dev
```

Then open http://localhost:3000

## Build

```bash
npm run build
```

Production files are generated in `dist/`.

## Editing the Store

All store details — name, phone/WhatsApp number, prices, products, delivery fees — live in one file:

```
src/data/storeConfig.ts
```

Product photos are in `public/assets/aistudio/` and the transparent rail cutouts are in `public/assets/cutouts/`.

## License

Source code is licensed under the [MIT License](LICENSE).

Product photographs and brand assets are **not** covered by the MIT License — see [NOTICE.md](NOTICE.md). Third-party dependencies keep their own licenses (React, Vite, Tailwind CSS, and Lucide are MIT-licensed).
