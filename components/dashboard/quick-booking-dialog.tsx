"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/app/context/auth-context"
import { bookingService } from "@/lib/services/booking-service"
import { parkingService } from "@/lib/services/parking-service"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select"
import * as DialogPrimitive from "@radix-ui/react-dialog"
import { Plus, X, Loader2, Car, User, Building2, CheckCircle, ExternalLink, Truck } from "lucide-react"
import { toast } from "sonner"
import { ParkingResponse, BookingType, BookingMethod, PaymentMethod } from "@/components/types"
import dayjs from "dayjs"
import dynamic from "next/dynamic"

const QRCode = dynamic(() => import("react-qr-code"), { ssr: false })

export function QuickBookingDialog({ onSuccess }: { onSuccess?: () => void }) {
  const { user, hasPermission } = useAuth()
  const [open, setOpen] = useState(false)
  const [parkings, setParkings] = useState<ParkingResponse[]>([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)

  const [parkingId, setParkingId] = useState("")
  const [customerName, setCustomerName] = useState("")
  const [customerPhone, setCustomerPhone] = useState("")
  const [plateNumber, setPlateNumber] = useState("")
  const [vehicleBrand, setVehicleBrand] = useState("")
  const [vehicleName, setVehicleName] = useState("")
  const [bookingType, setBookingType] = useState<BookingType>(BookingType.HOURLY)
  const [paymentMethod, setPaymentMethod] = useState<string>(PaymentMethod.INCASH)
  const [createdBooking, setCreatedBooking] = useState<any>(null)

  useEffect(() => {
    if (open) {
      loadParkings()
    }
  }, [open])

  const loadParkings = async () => {
    setLoading(true)
    try {
      const res = await parkingService.getAllParking({ limit: 100 })
      if (res && Array.isArray(res.data)) {
        setParkings(res.data)
        if (res.data.length > 0) setParkingId(res.data[0].id)
      }
    } catch {
      // silent
    } finally {
      setLoading(false)
    }
  }

  const getPlate = () => `ET-${plateNumber}`

  const reset = () => {
    setParkingId("")
    setCustomerName("")
    setCustomerPhone("")
    setPlateNumber("")
    setVehicleBrand("")
    setVehicleName("")
    setBookingType(BookingType.HOURLY)
    setPaymentMethod(PaymentMethod.INCASH)
  }

  const handleSubmit = async () => {
    if (!parkingId || !customerPhone || !plateNumber) {
      toast.error("Fill in parking, phone, and plate number")
      return
    }
    const plate = getPlate()
    setSaving(true)
    try {
      const phone = customerPhone.startsWith("+251") ? customerPhone : `+251${customerPhone.replace(/^0+/, "")}`
      const startTime = dayjs().format("YYYY-MM-DDTHH:mm")
      const payload: Record<string, any> = {
        parkingId,
        customerPhone: phone,
        customerName: customerName || undefined,
        plateNumber: plate,
        vehicleBrand: vehicleBrand || undefined,
        vehicleName: vehicleName || undefined,
        startTime,
        bookingType,
        bookingMethod: BookingMethod.DASHBOARD,
        paymentMethod,
      }
      if (bookingType !== BookingType.HOURLY) {
        const start = dayjs(startTime)
        if (bookingType === BookingType.DAILY) {
          payload.endTime = start.add(24, "hour").format("YYYY-MM-DDTHH:mm")
        } else if (bookingType === BookingType.MONTHLY) {
          payload.endTime = start.add(1, "month").format("YYYY-MM-DDTHH:mm")
        }
      }
      const res = await bookingService.createBooking(payload)
      if (res.success && res.data) {
        setCreatedBooking(res.data.booking || res.data)
        toast.success("Booking created")
        onSuccess?.()
      } else {
        toast.error(res.message || "Failed to create booking")
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || err?.response?.data?.error || "Failed to create booking"
      toast.error(msg)
      console.error("Create booking error:", err?.response?.data || err)
    } finally {
      setSaving(false)
    }
  }

  if (!hasPermission("BOOKING_CREATE")) return null

  const origin = typeof window !== "undefined" ? window.location.origin : ""
  const portalUrl = createdBooking ? `${origin}/dashboard/bookings/${createdBooking.id}` : ""

  return (
    <DialogPrimitive.Root open={open} onOpenChange={(v) => { if (!v) { reset(); setCreatedBooking(null) }; setOpen(v) }}>
      <DialogPrimitive.Trigger asChild>
        <Button className="h-10 gap-2 text-xs font-black uppercase tracking-wider rounded shadow-sm">
          <Plus className="w-4 h-4" />
          New Booking
        </Button>
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content className="fixed z-50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 bg-background border shadow-lg grid w-[calc(100%-2rem)] max-w-md gap-0 rounded-lg top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%]">
          {createdBooking ? (
            <>
              <div className="flex items-center justify-between px-6 py-4 border-b shrink-0">
                <h2 className="text-sm font-bold uppercase tracking-widest text-slate-800 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-500" />
                  Booking Created
                </h2>
                <DialogPrimitive.Close className="rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:outline-none">
                  <X className="w-4 h-4" />
                  <span className="sr-only">Close</span>
                </DialogPrimitive.Close>
              </div>
              <div className="p-6 flex flex-col items-center gap-4">
                <div className="bg-white p-3 rounded shadow-sm border">
                  <QRCode value={portalUrl} size={180} />
                </div>
                <p className="text-[10px] font-medium text-slate-400 text-center">
                  Scan to pay online
                </p>
                <a
                  href={portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Open payment page
                </a>
              </div>
              <div className="px-6 py-4 border-t flex gap-2 justify-end shrink-0">
                <DialogPrimitive.Close asChild>
                  <Button className="h-10 text-xs font-bold uppercase tracking-wider rounded shadow-sm">
                    Done
                  </Button>
                </DialogPrimitive.Close>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between px-6 py-4 border-b shrink-0">
                <h2 className="text-sm font-bold uppercase tracking-widest text-slate-800 flex items-center gap-2">
                  <Car className="w-4 h-4 text-primary" />
                  New Booking
                </h2>
                <DialogPrimitive.Close className="rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:outline-none">
                  <X className="w-4 h-4" />
                  <span className="sr-only">Close</span>
                </DialogPrimitive.Close>
              </div>

              <div className="p-6 space-y-4 overflow-y-auto">
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Parking Lot</Label>
                  <Select value={parkingId} onValueChange={setParkingId} disabled={loading}>
                    <SelectTrigger className="h-10 rounded text-sm">
                      <SelectValue placeholder={loading ? "Loading..." : "Select parking"} />
                    </SelectTrigger>
                    <SelectContent>
                      {parkings.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          <span className="flex items-center gap-2">
                            <Building2 className="w-3.5 h-3.5 text-slate-400" />
                            {p.name}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Customer Phone *</Label>
                  <Input
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="09XXXXXXXX"
                    className="h-10 rounded text-sm"
                    inputMode="numeric"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Plate Number *</Label>
                  <div className="flex">
                    <span className="inline-flex items-center px-3 h-10 rounded-l border border-r-0 border-input bg-slate-50 text-sm font-medium text-slate-600">
                      ET
                    </span>
                    <Input
                      value={plateNumber}
                      onChange={(e) => setPlateNumber(e.target.value.replace(/\D/g, ''))}
                      placeholder="XXXXX"
                      className="flex-1 h-10 rounded-l-none rounded-r text-sm"
                      inputMode="numeric"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Customer Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Optional"
                      className="pl-10 h-10 rounded text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Vehicle Brand</Label>
                    <Input
                      value={vehicleBrand}
                      onChange={(e) => setVehicleBrand(e.target.value)}
                      placeholder="e.g. Toyota"
                      className="h-10 rounded text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Vehicle Model</Label>
                    <Input
                      value={vehicleName}
                      onChange={(e) => setVehicleName(e.target.value)}
                      placeholder="e.g. Corolla"
                      className="h-10 rounded text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Booking Type</Label>
                    <Select value={bookingType} onValueChange={(v: BookingType) => setBookingType(v)}>
                      <SelectTrigger className="h-10 rounded text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={BookingType.HOURLY}>Hourly</SelectItem>
                        <SelectItem value={BookingType.DAILY}>Daily</SelectItem>
                        <SelectItem value={BookingType.MONTHLY}>Monthly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Payment Method</Label>
                    <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                      <SelectTrigger className="h-10 rounded text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={PaymentMethod.INCASH}>Cash</SelectItem>
                        <SelectItem value={PaymentMethod.TRANSFER}>Bank Transfer</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 border-t flex gap-2 justify-end shrink-0">
                <DialogPrimitive.Close asChild>
                  <Button variant="outline" className="h-10 text-xs font-bold uppercase tracking-wider rounded">
                    Cancel
                  </Button>
                </DialogPrimitive.Close>
                <Button
                  onClick={handleSubmit}
                  disabled={saving}
                  className="h-10 text-xs font-bold uppercase tracking-wider rounded shadow-sm"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Create"}
                </Button>
              </div>
            </>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
