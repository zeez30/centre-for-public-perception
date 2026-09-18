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
