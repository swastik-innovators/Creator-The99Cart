import { ShoppingBag, Star, DollarSign, Download, Bell, CheckCircle } from "lucide-react";

const NOTIFICATIONS = [
  { type: "sale", icon: ShoppingBag, color: "text-success", bg: "bg-success/10", title: "New sale: Able Pro Admin Template", desc: "alex@example.com purchased for $49.00", time: "2 minutes ago", read: false },
  { type: "sale", icon: ShoppingBag, color: "text-success", bg: "bg-success/10", title: "New sale: Premium Icon Set", desc: "john.d@gmail.com purchased for $24.00", time: "18 minutes ago", read: false },
  { type: "review", icon: Star, color: "text-primary", bg: "bg-primary/10", title: "New 5-star review on SaaS Starter Kit", desc: "'Incredible quality, saved me weeks of work'", time: "1 hour ago", read: false },
  { type: "withdrawal", icon: DollarSign, color: "text-success", bg: "bg-success/10", title: "Withdrawal approved", desc: "$1,850.00 has been sent to your PayPal account.", time: "3 hours ago", read: true },
  { type: "download", icon: Download, color: "text-secondary", bg: "bg-secondary/10", title: "Product downloaded", desc: "E-Commerce Dashboard was downloaded by sarah.m@studio.co", time: "5 hours ago", read: true },
  { type: "system", icon: Bell, color: "text-warning", bg: "bg-warning/10", title: "Product review required", desc: "Your newly uploaded 'Fintech App UI Kit' is pending admin review.", time: "6 hours ago", read: true },
  { type: "sale", icon: ShoppingBag, color: "text-success", bg: "bg-success/10", title: "New sale: AI Prompt Library", desc: "emily.w@design.net purchased for $19.00", time: "Yesterday", read: true },
  { type: "system", icon: CheckCircle, color: "text-success", bg: "bg-success/10", title: "Product approved", desc: "Your product 'Next.js Blog Template' has been approved and is now live.", time: "2 days ago", read: true },
];

export default function SellerNotifications() {
  const unread = NOTIFICATIONS.filter(n => !n.read).length;
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div><h1 className="text-3xl font-extrabold text-foreground mb-1">Notifications</h1><p className="text-muted text-sm">You have {unread} unread notifications.</p></div>
        <button className="text-sm font-bold text-primary hover:underline">Mark all as read</button>
      </div>

      <div className="bg-background border border-border rounded-2xl overflow-hidden">
        {NOTIFICATIONS.map((n, i) => (
          <div key={i} className={`flex items-start gap-4 p-5 border-b border-border last:border-0 transition-colors cursor-pointer ${!n.read ? 'bg-primary/[0.02]' : 'hover:bg-light-bg'}`}>
            <div className={`w-10 h-10 rounded-xl ${n.bg} ${n.color} flex items-center justify-center shrink-0 mt-0.5`}>
              <n.icon className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <p className={`text-sm font-bold ${!n.read ? 'text-foreground' : 'text-foreground/80'}`}>{n.title}</p>
                {!n.read && <div className="w-2 h-2 rounded-full bg-primary shrink-0 mt-2"></div>}
              </div>
              <p className="text-sm text-muted mt-0.5 truncate">{n.desc}</p>
              <p className="text-xs font-bold text-muted/60 mt-1">{n.time}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
