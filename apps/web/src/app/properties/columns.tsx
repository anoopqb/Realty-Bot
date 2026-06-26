"use client"

import { ColumnDef } from "@tanstack/react-table"
import { ArrowUpDown, Pencil } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"

export type Property = {
  id: number
  name: string
  address: string
  city: string
  state: string
  min_rent: number
  luxury: boolean
  pet_friendly: boolean
  near_metro: boolean
  new_development: boolean
  amenities: string[]
  search_text: string | null
  created_at: string
}

function SortHeader({ label, column }: { label: string; column: any }) {
  return (
    <Button
      variant="ghost"
      size="xs"
      onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      className="-ml-1.5 h-auto px-1.5 py-0.5 text-xs font-medium uppercase tracking-wider text-muted-foreground hover:text-foreground"
    >
      {label}
      <ArrowUpDown className="ml-1 h-3 w-3" />
    </Button>
  )
}

function BoolBadge({
  value,
  label,
  activeClass,
}: {
  value: boolean
  label: string
  activeClass: string
}) {
  if (!value) return null
  return (
    <span
      className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-medium ${activeClass}`}
    >
      {label}
    </span>
  )
}

export const columns: ColumnDef<Property>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => <SortHeader label="Name" column={column} />,
    cell: ({ row }) => (
      <Link
        href={`/properties/${row.original.id}`}
        className="font-medium text-foreground hover:text-primary transition-colors"
      >
        {row.getValue("name")}
      </Link>
    ),
  },
  {
    accessorKey: "city",
    header: ({ column }) => <SortHeader label="City" column={column} />,
    cell: ({ row }) => (
      <div className="text-muted-foreground">{row.getValue("city")}</div>
    ),
  },
  {
    accessorKey: "state",
    header: "State",
    cell: ({ row }) => (
      <div className="text-muted-foreground">{row.getValue("state")}</div>
    ),
  },
  {
    accessorKey: "min_rent",
    header: ({ column }) => <SortHeader label="Min Rent" column={column} />,
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("min_rent"))
      const formatted = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 0,
      }).format(amount)
      return (
        <div className="font-medium tabular-nums tracking-tight text-foreground">
          {formatted}
        </div>
      )
    },
  },
  {
    accessorKey: "luxury",
    header: "Status",
    cell: ({ row }) => (
      <div className="flex items-center gap-1">
        <BoolBadge
          value={row.getValue("luxury")}
          label="Luxury"
          activeClass="bg-amber-50 text-amber-700 border border-amber-200"
        />
        <BoolBadge
          value={row.original.new_development}
          label="New Dev"
          activeClass="bg-purple-50 text-purple-700 border border-purple-200"
        />
      </div>
    ),
  },
  {
    accessorKey: "pet_friendly",
    header: "Pets",
    cell: ({ row }) => (
      <BoolBadge
        value={row.getValue("pet_friendly")}
        label="Pets OK"
        activeClass="bg-emerald-50 text-emerald-700 border border-emerald-200"
      />
    ),
  },
  {
    accessorKey: "near_metro",
    header: "Metro",
    cell: ({ row }) => (
      <BoolBadge
        value={row.getValue("near_metro")}
        label="Near Metro"
        activeClass="bg-sky-50 text-sky-700 border border-sky-200"
      />
    ),
  },
  {
    accessorKey: "amenities",
    header: "Amenities",
    cell: ({ row }) => {
      const amenities: string[] = row.getValue("amenities") || []
      const display =
        amenities.length > 2
          ? `${amenities.slice(0, 2).join(", ")} +${amenities.length - 2} more`
          : amenities.join(", ")
      return (
        <span className="text-sm text-muted-foreground">{display || "—"}</span>
      )
    },
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => (
      <Link href={`/properties/${row.original.id}/edit`}>
        <Button variant="ghost" size="icon-xs" aria-label={`Edit ${row.original.name}`}>
          <Pencil className="h-3 w-3" />
        </Button>
      </Link>
    ),
  },
]
