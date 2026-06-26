import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, Building2, DollarSign, MapPin, Pencil, PawPrint, Sparkles } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { PriceInsight } from "@/components/price-insight"
import { Property } from "@/app/properties/columns"
import { SimilarProperties } from "@/components/similar-properties"

const API_URL = process.env.API_URL!

async function getProperty(id: string): Promise<Property | null> {
  const res = await fetch(`${API_URL}/properties/${id}`, { cache: "no-store" })
  if (!res.ok) return null
  return res.json()
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const property = await getProperty(id)
  if (!property) notFound()

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <Link
        href="/properties"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to properties
      </Link>

      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{property.name}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {property.address}, {property.city}, {property.state}
          </p>
        </div>
        <Link
          href={`/properties/${id}/edit`}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted"
        >
          <Pencil className="h-3 w-3" />
          Edit
        </Link>
      </div>

      {/* Stats row */}
      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <DollarSign className="h-3.5 w-3.5" />
            Monthly Rent
          </div>
          <p className="mt-1 text-xl font-semibold tabular-nums tracking-tight">
            ${property.min_rent.toLocaleString()}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <MapPin className="h-3.5 w-3.5" />
            Listed
          </div>
          <p className="mt-1 text-sm font-medium">
            {formatDate(property.created_at)}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <Building2 className="h-3.5 w-3.5" />
            Features
          </div>
          <div className="mt-1 flex flex-wrap gap-1">
            {property.luxury ? (
              <Badge variant="outline" className="border-amber-200 bg-amber-50 text-[11px] text-amber-700">Luxury</Badge>
            ) : (
              <Badge variant="outline" className="text-[11px] text-muted-foreground">Standard</Badge>
            )}
            {property.new_development && (
              <Badge variant="outline" className="border-purple-200 bg-purple-50 text-[11px] text-purple-700">New Dev</Badge>
            )}
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <PawPrint className="h-3.5 w-3.5" />
            Policies
          </div>
          <div className="mt-1 flex flex-wrap gap-1">
            {property.pet_friendly ? (
              <Badge variant="outline" className="border-emerald-200 bg-emerald-50 text-[11px] text-emerald-700">Pet Friendly</Badge>
            ) : (
              <Badge variant="outline" className="text-[11px] text-muted-foreground">No Pets</Badge>
            )}
            {property.near_metro && (
              <Badge variant="outline" className="border-sky-200 bg-sky-50 text-[11px] text-sky-700">Near Metro</Badge>
            )}
          </div>
        </div>
      </div>

      <div className="mb-8">
        <PriceInsight property={property as any} />
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Amenities */}
        <div className="lg:col-span-2">
          <h2 className="mb-3 text-sm font-medium">Amenities</h2>
          <div className="flex flex-wrap gap-1.5">
            {property.amenities?.length ? (
              property.amenities.map((amenity: string) => (
                <span
                  key={amenity}
                  className="rounded-full border border-border px-3 py-1 text-xs text-foreground"
                >
                  {amenity}
                </span>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No amenities listed</p>
            )}
          </div>
        </div>

        {/* Search text */}
        <div className="lg:col-span-1">
          <h2 className="mb-3 text-sm font-medium">Description</h2>
          {property.search_text ? (
            <p className="text-sm leading-relaxed text-muted-foreground">
              {property.search_text}
            </p>
          ) : (
            <p className="text-sm italic text-muted-foreground">No description</p>
          )}
        </div>
      </div>

      {/* Similar properties */}
      <SimilarProperties property={property as any} />
    </div>
  )
}
