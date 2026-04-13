"use client"

import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import { Badge } from "@/components/ui/badge"
import type { Car } from "@/components/car-card"

const ADD_URL = "http://localhost:5678/webhook/cars/add"
const REMOVE_URL = "http://localhost:5678/webhook/cars/remove"
const GET_URL = "http://localhost:5678/webhook/cars"

export default function AdminPage() {
  const [cars, setCars] = useState<Car[]>([])
  const [loadingCars, setLoadingCars] = useState(true)
  const [isAdding, setIsAdding] = useState(false)
  const [isRemoving, setIsRemoving] = useState(false)
  const [selectedCarName, setSelectedCarName] = useState("")
  const [addSuccess, setAddSuccess] = useState(false)
  const [removeSuccess, setRemoveSuccess] = useState(false)

  const [formData, setFormData] = useState({
    name: "",
    price: "",
    km: "",
    years: "",
    fuel: "",
    image_url: "",
    whatsapp_msg: "",
  })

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
    setLoadingCars(true)
    try {
      const res = await fetch(GET_URL)
      const data = await res.json()
      const list = Array.isArray(data) ? data : []
      setCars(
        list
          .filter((item: Record<string, unknown>) => item.name && item.status !== "deleted")
          .map((item: Record<string, unknown>, i: number) => normalizeCar(item, i))
      )
    } catch {
      setCars([])
    } finally {
      setLoadingCars(false)
    }
  }, [])

  useEffect(() => {
    fetchCars()
  }, [fetchCars])

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsAdding(true)
    setAddSuccess(false)

    try {
      const res = await fetch(ADD_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          price: parseFloat(formData.price),
          km: parseInt(formData.km),
          year: parseInt(formData.years),
          fuel: formData.fuel,
          imageUrl: formData.image_url,
          whatsappMsg: formData.whatsapp_msg,
          status: "available",
        }),
      })

      if (res.ok) {
        setFormData({ name: "", price: "", km: "", years: "", fuel: "", image_url: "", whatsapp_msg: "" })
        setAddSuccess(true)
        fetchCars()
        setTimeout(() => setAddSuccess(false), 3000)
      }
    } catch (err) {
      console.error("Error adding car:", err)
    } finally {
      setIsAdding(false)
    }
  }

  const handleRemove = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedCarName) return
    setIsRemoving(true)
    setRemoveSuccess(false)

    try {
      const res = await fetch(REMOVE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: selectedCarName }),
      })

      if (res.ok) {
        setSelectedCarName("")
        setRemoveSuccess(true)
        fetchCars()
        setTimeout(() => setRemoveSuccess(false), 3000)
      }
    } catch (err) {
      console.error("Error removing car:", err)
    } finally {
      setIsRemoving(false)
    }
  }

  const getStatusColor = (status: Car["status"]) => {
    if (status === "available") return "bg-success text-background"
    if (status === "reserved") return "bg-warning text-background"
    return "bg-muted text-muted-foreground"
  }

  return (
    <main className="min-h-screen bg-background">
      <header className="border-b border-border/50 bg-card/50 sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-foreground">Admin Panel</h1>
            <p className="text-xs text-muted-foreground">Elite Motors — Inventory Management</p>
          </div>
          <a href="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            ← View Site
          </a>
        </div>
      </header>

      <div className="container mx-auto px-4 py-10 max-w-4xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">

          {/* Left — Forms */}
          <div>
            <Tabs defaultValue="add">
              <TabsList className="w-full mb-6">
                <TabsTrigger value="add" className="flex-1">Add Vehicle</TabsTrigger>
                <TabsTrigger value="remove" className="flex-1">Remove Vehicle</TabsTrigger>
              </TabsList>

              {/* ADD */}
              <TabsContent value="add">
                <form onSubmit={handleAdd}>
                  <FieldGroup>
                    <Field>
                      <FieldLabel htmlFor="name">Vehicle Name</FieldLabel>
                      <Input
                        id="name"
                        placeholder="2024 BMW M4 Competition"
                        value={formData.name}
                        onChange={(e) => handleChange("name", e.target.value)}
                        required
                      />
                    </Field>

                    <div className="grid grid-cols-2 gap-4">
                      <Field>
                        <FieldLabel htmlFor="price">Price (USD)</FieldLabel>
                        <Input
                          id="price"
                          type="number"
                          placeholder="85000"
                          value={formData.price}
                          onChange={(e) => handleChange("price", e.target.value)}
                          required
                        />
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="km">Kilometers</FieldLabel>
                        <Input
                          id="km"
                          type="number"
                          placeholder="15000"
                          value={formData.km}
                          onChange={(e) => handleChange("km", e.target.value)}
                          required
                        />
                      </Field>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <Field>
                        <FieldLabel htmlFor="years">Year</FieldLabel>
                        <Input
                          id="years"
                          type="number"
                          placeholder="2024"
                          value={formData.years}
                          onChange={(e) => handleChange("years", e.target.value)}
                          required
                        />
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="fuel">Fuel Type</FieldLabel>
                        <Select value={formData.fuel} onValueChange={(v) => handleChange("fuel", v)} required>
                          <SelectTrigger id="fuel" className="w-full">
                            <SelectValue placeholder="Select fuel" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="gasoline">Gasoline</SelectItem>
                            <SelectItem value="diesel">Diesel</SelectItem>
                            <SelectItem value="electric">Electric</SelectItem>
                            <SelectItem value="hybrid">Hybrid</SelectItem>
                          </SelectContent>
                        </Select>
                      </Field>
                    </div>

                    <Field>
                      <FieldLabel htmlFor="image_url">Image URL</FieldLabel>
                      <Input
                        id="image_url"
                        type="url"
                        placeholder="https://example.com/car.jpg"
                        value={formData.image_url}
                        onChange={(e) => handleChange("image_url", e.target.value)}
                        required
                      />
                    </Field>

                    <Field>
                      <FieldLabel htmlFor="whatsapp_msg">WhatsApp Message</FieldLabel>
                      <Input
                        id="whatsapp_msg"
                        placeholder="Hi! I'm interested in the 2024 BMW M4..."
                        value={formData.whatsapp_msg}
                        onChange={(e) => handleChange("whatsapp_msg", e.target.value)}
                        required
                      />
                    </Field>

                    <Button type="submit" className="w-full" disabled={isAdding}>
                      {isAdding ? <><Spinner className="size-4" /> Adding...</> : "Add Vehicle"}
                    </Button>

                    {addSuccess && (
                      <p className="text-sm text-center text-success">Vehicle added successfully!</p>
                    )}
                  </FieldGroup>
                </form>
              </TabsContent>

              {/* REMOVE */}
              <TabsContent value="remove">
                <form onSubmit={handleRemove}>
                  <FieldGroup>
                    <Field>
                      <FieldLabel htmlFor="remove-car">Select Vehicle to Remove</FieldLabel>
                      {loadingCars ? (
                        <p className="text-sm text-muted-foreground py-2">Loading cars...</p>
                      ) : cars.length === 0 ? (
                        <p className="text-sm text-muted-foreground py-2">No cars in inventory.</p>
                      ) : (
                        <Select value={selectedCarName} onValueChange={setSelectedCarName} required>
                          <SelectTrigger id="remove-car" className="w-full">
                            <SelectValue placeholder="Choose a car..." />
                          </SelectTrigger>
                          <SelectContent>
                            {cars.map((car) => (
                              <SelectItem key={car.id} value={car.name}>
                                {car.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    </Field>

                    {selectedCarName && (
                      <p className="text-sm text-muted-foreground">
                        This will hide <span className="text-foreground font-medium">{selectedCarName}</span> from the site.
                      </p>
                    )}

                    <Button
                      type="submit"
                      variant="destructive"
                      className="w-full"
                      disabled={isRemoving || !selectedCarName}
                    >
                      {isRemoving ? <><Spinner className="size-4" /> Removing...</> : "Remove Vehicle"}
                    </Button>

                    {removeSuccess && (
                      <p className="text-sm text-center text-success">Vehicle removed successfully!</p>
                    )}
                  </FieldGroup>
                </form>
              </TabsContent>
            </Tabs>
          </div>

          {/* Right — Current Inventory */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-foreground">Current Inventory</h2>
              <Button variant="ghost" size="sm" onClick={fetchCars} disabled={loadingCars}>
                {loadingCars ? <Spinner className="size-3" /> : "Refresh"}
              </Button>
            </div>

            {loadingCars ? (
              <div className="flex items-center justify-center py-10 text-muted-foreground animate-pulse">
                Loading...
              </div>
            ) : cars.length === 0 ? (
              <p className="text-sm text-muted-foreground py-10 text-center">No cars found.</p>
            ) : (
              <div className="space-y-2">
                {cars.map((car) => (
                  <div
                    key={car.id}
                    className="flex items-center justify-between p-3 rounded-lg border border-border/50 bg-card"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{car.name}</p>
                      <p className="text-xs text-muted-foreground">
                        ${car.price.toLocaleString()} · {car.km.toLocaleString()} km · {car.year}
                      </p>
                    </div>
                    <Badge className={`ml-3 shrink-0 border-0 uppercase text-xs ${getStatusColor(car.status)}`}>
                      {car.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </main>
  )
}
