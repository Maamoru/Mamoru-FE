# Mamoru-FE

Web interface for Mamoru, presenting guided interactive play games (Teaji, Feed 3 Mascot, and Color Train) and caregiver activity insights for early childhood (ages 3–6).

[Organization](https://github.com/Maamoru) · [Backend](https://github.com/Maamoru/Mamoru-BE) · [Game 1 & 2 IoT](https://github.com/Maamoru/Mamoru-Game-1-2) · [Game 3 IoT](https://github.com/Maamoru/Mamoru-Game-3)

## What it includes

- **React Vite TypeScript base.** Standardized folder structure with `@/*` path alias, barrel exports, lazy-loaded routes, and `MainLayout`.
- **Data & UI stack.** Axios client, TanStack Query provider, Tailwind CSS v4, Framer Motion, and GSAP installed and ready.

Current status: initial frontend scaffold is ready. Game screens, animations, caregiver dashboard, and backend integration are planned next.

## Stack

- React, Vite, TypeScript
- React Router, Axios, TanStack Query
- Tailwind CSS, Framer Motion, GSAP, Lucide React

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

These commands verify ESLint rules, TypeScript checks, and the production Vite bundle.

## Project layout

```text
Mamoru-FE/
├── index.html
├── vite.config.ts
└── src/
    ├── App.tsx
    ├── main.tsx
    ├── api/
    ├── components/
    ├── config/
    ├── constants/
    ├── lib/
    ├── pages/
    └── types/
```
