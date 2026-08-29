# Reworn

Reworn is a clothing-only second-hand marketplace demo that turns four guided
photos into an evidence-backed condition report and editable local listing.
OpenRouter routes the visual assessment to a free multimodal model through a
server-only Next.js route.

The assessment reports visible evidence and uncertainty. It does not certify
authenticity.

## Run locally

Requirements: Node.js 20 or newer and a free OpenRouter API key.

```bash
npm install
copy .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

Create a key at `https://openrouter.ai/settings/keys` (the free tier does not
require a payment card), then set this in `.env.local`:

```dotenv
OPENROUTER_API_KEY=your-key
# Optional; defaults to OpenRouter's free multimodal router
OPENROUTER_MODEL=openrouter/free
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

The key is read only by the server route and is never sent to the browser.
Without it, the sample marketplace remains browsable but photo analysis is
disabled. Free model availability and rate limits can change, so keep the
sample reports available as a demo fallback.

## Deploy to Vercel

1. Import the repository into Vercel.
2. Add `OPENROUTER_API_KEY`, `OPENROUTER_MODEL=openrouter/free`, and
   `NEXT_PUBLIC_APP_URL=https://YOUR-APP.vercel.app` in Project Settings →
   Environment Variables.
3. Deploy. No database or auth provider is required.

Listings are intentionally browser-local demo data. Each visitor and device has
its own feed, private/incognito sessions may clear it, browser storage can be
manually cleared, and listings are not shared across devices. The front image
is compressed before storage and may be omitted if the browser quota is tight.

## Product flow

1. Browse shirts and pants publicly.
2. Upload front, back, label, and detail photos (JPEG, PNG, or WebP; maximum
   8 MiB each).
3. Review detected attributes, visible wear, confidence, missing evidence, and
   retake guidance.
4. Enter a display name and edit the generated title and description.
5. Publish to localStorage; the listing appears immediately in the feed.
6. Open the listing to inspect its complete buyer trust report.

## Architecture

- `src/components/`: replaceable presentation components.
- `src/features/marketplace/`: client workflow, localStorage persistence, and
  API adapter.
- `src/lib/ai/`: evidence prompt, image types, and OpenRouter adapter.
- `src/app/api/analyze/`: strict four-image validation and server-side analysis.

Styling tokens are centralized at the top of
[`src/app/globals.css`](src/app/globals.css), allowing a redesign without
changing workflow, AI, or persistence logic.

## Verification

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Demo script

1. Open a sample listing and show the buyer-facing trust report.
2. Start a listing and intentionally omit a photo to show guided validation.
3. Add four clear photos and run the OpenRouter review.
4. Point out condition evidence, uncertainty, and any retake instructions.
5. Enter a guest display name, edit the generated copy, and publish.
6. Refresh and reopen the locally persisted listing.

## MVP limitations

- Shirts and pants only.
- Assessments are based solely on submitted photos.
- Internal damage, provenance, identity, and authenticity cannot be guaranteed.
- Listing data is a single-browser demo, not a multi-user marketplace backend.
- No payments, messaging, shipping, or human moderation.
