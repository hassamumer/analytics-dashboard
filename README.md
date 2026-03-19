# Enterprise Analytics Dashboard (Next.js + TypeScript)

An interactive, enterprise-grade SaaS analytics dashboard built with **Next.js (App Router) + TypeScript (strict) + Tailwind CSS + shadcn/ui**. It includes a modern SaaS-style shell (sidebar + top nav), responsive charts, a TanStack Table with advanced controls, centralized global filters, drill-down routing, and simulated real-time updates.

## Tech Stack

- **Framework**: Next.js **14+** (App Router)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui (Radix-based primitives)
- **Charts**: Recharts
- **Tables**: TanStack Table
- **State**: Zustand (centralized analytics filters)
- **Data Fetching**: React Query (TanStack Query)
- **Forms & Validation**: React Hook Form + Zod
- **Icons**: lucide-react
- **Theme**: next-themes (dark/light persisted)

## Architecture Overview

Key ideas:

- **Centralized filters**: `useAnalyticsFilters` (Zustand + persistence) drives every chart and page.
- **API abstraction layer**: `services/analyticsService.ts` simulates latency and returns realistic mock data.
- **Reusable UI primitives**: chart cards, skeletons, empty/error states, and shared layout shell.
- **Production UX**:
  - Loading skeletons while queries are pending
  - Error boundary around analytics surfaces
  - Toast feedback for actions (like CSV export)
  - Responsive layout (desktop-first, tablet/mobile support)

Folder structure (high level):

- `app/` - routes (dashboard + drill-down analytics)
- `features/` - dashboard/analytics features + filters
- `components/` - reusable UI: charts, table, layout, providers
- `services/` - data fetching + latency simulation
- `data/` - realistic mock generators
- `hooks/` - React Query hooks
- `types/` - shared analytics types
- `lib/` - utilities (CSV export, env helper)

## Features Breakdown

### Dashboard Overview

- KPI cards:
  - Revenue
  - Users
  - Conversion Rate
  - Active Sessions
- Charts:
  - Line chart (revenue trend)
  - Bar chart (user growth)
  - Pie chart (traffic sources)
- Global filters:
  - Date range picker (`last 7 days`, `last 30 days`, `custom`)
  - Region filter
  - Product/category filter
- Data table:
  - Sorting
  - Filtering (via global search)
  - Pagination
  - Column visibility toggle

### Drill-Down Analytics

- Clicking dashboard charts navigates to:
  - `/analytics/revenue`
  - `/analytics/users`
  - `/analytics/traffic`
- Analytics pages show:
  - Primary trend chart
  - Breakdown chart
  - Insights section
  - Comparison metrics

### Real-Time Simulation

- React Query refetches every ~5 seconds (toggleable “Live” mode).
- Charts update without full page reload.

### Export Data (CSV)

- Dashboard and analytics pages support CSV export of the relevant filtered breakdown/table dataset.

## Setup Instructions

1. Install dependencies:

   ```bash
   npm install
   ```

2. Configure environment variables:

   ```bash
   cp .env.example .env.local
   ```

   - `NEXT_PUBLIC_APP_NAME` is used in the sidebar.

3. Run the dev server:

   ```bash
   npm run dev
   ```

4. Open:

   - `http://localhost:3000`

## Screenshots

> Note: these are placeholder captures included in-repo for the portfolio scaffold. Replace them with real screen captures when presenting.

- Dashboard Overview
  - `public/screenshots/dashboard-overview.svg`
  - ![Dashboard Overview](/screenshots/dashboard-overview.svg)
- Revenue Drill-Down
  - `public/screenshots/analytics-revenue.svg`
  - ![Revenue Analytics](/screenshots/analytics-revenue.svg)
- Users Drill-Down
  - `public/screenshots/analytics-users.svg`
  - ![User Analytics](/screenshots/analytics-users.svg)

## Future Improvements

- Add persistent URL query params for filters (shareable links).
- Improve drill-down with deeper dynamic segments and more granular segment breakdowns.
- Add a dedicated “Reports” page with exportable report templates.
- Add accessibility enhancements like focus trapping for dialogs and more explicit keyboard shortcuts.
- Add automated UI tests (Playwright) and snapshot testing for chart/table states.

