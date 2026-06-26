import { Building2, DollarSign, MapPin } from "lucide-react"
import { columns, Property } from "./columns"
import { DataTable } from "@/components/data-table"

const API_URL = process.env.API_URL!

async function getProperties(): Promise<Property[]> {
  const res = await fetch(`${API_URL}/properties`, { cache: "no-store" })
  if (!res.ok) throw new Error("Failed to fetch properties")
  const json = await res.json()
  return json.data as Property[]
}

export default async function PropertiesPage() {
  const data = await getProperties()

  const avgRent = data.length
    ? Math.round(data.reduce((s, p) => s + p.min_rent, 0) / data.length)
    : 0
  const luxuryCount = data.filter((p) => p.luxury).length
  const petFriendlyCount = data.filter((p) => p.pet_friendly).length

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <div className="mb-8">
        <h1 className="text-xl font-semibold tracking-tight">Properties</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {data.length} listings across the portfolio
        </p>
      </div>

      <div className="mb-6 grid grid-cols-3 gap-3">
        <div className="rounded-lg border border-border bg-card p-3.5">
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <DollarSign className="h-3.5 w-3.5" />
            Avg Rent
          </div>
          <p className="mt-1 text-lg font-semibold tabular-nums tracking-tight">
            ${avgRent.toLocaleString()}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-card p-3.5">
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <Building2 className="h-3.5 w-3.5" />
            Luxury
          </div>
          <p className="mt-1 text-lg font-semibold tabular-nums tracking-tight">
            {luxuryCount}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-card p-3.5">
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <MapPin className="h-3.5 w-3.5" />
            Pet Friendly
          </div>
          <p className="mt-1 text-lg font-semibold tabular-nums tracking-tight">
            {petFriendlyCount}
          </p>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={data}
        searchColumn="name"
        searchPlaceholder="Search properties..."
      />
    </div>
  )
}
