<p align="center"><img src="https://raw.githubusercontent.com/Maamoru/Mamoru-FE/main/src/assets/brand/logo-full.png" alt="Mamoru" width="200"></p>

# Mamoru-FE

Web interface for Mamoru, presenting guided interactive play games (Teaji, Feed 3 Mascot, and Color Train) and caregiver activity insights for early childhood (ages 3–6).

[Live site](https://maamoru.my.id) · [Organization](https://github.com/Maamoru) · [Backend](https://github.com/Maamoru/Mamoru-BE) · [Game 1 & 2 IoT](https://github.com/Maamoru/Mamoru-Game-1-2) · [Game 3 IoT](https://github.com/Maamoru/Mamoru-Game-3)

## What it includes

- **Landing page.** Responsive Mamoru landing page with Fredoka + Nunito typography, brand palette, mascot assets, and Framer Motion / GSAP animations.
- **React Vite TypeScript base.** Standardized folder structure with `@/*` path alias, barrel exports, lazy-loaded routes, route-level SEO metadata, Axios client, and TanStack Query provider.
- **Organized media assets.** 34 brand, mascot, food, and train assets structured under `src/assets/`.

Current status: landing page is implemented and deployed at [maamoru.my.id](https://maamoru.my.id). Interactive game screens, live MQTT/API session flow, and caregiver dashboard are planned next.

## Stack

- React 19, Vite 7, TypeScript 5.9
- React Router, Axios, TanStack Query
- Tailwind CSS v4, Framer Motion, GSAP, Lucide React
- Nginx (production container)

## Local setup

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Vite loads `VITE_*` variables from `.env`. Default local URL is `http://localhost:5173`.

## Configuration

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Base URL for `Mamoru-BE` requests, defaults to `http://localhost:4001` |

## Verification

```powershell
npm run lint
npm run build
```

These commands verify ESLint rules, TypeScript checks, and the production Vite bundle. Automated UI tests are not yet added.

## Deployment

Built with the root `Dockerfile` (multi-stage Node 24 build into `nginx:1.27-alpine` with `nginx.conf` SPA fallback) and deployed via Coolify to `https://maamoru.my.id`.

## Project layout

```text
Mamoru-FE/
├── Dockerfile
├── nginx.conf
├── index.html
├── public/
├── vite.config.ts
└── src/
    ├── App.tsx
    ├── main.tsx
    ├── api/
    ├── assets/
    ├── components/
    ├── config/
    ├── constants/
    ├── lib/
    ├── pages/
    └── types/
```
