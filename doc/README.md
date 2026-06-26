# Property Bot

A FastAPI monorepo (Turbo) for property listings, backed by Supabase.

## Project Structure

```
property-bot/
├── apps/
│   └── web/         # Next.js frontend
├── api/             # FastAPI BFF backend
│   ├── main.py                # API entrypoint + CRUD routes
│   ├── seed.py                # Insert 100 fake properties via Faker
│   └── enrich_search_text.py  # Generate search_text using local Ollama
├── doc/
│   └── README.md              # This file
├── AGENTS.md                  # AI coding assistant instructions
├── package.json               # Turbo monorepo root
├── turbo.json                 # Turbo pipeline config
└── requirements.txt           # Python dependencies
```

## Database

Supabase project `yaqmyvliopwbxxiqattb` with a `public.properties` table:

| Column | Type | Notes |
|---|---|---|
| id | int4 (PK) | Auto-increment |
| name | text | |
| address | text | |
| city | text | |
| state | text | |
| min_rent | int4 | Monthly rent in USD |
| luxury | bool | True if rent ≥ $5000 |
| pet_friendly | bool | |
| near_metro | bool | |
| new_development | bool | |
| amenities | jsonb | Array of amenity strings |
| search_text | text | Full-text search description |
| image_url | text | Nullable |
| photographer | text | Nullable |
| embedding | vector | pgvector, nullable |
| created_at | timestamptz | Default now() |

## Setup

```bash
pip install -r requirements.txt
```

## Workflows

### Run the API

```bash
cd api && uvicorn main:app --reload
```

Serves at `http://localhost:8000`. Interactive docs at `http://localhost:8000/docs`.

### Run the Next.js dev server

```bash
npx turbo dev --filter=web
```

Serves at `http://localhost:3000`. The frontend fetches data from the FastAPI BFF at `http://localhost:8000`.

### Seed 100 properties

```bash
python api/seed.py
```

Inserts 100 fake property records using [Faker](https://pypi.org/project/Faker/).

### Enrich search_text with LLM

```bash
python api/enrich_search_text.py
```

Reads all properties, prompts a local Ollama model (`gemma4:31b-cloud`) to generate a natural-language description, and writes it to `search_text`. Requires Ollama running locally at `http://localhost:11434`.

## API Endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/properties` | List properties (supports `city`, `state`, `luxury`, `pet_friendly`, `near_metro`, `min_rent_min`, `min_rent_max`, `search`, `limit`, `offset`) |
| GET | `/properties/{id}` | Get single property |
| POST | `/properties` | Create a property |
| PUT | `/properties/{id}` | Update a property |
| DELETE | `/properties/{id}` | Delete a property |

The list endpoint returns `{ data: [...], total, limit, offset }`.

## Architecture Notes

- The FastAPI backend acts as a BFF (Backend For Frontend) — all data access goes through the API instead of connecting directly to Supabase from Next.js.
- `search_text` is the primary column used for full-text search queries.
- The seed script generates programmatic descriptions; the enrich script replaces them with LLM-generated alternatives.
- API keys default to the Supabase project publishable key — override via `SUPABASE_URL`, `SUPABASE_KEY` env vars.
- The web app uses Shadcn (Radix-Nova style) with Tailwind CSS v4.
- Supabase connection is configured via `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` env vars.
