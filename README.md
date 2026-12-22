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
- Colours (tuk red, cream, cocoa and their helpers, from brand kit 1A) and fonts are theme tokens in `src/app/globals.css`. The 3D scenes read the same values from `palette` in `src/three/kit.ts`.
- The hero posters in `src/assets/hero-*.webp` are pictures of the live 3D scenes. Take them again after changing colours or cameras.
- `src/three/city.ts` is the shared 3D city, in metres. The hero and the driver's day both use it.
- Smooth scrolling uses Lenis and is off when the visitor prefers reduced motion.
