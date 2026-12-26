# Public Perception Study

A questionnaire website built with TypeScript and Vite.

## Local development

```sh
npm ci
npm run dev
```

## Production build

```sh
npm run build
npm run preview
```

The production files are generated in `dist`.

## Deploy to Vercel

Import this GitHub repository into Vercel. The included `vercel.json` sets
the Vite framework, `npm run build` build command, and `dist` output directory.
Use the repository root as the project root. No environment variables are required.

The current application runs entirely in the browser and does not submit
questionnaire responses to a server or database.

## Visitor analytics

Vercel Web Analytics collects aggregate page-view and visitor statistics in production. Questionnaire selections and written responses stay in the browser and are never sent as analytics events. Query strings and fragments are not included in the tracked page URL. The website provides a simple visitor analytics opt-out and honors supported Do Not Track and Global Privacy Control signals.
