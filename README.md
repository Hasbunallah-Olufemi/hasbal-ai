# HASBAL AI

HASBAL AI is a mobile-friendly AI chat website that can be installed on Android as an app-like Progressive Web App (PWA).

## What is included

- ChatGPT-inspired responsive chat interface
- Real AI chat through a server-side OpenAI API connection
- Chat history saved in the browser on that device
- Dark and light appearance
- Installable PWA manifest, app icons, service worker and offline information page
- API key is kept on the server, not in browser code

## Install it on Android

1. Publish the website to a hosting service that supports Node.js and HTTPS.
2. Open the published website in Chrome on your Android phone.
3. Tap **Install app** if it appears, or open Chrome's three-dot menu and choose **Install app** / **Add to Home screen**.
4. Confirm. HASBAL AI will appear on your home screen and open in its own app-style window.

This project creates an installable web app, not a signed Android APK. A native APK requires a separate Android packaging and signing process.

## Run locally on a computer

1. Install Node.js 22 or newer.
2. Extract this ZIP and open a terminal in the `hasbal-ai` folder.
3. Run `npm install`.
4. Copy `.env.example` to `.env`.
5. Ask the trusted adult/site administrator to add the API key to `.env` on the server only.
6. Run `npm start` and visit `http://localhost:3000`.

## Deploy online

Deploy the whole project to a Node.js hosting provider with HTTPS support. Add these private environment variables in the host dashboard:

- `OPENAI_API_KEY` — secret API key; never put it in frontend files or a public repository
- `HASBAL_AI_MODEL` — defaults to `gpt-4.1-mini`; change it only to a model available to your API account
- `PORT` — usually provided by the host

Never upload `.env` to a public repository. Do not share API keys in screenshots, chats, or source code.

## Important about AI costs and safety

API usage is billed separately from a ChatGPT subscription and can incur charges. A parent/guardian or trusted adult should manage API account setup, spending limits and deployment. The app's basic rate limit is a starting safeguard, not a complete production abuse-prevention system.

## Files

- `server.js` — backend API proxy
- `public/` — website, PWA assets and frontend
- `.env.example` — environment variable template. 
