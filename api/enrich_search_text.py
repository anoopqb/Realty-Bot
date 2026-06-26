"""
Read properties from Supabase, generate meaningful search_text using local Ollama (gemma4:31b-cloud),
and update the database.
Usage: python api/enrich_search_text.py
"""

import json
import os
import urllib.request
import urllib.error

from supabase import create_client, Client

SUPABASE_URL = os.environ.get("SUPABASE_URL", "https://yaqmyvliopwbxxiqattb.supabase.co")
SUPABASE_KEY = os.environ.get(
    "SUPABASE_KEY",
    "sb_publishable_xsHxEM5qk9pVAyjnsDsyVw_Yn7SzsmD",
)
OLLAMA_URL = os.environ.get("OLLAMA_URL", "http://localhost:11434/api/generate")
EMBED_URL = os.environ.get("EMBED_URL", "http://localhost:11434/api/embeddings")
MODEL = "gemma4:31b-cloud"
EMBED_MODEL = "nomic-embed-text:v1.5"

SYSTEM_PROMPT = """\
You are a real estate copywriter. Write a 1-2 sentence description for a property listing.

RULES — follow these exactly:
- Only mention features that are explicitly listed as TRUE below. Never invent features.
- Do NOT use the word "luxury" unless the Luxury flag says TRUE.
- Do NOT say "pet-friendly" or "pets allowed" unless Pet Friendly says TRUE.
- Do NOT say "near metro", "transit-oriented", or "walkable to transit" unless Near Metro says TRUE.
- Do NOT say "new development" or "brand new" unless New Development says TRUE.
- Always mention the property name, city, and state.
- Mention the rent as a natural phrase (e.g. "starting at $2,500/month").
- Mention 2-3 of the listed amenities naturally in the sentence.
- Do NOT use markdown. Return only plain text.
"""


def build_prompt(row: dict) -> str:
    amenities = row.get("amenities", [])
    if isinstance(amenities, list):
        amenities_str = ", ".join(amenities)
    else:
        amenities_str = str(amenities)

    return (
        f"Property name: {row['name']}\n"
        f"Address: {row['address']}, {row['city']}, {row['state']}\n"
        f"Rent: ${row['min_rent']}/month\n"
        f"--- FLAGS (only describe these if TRUE) ---\n"
        f"Luxury: {'TRUE' if row.get('luxury') else 'FALSE'}\n"
        f"Pet Friendly: {'TRUE' if row.get('pet_friendly') else 'FALSE'}\n"
        f"Near Metro: {'TRUE' if row.get('near_metro') else 'FALSE'}\n"
        f"New Development: {'TRUE' if row.get('new_development') else 'FALSE'}\n"
        f"--- AMENITIES (available: {amenities_str}) ---\n"
        f"\nDescription:"
    )


def generate_description(prompt: str) -> str | None:
    payload = json.dumps({
        "model": MODEL,
        "prompt": f"{SYSTEM_PROMPT}\n\n{prompt}",
        "stream": False,
        "options": {"temperature": 0.7, "max_tokens": 200},
    }).encode()

    req = urllib.request.Request(
        OLLAMA_URL,
        data=payload,
        headers={"Content-Type": "application/json"},
    )

    try:
        with urllib.request.urlopen(req, timeout=120) as resp:
            result = json.loads(resp.read())
            return result.get("response", "").strip()
    except (urllib.error.URLError, json.JSONDecodeError, OSError) as e:
        print(f"  Ollama error: {e}")
        return None


def generate_embedding(text: str) -> list[float] | None:
    if not text:
        return None
    try:
        payload = json.dumps({
            "model": EMBED_MODEL,
            "prompt": text,
        }).encode()
        req = urllib.request.Request(
            EMBED_URL,
            data=payload,
            headers={"Content-Type": "application/json"},
        )
        with urllib.request.urlopen(req, timeout=30) as resp:
            result = json.loads(resp.read())
            return result.get("embedding")
    except Exception as e:
        print(f"  Embedding error: {e}")
        return None


def main():
    client: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

    print("Fetching properties with null or short search_text...")
    resp = client.table("properties").select("id,name,address,city,state,min_rent,luxury,pet_friendly,near_metro,new_development,amenities,search_text").execute()

    rows = resp.data
    print(f"Found {len(rows)} properties total.")

    for i, row in enumerate(rows, 1):
        print(f"[{i}/{len(rows)}] Processing property #{row['id']} ({row['name']})...")

        prompt = build_prompt(row)
        description = generate_description(prompt)

        if not description:
            print("  Skipping — no description generated.")
            continue

        print(f"  Generated: {description[:120]}...")

        # Generate embedding from the description
        embedding = generate_embedding(description)

        update_payload: dict = {"search_text": description}
        if embedding:
            update_payload["embedding"] = embedding

        client.table("properties").update(update_payload).eq("id", row["id"]).execute()

    print("Done!")


if __name__ == "__main__":
    main()
