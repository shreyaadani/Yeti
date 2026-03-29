# 🧊 Yeti

Your Google Takeout data, turned into beautiful music insights — processed entirely in your browser. No servers. No uploads. 100% private.

## What it does

Drop your Google Takeout zip and get:

- **Top artists & songs** ranked by play count
- **Music library stats** — most saved artists and albums
- **Listening patterns** by hour of day and day of week
- **Download your insights** as JSON for use anywhere

## How to use

1. Go to [takeout.google.com](https://takeout.google.com) → select **YouTube and YouTube Music** → include **history** and **music library**
2. Download the zip
3. Drop it into Yeti
4. Explore your stats

## Running locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Tech

- [Next.js](https://nextjs.org) + TypeScript
- [Tailwind CSS](https://tailwindcss.com)
- [Recharts](https://recharts.org)
- [JSZip](https://stuk.github.io/jszip) — all parsing happens client-side
