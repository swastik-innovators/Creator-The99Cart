import { Search, Eye, MessageSquare, CheckCircle, Clock, AlertTriangle } from "lucide-react";

const TICKETS = [
  { id: "TIC-2201", subject: "Cannot download purchased file", customer: "alex@example.com", priority: "High", date: "10 mins ago", status: "Open", messages: 3 },
  { id: "TIC-2200", subject: "How do I get an invoice?", customer: "john.d@gmail.com", priority: "Low", date: "2 hours ago", status: "Open", messages: 1 },
  { id: "TIC-2199", subject: "Refund request for Fintech UI Kit", customer: "sarah.m@studio.co", priority: "Medium", date: "1 day ago", status: "Resolved", messages: 5 },
  { id: "TIC-2198", subject: "License upgrade question", customer: "mike@yahoo.com", priority: "Medium", date: "2 days ago", status: "Resolved", messages: 4 },
  { id: "TIC-2197", subject: "Bug in Admin Template sidebar", customer: "emily.w@design.net", priority: "High", date: "3 days ago", status: "Closed", messages: 8 },
];

export default function SellerSupport() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div><h1 className="text-3xl font-extrabold text-foreground mb-1">Support tickets</h1><p className="text-muted text-sm">Respond to customer inquiries and issues.</p></div>
      </div>

      <div className="bg-background border border-border rounded-2xl p-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input type="text" placeholder="Search tickets..." className="w-full pl-9 pr-4 py-2 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm" />
        </div>
      </div>

      <div className="bg-background border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead><tr className="bg-light-bg border-b border-border text-xs uppercase tracking-wider text-muted">
              <th className="p-4 font-bold">Ticket ID</th><th className="p-4 font-bold">Subject</th><th className="p-4 font-bold">Customer</th><th className="p-4 font-bold">Priority</th><th className="p-4 font-bold">Last Update</th><th className="p-4 font-bold">Status</th><th className="p-4 font-bold text-center">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-border">
              {TICKETS.map((t, i) => (
                <tr key={i} className="hover:bg-light-bg/50 transition-colors">
                  <td className="p-4 text-sm font-bold text-primary">{t.id}</td>
                  <td className="p-4"><div className="flex items-center gap-2"><span className="text-sm font-bold text-foreground">{t.subject}</span><span className="text-[10px] text-muted bg-light-bg border border-border px-1.5 py-0.5 rounded font-bold shrink-0">{t.messages} msgs</span></div></td>
                  <td className="p-4 text-sm text-muted">{t.customer}</td>
                  <td className="p-4">
                    {t.priority === "High" && <span className="px-2.5 py-1 rounded-md bg-error/10 text-error text-xs font-bold">High</span>}
                    {t.priority === "Medium" && <span className="px-2.5 py-1 rounded-md bg-warning/10 text-warning text-xs font-bold">Medium</span>}
                    {t.priority === "Low" && <span className="px-2.5 py-1 rounded-md bg-muted/10 text-muted text-xs font-bold">Low</span>}
                  </td>
                  <td className="p-4 text-sm text-muted whitespace-nowrap">{t.date}</td>
                  <td className="p-4">
                    {t.status === "Open" && <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-warning/10 text-warning text-xs font-bold"><Clock className="w-3 h-3" /> Open</span>}
                    {t.status === "Resolved" && <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-success/10 text-success text-xs font-bold"><CheckCircle className="w-3 h-3" /> Resolved</span>}
                    {t.status === "Closed" && <span className="px-2.5 py-1 rounded-md bg-muted/10 text-muted text-xs font-bold">Closed</span>}
                  </td>
                  <td className="p-4 text-center"><div className="flex items-center justify-center gap-1.5"><button className="p-1.5 text-muted hover:text-primary rounded-md border border-border"><Eye className="w-4 h-4" /></button><button className="p-1.5 text-muted hover:text-foreground rounded-md border border-border"><MessageSquare className="w-4 h-4" /></button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
