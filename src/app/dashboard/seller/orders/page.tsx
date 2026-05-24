"use client";

import { useState, useEffect, useMemo } from "react";
import { 
  Download, Search, Eye, CheckCircle, Clock, RefreshCcw, XCircle, 
  Loader2, AlertCircle, Calendar, Mail, DollarSign, Tag, Globe, 
  MessageSquare, Compass, Link2, Share2, HelpCircle
} from "lucide-react";
import { formatPrice } from "@/lib/utils";

interface OrderProduct {
  title: string;
  thumbnail: string;
  price: number;
}

interface OrderTimelineEvent {
  status: string;
  timestamp: string;
  message: string;
}

interface Order {
  id: string;
  customer_name: string;
  customer_email: string;
  product_id: string;
  amount: number;
  payment_method: string;
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled" | "refunded";
  source: "marketplace" | "store_direct" | "instagram" | "whatsapp" | "link_share";
  timeline: OrderTimelineEvent[];
  created_at: string;
  products?: OrderProduct;
}

export default function SellerOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  
  // Modal/Details Side-panel state
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [statusError, setStatusError] = useState<string | null>(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem("auth_token");
      if (!token) {
        setError("Please login to view orders.");
        return;
      }

      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
      const response = await fetch(`${API_URL}/seller/orders`, {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      const res = await response.json();

      if (response.ok && res.success) {
        setOrders(res.data || []);
      } else {
        setError(res.message || "Failed to fetch orders.");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to connect to server.");
    } finally {
      setLoading(false);
    }
  };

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

  const dummyOrders: Order[] = [
    {
      id: "ORD-938104",
      customer_name: "Sarah Connor",
      customer_email: "sarah@sky.net",
      product_id: "prod-1",
      amount: 99.00,
      payment_method: "Stripe",
      status: "delivered",
      source: "store_direct",
      timeline: [
        { status: "delivered", timestamp: new Date(Date.now() - 3600000 * 2).toISOString(), message: "Product files access delivered to email." },
        { status: "processing", timestamp: new Date(Date.now() - 3600000 * 2.5).toISOString(), message: "Payment verified, starting delivery workflow." }
      ],
      created_at: new Date(Date.now() - 3600000 * 3).toISOString(),
      products: { title: "Able Pro Next.js Admin Template", thumbnail: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=200&auto=format&fit=crop", price: 99.00 }
    },
    {
      id: "ORD-104928",
      customer_name: "Tony Stark",
      customer_email: "tony@stark.com",
      product_id: "prod-2",
      amount: 19.00,
      payment_method: "Razorpay",
      status: "delivered",
      source: "marketplace",
      timeline: [
        { status: "delivered", timestamp: new Date(Date.now() - 3600000 * 4).toISOString(), message: "Product files access delivered to email." }
      ],
      created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
      products: { title: "Premium SVG Line Icon Set", thumbnail: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=200&auto=format&fit=crop", price: 19.00 }
    },
    {
      id: "ORD-482019",
      customer_name: "Bruce Banner",
      customer_email: "bruce@avengers.org",
      product_id: "prod-3",
      amount: 149.00,
      payment_method: "Stripe",
      status: "pending",
      source: "instagram",
      timeline: [],
      created_at: new Date(Date.now() - 3600000 * 12).toISOString(),
      products: { title: "SaaS Boilerplate Starter Kit (Flutter & Node)", thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=200&auto=format&fit=crop", price: 149.00 }
    },
    {
      id: "ORD-204818",
      customer_name: "Clark Kent",
      customer_email: "clark@dailyplanet.com",
      product_id: "prod-4",
      amount: 29.00,
      payment_method: "PayPal",
      status: "cancelled",
      source: "link_share",
      timeline: [
        { status: "cancelled", timestamp: new Date(Date.now() - 3600000 * 20).toISOString(), message: "Order cancelled by customer before payment." }
      ],
      created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
      products: { title: "Notion Ultimate Life Planner Template", thumbnail: "https://images.unsplash.com/photo-1517842645767-c639042777db?q=80&w=200&auto=format&fit=crop", price: 29.00 }
    }
  ];

  useEffect(() => {
    if (dummyMode) {
      setOrders(dummyOrders);
      setLoading(false);
      setError(null);
    } else {
      fetchOrders();
    }
  }, [dummyMode]);

  const handleUpdateStatus = async (orderId: string, nextStatus: string) => {
    try {
      setUpdatingStatus(true);
      setStatusError(null);
      const token = localStorage.getItem("auth_token");
      if (!token) return;

      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
      const response = await fetch(`${API_URL}/seller/orders/${orderId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          status: nextStatus,
          message: statusMessage.trim() || `Order status updated to ${nextStatus}`
        })
      });
      const res = await response.json();

      if (response.ok && res.success) {
        // Update local list
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: res.data.status, timeline: res.data.timeline } : o));
        // Update selected order in view
        setSelectedOrder(res.data);
        setStatusMessage("");
      } else {
        setStatusError(res.message || "Failed to update status.");
      }
    } catch (err) {
      console.error(err);
      setStatusError("Failed to update status on server.");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      const matchesSearch = 
        o.id.toLowerCase().includes(search.toLowerCase()) || 
        o.customer_name.toLowerCase().includes(search.toLowerCase()) ||
        o.customer_email.toLowerCase().includes(search.toLowerCase()) ||
        (o.products?.title && o.products.title.toLowerCase().includes(search.toLowerCase()));

      const matchesStatus = statusFilter === "All" || o.status === statusFilter.toLowerCase();
      return matchesSearch && matchesStatus;
    });
  }, [orders, search, statusFilter]);

  const stats = useMemo(() => {
    let total = orders.length;
    let completed = orders.filter(o => o.status === "delivered" || o.status === "shipped").length;
    let pending = orders.filter(o => o.status === "pending" || o.status === "processing").length;
    let refunded = orders.filter(o => o.status === "refunded" || o.status === "cancelled").length;
    return { total, completed, pending, refunded };
  }, [orders]);

  const exportCSV = () => {
    if (orders.length === 0) return;
    const headers = ["Order ID", "Customer Name", "Customer Email", "Product", "Amount", "Method", "Date", "Status", "Source"];
    const rows = orders.map(o => [
      o.id,
      o.customer_name,
      o.customer_email,
      o.products?.title || "Unknown Product",
      o.amount,
      o.payment_method,
      new Date(o.created_at).toLocaleDateString(),
      o.status,
      o.source
    ]);

    const csvContent = [headers.join(","), ...rows.map(e => e.map(val => `"${val}"`).join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `orders_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getSourceIcon = (source: string) => {
    switch (source) {
      case "marketplace":
        return <Compass className="w-4 h-4 text-primary" />;
      case "store_direct":
        return <Globe className="w-4 h-4 text-success" />;
      case "instagram":
        return <Share2 className="w-4 h-4 text-pink-500" />;
      case "whatsapp":
        return <MessageSquare className="w-4 h-4 text-emerald-500" />;
      case "link_share":
        return <Link2 className="w-4 h-4 text-indigo-500" />;
      default:
        return <HelpCircle className="w-4 h-4 text-muted" />;
    }
  };

  const getSourceLabel = (source: string) => {
    switch (source) {
      case "marketplace": return "Marketplace";
      case "store_direct": return "Direct Store";
      case "instagram": return "Instagram";
      case "whatsapp": return "WhatsApp";
      case "link_share": return "Link Share";
      default: return source;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground mb-1">Orders & Source Tracking</h1>
          <p className="text-muted text-sm">Monitor sales channels, track sources, and manage delivery timelines.</p>
        </div>
        <button 
          onClick={exportCSV}
          disabled={orders.length === 0}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-background text-sm font-bold hover:bg-light-bg transition-colors disabled:opacity-40"
        >
          <Download className="w-4 h-4" /> Export orders (CSV)
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-background border border-border rounded-2xl p-5 shadow-sm">
          <h3 className="text-muted font-bold text-xs mb-1">Total Orders</h3>
          <p className="text-2xl font-extrabold text-foreground">{stats.total}</p>
        </div>
        <div className="bg-background border border-border rounded-2xl p-5 shadow-sm">
          <h3 className="text-muted font-bold text-xs mb-1">Completed / Shipped</h3>
          <p className="text-2xl font-extrabold text-success">{stats.completed}</p>
        </div>
        <div className="bg-background border border-border rounded-2xl p-5 shadow-sm">
          <h3 className="text-muted font-bold text-xs mb-1">Pending / Processing</h3>
          <p className="text-2xl font-extrabold text-warning">{stats.pending}</p>
        </div>
        <div className="bg-background border border-border rounded-2xl p-5 shadow-sm">
          <h3 className="text-muted font-bold text-xs mb-1">Refunded / Cancelled</h3>
          <p className="text-2xl font-extrabold text-error">{stats.refunded}</p>
        </div>
      </div>

      {/* Filter */}
      <div className="bg-background border border-border rounded-2xl p-4 flex flex-col md:flex-row gap-4 justify-between items-center shadow-sm">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input 
            type="text" 
            placeholder="Search by ID, customer name, email..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm" 
          />
        </div>
        <div className="flex gap-2 w-full md:w-auto shrink-0 justify-end">
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-border bg-light-bg text-sm font-medium focus:outline-none min-w-max cursor-pointer"
          >
            <option value="All">All statuses</option>
            <option value="Pending">Pending</option>
            <option value="Processing">Processing</option>
            <option value="Shipped">Shipped</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
            <option value="Refunded">Refunded</option>
          </select>
        </div>
      </div>

      {/* Loader & Error States */}
      {loading ? (
        <div className="min-h-[30vh] flex flex-col items-center justify-center gap-2 bg-background border border-border rounded-2xl p-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-xs text-muted font-bold">Fetching order transactions...</p>
        </div>
      ) : error ? (
        <div className="bg-background border border-border rounded-2xl p-8 flex flex-col items-center justify-center text-center gap-2">
          <AlertCircle className="w-10 h-10 text-error" />
          <h3 className="font-bold text-foreground">Failed to Load Orders</h3>
          <p className="text-xs text-muted max-w-sm mb-2">{error}</p>
          <button onClick={fetchOrders} className="px-4 py-2 bg-primary text-white text-xs font-bold rounded-xl hover:bg-primary/95 transition-colors">Retry Fetching</button>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="bg-background border border-border rounded-2xl p-12 text-center text-muted font-medium text-sm">
          No orders matching criteria.
        </div>
      ) : (
        /* Table */
        <div className="bg-background border border-border rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-bg border-b border-border text-xs uppercase tracking-wider text-muted font-bold">
                  <th className="p-4">Order ID</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Product</th>
                  <th className="p-4">Source</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-light-bg/50 transition-colors">
                    <td className="p-4 text-xs font-bold text-primary font-mono max-w-[120px] truncate">{o.id}</td>
                    <td className="p-4">
                      <div>
                        <p className="text-sm font-bold text-foreground leading-tight">{o.customer_name}</p>
                        <p className="text-[10px] text-muted">{o.customer_email}</p>
                      </div>
                    </td>
                    <td className="p-4 text-sm font-semibold truncate max-w-[200px]" title={o.products?.title || "Unknown"}>
                      {o.products?.title || "Product details loaded"}
                    </td>
                    <td className="p-4">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-border text-xs font-bold bg-light-bg text-foreground">
                        {getSourceIcon(o.source)}
                        <span>{getSourceLabel(o.source)}</span>
                      </div>
                    </td>
                    <td className="p-4 text-sm font-black text-foreground">{formatPrice(o.amount)}</td>
                    <td className="p-4 text-xs text-muted whitespace-nowrap">{new Date(o.created_at).toLocaleDateString(undefined, { dateStyle: 'medium' })}</td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold capitalize ${
                        o.status === "delivered" || o.status === "shipped" 
                          ? "bg-success/10 text-success" 
                          : o.status === "pending" || o.status === "processing" 
                          ? "bg-warning/10 text-warning" 
                          : "bg-error/10 text-error"
                      }`}>
                        {o.status === "delivered" && <CheckCircle className="w-3 h-3" />}
                        {(o.status === "pending" || o.status === "processing") && <Clock className="w-3 h-3" />}
                        {(o.status === "cancelled" || o.status === "refunded") && <XCircle className="w-3 h-3" />}
                        {o.status}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <button 
                        onClick={() => {
                          setSelectedOrder(o);
                          setStatusError(null);
                        }}
                        className="p-1.5 text-muted hover:text-primary rounded-xl border border-border hover:bg-primary/5 transition-all shadow-sm"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Side Detail Sheet / Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/40 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-lg bg-background h-full shadow-2xl border-l border-border p-6 sm:p-8 flex flex-col justify-between overflow-y-auto animate-slide-in">
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-center justify-between pb-4 border-b border-border">
                <div>
                  <span className="text-[10px] uppercase font-black text-muted tracking-widest">Order Details</span>
                  <h2 className="text-lg font-bold text-foreground font-mono truncate">{selectedOrder.id}</h2>
                </div>
                <button 
                  onClick={() => setSelectedOrder(null)}
                  className="p-2 rounded-xl text-muted hover:bg-light-bg hover:text-foreground transition-colors border border-border"
                >
                  Close
                </button>
              </div>

              {/* Status Header Block */}
              <div className="p-4 rounded-2xl border border-border bg-light-bg/40 flex justify-between items-center">
                <div>
                  <p className="text-[10px] font-bold text-muted uppercase">Status</p>
                  <p className="text-sm font-extrabold text-foreground capitalize mt-0.5">{selectedOrder.status}</p>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-border text-xs font-bold bg-background text-foreground">
                  {getSourceIcon(selectedOrder.source)}
                  <span>{getSourceLabel(selectedOrder.source)}</span>
                </div>
              </div>

              {/* Customer Info */}
              <div className="space-y-3">
                <h3 className="text-xs uppercase font-extrabold text-muted tracking-wider">Customer & Delivery</h3>
                <div className="p-4 rounded-2xl border border-border space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                      {selectedOrder.customer_name[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground">{selectedOrder.customer_name}</p>
                      <p className="text-xs text-muted flex items-center gap-1"><Mail className="w-3.5 h-3.5 text-muted" />{selectedOrder.customer_email}</p>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-border/60 flex justify-between items-center text-xs">
                    <span className="text-muted font-bold">Payment Method</span>
                    <span className="font-extrabold text-foreground">{selectedOrder.payment_method}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted font-bold">Purchased Date</span>
                    <span className="font-extrabold text-foreground flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-muted" />
                      {new Date(selectedOrder.created_at).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Items Block */}
              <div className="space-y-3">
                <h3 className="text-xs uppercase font-extrabold text-muted tracking-wider">Item Details</h3>
                <div className="p-4 rounded-2xl border border-border space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {selectedOrder.products?.thumbnail ? (
                        <img 
                          src={selectedOrder.products.thumbnail} 
                          alt="" 
                          className="w-12 h-12 rounded-xl object-cover border border-border shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-light-bg border border-border flex items-center justify-center text-muted font-extrabold text-[10px]">
                          99
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-bold text-foreground leading-snug">{selectedOrder.products?.title || "Premium Digital Asset"}</p>
                        <p className="text-[10px] text-muted">ID: {selectedOrder.product_id}</p>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-foreground shrink-0">{formatPrice(selectedOrder.amount)}</span>
                  </div>

                  <div className="pt-3 border-t border-border flex flex-col gap-1.5 text-xs">
                    <div className="flex justify-between text-muted">
                      <span>Subtotal</span>
                      <span>{formatPrice(selectedOrder.amount)}</span>
                    </div>
                    <div className="flex justify-between text-muted">
                      <span>Fee / Charges</span>
                      <span>{formatPrice(0)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-foreground pt-1.5 border-t border-border/40">
                      <span>Total Revenue</span>
                      <span>{formatPrice(selectedOrder.amount)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Status Update Form */}
              <div className="space-y-3">
                <h3 className="text-xs uppercase font-extrabold text-muted tracking-wider">Update Status & Log Timeline</h3>
                <div className="p-4 rounded-2xl border border-border bg-light-bg/20 space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-muted">Timeline Update Message</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Code download tokens sent to customer email." 
                      value={statusMessage}
                      onChange={(e) => setStatusMessage(e.target.value)}
                      className="w-full px-4 py-2 border border-border bg-background rounded-xl text-xs focus:outline-none focus:border-primary"
                    />
                  </div>

                  {statusError && (
                    <p className="text-[11px] text-error font-bold flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5" />{statusError}</p>
                  )}

                  <div className="grid grid-cols-3 gap-2">
                    {["processing", "shipped", "delivered", "refunded", "cancelled"].map((st) => (
                      <button
                        key={st}
                        onClick={() => handleUpdateStatus(selectedOrder.id, st)}
                        disabled={updatingStatus || selectedOrder.status === st}
                        className={`py-2 text-[10px] font-extrabold rounded-xl border capitalize transition-all ${
                          selectedOrder.status === st 
                            ? "border-primary bg-primary/10 text-primary" 
                            : "border-border bg-background hover:bg-light-bg text-foreground"
                        } disabled:opacity-40 cursor-pointer`}
                      >
                        {updatingStatus ? <Loader2 className="w-3.5 h-3.5 animate-spin mx-auto text-muted" /> : st}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Timeline Track */}
              <div className="space-y-3">
                <h3 className="text-xs uppercase font-extrabold text-muted tracking-wider">Activity Timeline Logs</h3>
                <div className="relative pl-6 border-l-2 border-border space-y-4 ml-3 pt-2">
                  {(selectedOrder.timeline || []).map((t, idx) => (
                    <div key={idx} className="relative">
                      {/* marker dot */}
                      <span className="absolute -left-[31px] top-1 w-4 h-4 rounded-full border-2 border-background bg-primary shadow-sm flex items-center justify-center" />
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-bold text-muted leading-none">
                          {new Date(t.timestamp).toLocaleString()}
                        </span>
                        <p className="text-xs font-bold text-foreground capitalize leading-tight">{t.status}</p>
                        <p className="text-xs text-muted font-medium">{t.message}</p>
                      </div>
                    </div>
                  ))}
                  <div className="relative">
                    <span className="absolute -left-[31px] top-1 w-4 h-4 rounded-full border-2 border-background bg-success shadow-sm" />
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-bold text-muted leading-none">
                        {new Date(selectedOrder.created_at).toLocaleString()}
                      </span>
                      <p className="text-xs font-bold text-foreground capitalize leading-tight">Order Created</p>
                      <p className="text-xs text-muted font-medium">Customer initiated checkout from {getSourceLabel(selectedOrder.source)}.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

