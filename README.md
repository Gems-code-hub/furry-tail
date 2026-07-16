# Furry Tail 🐾

The official website of **Kenny** (black Persian, grumpy, sarcastic, majestic) and
**Cosmo** (silver tabby Persian, sweet, playful, endlessly encouraging).

## Features

- Premium black-and-white minimalist design with glassmorphism, animated hero,
  scroll reveals, floating paw-print cursor trail, and a beautiful loading screen
- **Home** — hero, meet-the-cats, animated counters, CTA
- **About** — the Kenny & Cosmo origin story plus personality / favorite food /
  favorite toy / fun fact cards for each cat
- **Gallery** — masonry photo grid with categories (Kenny / Cosmo / Together),
  search, lightbox, and a responsive video gallery. **Admins never touch config**
  — just drop files into `public/gallery/photos` or `public/gallery/videos` and
  they appear automatically (name files `kenny-*.jpg`, `cosmo-*.jpg`, or anything
  else for "together")
- **Chat** — the main feature. Choose Kenny, Cosmo, or Both, and chat live with
  typing animation, avatars, and chat bubbles
- **FAQ** — accessible accordion
- **Contact** — simple contact form + social links
- Dark mode by default, theme toggle, ambient music toggle, back-to-top button,
  animated counters, lazy-loaded images, SEO metadata, and a custom 404 page

## Tech stack

- HTML5, Tailwind CSS (CDN, see note below), vanilla JavaScript
- Node.js + Express backend
- OpenAI-compatible chat API architecture — plug in OpenAI, a Gemini proxy, or
  a local Ollama server without touching the frontend

## Getting started

```bash
cd kenny-cosmo
npm install
cp .env.example .env
npm start
```

The site runs at `http://localhost:3000`.

### Connecting a real AI model

By default (no `API_KEY` set), Kenny and Cosmo answer with a pool of built-in,
in-character canned responses — the site works immediately, no keys required.

To make them answer with a real model, edit `.env`:

```
API_URL=https://api.openai.com/v1/chat/completions
API_KEY=sk-...
API_MODEL=gpt-4o-mini
```

Any endpoint that speaks the OpenAI `chat/completions` schema works, including:

- **OpenAI** — `https://api.openai.com/v1/chat/completions`
- **Local Ollama** — `http://localhost:11434/v1/chat/completions`
- **Gemini** — via an OpenAI-compatible proxy endpoint
- **Claude** — via an OpenAI-compatible proxy (Anthropic's native `/v1/messages`
  schema differs slightly — the simplest path is routing through a compatibility
  shim, or adapting the `callAI()` function in `server/index.js`)

No frontend code changes are ever needed to switch providers.

### Adding gallery content

Drop image files into `public/gallery/photos/` and video files into
`public/gallery/videos/`. `GET /api/gallery` reads those folders on every
request, so refreshing the gallery page is enough — no manifest to edit.

Naming convention for automatic categorization:
- `kenny-*.jpg` → Kenny category
- `cosmo-*.jpg` → Cosmo category
- anything else → Together category

Supported photo formats: jpg, jpeg, png, webp, gif, avif.
Supported video formats: mp4, webm, mov.

### Ambient music

The music toggle looks for an optional file at `public/assets/purring.mp3`.
Add your own audio file there to enable it — the toggle fails silently if the
file isn't present.

## Project structure

```
kenny-cosmo/
├── package.json
├── .env.example
├── README.md
├── server/
│   ├── index.js          # Express app, /api/chat, /api/gallery, /api/contact
│   └── personalities.js  # Kenny & Cosmo system prompts + offline fallbacks
└── public/
    ├── index.html
    ├── about.html
    ├── gallery.html
    ├── chat.html
    ├── faq.html
    ├── contact.html
    ├── 404.html
    ├── css/
    │   └── style.css
    ├── js/
    │   ├── main.js
    │   ├── gallery.js
    │   ├── chat.js
    │   ├── faq.js
    │   └── contact.js
    ├── assets/            # optional: purring.mp3 for the music toggle
    └── gallery/
        ├── photos/        # drop cat photos here
        └── videos/        # drop cat videos here
```

## Notes on production readiness

- This build loads Tailwind via the CDN script (`cdn.tailwindcss.com`) for
  zero-config simplicity. For a production deployment, install Tailwind as a
  build step (`npx tailwindcss init`) and compile a static stylesheet instead —
  the CDN script is not intended for production traffic at scale.
- The contact form currently logs submissions to the server console
  (`server/index.js` → `POST /api/contact`). Wire it up to an email service
  (e.g. SendGrid, Resend) or a database before going live.
- `server/index.js` calls `getSystemPrompt()` / `getFallbackReply()` from
  `personalities.js` — edit that file to tune Kenny and Cosmo's voice.
