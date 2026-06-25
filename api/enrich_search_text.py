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
MODEL = "gemma4:31b-cloud"

SYSTEM_PROMPT = (
    "You are a real estate copywriter. Given a property's details, write a concise, "
    "engaging 1-2 sentence description suitable for a property listing search index. "
    "Highlight location, unit type, rent, key amenities, and standout features. "
    "Do not use markdown. Return only the description text, nothing else."
)


def build_prompt(row: dict) -> str:
    amenities = row.get("amenities", [])
    if isinstance(amenities, list):
        amenities_str = ", ".join(amenities)
    else:
        amenities_str = str(amenities)

    features = []
    if row.get("luxury"):
        features.append("luxury")
    if row.get("pet_friendly"):
        features.append("pet friendly")
    if row.get("near_metro"):
        features.append("near metro/transit")
    if row.get("new_development"):
        features.append("new development")

    features_str = ", ".join(features) if features else "standard"

    return (
        f"Property: {row['name']}\n"
        f"Type/Location: {row['address']}, {row['city']}, {row['state']}\n"
        f"Rent: ${row['min_rent']}/month\n"
        f"Amenities: {amenities_str}\n"
        f"Features: {features_str}\n"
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

        client.table("properties").update({"search_text": description}).eq("id", row["id"]).execute()

    print("Done!")


if __name__ == "__main__":
    main()
