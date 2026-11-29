# Kairos ⧖ - Transparent Giving

**Give with proof, not faith.** Kairos is a transparent giving platform for Nigeria: donations are held in escrow and paid directly to verified vendors - never to an organizer's personal account - and every donor automatically receives a receipt showing exactly what *their* naira did.

## How it works

1. **Verified intake** - organizers verify their identity (BVN/NIN) and build their cause through an AI interviewer that collects the story, evidence, and an itemized budget with named vendors, while screening for fraud signals.
2. **Escrow, closed-loop spending** - donated funds sit in a protected wallet. They can only move toward verified vendors on the published budget (the hospital, the caterer, the supplier). There is nothing to run away with.
3. **Donor-level transparency** - every disbursement is attributed proportionally to every donor, who gets an instant alert: *"₦4,900 of your ₦7,000 was paid to St. Mary's Hospital - Invoice #0042."*

An internal trust system caps how much newcomers can raise and unlocks bigger causes as they complete projects honestly, with proof.

## Stack

- **Next.js** (App Router) + **MongoDB** (Mongoose)
- **An LLM API** powers the AI intake interviewer with structured output
- Tailwind CSS, Twitter-style social interface

This is a functioning prototype: escrow accounting, disbursements, per-donor attribution, notifications, vouching, trust levels and the public ledger are real, running code. Identity checks (NIBSS/NIMC), card payments (Paystack/Flutterwave) are simulated, each mapping 1:1 to a production Nigerian API. Supporting files upload to Cloudinary as authenticated assets. MongoDB stores only their metadata and cause links. They can be attached during intake or later by the cause owner, and become viewable through the app when the cause is published.

The intake asks at most eight questions and accepts supplied demonstration details. It uses live Anthropic replies and offers retry when the model is unavailable. Email is optional; use a handle and password to sign in. Signed-out visitors can donate anonymously and follow the public ledger. Personal receipt notifications require an account.

For current progress, deployment details and exact conversation history paths, read [CODEX_HANDOFF.md](CODEX_HANDOFF.md).

Cloudinary needs server-only `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` in `.env.local` (and the deployed Vercel environment). Draft documents stay owner-only. Files are served through `/api/evidence/<id>`, preserving existing links. To move legacy MongoDB file contents to Cloudinary, run `npm run evidence:migrate` with Node 22+; it verifies the uploaded copy before removing the original binary field.

## Run it

```bash
# prerequisites: Node 22+, MongoDB running locally
npm install

# first-time environment setup; then edit .env.local with your own values
cp .env.example .env.local

npm run dev        # → http://localhost:3000
```

The committed [.env.example](.env.example) lists the app's environment settings with blank credentials. Keep your populated `.env.local` private; Git ignores it.

- `MONGODB_URI` selects your own development database. The template defaults to local MongoDB.
- `ANTHROPIC_API_KEY` is required to use the AI interviewer. The rest of the app can start without it; there is no scripted interview fallback.
- The three `CLOUDINARY_*` credentials enable supporting-document storage. `CLOUDINARY_UPLOAD_FOLDER` optionally changes the folder under `kairos/`.
- SMTP credentials enable email receipts. With them blank, email delivery is disabled; in-app notifications remain available.
- `APP_URL` controls links in emails; `NEXT_PUBLIC_APP_URL` controls public metadata, sitemap and robots URLs. Set both to your deployed HTTPS origin when deploying, and configure server credentials in your hosting environment.

For optional demo data (six personas, four causes and payment history), run `npm run seed` only against your own disposable development database. It deletes existing causes, donations, disbursements, notifications and comments, and replaces the seeded personas in that database.

To reset existing demo account passwords without changing any profiles, causes or payment history, run `npm run accounts:passwords`. Do not reseed the database for this.

To rewind only Ugo's original JCI school-fees cause to just after Okefe's donation, run `npm run demo:reset:ugo` to preview, then `npm run demo:reset:ugo -- --apply` to apply. This preserves the original ₦150,000 donation (₦147,000 net), removes that cause's subsequent donations/payouts/alerts, and resets its budget spending. Accounts, other causes, comments and evidence remain untouched. A private cause-only recovery snapshot is saved under `../.local-backups/ugo-after-okefe/` before the transactional change. The older `demo:reset`, `demo:clean` and `snapshot:restore` commands change data outside this cause and are unsuitable for this task.

Create an account (mock BVN check), or sign in as a seeded persona - all use password `password` (e.g. `ugo`, `david_outreach`). Try: donate to the **Kirikiri outreach**, then sign in as *david_outreach* → **Escrow Wallet** → pay the caterer - and check your notifications.

## Audio pitch player

The standalone audio player is served directly at [/audio-ptch.html](https://kairos-community.vercel.app/audio-ptch.html), with the original recording at `/pitch.mp3`. The page and recording are exact copies of the sibling `../kairos-audio-pitch/` project, served without the main app's JavaScript or API/database calls.

After every player change, run `npm run audio:sync` here and commit both repositories. `npm run build` also syncs when the sibling source is available. On Vercel, the same step verifies the committed files against `audio-pitch/manifest.json`, so deployment does not need access to the separate player repository. Use `node scripts/sync-audio-pitch.mjs --check` to verify without changing files.

## Team

- **Sokenu Abigail Senume** - Backend Engineer · Product Manager · Team Lead
- **Ndujekwu Peter Ugochukwu** - Software Engineer (Fullstack)

## License

Copyright 2026 Kairos contributors. Licensed under the [Apache License 2.0](LICENSE).
Third-party components retain their own licences and notices.
