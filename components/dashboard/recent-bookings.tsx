"use client"

import { useEffect, useState, useCallback } from "react"
import { useAuth } from "@/app/context/auth-context"
import { bookingService } from "@/lib/services/booking-service"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Banknote, Car, CheckCircle2, Clock, Loader2, PlayCircle, RefreshCw, Trash2, User, Phone } from "lucide-react"
import { toast } from "sonner"
import { BookingResponse } from "@/components/types"
import { useRouter } from "next/navigation"
import { PERMISSIONS } from "@/lib/permissions"
import { UserRole } from "@/lib/auth"
import { cn, formatMoney } from "@/lib/utils"

const statusStyles: Record<string, string> = {
  ACTIVE: "bg-blue-100 text-blue-700",
  PAID: "bg-emerald-100 text-emerald-700",
  PENDING: "bg-amber-100 text-amber-700",
  CANCELLED: "bg-red-100 text-red-700",
  WAITING_CONFIRMATION: "bg-indigo-100 text-indigo-700",
  EXPIRED: "bg-gray-100 text-gray-700",
  REFUNDED: "bg-purple-100 text-purple-700",
}

export function RecentBookings({ refreshKey }: { refreshKey?: number }) {
  const router = useRouter()
  const { user, hasPermission } = useAuth()
  const [bookings, setBookings] = useState<BookingResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [actionId, setActionId] = useState<string | null>(null)

  const isSystemAdmin =
    user?.role === UserRole.SYSTEM_SUPER_ADMIN ||
    user?.role === UserRole.SYSTEM_ADMIN

  const loadData = useCallback(async () => {
    try {
      const res = await bookingService.getAllBookings({
        limit: 10,
        page: 1,
        parkingId: user?.orgId || undefined,
        sortBy: "createdAt",
        sortOrder: "DESC",
      })
      if (Array.isArray(res?.data)) {
        setBookings(res.data)
      }
    } catch {
      // silent
    } finally {
      setLoading(false)
    }
  }, [user?.orgId])

  useEffect(() => {
    loadData()
  }, [loadData, refreshKey])

  const doAction = async (row: BookingResponse, status: string, successMsg: string, loadingMsg: string) => {
    setActionId(row.id)
    const id = toast.loading(loadingMsg)
    try {
      await bookingService.updateBookingStatus(row.id, status)
      toast.success(successMsg, { id })
      setBookings((prev) => prev.filter((b) => b.id !== row.id))
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Action failed", { id })
    } finally {
      setActionId(null)
    }
  }

  const formatDT = (d?: string) => d ? new Date(d).toLocaleString() : "—"

  if (!hasPermission(PERMISSIONS.BOOKING_VIEW)) return null

  const canArrive = (b: BookingResponse) => b.status === "PENDING" && !isSystemAdmin && hasPermission(PERMISSIONS.BOOKING_UPDATE)
  const canPay = (b: BookingResponse) => b.status === "WAITING_CONFIRMATION" && !isSystemAdmin && hasPermission(PERMISSIONS.BOOKING_UPDATE)
  const canCancel = (b: BookingResponse) => (b.status === "PENDING" || b.status === "ACTIVE" || b.status === "WAITING_CONFIRMATION") && hasPermission(PERMISSIONS.BOOKING_DELETE)

  return (
    <Card className="border-0 shadow-sm ring-1 ring-slate-200 bg-white rounded overflow-hidden">
      <CardHeader className="border-b border-slate-50 px-4 md:px-6 py-4 flex flex-row items-center justify-between">
        <CardTitle className="text-sm font-bold uppercase tracking-widest text-slate-800">
          Recent Bookings
        </CardTitle>
        <Button
          variant="ghost"
          size="sm"
          onClick={loadData}
          disabled={loading}
          className="h-8 w-8 p-0"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
        </Button>
      </CardHeader>
      <CardContent className="p-0 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-slate-300" />
          </div>
        ) : bookings.length === 0 ? (
          <div className="py-12 text-center text-sm font-medium text-slate-400 italic">
            No bookings found
          </div>
        ) : (
          <>
            {/* Mobile: card layout */}
            <div className="block md:hidden">
              {bookings.map((b) => (
                <div key={b.id} className="px-4 py-3 space-y-2 border-b border-slate-50 last:border-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className={cn(
                      "px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider shrink-0",
                      statusStyles[b.status] || "bg-gray-100 text-gray-700"
                    )}>
                      {b.status === "WAITING_CONFIRMATION" ? "PAYMENT" : b.status}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400 truncate">
                      {b.referenceNo || ""}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-sm min-w-0">
                    <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="font-semibold text-slate-800 truncate">{b.customerName || "—"}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm min-w-0">
                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="text-slate-600 truncate">{b.customerPhone || "—"}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-400 min-w-0">
                    <Car className="w-3 h-3 shrink-0" />
                    <span className="font-mono font-bold uppercase truncate">{b.plateNumber || "—"}</span>
                    <span className="ml-auto shrink-0">
                      {formatMoney(Number(b.totalAmount))} ETB
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400 min-w-0">
                    <Clock className="w-3 h-3 shrink-0" />
                    <span className="truncate">{formatDT(b.startTime)}</span>
                  </div>

                  <div className="flex items-center gap-1.5 pt-1 flex-wrap">
                    {canArrive(b) && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 px-2 text-[9px] font-black uppercase tracking-wider rounded"
                        onClick={() => doAction(b, "ACTIVE", "Arrival confirmed", "Confirming arrival...")}
                        disabled={actionId === b.id}
                      >
                        {actionId === b.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <><CheckCircle2 className="w-3 h-3 mr-1" /> Arrive</>}
                      </Button>
                    )}
                    {canPay(b) && (
                      <Button
                        size="sm"
                        className="h-7 px-2 text-[9px] font-black uppercase tracking-wider rounded bg-emerald-600 hover:bg-emerald-700 shadow-sm"
                        onClick={() => doAction(b, "PAID", "Payment confirmed", "Verifying payment...")}
                        disabled={actionId === b.id}
                      >
                        {actionId === b.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <><Banknote className="w-3 h-3 mr-1" /> Pay</>}
                      </Button>
                    )}
                    {(canArrive(b) || canPay(b) || canCancel(b)) && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 text-[9px] font-black uppercase tracking-wider rounded"
                        onClick={() => router.push(`/dashboard/bookings/${b.id}`)}
                      >
                        View
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop: table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-100/50">
                    <th className="px-4 py-4 text-left text-[10px] font-extrabold text-foreground uppercase tracking-widest border-b-2 border-primary/10 whitespace-nowrap">Actions</th>
                    <th className="px-4 py-4 text-left text-[10px] font-extrabold text-foreground uppercase tracking-widest border-b-2 border-primary/10 whitespace-nowrap">Status</th>
                    <th className="px-4 py-4 text-left text-[10px] font-extrabold text-foreground uppercase tracking-widest border-b-2 border-primary/10 whitespace-nowrap">Customer</th>
                    <th className="px-4 py-4 text-left text-[10px] font-extrabold text-foreground uppercase tracking-widest border-b-2 border-primary/10 whitespace-nowrap">Phone</th>
                    <th className="px-4 py-4 text-left text-[10px] font-extrabold text-foreground uppercase tracking-widest border-b-2 border-primary/10 whitespace-nowrap">Plate No</th>
                    <th className="px-4 py-4 text-left text-[10px] font-extrabold text-foreground uppercase tracking-widest border-b-2 border-primary/10 whitespace-nowrap">Time</th>
                    <th className="px-4 py-4 text-left text-[10px] font-extrabold text-foreground uppercase tracking-widest border-b-2 border-primary/10 whitespace-nowrap">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {bookings.map((b) => (
                    <tr key={b.id} className="hover:bg-primary/5 transition-colors even:bg-slate-50/50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          {canArrive(b) && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 px-2 text-[9px] font-black uppercase tracking-wider rounded"
                              onClick={() => doAction(b, "ACTIVE", "Arrival confirmed", "Confirming arrival...")}
                              disabled={actionId === b.id}
                            >
                              {actionId === b.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <><PlayCircle className="w-3 h-3 mr-1" /> Arrive</>}
                            </Button>
                          )}
                          {canPay(b) && (
                            <Button
                              size="sm"
                              className="h-7 px-2 text-[9px] font-black uppercase tracking-wider rounded bg-emerald-600 hover:bg-emerald-700 shadow-sm"
                              onClick={() => doAction(b, "PAID", "Payment confirmed", "Verifying payment...")}
                              disabled={actionId === b.id}
                            >
                              {actionId === b.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <><Banknote className="w-3 h-3 mr-1" /> Pay</>}
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 px-2 text-[9px] font-black uppercase tracking-wider rounded"
                            onClick={() => router.push(`/dashboard/bookings/${b.id}`)}
                          >
                            View
                          </Button>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={cn(
                          "px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider",
                          statusStyles[b.status] || "bg-gray-100 text-gray-700"
                        )}>
                          {b.status === "WAITING_CONFIRMATION" ? "PAYMENT" : b.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-slate-700 whitespace-nowrap">{b.customerName || "—"}</td>
                      <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">{b.customerPhone || "—"}</td>
                      <td className="px-4 py-3 text-xs font-mono font-bold uppercase whitespace-nowrap">{b.plateNumber || "—"}</td>
                      <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">{formatDT(b.startTime)}</td>
                      <td className="px-4 py-3 text-xs font-bold text-slate-800 whitespace-nowrap">{formatMoney(Number(b.totalAmount))} ETB</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
