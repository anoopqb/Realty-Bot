"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"

const US_STATES = [
  "AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN",
  "IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV",
  "NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN",
  "TX","UT","VT","VA","WA","WV","WI","WY",
]

const AMENITY_OPTIONS = [
  "Swimming Pool","Gym","Parking","Laundry","Doorman","Elevator",
  "Rooftop","Garden","Storage Unit","Bike Storage","Concierge",
  "Business Center","Pet Spa","Sauna","Hot Tub","Tennis Court",
  "Basketball Court","Movie Theater","Game Room","Rooftop Lounge",
]

type Property = {
  id: number
  name: string
  address: string
  city: string
  state: string
  min_rent: number
  pet_friendly: boolean
  near_metro: boolean
  new_development: boolean
  amenities: string[]
  search_text: string | null
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

function Section({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-3">
      <h3 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {title}
      </h3>
      {children}
    </div>
  )
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between rounded-lg border border-border px-3 py-2.5 transition-colors hover:bg-muted/50">
      <span className="text-sm">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
          checked ? "bg-primary" : "bg-muted"
        }`}
      >
        <span
          className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform ${
            checked ? "translate-x-[20px]" : "translate-x-[2px]"
          }`}
        />
      </button>
    </label>
  )
}

export function PropertyEditForm({ property }: { property: Property }) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const isDirty = useRef(false)
  const [form, setForm] = useState({
    name: property.name,
    address: property.address,
    city: property.city,
    state: property.state,
    min_rent: property.min_rent,
    pet_friendly: property.pet_friendly,
    near_metro: property.near_metro,
    new_development: property.new_development,
    amenities: property.amenities ?? [],
    search_text: property.search_text ?? "",
  })

  const isLuxury = form.min_rent >= 5000

  const update = useCallback(
    <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => {
      isDirty.current = true
      setForm((f) => ({ ...f, [key]: value }))
    },
    []
  )

  useEffect(() => {
    function handler(e: BeforeUnloadEvent) {
      if (isDirty.current) {
        e.preventDefault()
      }
    }
    window.addEventListener("beforeunload", handler)
    return () => window.removeEventListener("beforeunload", handler)
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim()) return
    setSaving(true)
    try {
      const res = await fetch(`${API_URL}/properties/${property.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, luxury: isLuxury }),
      })
      if (res.ok) {
        isDirty.current = false
        router.push("/properties")
      }
    } finally {
      setSaving(false)
    }
  }

  function toggleAmenity(amenity: string) {
    isDirty.current = true
    setForm((f) => ({
      ...f,
      amenities: f.amenities.includes(amenity)
        ? f.amenities.filter((a) => a !== amenity)
        : [...f.amenities, amenity],
    }))
  }

  const selectedAmenities = form.amenities
  const unselectedAmenities = AMENITY_OPTIONS.filter(
    (a) => !form.amenities.includes(a)
  )

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Basic info */}
      <Section title="Property details">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2 space-y-1.5">
            <Label htmlFor="name" className="text-xs">
              Name
            </Label>
            <Input
              id="name"
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              required
            />
          </div>
          <div className="col-span-2 space-y-1.5">
            <Label htmlFor="address" className="text-xs">
              Address
            </Label>
            <Input
              id="address"
              value={form.address}
              onChange={(e) => update("address", e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="city" className="text-xs">
              City
            </Label>
            <Input
              id="city"
              value={form.city}
              onChange={(e) => update("city", e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">State</Label>
            <Select
              value={form.state}
              onValueChange={(v) => update("state", v)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {US_STATES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="min_rent" className="text-xs">
              Min Rent
            </Label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                $
              </span>
              <Input
                id="min_rent"
                type="number"
                min={0}
                step={50}
                value={form.min_rent}
                onChange={(e) => update("min_rent", Number(e.target.value))}
                className="pl-7 tabular-nums"
              />
            </div>
          </div>
          <div className="flex items-end">
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Status:</span>
              {isLuxury ? (
                <Badge
                  variant="outline"
                  className="border-amber-200 bg-amber-50 text-amber-700"
                >
                  Luxury
                </Badge>
              ) : (
                <Badge variant="outline" className="text-muted-foreground">
                  Standard
                </Badge>
              )}
            </div>
          </div>
        </div>
      </Section>

      <div className="h-px bg-border" />

      {/* Features */}
      <Section title="Features">
        <div className="space-y-2">
          <Toggle
            checked={form.pet_friendly}
            onChange={(v) => update("pet_friendly", v)}
            label="Pet friendly"
          />
          <Toggle
            checked={form.near_metro}
            onChange={(v) => update("near_metro", v)}
            label="Near metro"
          />
          <Toggle
            checked={form.new_development}
            onChange={(v) => update("new_development", v)}
            label="New development"
          />
        </div>
      </Section>

      <div className="h-px bg-border" />

      {/* Amenities */}
      <Section title={`Amenities${selectedAmenities.length > 0 ? ` (${selectedAmenities.length})` : ""}`}>
        {selectedAmenities.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-xs text-muted-foreground">Selected</p>
            <div className="flex flex-wrap gap-1.5">
              {selectedAmenities.map((amenity) => (
                <button
                  key={amenity}
                  type="button"
                  onClick={() => toggleAmenity(amenity)}
                  className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/20"
                >
                  {amenity}
                  <span className="ml-0.5 text-primary/60">&times;</span>
                </button>
              ))}
            </div>
          </div>
        )}
        {unselectedAmenities.length > 0 && (
          <div className="space-y-1.5">
            {selectedAmenities.length > 0 && (
              <p className="text-xs text-muted-foreground">Available</p>
            )}
            <div className="flex flex-wrap gap-1.5">
              {unselectedAmenities.map((amenity) => (
                <button
                  key={amenity}
                  type="button"
                  onClick={() => toggleAmenity(amenity)}
                  className="rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-foreground/20 hover:text-foreground"
                >
                  {amenity}
                </button>
              ))}
            </div>
          </div>
        )}
      </Section>

      <div className="h-px bg-border" />

      {/* Search text */}
      <Section title="Search text">
        <div className="space-y-1.5">
          <textarea
            id="search_text"
            rows={3}
            value={form.search_text}
            onChange={(e) => update("search_text", e.target.value)}
            className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 resize-none"
            placeholder="Natural-language description for full-text search..."
          />
          <p className="text-xs text-muted-foreground">
            Used for full-text search queries across the platform.
          </p>
        </div>
      </Section>

      {/* Sticky save bar */}
      <div className="sticky bottom-0 -mx-6 border-t border-border bg-background px-6 py-4">
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">
            {isDirty.current ? "Unsaved changes" : "No changes"}
          </span>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving || !form.name.trim()}>
              {saving ? "Saving..." : "Save changes"}
            </Button>
          </div>
        </div>
      </div>
    </form>
  )
}
