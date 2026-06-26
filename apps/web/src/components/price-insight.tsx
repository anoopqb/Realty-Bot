"use client"

import { useEffect, useState } from "react"
import { TrendingUp, TrendingDown, Minus, Sparkles } from "lucide-react"
import { Property } from "@/app/properties/columns"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

interface PriceInsightProps {
  property: Property
}

type Insight = {
  label: string
  diff: number // percentage difference, positive means above average
  avg: number
  count: number
}

export function PriceInsight({ property }: PriceInsightProps) {
  const [insight, setInsight] = useState<Insight | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`${API_URL}/properties/search/semantic`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query: property.search_text || property.name,
            threshold: 0.5,
            limit: 10,
          }),
        })
        if (!res.ok) return
        const json = await res.json()
        const similar: Property[] = (json.data ?? []).filter(
          (p: Property) => p.id !== property.id
        )
        if (similar.length === 0) return

        const avg =
          similar.reduce((s, p) => s + p.min_rent, 0) / similar.length
        const diff = ((property.min_rent - avg) / avg) * 100
        setInsight({
          label:
            diff > 5
              ? "Above market average"
              : diff < -5
              ? "Below market average"
              : "At market average",
          diff,
          avg: Math.round(avg),
          count: similar.length,
        })
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [property.id, property.search_text, property.name, property.min_rent])

  if (loading) {
    return (
      <div className="rounded-lg border border-border bg-card p-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 h-8 w-8 animate-pulse rounded-full bg-muted" />
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 animate-pulse rounded-full bg-muted" />
              <div className="h-3 w-24 animate-pulse rounded bg-muted" />
            </div>
            <div className="h-4 w-72 animate-pulse rounded bg-muted" />
          </div>
        </div>
      </div>
    )
  }

  if (!insight) return null

  const isAbove = insight.diff > 5
  const isBelow = insight.diff < -5

  return (
    <div
      className={`rounded-lg border p-4 ${
        isAbove
          ? "border-amber-200 bg-amber-50/50"
          : isBelow
          ? "border-emerald-200 bg-emerald-50/50"
          : "border-border bg-card"
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`mt-0.5 flex h-8 w-8 items-center justify-center rounded-full ${
            isAbove
              ? "bg-amber-100 text-amber-700"
              : isBelow
              ? "bg-emerald-100 text-emerald-700"
              : "bg-muted text-muted-foreground"
          }`}
        >
          {isAbove ? (
            <TrendingUp className="h-4 w-4" />
          ) : isBelow ? (
            <TrendingDown className="h-4 w-4" />
          ) : (
            <Minus className="h-4 w-4" />
          )}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <Sparkles className="h-3 w-3 text-primary" />
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Price Insight
            </p>
          </div>
          <p className="mt-1 text-sm">
            <span
              className={`font-semibold ${
                isAbove
                  ? "text-amber-700"
                  : isBelow
                  ? "text-emerald-700"
                  : "text-foreground"
              }`}
            >
              {Math.abs(Math.round(insight.diff))}% {isAbove ? "above" : isBelow ? "below" : "at"}
            </span>{" "}
            the average of {insight.count} similar properties in{" "}
            {property.city} (avg ${insight.avg.toLocaleString()}/mo)
          </p>
        </div>
      </div>
    </div>
  )
}
