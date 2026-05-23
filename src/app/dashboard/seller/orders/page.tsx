import { Download, Search, Eye, CheckCircle, Clock, RefreshCcw, XCircle } from "lucide-react";

const ORDERS = [
  { id: "ORD-94821", customer: "Alex Johnson", email: "alex@example.com", product: "Able Pro Admin Template", amount: 49, method: "Stripe", date: "Oct 24, 2023", status: "Completed" },
  { id: "ORD-94822", customer: "John Doe", email: "john.d@gmail.com", product: "Premium Icon Set", amount: 24, method: "PayPal", date: "Oct 24, 2023", status: "Completed" },
  { id: "ORD-94823", customer: "Sarah Smith", email: "sarah.m@studio.co", product: "SaaS Starter Kit", amount: 79, method: "Stripe", date: "Oct 23, 2023", status: "Completed" },
  { id: "ORD-94824", customer: "Mike Dev", email: "mike@yahoo.com", product: "E-Commerce Dashboard", amount: 39, method: "Razorpay", date: "Oct 23, 2023", status: "Refunded" },
  { id: "ORD-94825", customer: "Emily Watson", email: "emily.w@design.net", product: "AI Prompt Library", amount: 19, method: "Stripe", date: "Oct 22, 2023", status: "Pending" },
  { id: "ORD-94826", customer: "David Kim", email: "david.k@tech.io", product: "Able Pro Admin Template", amount: 49, method: "PayPal", date: "Oct 21, 2023", status: "Completed" },
  { id: "ORD-94827", customer: "Lisa Chen", email: "lisa.c@agency.com", product: "Premium Icon Set", amount: 24, method: "Stripe", date: "Oct 20, 2023", status: "Completed" },
];

export default function SellerOrders() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground mb-1">Orders</h1>
          <p className="text-muted text-sm">Track purchases of your products by customers.</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border bg-background text-sm font-bold hover:bg-light-bg transition-colors">
          <Download className="w-4 h-4" /> Export orders
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-background border border-border rounded-2xl p-5">
          <h3 className="text-muted font-bold text-xs mb-1">Total Orders</h3>
          <p className="text-2xl font-extrabold text-foreground">1,840</p>
        </div>
        <div className="bg-background border border-border rounded-2xl p-5">
          <h3 className="text-muted font-bold text-xs mb-1">Completed</h3>
          <p className="text-2xl font-extrabold text-success">1,792</p>
        </div>
        <div className="bg-background border border-border rounded-2xl p-5">
          <h3 className="text-muted font-bold text-xs mb-1">Pending</h3>
          <p className="text-2xl font-extrabold text-warning">6</p>
        </div>
        <div className="bg-background border border-border rounded-2xl p-5">
          <h3 className="text-muted font-bold text-xs mb-1">Refunded</h3>
          <p className="text-2xl font-extrabold text-error">42</p>
        </div>
      </div>

      {/* Filter */}
      <div className="bg-background border border-border rounded-2xl p-4 flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input type="text" placeholder="Search by order ID or customer..." className="w-full pl-9 pr-4 py-2 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm" />
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <select className="px-3 py-2 rounded-xl border border-border bg-light-bg text-sm font-medium focus:outline-none min-w-max"><option>All statuses</option><option>Completed</option><option>Pending</option><option>Refunded</option></select>
          <select className="px-3 py-2 rounded-xl border border-border bg-light-bg text-sm font-medium focus:outline-none min-w-max"><option>Newest first</option><option>Oldest first</option><option>Highest amount</option></select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-background border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead><tr className="bg-light-bg border-b border-border text-xs uppercase tracking-wider text-muted">
              <th className="p-4 font-bold">Order ID</th><th className="p-4 font-bold">Customer</th><th className="p-4 font-bold">Product</th><th className="p-4 font-bold">Amount</th><th className="p-4 font-bold">Payment</th><th className="p-4 font-bold">Date</th><th className="p-4 font-bold">Status</th><th className="p-4 font-bold text-center">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-border">
              {ORDERS.map((o, i) => (
                <tr key={i} className="hover:bg-light-bg/50 transition-colors">
                  <td className="p-4 text-sm font-bold text-primary">{o.id}</td>
                  <td className="p-4"><div><p className="text-sm font-bold text-foreground">{o.customer}</p><p className="text-xs text-muted">{o.email}</p></div></td>
                  <td className="p-4 text-sm font-medium">{o.product}</td>
                  <td className="p-4 text-sm font-bold">${o.amount.toFixed(2)}</td>
                  <td className="p-4 text-sm text-muted">{o.method}</td>
                  <td className="p-4 text-sm text-muted whitespace-nowrap">{o.date}</td>
                  <td className="p-4">
                    {o.status === "Completed" && <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-success/10 text-success text-xs font-bold"><CheckCircle className="w-3 h-3" /> Completed</span>}
                    {o.status === "Pending" && <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-warning/10 text-warning text-xs font-bold"><Clock className="w-3 h-3" /> Pending</span>}
                    {o.status === "Refunded" && <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-error/10 text-error text-xs font-bold"><RefreshCcw className="w-3 h-3" /> Refunded</span>}
                  </td>
                  <td className="p-4 text-center"><button className="p-1.5 text-muted hover:text-primary rounded-md border border-border"><Eye className="w-4 h-4" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-4 border-t border-border flex items-center justify-between">
          <span className="text-sm text-muted">Showing 1 to 7 of 1,840 orders</span>
          <div className="flex gap-1">
            <button className="px-3 py-1.5 rounded-lg border border-border text-sm font-bold text-muted" disabled>Prev</button>
            <button className="px-3 py-1.5 rounded-lg bg-primary text-white text-sm font-bold">1</button>
            <button className="px-3 py-1.5 rounded-lg border border-border text-sm font-bold hover:bg-light-bg">2</button>
            <button className="px-3 py-1.5 rounded-lg border border-border text-sm font-bold hover:bg-light-bg">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
}
