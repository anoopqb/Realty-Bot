import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { PropertyEditForm } from "@/components/property-edit-form"

const API_URL = process.env.API_URL!

async function getProperty(id: string) {
  const res = await fetch(`${API_URL}/properties/${id}`, { cache: "no-store" })
  if (!res.ok) return null
  return res.json()
}

export default async function EditPropertyPage({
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

      <h1 className="text-xl font-semibold tracking-tight">Edit Property</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {property.name} — {property.city}, {property.state}
      </p>

      <div className="mt-8 max-w-lg">
        <PropertyEditForm property={property} />
      </div>
    </div>
  )
}
