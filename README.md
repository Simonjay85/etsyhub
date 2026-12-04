# EtsyHub

A Next.js application for Etsy digital-product sellers: listing SEO generation, keyword research, mockup creation, and spreadsheet import/export workflows.

## Development

Requires Node.js 22.13+ or a compatible version declared by the dependencies.

```bash
npm ci
npm run dev
```

Run the full local verification gate before submitting changes:

```bash
npm run verify
```

The gate runs ESLint, the Next.js 16 compatibility checks, generated route types plus TypeScript, unit tests, and a production build.
