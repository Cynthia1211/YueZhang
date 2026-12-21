# Yue Zhang(Cynthia) Portfolio

A React and Vite portfolio with project details, personal information, About Me, and perspective content in Cloud Firestore. Visitors can choose Cool, Warm, or Dark themes, ask a personal assistant about the work of Yue Zhang(Cynthia), and leave a message.

## Getting started

Use Node.js 24.12 or newer and npm:

```bash
npm ci
npm start
```

Open the local address printed by Vite. To create or preview a production build:

```bash
npm run build
npm run preview
```

Run the tests with `node --test tests/*.test.js`. The tests cover SSE parsing, contact request handling, project ordering, and resume selection; they do not replace end-to-end tests against Firebase and the chat backend.

## Project layout

- `src/main.jsx` — application state, routing, theme selection, and data loading
- `src/components/` — shared header, page introduction, chat widget, and message form
- `src/lib/chatStream.js` — streaming SSE event parser
- `src/lib/contact.js` — contact form validation and API request
- `src/lib/apiEndpoints.js` — chat and contact API endpoint configuration
- `src/firebase_config.js` — Firebase app and Firestore configuration
- `src/lib/firebaseData.js` — loads portfolio documents from Firestore
- `firestore.rules` — proposed Firestore security rules for portfolio data
- `src/pages/` — Projects, Perspective, About Me, and Contact Me pages
- `src/styles.css` — layout, component styles, and responsive rules
- `src/theme.css` — color variables for the three themes
- `public/data/` — the publicly shared resume PDF
- `public/images/` — local static images
- `tests/` — Node tests for API handling, project data, and resume selection

## Editing content

Edit project documents in the Firestore `projects` collection to update the project list. Project IDs are displayed in descending order (for example, `Project_10` before `Project_09`). Each project's `id` must be unique; `projectUrl` can be empty when no link is available. Profile information comes from `profile/profile`; the `sections` arrays in `about/about` and `perspective/perspective` supply those pages, ordered by numeric `id`.

To group related projects, create a separate `projects` document with `type: "collection"` and an ordered `projectIds` array containing the IDs of its existing project documents. Its title, description, and `img_1` are used for the collection card. The detail page combines each member's `img_2` images and shows each project's original content and link in horizontally scrolling cards that support mouse dragging, touch, and keyboard navigation. Optional `sortId` positions the collection among project IDs. Member documents remain in Firestore; their existing detail-page URLs redirect to the collection. If a collection is invalid or a member is missing, the collection is not shown and unclaimed projects remain visible individually.

The client reads these public documents without signing in. Apply the rules in `firestore.rules` in the Firebase console: they allow public reads for the portfolio documents and the `projects` and `projectOpenHouse` collections, and deny all client SDK writes. Manage content in the Firebase console using an appropriately authorized Google account. Console and server SDK access is controlled separately by Google Cloud IAM.

Each project's `details` array contains `label` and `content` pairs for the technical stack. Use technology names as labels and describe the technical purpose of each technology in its content.

Project images use `img_1` for the cover and `img_2` for the detail page. Set `img_2` to a single URL or an ordered array of URLs to show an image gallery. Images can point to Firebase Storage or files under `public/images/`; image fields may be empty.

The Contact Me page displays the `profile/profile` document beside a message form; on smaller screens the cards stack vertically. Visitors can also open the same form through the chat widget.

## Chat API

During development, the chat widget defaults to `http://127.0.0.1:8000/api/chat/stream`. Production builds use `https://api.yuezhang.site/api/chat/stream` from the tracked `.env.production` file. Set `VITE_CHAT_API_URL` before starting Vite or building the site to override the endpoint, for example `VITE_CHAT_API_URL=https://example.com/api/chat/stream npm run build`. Vite embeds this public URL at build time. The backend must permit requests from the site's origin via CORS. No request is sent until a visitor submits a message.

The client reads the POST response as an SSE stream, displays answer text as it arrives, and reuses the returned session ID for follow-up questions. New conversation clears the session. A contact action from the stream adds a link to the message form; visitors choose whether to open it. The window can be moved and resized on screens wider than 650px.

When the backend sends a `download_resume` action, the corresponding answer offers a download link. Keep exactly one PDF intended for public sharing directly in `public/data/`; its filename can change. Vite serves it as `resume.pdf` during development and includes it at that stable path in production builds. Replace the old PDF rather than keeping multiple versions in this folder. The build fails if there is not exactly one PDF. Files under `public/data/`, including the original PDF, are publicly accessible when deployed; commit the selected PDF along with the other changes.

Both message forms post to `/api/contact` on the same backend by default (derived from `VITE_CHAT_API_URL` when it ends in `/chat/stream`). Set `VITE_CONTACT_API_URL` to override the full contact endpoint, including when using a nonstandard chat URL. The form sends the visitor's name, optional contact information, message, and an empty `website` field, not chat history or session data. It validates fields, prevents duplicate submissions, and submits only when the visitor selects Send message. A successful response means the message was received, not that an email was delivered. The Contact Me form resets and displays a success popup; the chat form displays its confirmation in the chat window.

## Deployment

The GitHub Actions workflow in `.github/workflows/deploy.yml` builds `dist/` and deploys it to GitHub Pages when changes are pushed to `master`; it can also be run manually. In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**.

GitHub Actions uses the production URL in `.env.production` when building. To use different endpoints for a deployment, configure `VITE_CHAT_API_URL` and, if needed, `VITE_CONTACT_API_URL` in the workflow's build environment; setting them only on a local machine does not affect the GitHub Actions build. Never put secrets in `VITE_` variables, because their values are included in the client bundle.

The site uses hash-based routes, such as `/#/about`, so direct links work on GitHub Pages. Configure a custom domain in the repository's Pages settings and the domain provider's DNS settings.
