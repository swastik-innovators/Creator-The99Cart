import { Search, Eye, Mail, MoreVertical } from "lucide-react";

const CUSTOMERS = [
  { name: "Alex Johnson", email: "alex@example.com", purchases: 12, spent: 450, joined: "Jan 14, 2023", status: "Active", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=100&auto=format&fit=crop" },
  { name: "Sarah Smith", email: "sarah.m@studio.co", purchases: 34, spent: 1290, joined: "Mar 05, 2022", status: "Active", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100&auto=format&fit=crop" },
  { name: "John Doe", email: "john.d@gmail.com", purchases: 1, spent: 24, joined: "Oct 12, 2023", status: "Active", avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=100&auto=format&fit=crop" },
  { name: "Emily Watson", email: "emily.w@design.net", purchases: 8, spent: 320, joined: "Jun 22, 2023", status: "Active", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=100&auto=format&fit=crop" },
  { name: "David Kim", email: "david.k@tech.io", purchases: 5, spent: 195, joined: "Aug 14, 2023", status: "Active", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=100&auto=format&fit=crop" },
  { name: "Lisa Chen", email: "lisa.c@agency.com", purchases: 22, spent: 880, joined: "Feb 02, 2023", status: "Returning", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=100&auto=format&fit=crop" },
];

export default function SellerCustomers() {
  return (
    <div className="space-y-6">
      <div><h1 className="text-3xl font-extrabold text-foreground mb-1">Customers</h1><p className="text-muted text-sm">People who have purchased your products.</p></div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-background border border-border rounded-2xl p-5"><h3 className="text-muted font-bold text-xs mb-1">Total Customers</h3><p className="text-2xl font-extrabold text-foreground">2,840</p></div>
        <div className="bg-background border border-border rounded-2xl p-5"><h3 className="text-muted font-bold text-xs mb-1">Returning</h3><p className="text-2xl font-extrabold text-success">640</p></div>
        <div className="bg-background border border-border rounded-2xl p-5"><h3 className="text-muted font-bold text-xs mb-1">New This Month</h3><p className="text-2xl font-extrabold text-primary">124</p></div>
        <div className="bg-background border border-border rounded-2xl p-5"><h3 className="text-muted font-bold text-xs mb-1">Active (30d)</h3><p className="text-2xl font-extrabold text-secondary">1,420</p></div>
      </div>

      <div className="bg-background border border-border rounded-2xl p-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input type="text" placeholder="Search customers..." className="w-full pl-9 pr-4 py-2 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm" />
        </div>
      </div>

      <div className="bg-background border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead><tr className="bg-light-bg border-b border-border text-xs uppercase tracking-wider text-muted">
              <th className="p-4 font-bold">Customer</th><th className="p-4 font-bold">Purchases</th><th className="p-4 font-bold">Total Spent</th><th className="p-4 font-bold">Joined</th><th className="p-4 font-bold">Status</th><th className="p-4 font-bold text-center">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-border">
              {CUSTOMERS.map((c, i) => (
                <tr key={i} className="hover:bg-light-bg/50 transition-colors">
                  <td className="p-4"><div className="flex items-center gap-3"><img src={c.avatar} alt="" className="w-10 h-10 rounded-full object-cover border border-border shrink-0" /><div><p className="text-sm font-bold text-foreground">{c.name}</p><p className="text-xs text-muted">{c.email}</p></div></div></td>
                  <td className="p-4 text-sm font-bold">{c.purchases}</td>
                  <td className="p-4 text-sm font-bold text-success">${c.spent.toLocaleString()}</td>
                  <td className="p-4 text-sm text-muted">{c.joined}</td>
                  <td className="p-4"><span className={`px-2.5 py-1 rounded-md text-xs font-bold ${c.status === "Returning" ? "bg-primary/10 text-primary" : "bg-success/10 text-success"}`}>{c.status}</span></td>
                  <td className="p-4 text-center"><div className="flex items-center justify-center gap-1.5"><button className="p-1.5 text-muted hover:text-primary rounded-md border border-border"><Eye className="w-4 h-4" /></button><button className="p-1.5 text-muted hover:text-foreground rounded-md border border-border"><Mail className="w-4 h-4" /></button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
