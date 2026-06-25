# Property Bot

A FastAPI monorepo (Turbo) for property listings, backed by Supabase.

## Project Structure

```
property-bot/
├── apps/
│   └── web/         # Next.js frontend
├── api/             # FastAPI backend
│   ├── main.py                # API entrypoint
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

## Architecture Notes

- `search_text` is the primary column used for full-text search queries.
- The seed script generates programmatic descriptions; the enrich script replaces them with LLM-generated alternatives.
- API keys default to the Supabase project publishable key — override via `SUPABASE_URL` and `SUPABASE_KEY` env vars.
