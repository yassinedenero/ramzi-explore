"use client"

import { useState, useEffect, useCallback } from "react"
import Image from "next/image"
import { InventoryGrid } from "@/components/inventory-grid"
import type { Car } from "@/components/car-card"

const WHATSAPP_NUMBER = "01783803468"
const GET_CARS_URL = "http://localhost:5678/webhook/cars"

export default function Page() {
  const [cars, setCars] = useState<Car[]>([])
  const [loading, setLoading] = useState(true)

  const normalizeCar = (item: Record<string, unknown>, index: number): Car => ({
    id: String(item.id ?? item.row_number ?? index + 1),
    name: String(item.name ?? ""),
    price: parseFloat(String(item.price ?? 0)) || 0,
    km: parseInt(String(item.km ?? 0)) || 0,
    year: parseInt(String(item.year ?? item.years ?? 0)) || 0,
    fuel: String(item.fuel ?? "gasoline"),
    imageUrl: String(item.imageUrl ?? item["image "] ?? item.image ?? "").trim(),
    whatsappMsg: String(item.whatsappMsg ?? item.whatssap_msg ?? item.whatsapp_msg ?? ""),
    status: (item.status as Car["status"]) || "available",
  })

  const fetchCars = useCallback(async () => {
    try {
      const res = await fetch(GET_CARS_URL)
      const data = await res.json()
      const list = Array.isArray(data) ? data : []
      setCars(
        list
          .filter((item: Record<string, unknown>) => item.name && item.status !== "deleted")
          .map((item: Record<string, unknown>, i: number) => normalizeCar(item, i))
      )
    } catch (err) {
      console.error("Failed to load cars:", err)
      setCars([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchCars()
  }, [fetchCars])

  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Image
                src="/placeholder-logo.png"
                alt="Logo"
                width={48}
                height={48}
                className="rounded-lg object-contain"
              />
              <div>
                <h1 className="text-lg font-bold text-foreground tracking-tight">
                  ELITE MOTORS
                </h1>
                <p className="text-xs text-muted-foreground tracking-wider uppercase">
                  Premium Vehicles
                </p>
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground">
              <span className="size-2 rounded-full bg-success animate-pulse" />
              <span>Available Now</span>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="border-b border-border/50 bg-gradient-to-b from-card/50 to-background">
        <div className="container mx-auto px-4 py-12 md:py-16">
          <div className="max-w-2xl">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4 text-balance">
              Discover Your Next
              <span className="text-primary"> Premium Vehicle</span>
            </h2>
            <p className="text-muted-foreground text-lg leading-relaxed">
              Curated selection of luxury and performance vehicles. Each car in our inventory
              has been carefully inspected and certified for your peace of mind.
            </p>
          </div>
        </div>
      </section>

      {/* Inventory Grid */}
      <section className="container mx-auto px-4 py-10 md:py-14">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="text-xl font-semibold text-foreground">Current Inventory</h3>
            <p className="text-sm text-muted-foreground mt-1">
              {loading
                ? "Loading inventory..."
                : `${cars.filter((c) => c.status !== "sold").length} vehicles available`}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-muted-foreground animate-pulse">Loading inventory...</div>
          </div>
        ) : (
          <InventoryGrid cars={cars} whatsappNumber={WHATSAPP_NUMBER} />
        )}
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 bg-card/30">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              © 2024 Elite Motors. All rights reserved.
            </p>
            <p className="text-xs text-muted-foreground/60">
              Premium car brokerage services
            </p>
          </div>
        </div>
      </footer>
    </main>
  )
}
