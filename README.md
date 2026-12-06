# Kishan Patel · Portfolio

My personal site: selected projects, work experience, education and skills, on one fast, static page.

## Editing the content

Everything the site says lives in [`src/content.ts`](src/content.ts): profile, projects, experience, education, certifications, publications and skills. The page in [`src/app/page.tsx`](src/app/page.tsx) only lays it out, so updating the portfolio means editing that one file.

## Running it

Requires Node.js 20.9 or later.

```bash
npm install
npm run dev     # http://localhost:3000
npm run lint
npm run build   # static output; `npm start` serves it
```

## Built with

Next.js 16 (App Router, statically prerendered), React 19, TypeScript and Tailwind CSS 4. Light and dark themes follow the visitor's system setting. The page is keyboard and screen-reader friendly: a skip link, labelled sections and landmarks, and visible focus.

## Deploying

The site is a static Next.js app: import the repository in [Vercel](https://vercel.com/new) (no settings needed), or run `npm run build && npm start` on any Node host.
