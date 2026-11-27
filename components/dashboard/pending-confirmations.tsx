"use client"

import { useEffect, useState, useCallback } from "react"
import { useAuth } from "@/app/context/auth-context"
import { bookingService } from "@/lib/services/booking-service"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle2, Banknote, Car, Clock, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { BookingResponse } from "@/components/types"

export function PendingConfirmations() {
  const { user, hasPermission } = useAuth()
  const [bookings, setBookings] = useState<BookingResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [actionId, setActionId] = useState<string | null>(null)

  const loadPending = useCallback(async () => {
    try {
      const [pendingRes, waitingRes] = await Promise.all([
        bookingService.getAllBookings({
          status: "PENDING",
          limit: 5,
          page: 1,
          parkingId: user?.orgId || undefined,
          sortBy: "createdAt",
          sortOrder: "DESC",
        }),
        bookingService.getAllBookings({
          status: "WAITING_CONFIRMATION",
          limit: 5,
          page: 1,
          parkingId: user?.orgId || undefined,
          sortBy: "createdAt",
          sortOrder: "DESC",
        }),
      ])
      const merged = [
        ...(Array.isArray(pendingRes?.data) ? pendingRes.data : []),
        ...(Array.isArray(waitingRes?.data) ? waitingRes.data : []),
      ]
      merged.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      setBookings(merged.slice(0, 10))
    } catch {
      // silent
    } finally {
      setLoading(false)
    }
  }, [user?.orgId])

  useEffect(() => {
    loadPending()
  }, [loadPending])

  const handleConfirmPayment = async (row: BookingResponse) => {
    setActionId(row.id)
    const id = toast.loading("Verifying payment...")
    try {
      await bookingService.updateBookingStatus(row.id, "PAID")
      toast.success("Payment confirmed", { id })
      setBookings((prev) => prev.filter((b) => b.id !== row.id))
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Verification failed", { id })
    } finally {
      setActionId(null)
    }
  }

  const handleConfirmArrival = async (row: BookingResponse) => {
    setActionId(row.id)
    const id = toast.loading("Confirming arrival...")
    try {
      await bookingService.updateBookingStatus(row.id, "ACTIVE")
      toast.success("Arrival confirmed", { id })
      setBookings((prev) => prev.filter((b) => b.id !== row.id))
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Confirmation failed", { id })
    } finally {
      setActionId(null)
    }
  }

  if (!hasPermission("BOOKING_VIEW")) return null
  if (loading) return null
  if (bookings.length === 0) return null

  return (
    <Card className="border-0 shadow-sm ring-1 ring-slate-200 bg-white rounded overflow-hidden">
      <CardHeader className="border-b border-slate-50 px-6 py-4">
        <CardTitle className="text-sm font-bold uppercase tracking-widest text-slate-800 flex items-center gap-2">
          <Clock className="w-4 h-4 text-amber-500" />
          Pending Confirmations
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0 divide-y divide-slate-50">
        {bookings.map((booking) => (
          <div
            key={booking.id}
            className="flex items-center gap-3 px-6 py-3 hover:bg-slate-50 transition-colors"
          >
            <div className="min-w-0 flex-1 flex items-center gap-3">
              <Car className="w-4 h-4 text-slate-400 shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-800 truncate">
                  {booking.plateNumber || "—"}
                </p>
                <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">
                  {booking.customerName || booking.customerPhone || "—"}
                  {booking.referenceNo && <> &middot; {booking.referenceNo}</>}
                </p>
              </div>
              <span className="ml-auto text-xs font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-700 shrink-0">
                {booking.status === "WAITING_CONFIRMATION" ? "Payment" : "Pending"}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {booking.status === "PENDING" && (
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 px-2.5 text-[10px] font-black uppercase tracking-wider rounded"
                  onClick={() => handleConfirmArrival(booking)}
                  disabled={actionId === booking.id}
                >
                  {actionId === booking.id ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <>
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                      Arrive
                    </>
                  )}
                </Button>
              )}
              <Button
                size="sm"
                className="h-8 px-2.5 text-[10px] font-black uppercase tracking-wider rounded bg-emerald-600 hover:bg-emerald-700 shadow-sm"
                onClick={() => handleConfirmPayment(booking)}
                disabled={actionId === booking.id}
              >
                {actionId === booking.id ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <>
                    <Banknote className="w-3 h-3 mr-1" />
                    Pay
                  </>
                )}
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
