# WHAT IF? — Temporal Scenario Simulator

Every choice creates a possibility. Every possibility creates a universe.

An original TVA-inspired (retro-futuristic temporal facility) branching scenario
simulator. It is **not** affiliated with Marvel; all artwork is procedural
(canvas/SVG/CSS) and no copyrighted assets are used.

## Run

```bash
npm install
npm run dev    # http://127.0.0.1:5173
npm run build  # type-check + production build
```

## How it works

1. **Research first.** Questions touching documented history are matched to a
   curated, sourced baseline (real events, real dates, openable Wikipedia
   references) and supplemented live via the Wikipedia API (no key needed).
   Coverage limits and gaps are displayed. If live research fails, that is
   said plainly and the curated baseline is used.
2. **Divergence point.** Exactly one point where history could differ.
   Everything before it is preserved as DOCUMENTED events.
3. **Branches.** Three causal branches per scenario, each with stated
   assumptions and an uncertainty indicator (reasoning constraint, *not* a
   probability prediction). Hypotheticals are never presented as facts.
4. **Temporal Console.** Select any event → explore, create a branch (the
   original is never overwritten), modify assumptions, view consequences,
   compare timelines.
5. **Multiverse Map.** Interactive React Flow graph: pan, zoom, collapse
   timelines, click nodes, minimap.
6. **Variant Registry + Comparison.** Alternate world-states/selves, side-by-side diffs.

Scenario-specific visual themes (archival / cosmic / circuit / nature /
empire / civic / fictional / personal) adapt accents and hero artwork per
subject via a visual-director classifier. If an image API key is configured
in future, generated art would plug into the same theme system; today the
procedural canvas is the honest fallback and no fake generation is claimed.

live demo- https://rushitavarma28.github.io/what-if/

## Data

Everything persists in `localStorage` (`whatif-v1`). If a save throws, a
visible banner warns that data is **not** persisted, and Settings offers a
JSON export. Three sample scenarios (Internet 1850, Dinosaurs, Roman Empire)
are seeded on first run.

## Production integrations (optional, not faked)

Set server-side env vars (see Settings view): `VITE_AI_API_KEY`,
`VITE_RESEARCH_API_KEY`, `VITE_IMAGE_API_KEY`, `VITE_SUPABASE_URL`,
`VITE_SUPABASE_ANON_KEY`. The expected Postgres schema:

```sql
create table users (id uuid primary key, email text, created_at timestamptz default now());
create table scenarios (id uuid primary key, user_id uuid references users, title text, prompt text, category text, created_at timestamptz default now());
create table timelines (id uuid primary key, scenario_id uuid references scenarios, parent_timeline_id uuid references timelines, timeline_name text, divergence_event text, starting_date int, simulation_state jsonb, created_at timestamptz default now());
create table events (id uuid primary key, timeline_id uuid references timelines, title text, description text, event_date int, event_type text, historical_or_hypothetical text, source_references text[]);
create table branches (id uuid primary key, parent_timeline_id uuid references timelines, child_timeline_id uuid references timelines, divergence_event_id uuid references events, assumptions text);
create table variants (id uuid primary key, timeline_id uuid references timelines, name text, description text, state text);
create table sources (id uuid primary key, scenario_id uuid references scenarios, title text, url text, publisher text, publication_date text, source_type text);
```

## Accessibility & performance

`prefers-reduced-motion` disables parallax/canvas motion. The hero canvas
pauses when reduced motion is requested; graph renders via React Flow with
collapse controls for large archives.
