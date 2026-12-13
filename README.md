# Jaanify

The Next.js App Router implementation lives in this directory. The original
HTML source remains outside the project and is not modified.

## Run locally

```bash
npm install
npm run dev
```

## Production

Set `NEXT_PUBLIC_SITE_URL` to the canonical origin for the deployment before
building (for example, `https://www.example.com`). It is used to resolve
canonical/Open Graph URLs and the absolute URLs in article structured data.
Then run:

```bash
npm run build
npm run start
```

Contact form submissions are sent to `linksay01@yahoo.com` and
`Info@jaanify.com` through Resend. Copy `.env.example` to `.env.local`, then
set `RESEND_API_KEY` and `CONTACT_FROM_EMAIL` to a sender address verified in
your Resend account.

Blog posts and their metadata are maintained in `data/blogs.js`. The original
Jaanify brand artwork and the blog's locally stored illustrations are in
`public/images/`.
