# SlateOps 2.0 — Interactive Product Demo

**Live Demo:** [https://slateops-demo.pplx.app](https://slateops-demo.pplx.app)

A standalone, interactive product walkthrough of **SlateOps 2.0** — brand-scoped point-of-sale sell-through software designed for craft beverage suppliers and independent retail stores.

All merchants, brands, SKU metrics, and POS transactions in this repository are **100% synthetic**. No proprietary backend code, credentials, or real retail data are included.

## What the Demo Shows

- **Brand-Scoped POS Ingestion Filter:** Demonstrates how incoming register lines are filtered in memory to retain only authorized brand SKUs and discard non-brand lines before persistence.
- **Sell-Through Visibility:** Deterministic register sell-through and reorder velocity views designed to give suppliers and field reps timely shelf-level signal rather than lagging shipment depletions.
- **Field & Account Workflow:** Practical territory prioritization built from frontline independent beverage retail experience across Maine, New Hampshire, and Massachusetts.
- **Build & Verification Notes:** Architectural summary of the private SlateOps 2.0 production build.

## Production Architecture Highlights (Private Repository)

The production SlateOps 2.0 build is currently live, invite-only on synthetic data, with live store connections pending Maine compliance review:

- **27 bounded, audited build slices** executed through a disciplined Codex agent workflow
- **422 passing automated tests** across data ingestion, calculations, and isolation boundaries
- **Forced PostgreSQL Row-Level Security (RLS)** enforced across 21 tables
- **In-memory POS filtering** discarding non-brand receipt lines prior to database storage (2,160 of 2,661 non-brand lines filtered out in synthetic validation)
- **Deterministic SQL and code calculations** for sell-through metrics with zero runtime LLM inference cost

## Running Locally

No build step or dependencies required. Serve the directory with any static HTTP server:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.
