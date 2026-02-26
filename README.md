# ScoutAI

ScoutAI is an AI-powered investor intelligence CRM designed to help venture capitalists, market researchers, and analysts evaluate startups utilizing live web intelligence.

## Links
-Link to the website: "https://scout-ai-five.vercel.app/companies"

## Features
- **Company Index**: Browse and filter a dataset of companies across multiple dimensions (sector, stage, geography, proprietary thesis score).
- **AI Enrichment**: Instantly extract intelligence from a company's web footprint using Jina AI (for web scraping) and Google Gemini (for data extraction), turning unstructured content into actionable signals.
- **Dynamic Watchlists**: Create multiple custom lists to organize your research.
- **Saved Searches**: Save complex filter configurations for one-click access.
- **Power User Ready**: Global search with keyboard shortcuts (`Cmd+K`/`Ctrl+K`), quick list creation (`N` key), and table bulk actions (Export CSV, Add to Lists).
- **Responsive Animations**: Fluid layouts, page transitions, and staggered component rendering powered by `framer-motion`.

## Tech Stack
- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS, shadcn/ui
- **Animations**: framer-motion
- **State & Storage**: React Hooks, `localStorage`
- **AI/APIs**: Google Gemini Pro (Text Extraction), Jina AI Reader API (Web Scraping)

## Local Setup

1. **Clone the repository**
2. **Install dependencies**
   ```bash
   npm install
   ```
3. **Configure Environment Variables**
   Copy the example environment file and add your Gemini API key:
   ```bash
   cp .env.example .env.local
   ```
   Provide your specific `GEMINI_API_KEY` instance inside `.env.local`

4. **Run the Development Server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) with your browser to experience the application.
