import type { AxiosAdapter, AxiosResponse, InternalAxiosRequestConfig } from "axios";
import { API_CONFIG } from "@/lib/api-config";
import {
  allDemoData,
  demoAmenities,
  demoBookingCommissions,
  demoBookingStats,
  demoBookings,
  demoCommissionStats,
  demoCommissions,
  demoCustomers,
  demoDashboardStats,
  demoInvoiceCredentials,
  demoInvoices,
  demoParkings,
  demoPreLoginToken,
  demoReceipts,
  demoRefreshToken,
  demoRatings,
  demoTelebirrCredentials,
  demoToken,
  demoTransactions,
  demoUser,
  demoUsers,
  demoVehicles,
  demoWallets,
  demoWithholdingReceipts,
  DEMO_PARKING_ID,
} from "@/lib/demo/demo-data";

/* eslint-disable @typescript-eslint/no-explicit-any */

// Mutable copies so forms and status changes behave like a real session.
const db = {
  users: [...(allDemoData.demoUsers as any[])],
  parkings: [...(allDemoData.demoParkings as any[])],
  bookings: [...(allDemoData.demoBookings as any[])],
  customers: [...(allDemoData.demoCustomers as any[])],
  vehicles: [...(allDemoData.demoVehicles as any[])],
  wallets: [...(allDemoData.demoWallets as any[])],
  transactions: [...(allDemoData.demoTransactions as any[])],
  commissions: [...(allDemoData.demoCommissions as any[])],
  invoices: [...(allDemoData.demoInvoices as any[])],
  ratings: [...(allDemoData.demoRatings as any[])],
};

function response<T>(config: InternalAxiosRequestConfig, data: T, status = 200): AxiosResponse<T> {
  return {
    data,
    status,
    statusText: status === 200 ? "OK" : "Not Found",
    headers: {},
    config,
  } as AxiosResponse<T>;
}

function pathOf(config: InternalAxiosRequestConfig): string {
  let url = String(config.url || "");
  const base = API_CONFIG.BASE_URL.replace(/\/$/, "");
  if (url.startsWith(base)) url = url.slice(base.length);
  if (url.startsWith("/api")) url = url.slice(4);
  return url.split("?")[0] || "/";
}

function paramsOf(config: InternalAxiosRequestConfig): Record<string, any> {
  const fromConfig = (config.params as Record<string, any>) || {};
  const query = String(config.url || "").split("?")[1];
  const fromUrl = query ? Object.fromEntries(new URLSearchParams(query)) : {};
  return { ...fromUrl, ...fromConfig };
}

function bodyOf(config: InternalAxiosRequestConfig): any {
  const raw = config.data;
  if (!raw) return {};
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw);
    } catch {
      return {};
    }
  }
  if (typeof FormData !== "undefined" && raw instanceof FormData) {
    const out: Record<string, any> = {};
    raw.forEach((value, key) => {
      out[key] = value;
    });
    return out;
  }
  return raw;
}

function matches(value: any, term: any): boolean {
  if (term === undefined || term === null || term === "") return true;
  const needle = String(term).toLowerCase();
  return String(value ?? "").toLowerCase().includes(needle);
}

function paginate<T>(items: T[], config: InternalAxiosRequestConfig, aliases: string[] = []): Record<string, any> {
  const params = paramsOf(config);
  let list = [...items];
  const search = params.search ?? params.q ?? params.query;
  if (search) {
    list = list.filter((item: any) =>
      Object.values(item).some((value) => typeof value !== "object" && matches(value, search)),
    );
  }
  if (params.status && params.status !== "all") {
    list = list.filter((item: any) => String(item.status || "").toLowerCase() === String(params.status).toLowerCase());
  }
  if (params.role && params.role !== "all") {
    list = list.filter((item: any) => String(item.role || "").toLowerCase() === String(params.role).toLowerCase());
  }
  if (params.type && params.type !== "all") {
    list = list.filter((item: any) => String(item.type || item.bookingType || "").toLowerCase() === String(params.type).toLowerCase());
  }
  if (params.parkingId && params.parkingId !== "all") {
    list = list.filter((item: any) => String(item.parkingId || "") === String(params.parkingId));
  }
  if (params.customerPhone) {
    list = list.filter((item: any) => matches(item.customerPhone, params.customerPhone));
  }
  if (params.plateNumber) {
    list = list.filter((item: any) => matches(item.plateNumber, params.plateNumber));
  }
  if (params.bookingMethod && params.bookingMethod !== "all") {
    list = list.filter((item: any) => String(item.bookingMethod || "") === String(params.bookingMethod));
  }
  if (params.paymentMethod && params.paymentMethod !== "all") {
    list = list.filter((item: any) => String(item.paymentMethod || "") === String(params.paymentMethod));
  }
  if (params.isStaffUser !== undefined) {
    list = list.filter((item: any) => Boolean(item.isStaffUser) === Boolean(params.isStaffUser));
  }

  const page = Math.max(Number(params.page) || 1, 1);
  const limit = Math.max(Number(params.limit) || 10, 1);
  const total = list.length;
  const totalPages = Math.max(Math.ceil(total / limit), 1);
  const start = (page - 1) * limit;
  const data = list.slice(start, start + limit);

  const result: Record<string, any> = {
    success: true,
    message: "Loaded",
    data,
    total,
    page,
    limit,
    totalPages,
    previousPage: page > 1 ? page - 1 : null,
    nextPage: page < totalPages ? page + 1 : null,
  };
  aliases.forEach((alias) => {
    result[alias] = data;
  });
  return result;
}

const ok = (message = "Done") => ({ success: true, message, data: {} });
const withData = (data: any, message = "Loaded") => ({ success: true, message, data });

function findById(list: any[], id: string) {
  return list.find((item) => item.id === id || item.parkingCode === id) || list[0];
}

/**
 * Axios adapter that serves the whole BMParking dashboard from local fixtures.
 * It is installed only when demo mode is active; no network request is made.
 */
export const demoAdapter: AxiosAdapter = async (config: InternalAxiosRequestConfig) => {
  const path = pathOf(config);
  const method = (config.method || "get").toUpperCase();
  const body = bodyOf(config);
  const segments = path.split("/").filter(Boolean);

  // ---- Authentication -------------------------------------------------------
  if (path === "/auth/user/login" && method === "POST") {
    return response(config, withData({ accessToken: demoToken, refreshToken: demoRefreshToken, user: demoUser }, "Signed in to the demo"));
  }
  if (path === "/auth/user/pre-login" && method === "POST") {
    return response(config, withData({ token: demoPreLoginToken, isPasswordSet: true }, "Account found"));
  }
  if (path === "/auth/user/set-password" && method === "POST") {
    return response(config, withData({ accessToken: demoToken, refreshToken: demoRefreshToken, user: demoUser }, "Password updated"));
  }
  if (path === "/auth/user/refresh" && method === "POST") {
    return response(config, withData({ accessToken: demoToken, refreshToken: demoRefreshToken }, "Session refreshed"));
  }
  if (path === "/auth/session/touch" && method === "POST") {
    return response(config, withData({ tokenRotated: false }, "Session active"));
  }
  if (path === "/auth/logout" && method === "POST") {
    return response(config, ok("Signed out"));
  }
  if (path === "/auth/user/password/change" && method === "PATCH") {
    return response(config, ok("Password changed in the demo"));
  }
  if (path === "/auth/user/password-reset/request" && method === "POST") {
    return response(config, withData({ resetToken: demoPreLoginToken, deliveryChannel: "EMAIL" }, "Demo reset link generated"));
  }
  if (path === "/auth/user/password-reset/verify" && method === "POST") {
    return response(config, withData({ token: demoPreLoginToken }, "Code verified"));
  }
  if (path === "/auth/user/password-reset/confirm" && method === "POST") {
    return response(config, ok("Password reset in the demo"));
  }

  // ---- Profile & users ------------------------------------------------------
  if (path === "/users/profile") {
    return response(config, withData(demoUser, "Profile loaded"));
  }
  if (path === "/users/all" && method === "GET") {
    return response(config, paginate(db.users, config, ["users"]));
  }
  if (path === "/users/register" && method === "POST") {
    const created = { ...demoUser, id: `usr-${Date.now()}`, ...body, createdAt: new Date().toISOString() };
    db.users.unshift(created);
    return response(config, withData(created, "User created in the demo"));
  }
  if (segments[0] === "users" && segments.length === 2) {
    const id = segments[1];
    if (method === "GET") return response(config, withData(findById(db.users, id), "User loaded"));
    if (method === "PATCH") {
      const user = findById(db.users, id);
      Object.assign(user, body);
      return response(config, withData(user, "User updated in the demo"));
    }
  }
  if (segments[0] === "users" && segments[2] === "toggle-status") {
    const user = findById(db.users, segments[1]);
    user.status = user.status === "ACTIVE" ? "DISABLED" : "ACTIVE";
    return response(config, withData(user, "User status updated in the demo"));
  }
  if (segments[0] === "users" && segments[2] === "reset-password") {
    return response(config, ok("Password reset link generated in the demo"));
  }

  // ---- Dashboard & stats ----------------------------------------------------
  if (path === "/dashboard/stats") {
    return response(config, demoDashboardStats);
  }
  if (path === "/bookings/stats") {
    return response(config, withData(demoBookingStats, "Booking statistics"));
  }
  if (path === "/commissions/stats") {
    return response(config, withData({
      ...demoCommissionStats,
      totalEarned: demoCommissionStats.thisMonth,
      count: demoCommissionStats.bookingCount,
      totalVat: 6320,
    }, "Commission statistics"));
  }

  // ---- Parkings -------------------------------------------------------------
  if (path === "/parking/all" && method === "GET") {
    return response(config, paginate(db.parkings, config, ["parkings"]));
  }
  if (path === "/parking/create" && method === "POST") {
    const created = { ...db.parkings[0], id: `prk-${Date.now()}`, name: body.name || "New demo parking", status: "PENDING", ...body };
    db.parkings.unshift(created);
    return response(config, withData(created, "Parking created in the demo"));
  }
  if (segments[0] === "parking" && segments[1] === "public-details") {
    return response(config, findById(db.parkings, segments[2] || DEMO_PARKING_ID));
  }
  if (segments[0] === "parking" && segments[1] === "approve") {
    const parking = findById(db.parkings, segments[2]);
    parking.status = "ACTIVE";
    return response(config, withData(parking, "Parking approved in the demo"));
  }
  if (segments[0] === "parking" && segments[1] === "update") {
    const parking = findById(db.parkings, segments[2]);
    Object.assign(parking, body);
    return response(config, withData(parking, "Parking updated in the demo"));
  }
  if (segments[0] === "parking" && segments.length === 2) {
    const parking = findById(db.parkings, segments[1]);
    if (method === "GET") return response(config, withData(parking, "Parking loaded"));
    if (method === "DELETE") {
      db.parkings = db.parkings.filter((item) => item.id !== parking.id);
      return response(config, ok("Parking deleted in the demo"));
    }
  }

  // ---- Bookings -------------------------------------------------------------
  if (path === "/bookings/all" && method === "GET") {
    return response(config, paginate(db.bookings, config, ["bookings"]));
  }
  if (path === "/bookings/create" && method === "POST") {
    const created = {
      ...db.bookings[0],
      id: `bk-${Date.now()}`,
      bookingNumber: `BK-${Date.now()}`,
      referenceNo: `BP-DEMO-${Date.now()}`,
      status: "ACTIVE",
      startTime: new Date().toISOString(),
      endTime: null,
      ...body,
    };
    db.bookings.unshift(created);
    return response(config, withData({ booking: created, currency: "ETB", guestSecret: "demo-guest-secret" }, "Booking created in the demo"));
  }
  if (segments[0] === "bookings" && segments[1] === "public" && segments[2] === "active") {
    const params = paramsOf(config);
    const active = db.bookings.find(
      (item) =>
        item.status === "ACTIVE" &&
        (!params.id || item.id === params.id) &&
        (!params.parkingId || item.parkingId === params.parkingId),
    ) || db.bookings.find((item) => item.status === "ACTIVE") || null;
    return response(config, active);
  }
  if (segments[0] === "bookings" && segments[1] === "public") {
    const booking = findById(db.bookings, segments[2]);
    if (segments[3] === "checkout") {
      booking.status = "WAITING_CONFIRMATION";
      booking.endTime = new Date().toISOString();
      return response(config, { ...booking, message: "Session ended. Choose a payment method." });
    }
    if (segments[3] === "extend") {
      booking.endTime = body.newEndTime || booking.endTime;
      return response(config, { ...booking, message: "Booking extended in the demo" });
    }
    if (segments[3] === "pay") {
      booking.status = "PAID";
      booking.paymentStatus = "CAPTURED";
      return response(config, { ...booking, message: "Demo payment confirmed" });
    }
  }
  if (segments[0] === "bookings" && segments.length >= 2 && segments[1] !== "public") {
    const booking = findById(db.bookings, segments[1]);
    if (method === "GET") return response(config, withData(booking, "Booking loaded"));
    if (segments[2] === "status") {
      booking.status = body.status || booking.status;
      if (body.amount) booking.totalAmount = String(body.amount);
      return response(config, withData(booking, "Booking status updated in the demo"));
    }
    if (segments[2] === "extend") {
      booking.endTime = body.newEndTime || booking.endTime;
      return response(config, withData(booking, "Booking extended in the demo"));
    }
  }

  // ---- Customers ------------------------------------------------------------
  if (path === "/customers/all" && method === "GET") {
    return response(config, paginate(db.customers, config, ["customers"]));
  }
  if (path === "/customers/search") {
    const list = db.customers.filter((item) => matches(item.fullName, paramsOf(config).phone || paramsOf(config).q));
    return response(config, withData(list, "Customers found"));
  }
  if (path === "/customers/check-status") {
    const params = paramsOf(config);
    const customer = db.customers.find((item) =>
      matches(item.phoneNumber, params.phone) || item.vehicles?.some((v: any) => matches(v.plateNumber, params.plate)),
    );
    return response(config, customer
      ? { exists: true, fullName: customer.fullName, phoneNumber: customer.phoneNumber, vehicles: customer.vehicles }
      : { exists: false });
  }
  if (path === "/customers/create" && method === "POST") {
    const created = { ...db.customers[0], id: `cus-${Date.now()}`, ...body, createdAt: new Date().toISOString() };
    db.customers.unshift(created);
    return response(config, withData(created, "Customer registered in the demo"));
  }
  if (segments[0] === "customers" && segments.length === 2) {
    return response(config, withData(findById(db.customers, segments[1]), "Customer loaded"));
  }

  // ---- Vehicles -------------------------------------------------------------
  if (path === "/vehicles/all" && method === "GET") {
    return response(config, paginate(db.vehicles, config, ["vehicles"]));
  }
  if (path === "/vehicles/search") {
    const list = db.vehicles.filter((item) => matches(item.plateNumber, paramsOf(config).plate || paramsOf(config).q));
    return response(config, withData(list, "Vehicles found"));
  }
  if (segments[0] === "vehicles" && segments.length === 2) {
    const vehicle = findById(db.vehicles, segments[1]);
    if (method === "GET") return response(config, withData(vehicle, "Vehicle loaded"));
    if (method === "PATCH") {
      Object.assign(vehicle, body);
      return response(config, withData(vehicle, "Vehicle updated in the demo"));
    }
    if (method === "DELETE") {
      db.vehicles = db.vehicles.filter((item) => item.id !== vehicle.id);
      return response(config, ok("Vehicle deleted in the demo"));
    }
  }

  // ---- Ratings & amenities --------------------------------------------------
  if (segments[0] === "ratings" && segments[3] === "stats") {
    return response(config, withData({ parkingId: segments[2], averageRating: 4.6, totalRatings: demoRatings.length }, "Rating summary"));
  }
  if (segments[0] === "ratings" && segments[1] === "parking") {
    return response(config, paginate(db.ratings, config, ["ratings"]));
  }
  if (path === "/ratings" && method === "POST") {
    const created = { id: `rat-${Date.now()}`, ...body, createdAt: new Date().toISOString(), customer: { id: "cus-001", fullName: "Hiwot Lemma" } };
    db.ratings.unshift(created);
    return response(config, withData(created, "Rating saved in the demo"));
  }
  if (path === "/amenities") {
    return response(config, withData(demoAmenities, "Amenities loaded"));
  }

  // ---- Wallets --------------------------------------------------------------
  if (path === "/wallets/all" && method === "GET") {
    return response(config, paginate(db.wallets, config, ["wallets"]));
  }
  if (segments[0] === "wallets" && segments[1] === "parking") {
    const wallet = db.wallets.find((item) => item.parkingId === segments[2]) || db.wallets[0];
    if (segments[3] === "transactions") {
      const list = db.transactions.filter((item) => item.parkingId === segments[2] || !segments[2]);
      // Some screens treat this as an array, others as a ServiceResponse.
      const decorated: any = [...list];
      decorated.success = true;
      decorated.message = "Transactions loaded";
      decorated.data = list;
      decorated.total = list.length;
      decorated.totalPages = 1;
      return response(config, decorated);
    }
    if (segments[3] === "add-funds") {
      wallet.balance += Number(body.amount) || 0;
      db.transactions.unshift({
        id: `txn-${Date.now()}`,
        walletId: wallet.id,
        parkingId: wallet.parkingId,
        type: "CREDIT",
        amount: Number(body.amount) || 0,
        description: body.description || "Demo top-up",
        reference: `TX-${Date.now()}`,
        createdAt: new Date().toISOString(),
        status: "COMPLETED",
        balanceAfter: wallet.balance,
      });
      return response(config, withData(wallet, "Funds added in the demo"));
    }
    if (segments[3] === "prefund") {
      return response(config, withData({ paymentUrl: "/parking-payment-complete?demo=1", reference: `DEMO-${Date.now()}` }, "Demo payment started"));
    }
    const decoratedWallet: any = { ...wallet, success: true, message: "Wallet loaded", data: wallet };
    return response(config, decoratedWallet);
  }

  // ---- Commissions ----------------------------------------------------------
  if (path === "/system-config/commissions" && method === "GET") {
    return response(config, paginate(db.commissions, config));
  }
  if (path === "/system-config/commissions" && method === "POST") {
    const created = { ...db.commissions[0], id: `cmc-${Date.now()}`, ...body, createdAt: new Date().toISOString() };
    db.commissions.unshift(created);
    return response(config, withData(created, "Commission created in the demo"));
  }
  if (segments[0] === "system-config" && segments[1] === "commissions") {
    const commission = findById(db.commissions, segments[2]);
    if (method === "GET") return response(config, withData(commission, "Commission loaded"));
    if (method === "PATCH") {
      Object.assign(commission, body);
      return response(config, withData(commission, "Commission updated in the demo"));
    }
    if (method === "DELETE") {
      db.commissions = db.commissions.filter((item) => item.id !== commission.id);
      return response(config, ok("Commission deleted in the demo"));
    }
  }
  if (path === "/commissions/bookings") {
    return response(config, paginate(demoBookingCommissions, config, ["bookings"]));
  }

  // ---- Invoice / payment credentials ---------------------------------------
  if (segments[0] === "system-config" && segments[1] === "invoice-credentials") {
    return response(config, demoInvoiceCredentials);
  }
  if (segments[0] === "system-config" && segments[1] === "telebirr-credentials") {
    return response(config, demoTelebirrCredentials);
  }
  if (segments[0] === "invoice" && segments[1] === "history") {
    const list = db.invoices.filter((item) => item.parkingId === segments[2] || !segments[2]);
    return response(config, paginate(list, config, ["invoices"]));
  }
  if (segments[0] === "invoice" && segments[1] === "receipts") {
    return response(config, paginate(demoReceipts, config, ["receipts"]));
  }
  if (segments[0] === "invoice" && segments[1] === "withholding") {
    return response(config, withData(demoWithholdingReceipts[0], "Withholding receipt generated in the demo"));
  }
  if (segments[0] === "invoice" && segments[1] === "register") {
    const created = { ...db.invoices[0], id: `inv-${Date.now()}`, invoiceNumber: `INV-DEMO-${Date.now()}`, ...body, status: "REGISTERED" };
    db.invoices.unshift(created);
    return response(config, withData(created, "Invoice registered in the demo"));
  }
  if (segments[0] === "invoice" && segments[1] === "verify") {
    const invoice = findById(db.invoices, segments[2]);
    invoice.status = "VERIFIED";
    return response(config, withData(invoice, "Invoice verified in the demo"));
  }
  if (segments[0] === "invoice" && segments[1] === "cancel") {
    const invoice = findById(db.invoices, segments[2]);
    invoice.status = "CANCELLED";
    return response(config, withData(invoice, "Invoice cancelled in the demo"));
  }
  if (segments[0] === "invoice" && segments[1] === "receipt") {
    return response(config, withData(demoReceipts[0], "Receipt generated in the demo"));
  }
  if (segments[0] === "invoice" && segments.length === 2) {
    return response(config, findById(db.invoices, segments[1]));
  }
  if (path === "/payments/create/order") {
    // portalService casts response.data directly to a URL string.
    return response(config, "/parking-payment-complete?demo=1");
  }

  // Unknown demo endpoints resolve to an empty, successful payload so a screen
  // never hard-fails while browsing the portfolio.
  return response(config, withData([], "Demo data"));
};
