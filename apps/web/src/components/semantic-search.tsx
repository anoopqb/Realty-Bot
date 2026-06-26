"use client"

import { useState } from "react"
import { Search, Sparkles, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Property } from "@/app/properties/columns"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

interface SemanticSearchBarProps {
  onResults: (results: Property[] | null) => void
  onSearching: (searching: boolean) => void
  searching: boolean
}

export function SemanticSearchBar({
  onResults,
  onSearching,
  searching,
}: SemanticSearchBarProps) {
  const [query, setQuery] = useState("")
  const [mode, setMode] = useState<"text" | "ai">("text")
  const [error, setError] = useState<string | null>(null)

  async function handleSearch() {
    if (!query.trim()) return
    onSearching(true)
    setError(null)
    try {
      const res = await fetch(`${API_URL}/properties/search/semantic`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: query.trim(), limit: 20 }),
      })
      if (!res.ok) throw new Error("Search failed")
      const json = await res.json()
      if (json.data.length === 0) {
        setError("No semantic matches found. Try a broader query.")
        onResults(null)
      } else {
        onResults(json.data)
      }
    } catch (e) {
      setError("Search failed. Is the API running and Ollama available?")
      onResults(null)
    } finally {
      onSearching(false)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") {
      e.preventDefault()
      handleSearch()
    }
  }

  function clearSearch() {
    setQuery("")
    setError(null)
    onResults(null)
  }

  if (mode === "ai") {
    return (
      <div className="space-y-2">
        <div className="relative">
          <Sparkles className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-primary" />
          <Input
            placeholder="Describe what you're looking for..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            className="h-8 pl-8 pr-20 text-sm"
          />
          <div className="absolute right-1 top-1/2 -translate-y-1/2 flex gap-0.5">
            {query && (
              <button
                type="button"
                onClick={clearSearch}
                className="flex h-6 w-6 items-center justify-center rounded text-muted-foreground hover:text-foreground"
              >
                <X className="h-3 w-3" />
              </button>
            )}
            <Button
              size="xs"
              onClick={handleSearch}
              disabled={searching || !query.trim()}
              className="h-6 gap-1 text-[11px]"
            >
              {searching ? (
                <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
              ) : (
                <Sparkles className="h-3 w-3" />
              )}
              Search
            </Button>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setMode("text")
              clearSearch()
            }}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            Back to text search
          </button>
          {error && (
            <span className="text-xs text-destructive">{error}</span>
          )}
        </div>
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={() => setMode("ai")}
      className="flex items-center gap-1.5 rounded-md border border-dashed border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
    >
      <Sparkles className="h-3 w-3" />
      Search with AI
    </button>
  )
}
