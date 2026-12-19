# Yue Zhang Portfolio

A React portfolio with project data from Firebase Firestore and three selectable color themes.

## Getting started

Use Node.js 20 or newer and npm:

```bash
npm ci
npm start
```

Open the local address printed by Vite. Run `npm run build` to produce the production site in `dist/`, or `npm run preview` to preview that build.

## Project layout

- `src/main.jsx` — React pages, navigation, theme selector, and data fetching
- `src/styles.css` — layout and component styles
- `src/theme.css` — color variables for the three themes
- `src/content/` — about and perspective copy
- `public/` — images and other static assets

The application reads projects from the existing `projectOpenHouse` Firestore collection and profile information from the existing profile API. The API uses HTTP and may be blocked as mixed content when the site is served over HTTPS; an HTTPS API endpoint is needed for profile details to appear there. Firebase client configuration is public frontend configuration; keep private credentials out of the client.

The GitHub Actions workflow builds and deploys `dist/` to GitHub Pages on pushes to `master`. In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**. The site uses hash-based routes (such as `/#/about`) so direct links work on GitHub Pages.
