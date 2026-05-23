import { DollarSign, CheckCircle, Clock, XCircle, Plus, Eye } from "lucide-react";

const WITHDRAWALS = [
  { id: "WTH-1042", amount: 4200, method: "PayPal", bank: "phoenix@paypal.me", date: "Oct 24, 2023", status: "Pending" },
  { id: "WTH-1041", amount: 1850, method: "Bank Transfer", bank: "****4829 (Chase)", date: "Oct 18, 2023", status: "Completed" },
  { id: "WTH-1040", amount: 2400, method: "PayPal", bank: "phoenix@paypal.me", date: "Oct 02, 2023", status: "Completed" },
  { id: "WTH-1039", amount: 3600, method: "Bank Transfer", bank: "****4829 (Chase)", date: "Sep 15, 2023", status: "Completed" },
  { id: "WTH-1038", amount: 500, method: "UPI", bank: "phoenix@upi", date: "Sep 01, 2023", status: "Rejected" },
  { id: "WTH-1037", amount: 2200, method: "PayPal", bank: "phoenix@paypal.me", date: "Aug 18, 2023", status: "Completed" },
];

export default function SellerWithdrawals() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div><h1 className="text-3xl font-extrabold text-foreground mb-1">Withdrawals</h1><p className="text-muted text-sm">Request and track your payouts.</p></div>
        <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90 transition-colors"><Plus className="w-4 h-4" /> Request withdrawal</button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-background border border-border rounded-2xl p-5"><div className="flex items-center gap-2 mb-2"><DollarSign className="w-5 h-5 text-success" /></div><h3 className="text-muted font-bold text-xs mb-1">Available Balance</h3><p className="text-2xl font-extrabold text-foreground">$4,660</p></div>
        <div className="bg-background border border-border rounded-2xl p-5"><div className="flex items-center gap-2 mb-2"><Clock className="w-5 h-5 text-warning" /></div><h3 className="text-muted font-bold text-xs mb-1">Pending</h3><p className="text-2xl font-extrabold text-warning">$4,200</p></div>
        <div className="bg-background border border-border rounded-2xl p-5"><div className="flex items-center gap-2 mb-2"><CheckCircle className="w-5 h-5 text-success" /></div><h3 className="text-muted font-bold text-xs mb-1">Total Paid</h3><p className="text-2xl font-extrabold text-success">$10,050</p></div>
        <div className="bg-background border border-border rounded-2xl p-5"><div className="flex items-center gap-2 mb-2"><XCircle className="w-5 h-5 text-error" /></div><h3 className="text-muted font-bold text-xs mb-1">Rejected</h3><p className="text-2xl font-extrabold text-error">$500</p></div>
      </div>

      <div className="bg-background border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead><tr className="bg-light-bg border-b border-border text-xs uppercase tracking-wider text-muted">
              <th className="p-4 font-bold">Request ID</th><th className="p-4 font-bold">Amount</th><th className="p-4 font-bold">Method</th><th className="p-4 font-bold">Account</th><th className="p-4 font-bold">Date</th><th className="p-4 font-bold">Status</th><th className="p-4 font-bold text-center">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-border">
              {WITHDRAWALS.map((w, i) => (
                <tr key={i} className="hover:bg-light-bg/50 transition-colors">
                  <td className="p-4 text-sm font-bold text-primary">{w.id}</td>
                  <td className="p-4 text-sm font-extrabold">${w.amount.toLocaleString()}</td>
                  <td className="p-4 text-sm font-medium">{w.method}</td>
                  <td className="p-4 text-sm text-muted">{w.bank}</td>
                  <td className="p-4 text-sm text-muted whitespace-nowrap">{w.date}</td>
                  <td className="p-4">
                    {w.status === "Completed" && <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-success/10 text-success text-xs font-bold"><CheckCircle className="w-3 h-3" /> Completed</span>}
                    {w.status === "Pending" && <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-warning/10 text-warning text-xs font-bold"><Clock className="w-3 h-3" /> Pending</span>}
                    {w.status === "Rejected" && <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-error/10 text-error text-xs font-bold"><XCircle className="w-3 h-3" /> Rejected</span>}
                  </td>
                  <td className="p-4 text-center"><button className="p-1.5 text-muted hover:text-primary rounded-md border border-border"><Eye className="w-4 h-4" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
