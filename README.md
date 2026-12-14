# Payroll Accountant 1804: appointment booking mockup

| Path | What it is |
| --- | --- |
| `/` | Start page |
| `/client/preview.html` | Client app in a phone frame (`/client` is the bare app) |
| `/staff/preview.html` | Accountant app in a phone frame (`/staff` is the bare app) |
| `/admin` | Office dashboard |
| `/book` | Public booking page for the website. `/book?service=tax` opens on one service |

All parts share sample data kept in the browser, so a booking made in one shows up in the others.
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

## Where things come from

Colours, corner sizes, photos, services, phone, address and hours come from the client's website.
Team members, client businesses, appointment lengths and "have ready" lists are sample data in `src/mock/data.ts`.

The website's heading font, Good Times, needs a web licence. The mockup uses Michroma in its place (see `.wide` in `src/styles.css`).
