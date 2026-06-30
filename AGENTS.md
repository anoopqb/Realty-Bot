# Memory

## Project Overview
See @doc/README.md for project overview, database schema, and available workflows. See @package.json for available npm/pnpm commands for this project.

## Code Style Guidelines
- Use descriptive variable names
- Follow existing patterns in the codebase
- Extract complex conditions into meaningful boolean variables
- The Next.js app uses Shadcn — use Shadcn components only for any UI updates
- For Shadcn UI updates, use the context7 MCP to look up the latest documentation

## Architecture Notes
- The FastAPI backend acts as a BFF (Backend For Frontend) — all data access goes through the API instead of connecting directly to Supabase from Next.js.
- `search_text` is the primary column used for full-text search queries.
- The seed script generates programmatic descriptions; the enrich script replaces them with LLM-generated alternatives.
- API keys default to the Supabase project publishable key — override via `SUPABASE_URL`, `SUPABASE_KEY` env vars.
- The web app uses Shadcn (Radix-Nova style) with Tailwind CSS v4.
- Supabase connection is configured via `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` env vars.
- Semantic search uses `nomic-embed-text:v1.5` for embeddings and `gemma4:31b-cloud` for extracting structured filters from natural language queries. Both run via local Ollama at `http://localhost:11434`.
- Embeddings auto-generate on the API side when `search_text` is updated via PUT.
After adding or updating a feature, update @doc/README.md to reflect the changes and add the new workflow to the AGENTS.md Common Workflows section.

## Common Workflows

### Run the API
```bash
cd api && uvicorn main:app --reload
```

### Run the Next.js dev server
```bash
npx turbo dev --filter=web
```

### Seed 100 properties
```bash
python api/seed.py
```

### Enrich search_text with LLM
```bash
python api/enrich_search_text.py
```
Requires Ollama running locally at `http://localhost:11434` with `gemma4:31b-cloud`.

### Install a new Shadcn component
```bash
npx shadcn@latest add <component-name>
```

### Build the Next.js app
```bash
npx turbo build --filter=web
```

When adding a new script or command, add it to @doc/README.md and reference it in this section.
