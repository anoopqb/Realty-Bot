import { Building2, Search, MapPin } from "lucide-react"
import Link from "next/link"

const API_URL = process.env.API_URL!

async function getPropertyCount() {
  const res = await fetch(`${API_URL}/properties?limit=1`, { cache: "no-store" })
  if (!res.ok) return 0
  const json = await res.json()
  return json.total ?? 0
}

export default async function Home() {
  const count = await getPropertyCount()

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <div className="mx-auto max-w-lg text-center">
        <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
          <Building2 className="h-5 w-5 text-primary" />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Property Bot
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Browse and manage your property portfolio
        </p>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        <Link
          href="/properties"
          className="group rounded-lg border border-border bg-card p-5 transition-all hover:border-primary/30 hover:shadow-sm"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10">
              <Search className="h-4 w-4 text-primary" />
            </div>
            <div>
              <h2 className="text-sm font-medium">All Properties</h2>
              <p className="text-xs text-muted-foreground">
                {count} listings
              </p>
            </div>
          </div>
        </Link>

        <div className="group rounded-lg border border-border bg-card p-5 opacity-50">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-muted">
              <MapPin className="h-4 w-4 text-muted-foreground" />
            </div>
            <div>
              <h2 className="text-sm font-medium">Map View</h2>
              <p className="text-xs text-muted-foreground">Coming soon</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
