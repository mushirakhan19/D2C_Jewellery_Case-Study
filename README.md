# ZARIYAH — Smart Wishlist & Jewellery Discovery Experience

A mobile-first, India-first fashion jewellery shopping prototype inspired by quiet editorial craft. Built around an 8-piece sample catalog across `Earrings`, `Necklaces`, `Rings`, and `Bracelets` with transparent `₹` pricing, persistent multi-collection wishlists, price-drop & stock tracking, local wishlist sharing, smart search, and rule-based personalised discovery.

> **Prototype note:** Product imagery, `previousPrice` markdowns, stock statuses, notifications, and recommendation logic run locally using sample data and browser `localStorage`. Cross-device wishlist sharing, live inventory/pricing alerts, user accounts, checkout, and payments require a backend.

---

## Features

### Storefront & Wishlist Core (V1)

- **Editorial Home & Collection:** Responsive mobile-first (`390 × 844`) and desktop storefront featuring a hero showcase, category shortcuts, product listing grid, and detailed product pages.
- **Persistent Wishlist & Resilient Media:** Instant heart save/remove synced to `localStorage`, skeleton loading placeholders, pre-hydration image load checks, and bespoke SVG fallbacks when images fail to load.
- **Quick Add to Bag & Cart:** One-tap `+` action on cards, `Add to Bag` inside Wishlist and Product Detail views, quantity steppers, item removal, live `₹` subtotal/total calculation, and centered non-blocking confirmation overlays.

### Smart Wishlist & Engagement (V2)

- **Multiple Wishlists:** Default collections (`All Saved`, `Wedding`, `Daily Wear`, `Party Wear`) with create, rename, and delete controls for custom collections, duplicate prevention, and cross-collection moving.
- **Recently Viewed & Sorting:** Automatically tracks opened products (deduplicated, latest first, capped at 8) alongside `Newest first`, `Price: Low to High`, and `Price: High to Low` sorting and category filtering.
- **Price Drop & Stock Availability:** Sample `previousPrice` vs. current `price` fields display circular price-drop badges, strikethrough pricing, and savings labels. Out-of-stock pieces remain saveable and include a locally persisted **Notify Me** toggle.
- **Local Wishlist Sharing:** Generates a read-only shareable URL encoding only the collection title and product IDs (no private user details), with copy-link action, in-app preview, and graceful handling for invalid links.
- **Notification Centre:** Dedicated notifications screen displaying sample price-drop and availability updates, active local restock alerts, and persisted read/unread status.

### Personalised Shopping & Discovery (V3)

Transparent, client-side rule-based logic powered by local browsing history, wishlist activity, and user preferences (no AI/ML APIs):

- **Recommended for You:** Ranked picks on Home with plain-language reason labels (e.g., *Based on your wishlist*, *Matches your preferences*, *Within your budget*) while excluding items already in the bag.
- **Similar Pieces:** Product Detail recommendations prioritising shared category, occasion, and style tags.
- **Discover by Occasion:** Direct discovery flows for `Wedding`, `Party Wear`, `Office Wear`, `Daily Wear`, and `Festive Collection`.
- **Smart Search & Multi-Filters:** Keyword search across name, category, description, occasions, and style tags combined with Category, Occasion, Style, and Price Range filters.
- **Shopping Preferences & Insights:** Optional preference editor (categories, styles, occasions, price range) and a local **Shopping Insights** screen displaying real saved counts, recently viewed items, explored categories/occasions, collections breakdown, and active restock alerts.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS 4, Lucide Icons
- **State & Persistence:** Browser `localStorage` (preserves V1 wishlist and bag storage keys for backward compatibility)
- **Testing:** Node.js built-in test runner (`node:test`) with `tsx` for pure state, sharing, search, and recommendation logic
- **Environment:** Static SPA — zero required API keys, secrets, or backend dependencies

---

## Project Structure

```text
├── public/                 # Static assets
├── src/
│   ├── assets/images/      # Studio jewellery photography (copied to dist/ on build)
│   ├── components/         # Reusable cards, header, mobile nav & V1/V2/V3 views
│   ├── data/               # Sample catalog, occasions, style tags, default lists & alerts
│   ├── utils/              # Pure V1/V2/V3 logic & unit tests (*.test.ts)
│   ├── App.tsx             # Root state orchestration, share URL routing & persistence
│   ├── index.css           # Tailwind CSS v4 theme tokens & motion rules
│   └── types.ts            # Shared TypeScript interfaces
├── index.html              # Fonts & metadata
├── vite.config.ts          # Asset copy plugin & Render preview host allowlist
└── package.json            # Dependencies & scripts
```

---

## Local Development

**Requirements:** Node.js `>= 22.12.0` (or `^20.19.0`)

```bash
npm install --include=dev
npm run dev
```

App runs at `http://localhost:3000`.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server on port `3000` |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run TypeScript type-checking (`tsc --noEmit`) |
| `npx --yes tsx --test src/utils/storeLogic.test.ts src/utils/v2v3Logic.test.ts` | Run all 21 unit tests for V1, V2, and V3 logic |

---

## Deployment (Render)

No environment secrets or API keys are required.

- **Static Site (Recommended):**
  - Build Command: `npm install && npm run build`
  - Publish Directory: `dist`
  - Environment Variables: *(none)*
  - Optional Rewrite: `/*` → `/index.html` (`Rewrite`)
- **Web Service:**
  - Build Command: `npm install && npm run build`
  - Start Command: `npx vite preview --host 0.0.0.0 --port $PORT`
  - Environment Variables: `NODE_ENV=production`
