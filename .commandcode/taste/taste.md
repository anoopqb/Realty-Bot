# Taste (Continuously Learned by [CommandCode][cmd])

[cmd]: https://commandcode.ai/

# documentation
- When adding a new feature or updating an existing one, update doc/README.md accordingly and ensure AGENTS.md indexes/references the documentation. Confidence: 0.70

# llm
- Use Ollama with local models (e.g., gemma4:31b-cloud) to generate meaningful natural language text from column data rather than programmatic string generation. Confidence: 0.75
- LLM-generated property descriptions must faithfully reflect the property's actual data — avoid labeling a property with features it doesn't have (e.g., don't call a non-luxury property "luxury"). Confidence: 0.75

# ui
- Next.js frontend uses Shadcn/ui components; for any UI updates, use Shadcn components only. Confidence: 0.85
- Use context7 MCP to fetch the latest Shadcn/ui documentation when making UI component updates. Confidence: 0.70

# architecture
- Use FastAPI as BFF (Backend For Frontend) — all data access routes through FastAPI instead of connecting directly to Supabase from Next.js. Confidence: 0.50

