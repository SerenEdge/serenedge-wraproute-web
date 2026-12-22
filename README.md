# serenedge-wraproute-web

WrapRoute marketing site: Next.js (App Router), TypeScript and Tailwind CSS.

| Route      | Page                              |
| ---------- | --------------------------------- |
| `/`        | For brands                        |
| `/drivers` | For drivers                       |
| `/brand`   | Brand kit (not indexed or linked) |

## Run

```bash
npm install
npm run dev
```

## Before launch

- Set `CONTACT_WEBHOOK_URL` (see `.env.example`). Without it the contact form reports a failure in production.
- Replace the email and phone placeholders in `src/lib/site.ts`.
- Colours (lagoon, mist, coral) and fonts are theme tokens in `src/app/globals.css`.
- `src/three/city.ts` is the shared 3D city, in metres. The hero, the campaign flight and the driver's day all use it.
- Smooth scrolling uses Lenis and is off when the visitor prefers reduced motion.
