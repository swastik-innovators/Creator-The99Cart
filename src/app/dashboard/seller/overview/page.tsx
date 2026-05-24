"use client";

import { useState, useEffect } from "react";
import { 
  DollarSign, TrendingUp, Package, ShoppingBag, Download, Star,
  ArrowUpRight, ArrowDownRight, RefreshCcw, Bell, Eye, Activity
} from "lucide-react";
import Link from "next/link";
import { formatPrice } from "@/lib/utils";

export default function SellerOverviewPage() {
  const [stats, setStats] = useState({
    totalRevenue: 24580,
    todaySales: 340,
    monthlySales: 8420,
    totalProducts: 0,
    totalOrders: 0,
    rating: 4.9,
    pendingWithdrawal: 4200,
    activeVisitors: 12
  });
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dummyMode, setDummyMode] = useState(false);

  useEffect(() => {
    const isDummy = localStorage.getItem("use_dummy_data") === "true";
    setDummyMode(isDummy);

    const handleToggle = () => {
      setDummyMode(localStorage.getItem("use_dummy_data") === "true");
    };

    window.addEventListener("dummy_data_toggle", handleToggle);
    return () => window.removeEventListener("dummy_data_toggle", handleToggle);
  }, []);

  useEffect(() => {
    if (dummyMode) {
      setStats({
        totalRevenue: 24580,
        todaySales: 340,
        monthlySales: 8420,
        totalProducts: 14,
        totalOrders: 128,
        rating: 4.9,
        pendingWithdrawal: 4200,
        activeVisitors: 24
      });
      setOrders([
        { id: "ord-1", customer_name: "Sarah Connor", customer_email: "sarah@sky.net", amount: 99.00, status: "delivered", source: "store_direct", created_at: new Date(Date.now() - 3600000 * 2).toISOString() },
        { id: "ord-2", customer_name: "Tony Stark", customer_email: "tony@stark.com", amount: 149.50, status: "delivered", source: "marketplace", created_at: new Date(Date.now() - 3600000 * 5).toISOString() },
        { id: "ord-3", customer_name: "Bruce Banner", customer_email: "bruce@avengers.org", amount: 299.00, status: "pending", source: "instagram", created_at: new Date(Date.now() - 3600000 * 12).toISOString() },
        { id: "ord-4", customer_name: "Selina Kyle", customer_email: "selina@gotham.city", amount: 49.00, status: "delivered", source: "whatsapp", created_at: new Date(Date.now() - 3600000 * 24).toISOString() },
        { id: "ord-5", customer_name: "Clark Kent", customer_email: "clark@dailyplanet.com", amount: 99.00, status: "cancelled", source: "link_share", created_at: new Date(Date.now() - 3600000 * 36).toISOString() }
      ]);
      setLoading(false);
    } else {
      const fetchOverviewData = async () => {
        try {
          setLoading(true);
          const token = localStorage.getItem("auth_token");
          if (!token) return;

          const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
          
          const [ordersRes, paymentsRes, productsRes] = await Promise.all([
            fetch(`${API_URL}/seller/orders`, { headers: { "Authorization": `Bearer ${token}` } }),
            fetch(`${API_URL}/seller/payments`, { headers: { "Authorization": `Bearer ${token}` } }),
            fetch(`${API_URL}/products/my-products`, { headers: { "Authorization": `Bearer ${token}` } })
          ]);

          const ordersData = await ordersRes.json();
          const paymentsData = await paymentsRes.json();
          const productsData = await productsRes.json();

          let fetchedOrders = [];
          let fetchedBalance = { available: 0, pending: 0, total_earned: 0, withdrawn: 0 };
          let fetchedProductsCount = 0;

          if (ordersRes.ok && ordersData.success) {
            fetchedOrders = ordersData.data || [];
          }
          if (paymentsRes.ok && paymentsData.success) {
            fetchedBalance = paymentsData.data.balance || fetchedBalance;
          }
          if (productsRes.ok && productsData.success) {
            fetchedProductsCount = productsData.data ? productsData.data.length : 0;
          }

          const totalRev = fetchedOrders.reduce((acc: number, o: any) => o.status === "delivered" ? acc + Number(o.amount) : acc, 0);
          
          const now = new Date();
          const todayRev = fetchedOrders
            .filter((o: any) => new Date(o.created_at).toDateString() === now.toDateString())
            .reduce((acc: number, o: any) => acc + Number(o.amount), 0);
            
          const monthRev = fetchedOrders
            .filter((o: any) => new Date(o.created_at).getMonth() === now.getMonth() && new Date(o.created_at).getFullYear() === now.getFullYear())
            .reduce((acc: number, o: any) => acc + Number(o.amount), 0);

          setStats({
            totalRevenue: totalRev,
            todaySales: todayRev,
            monthlySales: monthRev,
            totalProducts: fetchedProductsCount,
            totalOrders: fetchedOrders.length,
            rating: fetchedOrders.length > 0 ? 5.0 : 0.0,
            pendingWithdrawal: fetchedBalance.pending,
            activeVisitors: 0
          });
          setOrders(fetchedOrders);
        } catch (err) {
          console.error("Failed to fetch overview data", err);
        } finally {
          setLoading(false);
        }
      };

      fetchOverviewData();
    }
  }, [dummyMode]);

  const statCards = [
    { title: "Total Revenue", value: `$${stats.totalRevenue.toLocaleString()}`, trend: "+18.2%", up: true, icon: DollarSign, color: "text-primary", bg: "bg-primary/10" },
    { title: "Today's Sales", value: `$${stats.todaySales}`, trend: "+4.5%", up: true, icon: TrendingUp, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { title: "Monthly Sales", value: `$${stats.monthlySales}`, trend: "+12.4%", up: true, icon: ShoppingBag, color: "text-secondary", bg: "bg-secondary/10" },
    { title: "Total Products", value: stats.totalProducts.toString(), trend: "", up: true, icon: Package, color: "text-blue-500", bg: "bg-blue-500/10" },
    { title: "Total Orders", value: stats.totalOrders.toString(), trend: "", up: true, icon: ShoppingBag, color: "text-purple-500", bg: "bg-purple-500/10" },
    { title: "Active Visitors", value: stats.activeVisitors.toString(), trend: "Realtime", up: true, icon: Activity, color: "text-rose-500", bg: "bg-rose-500/10" },
    { title: "Pending Payout", value: `$${stats.pendingWithdrawal.toLocaleString()}`, trend: "", up: true, icon: RefreshCcw, color: "text-amber-500", bg: "bg-amber-500/10" },
    { title: "Store Rating", value: stats.rating.toString(), trend: "5★ base", up: true, icon: Star, color: "text-yellow-500", bg: "bg-yellow-500/10" },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground mb-1">Dashboard overview</h1>
          <p className="text-muted text-sm">Monitor sales metrics, order sources, and real-time operations.</p>
        </div>
        <select className="px-4 py-2 rounded-xl border border-border bg-background text-sm font-medium focus:outline-none focus:border-primary cursor-pointer">
          <option>Today</option>
          <option>Last 7 days</option>
          <option>Last 30 days</option>
          <option>All time</option>
        </select>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, i) => (
          <div key={i} className="bg-background border border-border rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className={`w-10 h-10 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center`}>
                <stat.icon className="w-5 h-5" />
              </div>
              {stat.trend && (
                <div className={`flex items-center gap-1 text-xs font-bold ${stat.up ? 'text-emerald-500' : 'text-rose-500'}`}>
                  {stat.trend}
                  {stat.up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                </div>
              )}
            </div>
            <h3 className="text-muted font-bold text-xs mb-1">{stat.title}</h3>
            <p className="text-2xl font-black text-foreground">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart mock */}
        <div className="lg:col-span-2 bg-background border border-border rounded-3xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-extrabold text-lg text-foreground">Revenue overview</h2>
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
              { month: "Oct", val: 7200 }, { month: "Nov", val: stats.totalRevenue > 24580 ? stats.totalRevenue - 12000 : 8420 }, { month: "Dec", val: 9100 },
            ].map((item, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1 group relative">
                <div className="absolute bottom-full mb-2 bg-slate-900 text-white text-[10px] font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none">
                  ${(item.val).toLocaleString()}
                </div>
                <div 
                  className="w-full max-w-[28px] bg-primary/80 rounded-t hover:bg-primary transition-colors cursor-pointer"
                  style={{ height: `${Math.min(100, (item.val / 10000) * 100)}%` }}
                ></div>
              </div>
            ))}
          </div>
          <div className="flex justify-between text-[10px] font-bold text-muted mt-2 pl-10">
            {["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"].map(m => <span key={m}>{m}</span>)}
          </div>
        </div>

        {/* Realtime visitor log & Activity */}
        <div className="bg-background border border-border rounded-3xl overflow-hidden shadow-sm flex flex-col justify-between">
          <div className="p-5 border-b border-border flex items-center justify-between">
            <h2 className="font-extrabold text-lg text-foreground">Recent actions</h2>
            <button className="text-xs font-bold text-primary hover:underline">Notification Center</button>
          </div>
          <div className="flex-1 overflow-y-auto max-h-[320px]">
            {[
              { text: "New store visitor connected", sub: "User from Mumbai via Instagram Direct", time: "1 min ago", dot: "bg-rose-500" },
              { text: "Product preview updated", sub: "Modified Next.js 15 UI description pack", time: "3 hours ago", dot: "bg-blue-500" },
              { text: "Payout request logged", sub: "$1,200 requested via payments module", time: "1 day ago", dot: "bg-amber-500" },
              { text: "New 5-star product review", sub: "Alex: 'Phenomenal kits, worth the price!'", time: "2 days ago", dot: "bg-emerald-500" }
            ].map((item, i) => (
              <div key={i} className="px-5 py-4 flex gap-3 hover:bg-light-bg/50 transition-colors border-b border-border last:border-0 cursor-pointer">
                <div className="mt-1.5 relative flex flex-col items-center shrink-0">
                  <div className={`w-2 h-2 rounded-full ${item.dot}`}></div>
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-black text-foreground truncate">{item.text}</p>
                  <p className="text-[10px] text-muted mt-0.5 truncate">{item.sub}</p>
                  <p className="text-[9px] font-bold text-slate-400 mt-1">{item.time}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="p-4 bg-light-bg/30 border-t border-border text-center">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center justify-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span> Live visitor engine active
            </span>
          </div>
        </div>
      </div>

      {/* Recent Orders Overview */}
      <div className="bg-background border border-border rounded-3xl overflow-hidden shadow-sm">
        <div className="p-5 border-b border-border flex items-center justify-between">
          <h2 className="font-extrabold text-lg text-foreground">Recent purchases</h2>
          <Link href="/dashboard/seller/orders" className="text-xs font-bold text-primary hover:underline">View all orders</Link>
        </div>
        <div className="overflow-x-auto">
          {orders.length > 0 ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-bg border-b border-border text-[10px] uppercase tracking-widest text-muted">
                  <th className="p-4 font-bold">Order ID</th>
                  <th className="p-4 font-bold">Customer</th>
                  <th className="p-4 font-bold">Amount</th>
                  <th className="p-4 font-bold">Status</th>
                  <th className="p-4 font-bold">Traffic Origin</th>
                  <th className="p-4 font-bold">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.slice(0, 5).map((o) => (
                  <tr key={o.id} className="hover:bg-light-bg/30 transition-colors">
                    <td className="p-4 text-xs font-black text-primary">#{o.id.substring(0, 8).toUpperCase()}</td>
                    <td className="p-4">
                      <div>
                        <p className="text-xs font-bold text-foreground">{o.customer_name}</p>
                        <p className="text-[10px] text-muted">{o.customer_email}</p>
                      </div>
                    </td>
                    <td className="p-4 text-xs font-black text-foreground">{formatPrice(Number(o.amount))}</td>
                    <td className="p-4">
                      <span className={`px-2.5 py-0.5 rounded text-[10px] font-black uppercase ${
                        o.status === 'delivered' ? 'bg-emerald-500/10 text-emerald-500' :
                        o.status === 'pending' ? 'bg-amber-500/10 text-amber-500' : 'bg-slate-500/10 text-slate-500'
                      }`}>
                        {o.status}
                      </span>
                    </td>
                    <td className="p-4 text-xs font-bold text-slate-600 capitalize">{o.source.replace('_', ' ')}</td>
                    <td className="p-4 text-xs text-muted">{new Date(o.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="p-16 text-center text-sm text-slate-500 font-bold">
              No recent purchases logged. Complete setup list and launch store to drive sales!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
