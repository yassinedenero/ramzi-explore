"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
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
import { Settings } from "lucide-react"
import type { Car } from "@/components/car-card"

interface AdminModalProps {
  webhookUrl: string
  removeWebhookUrl: string
  cars: Car[]
  onCarAdded?: () => void
  onCarRemoved?: () => void
}

export function AdminModal({ webhookUrl, removeWebhookUrl, cars, onCarAdded, onCarRemoved }: AdminModalProps) {
  const [open, setOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isRemoving, setIsRemoving] = useState(false)
  const [selectedCarName, setSelectedCarName] = useState("")

  const [formData, setFormData] = useState({
    name: "",
    price: "",
    km: "",
    years: "",
    fuel: "",
    image_url: "",
    whatsapp_msg: "",
  })

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const response = await fetch(webhookUrl, {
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
          createdAt: new Date().toISOString(),
        }),
      })

      if (response.ok) {
        setFormData({ name: "", price: "", km: "", years: "", fuel: "", image_url: "", whatsapp_msg: "" })
        setOpen(false)
        onCarAdded?.()
      }
    } catch (error) {
      console.error("Error adding car:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRemove = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedCarName) return
    setIsRemoving(true)

    try {
      const response = await fetch(removeWebhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: selectedCarName }),
      })

      if (response.ok) {
        setSelectedCarName("")
        setOpen(false)
        onCarRemoved?.()
      }
    } catch (error) {
      console.error("Error removing car:", error)
    } finally {
      setIsRemoving(false)
    }
  }

  const activeCars = cars.filter((c) => c.status !== "deleted")

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="fixed bottom-4 right-4 opacity-20 hover:opacity-100 transition-opacity"
          aria-label="Admin panel"
        >
          <Settings className="size-5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Admin Panel</DialogTitle>
          <DialogDescription>
            Manage your vehicle inventory.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="add" className="w-full">
          <TabsList className="w-full">
            <TabsTrigger value="add" className="flex-1">Add Vehicle</TabsTrigger>
            <TabsTrigger value="remove" className="flex-1">Remove Vehicle</TabsTrigger>
          </TabsList>

          {/* ADD TAB */}
          <TabsContent value="add">
            <form onSubmit={handleSubmit}>
              <FieldGroup className="py-4">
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
                    <Select
                      value={formData.fuel}
                      onValueChange={(value) => handleChange("fuel", value)}
                      required
                    >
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
                    placeholder="https://example.com/car-image.jpg"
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
              </FieldGroup>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <><Spinner className="size-4" /> Adding...</>
                  ) : (
                    "Add Vehicle"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </TabsContent>

          {/* REMOVE TAB */}
          <TabsContent value="remove">
            <form onSubmit={handleRemove}>
              <FieldGroup className="py-4">
                <Field>
                  <FieldLabel htmlFor="remove-car">Select Vehicle to Remove</FieldLabel>
                  {activeCars.length === 0 ? (
                    <p className="text-sm text-muted-foreground py-2">No cars in inventory.</p>
                  ) : (
                    <Select value={selectedCarName} onValueChange={setSelectedCarName} required>
                      <SelectTrigger id="remove-car" className="w-full">
                        <SelectValue placeholder="Choose a car..." />
                      </SelectTrigger>
                      <SelectContent>
                        {activeCars.map((car) => (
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
                    This will mark <span className="text-foreground font-medium">{selectedCarName}</span> as removed and hide it from the site.
                  </p>
                )}
              </FieldGroup>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="destructive"
                  disabled={isRemoving || !selectedCarName}
                >
                  {isRemoving ? (
                    <><Spinner className="size-4" /> Removing...</>
                  ) : (
                    "Remove Vehicle"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
