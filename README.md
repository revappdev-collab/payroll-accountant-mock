# Payroll Accountant 1804: appointment booking mockup

| Path | What it is |
| --- | --- |
| `/` | Opens the phone frame |
| `/client/preview.html` | Client app in a phone frame (`/client` is the bare app) |

The phone frame opens with the splash, onboarding and sign-in screens, then home. Sign-in is filled in with a sample
client; nothing is checked or sent. `/client` skips straight to home.

The Chat tab lets the client message each accountant, send a question or attach a file (only its name is kept). Accountants answer with a short sample reply after a few seconds. An appointment's Message button opens a chat with that accountant.

Sample data is kept in the browser. Account > Reset sample data restores it.
Sample dates follow the calendar, so the data starts again each day. Nothing is sent anywhere.

## Run it

Node 22.

```sh
npm install
npm run dev -- --port 5190
```

## Deploy to Vercel

Import the repository. `vercel.json` sets the framework to TanStack Start and `vite.config.ts` builds
with the `vercel` preset. Build command `npm run build`, Node 22.x, no environment variables.

`node scripts/write-routes.mjs` and `node scripts/write-previews.mjs` regenerate the route files and framed pages.

## Parts that are switched off

An accountant app, an office dashboard and a public website booking page are built but not part of the site.
To bring them back, set `staffSide` or `websitePage` to `true` in `src/parts.json` and run the two scripts above.
With `staffSide` on, bookings wait for approval instead of confirming at once.

## Where things come from

Colours, corner sizes, photos, services, phone, address and hours come from the client's website.
Team members, client businesses, appointment lengths and "have ready" lists are sample data in `src/mock/data.ts`.

The website's heading font, Good Times, needs a web licence. The mockup uses Michroma in its place (see `.wide` in `src/styles.css`).
