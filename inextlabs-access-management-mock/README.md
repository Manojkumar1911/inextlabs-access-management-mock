# iNextLabs Access Management UI Mock

A Next.js App Router + TypeScript UI prototype for the **Teams & Members** and **SoD Rules** pages. It uses local mock data and client-side state only; no backend calls are made.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000/platform/access-management/teams` or `/platform/access-management/sod-rules`.

## Structure

```text
src/
  app/
    layout.tsx
    globals.css
    page.tsx
    platform/access-management/
      teams/page.tsx
      sod-rules/page.tsx
  components/
    layout/PortalShell.tsx
    ui/...
  features/
    teams/
      components/       # page, modal, details drawer, member table
      data/             # mock records
      hooks/            # page state and interactions
      services/         # mock service boundary
      types/
    sod-rules/
      components/
      data/
      hooks/
      services/
      types/
  lib/format.ts
```

## Notes

- All tables, filters, tabs, modals, drawer actions, and confirmations are interactive.
- `services/` is the replacement point for real API integration.
- Mock records intentionally cover manual, SCIM, and IDP group sources; assignment/runtime rules; global/client scope; and all outcomes.
- Role assignment SoD-check behavior is represented as UI-ready validation states, not a live API integration.
