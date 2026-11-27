import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { DEMO_MODE } from "@/lib/demo/demo-mode";

const sections = [
  {
    title: "Overview",
    items: [
      ["/dashboard", "Dashboard", "KPIs, trends, revenue and payment split"],
      ["/dashboard/bookings", "Bookings", "Filterable booking log with status changes"],
      ["/dashboard/bookings/create", "Create booking", "New booking form"],
      ["/dashboard/customers", "Customers", "Customer directory and search"],
      ["/dashboard/vehicles", "Vehicles", "Registered vehicles and plate search"],
    ],
  },
  {
    title: "Operations",
    items: [
      ["/dashboard/parkings", "Parkings", "All parking spaces and approval states"],
      ["/dashboard/parkings/prk-001", "Parking detail", "Single parking overview, ratings and wallet"],
      ["/dashboard/parkings/create", "Create parking", "Parking onboarding form"],
      ["/dashboard/parking-users", "Parking users", "Owners and attendants"],
      ["/dashboard/users", "Users", "Platform users and status controls"],
      ["/dashboard/wallets", "Wallets", "Balances and top-up transactions"],
      ["/dashboard/commissions", "Commissions", "Commission report and statistics"],
    ],
  },
  {
    title: "Finance & configuration",
    items: [
      ["/dashboard/invoices", "Invoices", "Invoice register and status actions"],
      ["/dashboard/invoices/upload", "Upload invoices", "Bulk document upload screen"],
      ["/dashboard/invoices/receipt", "Receipts", "Generated receipts"],
      ["/dashboard/invoices/withholding", "Withholding", "Withholding tax receipts"],
      ["/dashboard/configurations", "Commission config", "Commission rule management"],
      ["/dashboard/invoice-credentials", "Invoice credentials", "MoR integration settings"],
      ["/dashboard/telebirr-config", "Telebirr config", "Payment integration settings"],
      ["/dashboard/settings", "Settings", "Profile and password settings"],
    ],
  },
  {
    title: "Detail & edit screens",
    items: [
      ["/dashboard/bookings/bk-1001", "Booking detail", "Single booking timeline and invoice"],
      ["/dashboard/customers/cus-001", "Customer detail", "Customer profile and vehicles"],
      ["/dashboard/vehicles/veh-001", "Vehicle detail", "Vehicle registration details"],
      ["/dashboard/parkings/prk-001/edit", "Edit parking", "Parking onboarding form, prefilled"],
      ["/dashboard/parking-users/usr-004", "Parking user detail", "Owner/attendant profile"],
      ["/dashboard/parking-users/usr-004/edit", "Edit parking user", "User assignment form"],
      ["/dashboard/users/demo-user-001", "User detail", "Platform user profile"],
      ["/dashboard/users/demo-user-001/edit", "Edit user", "Platform user form"],
      ["/dashboard/users/create", "Create user", "New platform user form"],
      ["/dashboard/parking-users/create", "Create parking user", "New owner/attendant form"],
      ["/dashboard/configurations/new", "New commission rule", "Commission config form"],
      ["/dashboard/configurations/cmc-001", "Commission detail", "Single commission rule"],
      ["/dashboard/configurations/cmc-001/edit", "Edit commission", "Commission config form, prefilled"],
      ["/dashboard/invoices/inv-001", "Invoice detail", "Verify/cancel/receipt actions"],
      ["/dashboard/forgot-password", "Dashboard password recovery", "In-dashboard recovery screen"],
    ],
  },
  {
    title: "Guest experience",
    items: [
      ["/portal?parkingId=prk-001", "Guest portal", "Public parking search and booking flow"],
      ["/prefund", "Prefund helper", "Wallet top-up screen"],
      ["/parking-payment-complete", "Payment complete", "Payment confirmation screen"],
      ["/forgot-password", "Password recovery", "Public recovery flow"],
    ],
  },
] as const;

export default function DemoGuidePage() {
  if (!DEMO_MODE) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-20">
        <p className="text-muted-foreground">This screen index is only available in demo mode.</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background px-4 py-10 md:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Back to sign in
          </Link>
          <h1 className="mt-4 text-3xl font-bold tracking-tight">BM Parking — screen index</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Every screen in the portfolio demo. Deep links sign you in automatically with a
            sample super-admin account. All records are fictional and reset on refresh.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {sections.map((section) => (
            <section key={section.title} className="rounded-xl border bg-card p-5">
              <h2 className="mb-3 text-lg font-semibold">{section.title}</h2>
              <ul className="space-y-1">
                {section.items.map(([href, label, description]) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="group flex items-center justify-between gap-3 rounded-lg px-3 py-2 hover:bg-muted/60"
                    >
                      <span>
                        <span className="block text-sm font-medium">{label}</span>
                        <span className="block text-xs text-muted-foreground">{description}</span>
                      </span>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
