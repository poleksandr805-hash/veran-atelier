# VÉRAN Atelier — demo

Fikcyjne atelier fryzjerskie we Wrocławiu. Projekt demonstracyjny **NEXOR STUDIO** (portfolio): scroll‑story z prawdziwym modelem 3D nożyczek (Three.js + GLTF/Meshopt), GSAP ScrollTrigger, 4 języki (PL/UA/EN/RU), demo rezerwacji w 7 krokach.

- Stack: React 19 + TypeScript + Vite, three r187, GSAP 3, Playwright.
- `npm install` → `npm run dev` / `npm run build` / `npm run preview`.
- QA: `node qa/shots.mjs <url> <out>`, `node qa/flows.mjs <url> <out> [desktop|mobile] [chromium|webkit]`, `node qa/widths.mjs`, `node qa/langs.mjs`.
- Zdjęcia: Unsplash License (lista w `assets-src/photos/SOURCES.md`), lokalnie przetworzone (`scripts/process-images.mjs`).
- Fonty: Cormorant Garamond, Onest (SIL OFL).
- Rezerwacja: tylko demo, dane w przeglądarce — patrz `docs/booking-architecture.md`.

Wszystkie dane kontaktowe są demonstracyjne. Designed & Developed by [NEXOR STUDIO](https://www.instagram.com/nexor.studio_official/).
