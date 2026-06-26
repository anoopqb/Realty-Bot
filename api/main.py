import os
import json
import urllib.request
from typing import Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from supabase import create_client, Client

SUPABASE_URL = os.environ.get("SUPABASE_URL", "https://yaqmyvliopwbxxiqattb.supabase.co")
SUPABASE_KEY = os.environ.get(
    "SUPABASE_KEY",
    "sb_publishable_xsHxEM5qk9pVAyjnsDsyVw_Yn7SzsmD",
)
OLLAMA_URL = os.environ.get("OLLAMA_URL", "http://localhost:11434/api/embeddings")
OLLAMA_GENERATE_URL = os.environ.get("OLLAMA_GENERATE_URL", "http://localhost:11434/api/generate")
EMBED_MODEL = "nomic-embed-text:v1.5"
FILTER_MODEL = "gemma4:31b-cloud"

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

app = FastAPI(title="Property Bot API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Models ──────────────────────────────────────────────────────────────────

class PropertyCreate(BaseModel):
    name: str
    address: str
    city: str
    state: str
    min_rent: int
    luxury: bool = False
    pet_friendly: bool = False
    near_metro: bool = False
    new_development: bool = False
    amenities: list[str] = []
    search_text: Optional[str] = None


class PropertyUpdate(BaseModel):
    name: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    min_rent: Optional[int] = None
    luxury: Optional[bool] = None
    pet_friendly: Optional[bool] = None
    near_metro: Optional[bool] = None
    new_development: Optional[bool] = None
    amenities: Optional[list[str]] = None
    search_text: Optional[str] = None


class SemanticSearchBody(BaseModel):
    query: str
    threshold: float = 0.5
    limit: int = 20


# ── Helpers ─────────────────────────────────────────────────────────────────

def _fetch_property(property_id: int) -> dict:
    resp = supabase.table("properties").select("*").eq("id", property_id).execute()
    if not resp.data:
        raise HTTPException(status_code=404, detail="Property not found")
    return resp.data[0]


def _embed_text(text: str) -> list[float] | None:
    """Call Ollama to generate an embedding vector for the given text."""
    if not text:
        return None
    try:
        payload = json.dumps({
            "model": EMBED_MODEL,
            "prompt": text,
        }).encode()
        req = urllib.request.Request(
            OLLAMA_URL,
            data=payload,
            headers={"Content-Type": "application/json"},
        )
        with urllib.request.urlopen(req, timeout=30) as resp:
            result = json.loads(resp.read())
            return result.get("embedding")
    except Exception:
        return None


def _extract_filters(query: str) -> dict:
    """Use Ollama to extract structured search filters from a natural-language query."""
    prompt = f"""\
From this property search query, extract structured filters as JSON.
Return ONLY a JSON object with these optional fields (null if not implied):
- luxury: boolean (true if "luxury", "high-end", "premium" is mentioned)
- pet_friendly: boolean (true if "pet friendly", "pet-friendly", "pets allowed")
- near_metro: boolean (true if "near metro", "transit", "subway", "public transport")
- state: string (US state code like "TX", "NY", "CA" if mentioned)
- city: string (city name if mentioned)
- max_rent: int (maximum rent amount, e.g. "$3000" -> 3000)
- min_rent: int (minimum rent amount, e.g. "$2000+" -> 2000)

Query: {query}

JSON:"""

    try:
        payload = json.dumps({
            "model": FILTER_MODEL,
            "prompt": prompt,
            "stream": False,
            "options": {"temperature": 0.1, "max_tokens": 200},
        }).encode()
        req = urllib.request.Request(
            OLLAMA_GENERATE_URL,
            data=payload,
            headers={"Content-Type": "application/json"},
        )
        with urllib.request.urlopen(req, timeout=30) as resp:
            result = json.loads(resp.read())
            text = result.get("response", "").strip()
            # Find JSON in the response
            start = text.find("{")
            end = text.rfind("}") + 1
            if start >= 0 and end > start:
                return json.loads(text[start:end])
    except Exception:
        pass
    return {}


# ── Routes ──────────────────────────────────────────────────────────────────

@app.get("/properties")
def list_properties(
    city: Optional[str] = None,
    state: Optional[str] = None,
    luxury: Optional[bool] = None,
    pet_friendly: Optional[bool] = None,
    near_metro: Optional[bool] = None,
    min_rent_min: Optional[int] = None,
    min_rent_max: Optional[int] = None,
    search: Optional[str] = None,
    limit: int = 100,
    offset: int = 0,
):
    query = supabase.table("properties").select("*", count="exact")

    if city:
        query = query.eq("city", city)
    if state:
        query = query.eq("state", state)
    if luxury is not None:
        query = query.eq("luxury", luxury)
    if pet_friendly is not None:
        query = query.eq("pet_friendly", pet_friendly)
    if near_metro is not None:
        query = query.eq("near_metro", near_metro)
    if min_rent_min is not None:
        query = query.gte("min_rent", min_rent_min)
    if min_rent_max is not None:
        query = query.lte("min_rent", min_rent_max)
    if search:
        query = query.ilike("search_text", f"%{search}%")

    resp = query.order("id", desc=False).range(offset, offset + limit - 1).execute()
    count_resp = query.limit(0).execute()

    return {
        "data": resp.data,
        "total": count_resp.count if hasattr(count_resp, "count") else len(resp.data),
        "limit": limit,
        "offset": offset,
    }


@app.post("/properties/search/semantic")
def semantic_search(body: SemanticSearchBody):
    """Search properties by semantic similarity to a query string, with structured filters extracted by LLM."""
    if not body.query.strip():
        return {"data": [], "total": 0}

    filters = _extract_filters(body.query)
    embedding = _embed_text(body.query)
    if not embedding:
        raise HTTPException(status_code=502, detail="Embedding generation failed")

    rpc_params = {
        "query_embedding": embedding,
        "match_threshold": body.threshold,
        "match_count": body.limit,
        "filter_luxury": filters.get("luxury"),
        "filter_pet_friendly": filters.get("pet_friendly"),
        "filter_near_metro": filters.get("near_metro"),
        "filter_state": filters.get("state"),
        "filter_city": filters.get("city"),
        "filter_max_rent": filters.get("max_rent"),
        "filter_min_rent": filters.get("min_rent"),
    }

    resp = supabase.rpc("search_properties", rpc_params).execute()

    return {
        "data": resp.data,
        "total": len(resp.data),
    }


@app.get("/properties/{property_id}")
def get_property(property_id: int):
    return _fetch_property(property_id)


@app.post("/properties", status_code=201)
def create_property(body: PropertyCreate):
    payload = body.model_dump(exclude_none=True)
    resp = supabase.table("properties").insert(payload).execute()
    return resp.data[0]


@app.put("/properties/{property_id}")
def update_property(property_id: int, body: PropertyUpdate):
    _fetch_property(property_id)  # ensure exists
    payload = body.model_dump(exclude_none=True)
    if not payload:
        raise HTTPException(status_code=400, detail="No fields to update")

    # Auto-generate embedding when search_text changes
    if "search_text" in payload:
        embedding = _embed_text(payload["search_text"])
        if embedding:
            payload["embedding"] = embedding

    resp = supabase.table("properties").update(payload).eq("id", property_id).execute()
    return resp.data[0]


@app.delete("/properties/{property_id}")
def delete_property(property_id: int):
    _fetch_property(property_id)  # ensure exists
    supabase.table("properties").delete().eq("id", property_id).execute()
    return {"ok": True}
