import os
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


# ── Helpers ─────────────────────────────────────────────────────────────────

def _fetch_property(property_id: int) -> dict:
    resp = supabase.table("properties").select("*").eq("id", property_id).execute()
    if not resp.data:
        raise HTTPException(status_code=404, detail="Property not found")
    return resp.data[0]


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
    resp = supabase.table("properties").update(payload).eq("id", property_id).execute()
    return resp.data[0]


@app.delete("/properties/{property_id}")
def delete_property(property_id: int):
    _fetch_property(property_id)  # ensure exists
    supabase.table("properties").delete().eq("id", property_id).execute()
    return {"ok": True}
