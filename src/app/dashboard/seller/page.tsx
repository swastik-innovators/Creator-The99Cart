"use client";

import { useState, useEffect } from "react";
import { 
  DollarSign, TrendingUp, Package, ShoppingBag, Download, Star,
  ArrowUpRight, ArrowDownRight, RefreshCcw, Upload, Tag, PieChart, 
  CheckCircle2, XCircle, ArrowRight, ShieldCheck, Lock, Store
} from "lucide-react";
import Link from "next/link";

interface ChecklistItem {
  id: number;
  label: string;
  desc: string;
  completed: boolean;
  link: string;
}

export default function SellerDashboardOverview() {
  const [checklist, setChecklist] = useState<ChecklistItem[]>([
    { id: 1, label: "Complete profile details", desc: "Add bio, photo, and details to your profile.", completed: false, link: "/dashboard/seller/profile" },
    { id: 2, label: "Add first product", desc: "Upload digital assets or product files to get started.", completed: false, link: "/dashboard/seller/products/new" },
    { id: 3, label: "Upload store banner", desc: "Personalize your public shop storefront banner.", completed: false, link: "/dashboard/seller/store-settings" },
    { id: 4, label: "Add payment details", desc: "Link Stripe or PayPal to receive payout checks.", completed: false, link: "/dashboard/seller/store-settings" },
    { id: 5, label: "Publish first product", desc: "Move your product status to public catalog directory.", completed: false, link: "/dashboard/seller/products" },
  ]);
  const [showChecklist, setShowChecklist] = useState(true);
  const [storeName, setStoreName] = useState("Store");
  const [storeSlug, setStoreSlug] = useState("");

  // Load state and store details from API
  useEffect(() => {
    const fetchStoreProfile = async () => {
      try {
        const token = localStorage.getItem("auth_token");
        if (!token) return;
        const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
        const response = await fetch(`${API_URL}/seller/profile`, {
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });
        const res = await response.json();
        if (response.ok && res.success) {
          setStoreName(res.data.store_name);
          setStoreSlug(res.data.store_slug);
        }
      } catch (err) {
        console.error("Failed to load store profile in dashboard", err);
      }
    };

    fetchStoreProfile();

    const savedChecklist = localStorage.getItem("the99cart_onboarding_checklist");
    if (savedChecklist) {
      try {
        setChecklist(JSON.parse(savedChecklist));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const toggleChecklistItem = (id: number) => {
    const updated = checklist.map((item) => {
      if (item.id === id) {
        return { ...item, completed: !item.completed };
      }
      return item;
    });
    setChecklist(updated);
    localStorage.setItem("the99cart_onboarding_checklist", JSON.stringify(updated));
  };

  const completedCount = checklist.filter((item) => item.completed).length;
  const progressPercent = (completedCount / checklist.length) * 100;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground mb-1">Welcome back, {storeName}</h1>
          <p className="text-muted text-sm">Here is how your store is performing today.</p>
        </div>
        <div className="flex gap-3 items-center">
          {storeSlug && (
            <a 
              href={`${process.env.NEXT_PUBLIC_STOREFRONT_URL || "http://localhost:3000"}/store/${storeSlug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4.5 py-2 bg-secondary text-white font-black text-sm rounded-xl hover:opacity-95 transition-all shadow-md shadow-secondary/15 hover:scale-[1.02] active:scale-95 shrink-0"
            >
              <Store className="w-4 h-4" /> View My Store
            </a>
          )}
          <select className="px-4 py-2 rounded-xl border border-border bg-background text-sm font-medium focus:outline-none focus:border-primary">
            <option>Last 30 days</option>
            <option>This week</option>
            <option>This month</option>
            <option>This year</option>
          </select>
        </div>
      </div>

      {/* ─── Premium Onboarding Checklist Banner ─── */}
      {showChecklist && (
        <div className="bg-light-bg border border-border rounded-3xl p-6 relative overflow-hidden shadow-sm">
          <div className="absolute top-0 left-0 w-full h-1 bg-secondary" />
          
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-secondary/10 border border-secondary/20 text-secondary text-[10px] font-black uppercase tracking-wider mb-2">
                <CheckCircle2 className="w-3.5 h-3.5" /> Getting Started
              </div>
              <h2 className="text-xl font-extrabold text-foreground tracking-tight">Onboarding Launch Checklist</h2>
              <p className="text-muted text-xs mt-0.5">Complete these 5 simple actions to launch your store on the public directory.</p>
            </div>
            
            <div className="w-full md:w-auto flex items-center gap-4">
              <div className="flex-1 md:text-right">
                <span className="text-xs font-bold text-muted">Progress</span>
                <p className="text-sm font-black text-foreground">{completedCount} / 5 Completed</p>
              </div>
              <button 
                onClick={() => setShowChecklist(false)} 
                className="text-xs text-muted hover:text-foreground font-bold hover:underline"
              >
                Dismiss
              </button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-2 bg-border rounded-full overflow-hidden mb-6 relative">
            <div 
              className="h-full bg-secondary transition-all duration-500 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Interactive Checklist Cards */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {checklist.map((item) => (
              <div 
                key={item.id}
                onClick={() => toggleChecklistItem(item.id)}
                className={`p-4 rounded-2xl border text-left cursor-pointer transition-all flex flex-col justify-between h-36 ${
                  item.completed 
                    ? "border-secondary bg-secondary/[0.02]" 
                    : "border-border hover:border-muted-border bg-background hover:bg-light-bg"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                    item.completed ? "border-secondary bg-secondary text-white" : "border-border bg-background"
                  }`}>
                    {item.completed && <CheckCircle2 className="w-3.5 h-3.5 fill-secondary text-white" />}
                  </div>
                  <Link 
                    href={item.link} 
                    onClick={(e) => e.stopPropagation()} 
                    className="text-muted hover:text-foreground"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                
                <div>
                  <p className={`text-xs font-black leading-tight ${item.completed ? "text-muted line-through" : "text-foreground"}`}>
                    {item.label}
                  </p>
                  <p className="text-[10px] text-muted leading-tight mt-1 line-clamp-2">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Link href="/dashboard/seller/products/new" className="flex items-center gap-3 p-4 bg-background border border-border rounded-2xl hover:border-primary/40 transition-colors group">
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
            <Upload className="w-5 h-5" />
          </div>
          <span className="text-sm font-bold text-foreground">Upload product</span>
        </Link>
        <Link href="/dashboard/seller/coupons" className="flex items-center gap-3 p-4 bg-background border border-border rounded-2xl hover:border-primary/40 transition-colors group">
          <div className="w-10 h-10 rounded-xl bg-success/10 text-success flex items-center justify-center group-hover:bg-success group-hover:text-white transition-colors">
            <Tag className="w-5 h-5" />
          </div>
          <span className="text-sm font-bold text-foreground">Create coupon</span>
        </Link>
        <Link href="/dashboard/seller/withdrawals" className="flex items-center gap-3 p-4 bg-background border border-border rounded-2xl hover:border-primary/40 transition-colors group">
          <div className="w-10 h-10 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center group-hover:bg-secondary group-hover:text-white transition-colors">
            <DollarSign className="w-5 h-5" />
          </div>
          <span className="text-sm font-bold text-foreground">Request withdrawal</span>
        </Link>
        <Link href="/dashboard/seller/analytics" className="flex items-center gap-3 p-4 bg-background border border-border rounded-2xl hover:border-primary/40 transition-colors group">
          <div className="w-10 h-10 rounded-xl bg-warning/10 text-warning flex items-center justify-center group-hover:bg-warning group-hover:text-white transition-colors">
            <PieChart className="w-5 h-5" />
          </div>
          <span className="text-sm font-bold text-foreground">View analytics</span>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { title: "Total revenue", value: "$24,580", trend: "+18.2%", up: true, icon: DollarSign, color: "text-primary", bg: "bg-primary/10" },
          { title: "Today's sales", value: "$340.00", trend: "+4.5%", up: true, icon: TrendingUp, color: "text-success", bg: "bg-success/10" },
          { title: "Monthly sales", value: "$8,420", trend: "+12.4%", up: true, icon: ShoppingBag, color: "text-secondary", bg: "bg-secondary/10" },
          { title: "Total products", value: "42", trend: "+2", up: true, icon: Package, color: "text-primary", bg: "bg-primary/10" },
          { title: "Total orders", value: "1,840", trend: "+24", up: true, icon: ShoppingBag, color: "text-success", bg: "bg-success/10" },
          { title: "Downloads", value: "12,450", trend: "+142", up: true, icon: Download, color: "text-secondary", bg: "bg-secondary/10" },
          { title: "Pending withdrawal", value: "$4,200", trend: "", up: true, icon: RefreshCcw, color: "text-warning", bg: "bg-warning/10" },
          { title: "Store rating", value: "4.9", trend: "+0.1", up: true, icon: Star, color: "text-primary", bg: "bg-primary/10" },
        ].map((stat, i) => (
          <div key={i} className="bg-background border border-border rounded-2xl p-5">
            <div className="flex items-start justify-between mb-4">
              <div className={`w-10 h-10 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center`}>
                <stat.icon className="w-5 h-5" />
              </div>
              {stat.trend && (
                <div className={`flex items-center gap-1 text-xs font-bold ${stat.up ? 'text-success' : 'text-error'}`}>
                  {stat.trend}
                  {stat.up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                </div>
              )}
            </div>
            <h3 className="text-muted font-bold text-sm mb-1">{stat.title}</h3>
            <p className="text-2xl font-extrabold text-foreground">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 bg-background border border-border rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-bold text-lg text-foreground">Revenue overview</h2>
            <div className="flex gap-2">
              <button className="px-3 py-1.5 text-xs font-bold rounded-lg bg-primary text-white">Monthly</button>
              <button className="px-3 py-1.5 text-xs font-bold rounded-lg text-muted hover:bg-light-bg transition-colors">Weekly</button>
            </div>
          </div>
          <div className="w-full h-[280px] flex items-end justify-between gap-2 pb-6 border-b border-l border-border relative pl-10">
            <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-[10px] text-muted pb-6 w-8 text-right">
              <span>$10k</span><span>$7.5k</span><span>$5k</span><span>$2.5k</span><span>$0</span>
            </div>
            {[
              { month: "Jan", val: 2400 }, { month: "Feb", val: 3200 }, { month: "Mar", val: 2800 },
              { month: "Apr", val: 4100 }, { month: "May", val: 3600 }, { month: "Jun", val: 5200 },
              { month: "Jul", val: 4800 }, { month: "Aug", val: 6400 }, { month: "Sep", val: 5900 },
              { month: "Oct", val: 7200 }, { month: "Nov", val: 8420 }, { month: "Dec", val: 9100 },
            ].map((item, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1 group relative">
                <div className="absolute bottom-full mb-2 bg-secondary text-white text-[10px] font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none">
                  ${(item.val).toLocaleString()}
                </div>
                <div 
                  className="w-full max-w-[28px] bg-primary/80 rounded-t hover:bg-primary transition-colors cursor-pointer"
                  style={{ height: `${(item.val / 10000) * 100}%` }}
                ></div>
              </div>
            ))}
          </div>
          <div className="flex justify-between text-[10px] font-bold text-muted mt-2 pl-10">
            {["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"].map(m => <span key={m}>{m}</span>)}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-background border border-border rounded-2xl overflow-hidden flex flex-col">
          <div className="p-5 border-b border-border flex items-center justify-between">
            <h2 className="font-bold text-lg text-foreground">Recent activity</h2>
            <button className="text-xs font-bold text-primary hover:underline">View all</button>
          </div>
          <div className="flex-1 overflow-y-auto">
            {[
              { text: "New purchase of Able Pro Template", sub: "alex@example.com paid $49.00", time: "2 min ago", dot: "bg-success" },
              { text: "New 5-star review received", sub: "'Incredible quality, saved me weeks'", time: "18 min ago", dot: "bg-primary" },
              { text: "Product downloaded", sub: "Premium Icon Set by john.d@gmail.com", time: "45 min ago", dot: "bg-secondary" },
              { text: "Refund requested", sub: "Order #ORD-94823 for Fintech UI Kit", time: "1 hour ago", dot: "bg-error" },
              { text: "Withdrawal approved", sub: "$1,850.00 sent to your PayPal", time: "3 hours ago", dot: "bg-success" },
              { text: "Customer followed your store", sub: "emily.w@design.net started following", time: "5 hours ago", dot: "bg-primary" },
              { text: "New purchase of Icon Set", sub: "sarah.m@studio.co paid $24.00", time: "6 hours ago", dot: "bg-success" },
              { text: "Product file updated", sub: "SaaS Starter Kit v2.1.0 uploaded", time: "Yesterday", dot: "bg-muted" },
            ].map((item, i) => (
              <div key={i} className="px-5 py-4 flex gap-3 hover:bg-light-bg transition-colors cursor-pointer border-b border-border last:border-0">
                <div className="mt-1.5 relative flex flex-col items-center shrink-0">
                  <div className={`w-2 h-2 rounded-full ${item.dot}`}></div>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-foreground truncate">{item.text}</p>
                  <p className="text-xs text-muted mt-0.5 truncate">{item.sub}</p>
                  <p className="text-[10px] font-bold text-muted/60 mt-1">{item.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Products Table */}
      <div className="bg-background border border-border rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-border flex items-center justify-between">
          <h2 className="font-bold text-lg text-foreground">Top performing products</h2>
          <Link href="/dashboard/seller/products" className="text-xs font-bold text-primary hover:underline">View all products</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-light-bg border-b border-border text-xs text-muted">
                <th className="p-4 font-bold">Product</th>
                <th className="p-4 font-bold">Price</th>
                <th className="p-4 font-bold">Sales</th>
                <th className="p-4 font-bold">Revenue</th>
                <th className="p-4 font-bold">Rating</th>
                <th className="p-4 font-bold">Trend</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {[
                { title: "Able Pro Admin Template", price: 49, sales: 3400, rev: 166600, rating: 4.9, trend: 14 },
                { title: "SaaS Starter Kit", price: 79, sales: 1250, rev: 98750, rating: 4.8, trend: 8 },
                { title: "E-Commerce Dashboard UI", price: 39, sales: 890, rev: 34710, rating: 4.7, trend: -2 },
                { title: "Premium Icon Set", price: 24, sales: 560, rev: 13440, rating: 4.6, trend: 22 },
                { title: "AI Prompt Library", price: 19, sales: 8200, rev: 155800, rating: 4.9, trend: 45 },
              ].map((p, i) => (
                <tr key={i} className="hover:bg-light-bg/50 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-light-bg border border-border overflow-hidden shrink-0">
                        <img src={`https://images.unsplash.com/photo-${1460925895917 + i * 1000}-afdab827c52f?q=80&w=100&auto=format&fit=crop`} alt="" className="w-full h-full object-cover" />
                      </div>
                      <span className="font-bold text-sm text-foreground">{p.title}</span>
                    </div>
                  </td>
                  <td className="p-4 text-sm font-medium">${p.price}</td>
                  <td className="p-4 text-sm font-bold">{p.sales.toLocaleString()}</td>
                  <td className="p-4 text-sm font-bold text-success">${p.rev.toLocaleString()}</td>
                  <td className="p-4 text-sm">
                    <div className="flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-primary text-primary" />
                      <span className="font-bold">{p.rating}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`text-xs font-bold flex items-center gap-1 ${p.trend >= 0 ? 'text-success' : 'text-error'}`}>
                      {p.trend >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                      {Math.abs(p.trend)}%
                    </span>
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
