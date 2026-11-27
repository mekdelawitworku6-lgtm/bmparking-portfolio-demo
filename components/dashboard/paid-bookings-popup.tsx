"use client"

import { useEffect, useState, useCallback } from "react"
import { useAuth } from "@/app/context/auth-context"
import { bookingService } from "@/lib/services/booking-service"
import { CheckCircle2, Car, X, Loader2 } from "lucide-react"
import { BookingResponse } from "@/components/types"
import * as DialogPrimitive from "@radix-ui/react-dialog"

export function PaidBookingsPopup({ children }: { children: React.ReactNode }) {
  const { user, hasPermission } = useAuth()
  const [open, setOpen] = useState(false)
  const [bookings, setBookings] = useState<BookingResponse[]>([])
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const loadPaid = useCallback(async (p: number) => {
    if (!hasPermission("BOOKING_VIEW")) return
    setLoading(true)
    try {
      const res = await bookingService.getAllBookings({
        status: "PAID",
        page: p,
        limit: 20,
        parkingId: user?.orgId || undefined,
        sortBy: "createdAt",
        sortOrder: "DESC",
      })
      const data = res?.data
      if (Array.isArray(data)) {
        setBookings(p === 1 ? data : (prev) => [...prev, ...data])
        setTotalPages(res.totalPages || 1)
      }
    } catch {
      // silent
    } finally {
      setLoading(false)
    }
  }, [hasPermission, user?.orgId])

  useEffect(() => {
    if (open) {
      setPage(1)
      loadPaid(1)
    }
  }, [open, loadPaid])

  const loadMore = () => {
    const next = page + 1
    setPage(next)
    loadPaid(next)
  }

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger asChild>
        {children}
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content className="fixed z-50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 bg-background border shadow-lg grid w-full max-w-lg gap-0 rounded-lg sm:max-w-2xl top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] sm:max-h-[85vh] max-h-screen overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b shrink-0">
            <h2 className="text-sm font-bold uppercase tracking-widest text-slate-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              Paid Bookings
            </h2>
            <DialogPrimitive.Close className="rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:outline-none">
              <X className="w-4 h-4" />
              <span className="sr-only">Close</span>
            </DialogPrimitive.Close>
          </div>

          <div className="overflow-y-auto flex-1 divide-y divide-slate-50">
            {loading && bookings.length === 0 ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="w-6 h-6 animate-spin text-slate-300" />
              </div>
            ) : bookings.length === 0 ? (
              <div className="text-center py-16 text-sm font-medium text-slate-400">
                No paid bookings found
              </div>
            ) : (
              bookings.map((b) => (
                <div key={b.id} className="px-4 sm:px-6 py-3 flex items-center gap-3 hover:bg-slate-50">
                  <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center shrink-0">
                    <Car className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-800 truncate">
                        {b.plateNumber || "—"}
                      </span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 shrink-0">
                        {b.totalAmount ? `${Number(b.totalAmount).toLocaleString()} ETB` : "—"}
                      </span>
                    </div>
                    <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider truncate">
                      {b.customerName || b.customerPhone || "—"}
                      {b.referenceNo && <span className="ml-2">&middot; {b.referenceNo}</span>}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>

          {bookings.length > 0 && page < totalPages && (
            <div className="px-6 py-3 border-t shrink-0">
              <button
                onClick={loadMore}
                disabled={loading}
                className="w-full text-center text-xs font-bold uppercase tracking-wider text-primary hover:text-primary/80 py-2 disabled:opacity-50"
              >
                {loading ? "Loading..." : "Load More"}
              </button>
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
