"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight, Sparkles } from "lucide-react"
import { Property } from "@/app/properties/columns"
import { Badge } from "@/components/ui/badge"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

interface SimilarPropertiesProps {
  property: Property
}

export function SimilarProperties({ property }: SimilarPropertiesProps) {
  const [similar, setSimilar] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`${API_URL}/properties/search/semantic`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query: property.search_text || property.name,
            threshold: 0.6,
            limit: 5,
          }),
        })
        if (!res.ok) return
        const json = await res.json()
        // Filter out the current property
        setSimilar((json.data ?? []).filter((p: Property) => p.id !== property.id))
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [property.id, property.search_text, property.name])

  if (loading) {
    return (
      <div className="mt-10">
        <div className="mb-4 h-4 w-36 animate-pulse rounded bg-muted" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="rounded-lg border border-border bg-card p-3.5"
            >
              <div className="h-4 w-28 animate-pulse rounded bg-muted" />
              <div className="mt-1.5 h-3 w-20 animate-pulse rounded bg-muted" />
              <div className="mt-2 h-4 w-16 animate-pulse rounded bg-muted" />
              <div className="mt-2 flex gap-1">
                <div className="h-4 w-12 animate-pulse rounded-full bg-muted" />
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (similar.length === 0) return null

  return (
    <div className="mt-10">
      <div className="mb-4 flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-primary" />
        <h2 className="text-sm font-medium">Similar properties</h2>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {similar.map((p) => (
          <Link
            key={p.id}
            href={`/properties/${p.id}`}
            className="group rounded-lg border border-border bg-card p-3.5 transition-all hover:border-primary/30 hover:shadow-sm"
          >
            <p className="text-sm font-medium">{p.name}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {p.city}, {p.state}
            </p>
            <p className="mt-1 text-sm font-semibold tabular-nums">
              ${p.min_rent.toLocaleString()}/mo
            </p>
            <div className="mt-2 flex flex-wrap gap-1">
              {p.luxury && (
                <Badge variant="outline" className="border-amber-200 bg-amber-50 text-[10px] text-amber-700">
                  Luxury
                </Badge>
              )}
              {p.pet_friendly && (
                <Badge variant="outline" className="border-emerald-200 bg-emerald-50 text-[10px] text-emerald-700">
                  Pets OK
                </Badge>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
