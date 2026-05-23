import { Plus, Edit, Trash2, CheckCircle, Clock, XCircle } from "lucide-react";

const COUPONS = [
  { code: "PHOENIX20", discount: "20% Off", type: "Percentage", usage: 142, limit: 500, expiry: "Dec 31, 2023", status: "Active" },
  { code: "NEWYEAR10", discount: "10% Off", type: "Percentage", usage: 0, limit: 200, expiry: "Jan 31, 2024", status: "Scheduled" },
  { code: "BUNDLE50", discount: "$50 Off", type: "Fixed", usage: 45, limit: 50, expiry: "Nov 15, 2023", status: "Active" },
  { code: "SUMMER2023", discount: "30% Off", type: "Percentage", usage: 200, limit: 200, expiry: "Aug 31, 2023", status: "Expired" },
  { code: "FIRST5", discount: "$5 Off", type: "Fixed", usage: 1024, limit: -1, expiry: "Never", status: "Active" },
];

export default function SellerCoupons() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div><h1 className="text-3xl font-extrabold text-foreground mb-1">Coupons</h1><p className="text-muted text-sm">Create and manage discount codes for your products.</p></div>
        <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90 transition-colors"><Plus className="w-4 h-4" /> Create coupon</button>
      </div>

      <div className="bg-background border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead><tr className="bg-light-bg border-b border-border text-xs uppercase tracking-wider text-muted">
              <th className="p-4 font-bold">Code</th><th className="p-4 font-bold">Discount</th><th className="p-4 font-bold">Type</th><th className="p-4 font-bold">Usage</th><th className="p-4 font-bold">Expiry</th><th className="p-4 font-bold">Status</th><th className="p-4 font-bold text-center">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-border">
              {COUPONS.map((c, i) => (
                <tr key={i} className="hover:bg-light-bg/50 transition-colors">
                  <td className="p-4 text-sm font-bold text-primary font-mono">{c.code}</td>
                  <td className="p-4 text-sm font-bold">{c.discount}</td>
                  <td className="p-4 text-sm text-muted">{c.type}</td>
                  <td className="p-4 text-sm font-medium">{c.usage}{c.limit > 0 ? ` / ${c.limit}` : ' / ∞'}</td>
                  <td className="p-4 text-sm text-muted whitespace-nowrap">{c.expiry}</td>
                  <td className="p-4">
                    {c.status === "Active" && <span className="px-2.5 py-1 rounded-md bg-success/10 text-success text-xs font-bold">Active</span>}
                    {c.status === "Scheduled" && <span className="px-2.5 py-1 rounded-md bg-primary/10 text-primary text-xs font-bold">Scheduled</span>}
                    {c.status === "Expired" && <span className="px-2.5 py-1 rounded-md bg-muted/10 text-muted text-xs font-bold">Expired</span>}
                  </td>
                  <td className="p-4 text-center"><div className="flex items-center justify-center gap-1.5"><button className="p-1.5 text-muted hover:text-foreground rounded-md border border-border"><Edit className="w-4 h-4" /></button><button className="p-1.5 text-muted hover:text-error rounded-md border border-border"><Trash2 className="w-4 h-4" /></button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
