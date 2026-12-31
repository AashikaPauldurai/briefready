# BriefReady

Team Pramana: Aashika P. and Upasana R. (CodePulse Hackathon, Round 2)

A vague website request goes in. A brief comes out that shows what is confirmed, unclear or missing, with quotes from the message, a deliverables checklist and questions ranked by estimated rework cost.

- Live app: https://briefready-orcin.vercel.app
- API docs: https://briefready-orcin.vercel.app/api/docs

## How to try it
1. Click **Check a client message** or **Get started**, then complete the demo sign-in (the OTP is shown on screen).
2. Open a new brief, paste a request and click **Analyse message**. **Saved example** works without the AI.
3. Edit the brief, save answers, then **Copy brief**.

## Completed features
- Confirmed, Ambiguous, Conflicting and Missing labels with source quotes
- Code check that quotes exist, and a second AI support check
- Phone and email masking before text is sent to the AI, with a consent note
- Question ranking by cost, with editable hourly rate, chance and rework hours
- Editing, deliverables checklist, out-of-scope list, change history, copy brief
- Follow-up check for changed budget or deadline
- Start check stamp: Don't start yet (budget or deadline open), Start with care, or Ready to start
- Message templates, .txt upload, proposal draft to copy
- Voice input in English, Tamil or Hindi (browser speech service, where the browser supports it)
- WhatsApp questions in English, Tanglish or 7 other Indian languages (AI translation for the 7)
- Send the open questions on WhatsApp (opens WhatsApp with the text filled in)
- Brief saved in the browser, delete brief
- Version approval, client link with reply code, Save as PDF through the browser

## Technology
React (Vite), FastAPI, Pydantic, Google Gemini API with backup models, Vercel.

## Changes from the Round 1 plan
- No database: the current brief is saved only in your own browser, and can be deleted.
- Sign-in is a demo only, with no real authentication.
- The client link carries the brief inside the link. It expires after 7 days (a basic check in the browser, not strong security), and the client sends back a reply code by hand.
- PDF uses browser printing, not ReportLab.
- Plain CSS instead of Tailwind, Gemini as the model, Vercel only (no Render).
- No separate date parser. Vague words are checked with a short list.

## Planned for Round 3
1. Database with real login and expiring client links
2. Scope-creep alert

## Testing and limits
- Tested by hand on the live app with a few sample messages. AI results can differ between runs.
- A Tanglish (Tamil-English) sample was read correctly in one live test. This is not a measure of accuracy.
- Save as PDF, templates, .txt upload, proposal draft and opening WhatsApp are not fully tested.
- Freelancer interviews and the 30 to 50 sample evaluation have not been done.
- No load testing. Usage is limited by the Gemini API quota.

## Security notes
- The Gemini API key is read from a server environment variable and is not sent to the browser.
- Email addresses and Indian mobile numbers are masked before text goes to the AI. Names, addresses and other details are not.
- The API has no rate limit, so anyone can use up the AI quota.
- The demo sign-in does not protect any data or the API.
- The client link is encoded, not encrypted. Anyone who has it can read or change its contents.
- The saved brief stays in the browser, so others using the same computer can see it.
- Voice input uses the browser speech service, which may send audio to its provider.
- Voice input and AI translation are not fully tested.
- No professional security test has been done.

## Run locally
`npm install` and `npm run dev` start the frontend. The API is in `api/index.py` and needs `GEMINI_API_KEY`.

## AI assistance
AI tools were used heavily: most of the code and this README were written with AI help.
