# Yue Zhang(Cynthia) Portfolio

A React and Vite portfolio with project details, personal information, About Me, and perspective content stored in JSON. Visitors can choose Cool, Warm, or Dark themes, ask a personal assistant about the work of Yue Zhang(Cynthia), and leave a message.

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

Run the tests with `node --test tests/*.test.js`. The tests cover SSE parsing and contact request validation and error handling; they do not replace an end-to-end test against the backend.

## Project layout

- `src/main.jsx` — application state, routing, theme selection, and data loading
- `src/components/` — shared header, page introduction, and chat widget
- `src/lib/chatStream.js` — streaming SSE event parser
- `src/lib/contact.js` — contact form validation and API request
- `src/pages/` — Projects, Perspective, About Me, and Contact Me pages
- `src/styles.css` — layout, component styles, and responsive rules
- `src/theme.css` — color variables for the three themes
- `public/data/profile.json` — name, preferred name, title, and contact information
- `public/data/projects.json` — project descriptions, technology details, and links
- `public/data/about.json` and `perspective.json` — sections, each with a numeric `id`, a subtitle, and an array of paragraphs; sections are displayed in ascending `id` order
- `public/images/` — local static images
- `tests/` — Node tests for the chat stream and contact request

## Editing content

Edit the JSON files in `public/data/` to update content. The project array controls the order of cards. Each project's `id` must be unique; `projectUrl` can be empty when no link is available.

Each project's `details` array contains `label` and `content` pairs for the technical stack. Use technology names as labels and describe the technical purpose of each technology in its content.

Project images use `img_1` for the cover and `img_2` for the detail page in `projects.json`. Set `img_2` to a single URL or an ordered array of URLs to show an image gallery. Images can point to Firebase Storage or files under `public/images/`; image fields may be empty.

The Contact Me page displays the information in `profile.json`. Visitors can leave a message through the chat widget.

## Chat API

During development, the chat widget defaults to `http://127.0.0.1:8000/api/chat/stream`. Production builds use `https://api.yuezhang.site/api/chat/stream` from the tracked `.env.production` file. Set `VITE_CHAT_API_URL` before starting Vite or building the site to override the endpoint, for example `VITE_CHAT_API_URL=https://example.com/api/chat/stream npm run build`. Vite embeds this public URL at build time. The backend must permit requests from the site's origin via CORS. No request is sent until a visitor submits a message.

The client reads the POST response as an SSE stream, displays answer text as it arrives, and reuses the returned session ID for follow-up questions. New conversation clears the session. A contact action from the stream adds a link to the message form; visitors choose whether to open it. The window can be moved and resized on screens wider than 650px.

When the backend sends a `download_resume` action, the corresponding answer offers a download link. Keep exactly one PDF intended for public sharing directly in `public/data/`; its filename can change. Vite serves it as `resume.pdf` during development and includes it at that stable path in production builds. Replace the old PDF rather than keeping multiple versions in this folder. The build fails if there is not exactly one PDF. Files under `public/data/`, including the original PDF, are publicly accessible when deployed; commit the selected PDF along with the other changes.

The leave-a-message form posts to `/api/contact` on the same backend by default (derived from `VITE_CHAT_API_URL` when it ends in `/chat/stream`). Set `VITE_CONTACT_API_URL` to override the full contact endpoint, including when using a nonstandard chat URL. The form sends the visitor's name, optional contact information, message, and an empty `website` field, not chat history or session data. It submits only when the visitor selects Send message; a successful response means the message was received, not that an email was delivered.

## Deployment

The GitHub Actions workflow in `.github/workflows/deploy.yml` builds `dist/` and deploys it to GitHub Pages when changes are pushed to `master`; it can also be run manually. In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**.

GitHub Actions uses the production URL in `.env.production` when building. To use different endpoints for a deployment, configure `VITE_CHAT_API_URL` and, if needed, `VITE_CONTACT_API_URL` in the workflow's build environment; setting them only on a local machine does not affect the GitHub Actions build. Never put secrets in `VITE_` variables, because their values are included in the client bundle.

The site uses hash-based routes, such as `/#/about`, so direct links work on GitHub Pages. Configure a custom domain in the repository's Pages settings and the domain provider's DNS settings.
