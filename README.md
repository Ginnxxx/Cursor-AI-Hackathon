# Reworn

Reworn is a clothing-only second-hand marketplace that turns four guided
photos into an evidence-backed condition report and editable listing. Gemini
performs the primary visual assessment; OpenAI is used only if Gemini fails.

The assessment reports visible evidence and uncertainty. It does not certify
authenticity.

## Run locally

Requirements: Node.js 20 or newer, a Supabase project, and at least one AI API
key.

```bash
npm install
copy .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

Without environment variables, the public UI still runs with sample listings.
Google sign-in, live persistence, and photo analysis require the configuration
below.

## Supabase setup

1. Create a Supabase project.
2. Open the SQL editor and run [`supabase/schema.sql`](supabase/schema.sql).
   This creates profiles, listings, image records, assessment records, storage,
   triggers, and Row Level Security policies.
3. Copy the project URL and publishable key into `.env.local`:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

Do not use the Supabase service-role key in the browser.

## Google sign-in

1. In Google Cloud Console, create an OAuth 2.0 Web application.
2. Add the callback shown by Supabase under Authentication → Providers →
   Google to Google's authorized redirect URIs. It normally looks like
   `https://YOUR_PROJECT.supabase.co/auth/v1/callback`.
3. Put the Google client ID and secret into Supabase's Google provider settings
   and enable the provider.
4. Add `http://localhost:3000/auth/callback` to Supabase Authentication → URL
   Configuration → Redirect URLs. Add the deployed equivalent before release.

The app asks Google to display the account chooser on each sign-in.

## AI configuration

Create a Gemini key in Google AI Studio and set:

```dotenv
GEMINI_API_KEY=your-key
GEMINI_MODEL=gemini-2.5-flash
```

Optionally configure OpenAI as a fallback:

```dotenv
OPENAI_API_KEY=your-key
OPENAI_MODEL=gpt-5.5
```

If both keys exist, Gemini always runs first. OpenAI runs only when Gemini
cannot produce a valid assessment. Keys are read only by server routes.

## Product flow

1. Browse shirts and pants publicly.
2. Continue with Google to create a seller profile.
3. Upload front, back, label, and detail photos (JPEG, PNG, or WebP; maximum
   8 MiB each).
4. Review detected attributes, visible wear, confidence, missing evidence, and
   retake guidance.
5. Edit the generated title and description, then publish.
6. Buyers open the listing to inspect its complete visual evidence report.

## Architecture

- `src/components/`: replaceable presentation components.
- `src/features/marketplace/`: client workflow and API adapters.
- `src/lib/ai/`: provider-neutral analysis, prompts, and provider adapters.
- `src/lib/supabase/`: browser/server clients and auth/session handling.
- `src/app/api/`: validation and server-side analysis/persistence endpoints.
- `supabase/schema.sql`: reproducible database, storage, and security setup.

Styling tokens are centralized at the top of
[`src/app/globals.css`](src/app/globals.css), allowing a redesign without
changing authentication, AI, or persistence logic.

## Verification

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Demo script

1. Open a sample listing and show the buyer-facing trust report.
2. Sign in with Google.
3. Start a listing and intentionally omit a photo to show guided validation.
4. Add four clear photos and run the AI review.
5. Point out condition evidence, uncertainty, and any retake instructions.
6. Edit the generated copy, publish, refresh, and reopen the persisted listing.

## MVP limitations

- Shirts and pants only.
- Assessments are based solely on submitted photos.
- Internal damage, provenance, identity, and authenticity cannot be guaranteed.
- No payments, messaging, shipping, or human moderation.
