# Diwan — Lecture Preparation Platform

Structured research and delivery-ready lecture notes for scholars.

## Quick Start

### Prerequisites

- **Node.js 18+** — check with `node -v`
- **An Anthropic API key** — get one at https://console.anthropic.com

### Setup (5 minutes)

```bash
# 1. Clone or download this folder, then:
cd diwan

# 2. Install dependencies
npm install

# 3. Create your environment file
cp .env.example .env.local

# 4. Add your Anthropic API key
#    Open .env.local and replace the placeholder:
#    ANTHROPIC_API_KEY=sk-ant-your-actual-key-here

# 5. Start the dev server
npm run dev
```

Open **http://localhost:3000** in your browser.

### What You Can Do

1. **Dashboard** (`/`) — Overview of lectures and library
2. **Lectures** (`/lectures`) — Enter a topic → Generate → Get research file + lecture notes
3. **Library** (`/library`) — View source books (static for now, upload comes in Phase 2)
4. **Settings** (`/settings`) — View active methodology and configuration

### How Generation Works

When you click "Generate":

1. Your topic, audience, and duration are sent to the `/api/generate` endpoint
2. The endpoint builds a system prompt using the default methodology (bullet-driven, multi-section, classical sources)
3. The prompt is sent to Claude Sonnet via the Anthropic API
4. The response is split into a Research File and Lecture Notes
5. Both are displayed in the workspace with copy/export options

Each generation costs approximately **$0.10–0.15** in API usage.

### Project Structure

```
src/
  app/
    page.tsx              → Dashboard
    lectures/page.tsx     → Lecture workspace (core screen)
    library/page.tsx      → Source library
    settings/page.tsx     → Methodology & config
    api/generate/route.ts → Generation API endpoint
    layout.tsx            → Root layout
    globals.css           → Brand CSS + Tailwind
  components/
    layout/Sidebar.tsx    → Navigation sidebar
    ui/brand.tsx          → Brand UI primitives (Tag, Button, Card, etc.)
  lib/
    brand.ts              → Brand tokens, constants, lecture structure
    ai/claude.ts          → Claude API wrapper
    prompts/system-prompt.ts → Methodology system prompt builder
```

### Roadmap

- **Phase 1 (current):** Single-user, direct generation, no book upload
- **Phase 2:** Book upload + chunking + embedding + vector retrieval
- **Phase 3:** Multi-scholar profiles, methodology customization, Supabase auth

### Brand

Built on Diwan Advisory Brand Guidelines v1.0:
- **Cormorant Garamond Light** for display/headlines
- **Jost Light** for body/UI
- **Forest #1A3A2E** primary, **Cream #F5F0E8** background, **Gold #9C7A3C** accent
- 2px max border-radius, no shadows, hairline gold rules

---

Diwan Advisory · 2025
