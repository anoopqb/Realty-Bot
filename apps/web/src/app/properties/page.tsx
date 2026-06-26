import { Property } from "./columns"
import { PropertiesClient } from "./properties-client"

const API_URL = process.env.API_URL!

async function getProperties(): Promise<Property[]> {
  const res = await fetch(`${API_URL}/properties`, { cache: "no-store" })
  if (!res.ok) throw new Error("Failed to fetch properties")
  const json = await res.json()
  return json.data as Property[]
}

export default async function PropertiesPage() {
  const data = await getProperties()

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <PropertiesClient initialData={data} />
    </div>
  )
}
