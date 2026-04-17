@AGENTS.md

# Project: Intergos Frontend

## Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS 4 with PostCSS
- **React**: 19
- **Linting**: ESLint 9 with next/core-web-vitals and next/typescript

## Project Structure

```
app/          # Next.js App Router pages and layouts
public/       # Static assets
```

## Path Aliases

- `@/*` maps to the project root (e.g., `@/app/...`, `@/lib/...`)

## Commands

- `npm run dev` — Start dev server
- `npm run build` — Production build
- `npm run lint` — Run ESLint
- `npm start` — Start production server

## Conventions

- Use the App Router (`app/` directory) — no `pages/` directory
- Consult `node_modules/next/dist/docs/` before using Next.js APIs (this is Next.js 16, not what you know from training data)
- Use Server Components by default; add `"use client"` only when needed
- Use `@/` path alias for imports
