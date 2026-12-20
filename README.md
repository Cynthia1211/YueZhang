# Yue Zhang Portfolio

A React and Vite portfolio with project details, personal information, About Me, and perspective content stored in JSON. Project image URLs are stored in JSON and may point to Firebase Storage or local files. Visitors can choose Cool, Warm, or Dark themes.

## Getting started

Use Node.js 20 or newer and npm:

```bash
npm ci
npm start
```

Open the local address printed by Vite. To create or preview a production build:

```bash
npm run build
npm run preview
```

## Project layout

- `src/main.jsx` — application state, routing, theme selection, and data loading
- `src/components/` — shared header and page introduction components
- `src/pages/` — Projects, Perspective, About Me, and Contact Me pages
- `src/styles.css` — layout, component styles, and responsive rules
- `src/theme.css` — color variables for the three themes
- `public/data/profile.json` — name, preferred name, title, and contact information
- `public/data/projects.json` — project descriptions, technology details, and links
- `public/data/about.json` and `perspective.json` — sections, each with a numeric `id`, a subtitle, and an array of paragraphs; sections are displayed in ascending `id` order
- `public/images/` — local static images

## Editing content

Edit the JSON files in `public/data/` to update content. The project array controls the order of cards. Each project's `id` must be unique; `projectUrl` can be empty when no link is available.

Each project's `details` array contains `label` and `content` pairs for the technical stack. Use technology names as labels and describe the technical purpose of each technology in its content.

Project images use the `img_1` and `img_2` URLs in `projects.json`. Images hosted in Firebase Storage are loaded directly from their URLs; the four older projects currently use files under `public/images/`. Replace their paths with Firebase Storage URLs after uploading the files. Image fields may be empty.

The Contact Me page displays the information in `profile.json`. A draft mailto-based message form is currently hidden and does not send mail directly from the website.

## Chat API

The chat widget sends messages to `http://127.0.0.1:8000/api/chat/stream` by default. Set `VITE_CHAT_API_URL` before starting Vite or building the site to use a different endpoint, for example `VITE_CHAT_API_URL=https://example.com/api/chat/stream npm run build`. The deployed site needs an HTTPS-accessible backend that permits requests from the site's origin via CORS; localhost refers to each visitor's own computer. No request is sent until a visitor submits a message.

The leave-a-message form posts to `/api/contact` on the same backend by default (derived from `VITE_CHAT_API_URL` when it ends in `/chat/stream`). Set `VITE_CONTACT_API_URL` to override the full contact endpoint, including when using a nonstandard chat URL. The form sends the visitor's name, optional contact information, and message, not chat history or session data.

## Deployment

The GitHub Actions workflow in `.github/workflows/deploy.yml` builds `dist/` and deploys it to GitHub Pages when changes are pushed to `master`; it can also be run manually. In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**.

The site uses hash-based routes, such as `/#/about`, so direct links work on GitHub Pages. Configure a custom domain in the repository's Pages settings and the domain provider's DNS settings.
