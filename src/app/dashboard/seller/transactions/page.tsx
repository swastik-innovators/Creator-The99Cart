import { Download, Search, Eye } from "lucide-react";

const TRANSACTIONS = [
  { id: "TXN-440291", customer: "Alex Johnson", product: "Able Pro Admin Template", amount: 49, commission: 7.35, net: 41.65, date: "Oct 24, 2023", status: "Completed" },
  { id: "TXN-440292", customer: "John Doe", product: "Premium Icon Set", amount: 24, commission: 3.60, net: 20.40, date: "Oct 24, 2023", status: "Completed" },
  { id: "TXN-440293", customer: "Sarah Smith", product: "SaaS Starter Kit", amount: 79, commission: 11.85, net: 67.15, date: "Oct 23, 2023", status: "Completed" },
  { id: "TXN-440294", customer: "Mike Dev", product: "E-Commerce Dashboard", amount: 39, commission: 5.85, net: -39.00, date: "Oct 23, 2023", status: "Refunded" },
  { id: "TXN-440295", customer: "Emily Watson", product: "AI Prompt Library", amount: 19, commission: 2.85, net: 16.15, date: "Oct 22, 2023", status: "Completed" },
  { id: "TXN-440296", customer: "David Kim", product: "Able Pro Admin Template", amount: 49, commission: 7.35, net: 41.65, date: "Oct 21, 2023", status: "Completed" },
  { id: "TXN-440297", customer: "Lisa Chen", product: "Premium Icon Set", amount: 24, commission: 3.60, net: 20.40, date: "Oct 20, 2023", status: "Pending" },
];

export default function SellerTransactions() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div><h1 className="text-3xl font-extrabold text-foreground mb-1">Transactions</h1><p className="text-muted text-sm">Detailed log of all your earnings and deductions.</p></div>
        <button className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border bg-background text-sm font-bold hover:bg-light-bg transition-colors"><Download className="w-4 h-4" /> Export</button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-background border border-border rounded-2xl p-5"><h3 className="text-muted font-bold text-xs mb-1">Total Earnings</h3><p className="text-2xl font-extrabold text-foreground">$24,580</p></div>
        <div className="bg-background border border-border rounded-2xl p-5"><h3 className="text-muted font-bold text-xs mb-1">Pending</h3><p className="text-2xl font-extrabold text-warning">$460</p></div>
        <div className="bg-background border border-border rounded-2xl p-5"><h3 className="text-muted font-bold text-xs mb-1">Paid Out</h3><p className="text-2xl font-extrabold text-success">$19,920</p></div>
        <div className="bg-background border border-border rounded-2xl p-5"><h3 className="text-muted font-bold text-xs mb-1">Refunds</h3><p className="text-2xl font-extrabold text-error">-$390</p></div>
      </div>

      <div className="bg-background border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead><tr className="bg-light-bg border-b border-border text-xs uppercase tracking-wider text-muted">
              <th className="p-4 font-bold">Transaction ID</th><th className="p-4 font-bold">Customer</th><th className="p-4 font-bold">Product</th><th className="p-4 font-bold">Amount</th><th className="p-4 font-bold">Commission</th><th className="p-4 font-bold">Net Earning</th><th className="p-4 font-bold">Date</th><th className="p-4 font-bold">Status</th>
            </tr></thead>
            <tbody className="divide-y divide-border">
              {TRANSACTIONS.map((t, i) => (
                <tr key={i} className="hover:bg-light-bg/50 transition-colors">
                  <td className="p-4 text-sm font-bold text-primary">{t.id}</td>
                  <td className="p-4 text-sm font-medium">{t.customer}</td>
                  <td className="p-4 text-sm text-muted">{t.product}</td>
                  <td className="p-4 text-sm font-bold">${t.amount.toFixed(2)}</td>
                  <td className="p-4 text-sm text-error font-medium">-${t.commission.toFixed(2)}</td>
                  <td className="p-4 text-sm font-bold text-success">${t.net > 0 ? '+' : ''}${t.net.toFixed(2)}</td>
                  <td className="p-4 text-sm text-muted whitespace-nowrap">{t.date}</td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${t.status === "Completed" ? "bg-success/10 text-success" : t.status === "Pending" ? "bg-warning/10 text-warning" : "bg-error/10 text-error"}`}>{t.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
