"use client";

import { Plus, Download, Search, Filter, Eye, Edit, Trash2, Pause, CheckCircle, Star, Loader2, AlertCircle } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useState, useMemo, useEffect } from "react";
import { formatPrice } from "@/lib/utils";

interface ProductListItem {
  id: string;
  title: string;
  category_id: string;
  price: number;
  total_sales: number;
  views: number;
  average_rating: number;
  status: "draft" | "active" | "hidden" | "out_of_stock";
  created_at: string;
  thumbnail: string;
  slug: string;
}

export default function SellerProducts() {
  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMyProducts = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("auth_token");
      if (!token) {
        setError("You must be logged in as a seller.");
        return;
      }
      
      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
      const response = await fetch(`${API_URL}/products/my-products`, {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      const res = await response.json();
      
      if (response.ok && res.success) {
        setProducts(res.data || []);
      } else {
        setError(res.message || "Failed to load products.");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to communicate with products server.");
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

  const dummyProducts: ProductListItem[] = [
    {
      id: "prod-1",
      title: "Able Pro Next.js Admin Template",
      category_id: "Next.js & React Templates",
      price: 99.00,
      total_sales: 120,
      views: 1240,
      average_rating: 4.9,
      status: "active",
      created_at: new Date(Date.now() - 3600000 * 24 * 30).toISOString(),
      thumbnail: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=200&auto=format&fit=crop",
      slug: "able-pro-nextjs",
      labels: ["Trending"]
    } as any,
    {
      id: "prod-2",
      title: "Premium SVG Line Icon Set",
      category_id: "SVG & Vector Icon Packs",
      price: 19.00,
      total_sales: 340,
      views: 4500,
      average_rating: 4.8,
      status: "active",
      created_at: new Date(Date.now() - 3600000 * 24 * 15).toISOString(),
      thumbnail: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=200&auto=format&fit=crop",
      slug: "premium-icons",
      labels: ["Sale"]
    } as any,
    {
      id: "prod-3",
      title: "SaaS Boilerplate Starter Kit (Flutter & Node)",
      category_id: "SaaS Boilerplates & Starter Kits",
      price: 149.00,
      total_sales: 45,
      views: 890,
      average_rating: 5.0,
      status: "active",
      created_at: new Date(Date.now() - 3600000 * 24 * 5).toISOString(),
      thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=200&auto=format&fit=crop",
      slug: "saas-boilerplate",
      labels: ["New"]
    } as any,
    {
      id: "prod-4",
      title: "Notion Ultimate Life Planner Template",
      category_id: "Notion Templates & Life Trackers",
      price: 29.00,
      total_sales: 85,
      views: 1200,
      average_rating: 4.7,
      status: "draft",
      created_at: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
      thumbnail: "https://images.unsplash.com/photo-1517842645767-c639042777db?q=80&w=200&auto=format&fit=crop",
      slug: "notion-planner",
      labels: []
    } as any
  ];

  useEffect(() => {
    if (dummyMode) {
      setProducts(dummyProducts);
      setLoading(false);
      setError(null);
    } else {
      fetchMyProducts();
    }
  }, [dummyMode]);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to permanently delete this product? This action cannot be undone.")) return;

    try {
      const token = localStorage.getItem("auth_token");
      if (!token) return;

      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
      const response = await fetch(`${API_URL}/products/${id}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      const res = await response.json();

      if (response.ok && res.success) {
        setProducts(prev => prev.filter(p => p.id !== id));
      } else {
        alert(res.message || "Failed to delete product.");
      }
    } catch (err) {
      console.error("Failed to delete product", err);
      alert("Something went wrong while deleting product.");
    }
  };

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.title.toLowerCase().includes(search.toLowerCase()) || p.id.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === "All" || p.status === statusFilter.toLowerCase();
      return matchesSearch && matchesStatus;
    });
  }, [products, search, statusFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground mb-1">Products</h1>
          <p className="text-muted text-sm">Manage and track your digital assets performance.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => window.print()} className="hidden md:flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-background text-sm font-bold hover:bg-light-bg transition-all">
            <Download className="w-4 h-4" /> Export/Print
          </button>
          <Link href="/dashboard/seller/products/new" className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all transform active:scale-95">
            <Plus className="w-4 h-4" /> Add new product
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-error/10 border border-error/20 text-error flex items-center gap-3 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span className="font-semibold">{error}</span>
        </div>
      )}

      {/* Filters */}
      <div className="bg-background border border-border rounded-2xl p-4 flex flex-col md:flex-row gap-4 justify-between items-center shadow-sm">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input 
            type="text" 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title or ID..." 
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm transition-all" 
          />
        </div>
        <div className="flex gap-2 w-full md:w-auto overflow-x-auto scrollbar-hide">
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-border bg-light-bg text-xs font-bold focus:outline-none focus:border-primary min-w-max cursor-pointer"
          >
            <option value="All">All statuses</option>
            <option value="Active">Active</option>
            <option value="Draft">Draft</option>
            <option value="Hidden">Hidden</option>
            <option value="Out_Of_Stock">Out of stock</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-background border border-border rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-light-bg/50 border-b border-border text-[10px] uppercase tracking-widest text-muted font-black">
                <th className="p-4 w-12"><input type="checkbox" className="rounded border-border accent-primary w-4 h-4" /></th>
                <th className="p-4">Product details</th>
                <th className="p-4">Price</th>
                <th className="p-4">Performance</th>
                <th className="p-4">Rating</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="p-4"><div className="w-4 h-4 bg-muted/20 rounded"></div></td>
                    <td className="p-4 flex items-center gap-3"><div className="w-10 h-10 bg-muted/20 rounded-lg"></div><div className="space-y-2"><div className="w-32 h-3 bg-muted/20 rounded"></div><div className="w-20 h-2 bg-muted/10 rounded"></div></div></td>
                    <td className="p-4"><div className="w-12 h-3 bg-muted/20 rounded"></div></td>
                    <td className="p-4"><div className="w-24 h-3 bg-muted/20 rounded"></div></td>
                    <td className="p-4"><div className="w-10 h-3 bg-muted/20 rounded"></div></td>
                    <td className="p-4"><div className="w-16 h-6 bg-muted/20 rounded-full"></div></td>
                    <td className="p-4"><div className="w-24 h-8 bg-muted/20 rounded-lg mx-auto"></div></td>
                  </tr>
                ))
              ) : filteredProducts.length > 0 ? (
                filteredProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-light-bg/30 transition-colors group">
                    <td className="p-4"><input type="checkbox" className="rounded border-border accent-primary w-4 h-4" /></td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg border border-border overflow-hidden shrink-0 relative">
                          <Image src={p.thumbnail || "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=200&auto=format&fit=crop"} alt="" fill className="object-cover" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-bold text-foreground text-sm line-clamp-1 group-hover:text-primary transition-colors">{p.title}</p>
                            {(p as any).labels && (p as any).labels.map((lbl: string) => (
                              <span key={lbl} className="px-1.5 py-0.5 rounded-md bg-primary/10 border border-primary/20 text-primary text-[8px] font-black uppercase tracking-wider">{lbl}</span>
                            ))}
                          </div>
                          <p className="text-[10px] font-bold text-muted uppercase tracking-tight">{p.category_id || "DIGITAL ASSETS"} • {p.id.substring(0, 8)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-sm font-black text-foreground">{formatPrice(p.price)}</td>
                    <td className="p-4">
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-foreground">{(p.total_sales || 0).toLocaleString()} sales</p>
                        <p className="text-[10px] text-muted font-medium">{(p.views || 0).toLocaleString()} views</p>
                      </div>
                    </td>
                    <td className="p-4">
                      {p.average_rating > 0 ? (
                        <div className="flex items-center gap-1"><Star className="w-3.5 h-3.5 fill-primary text-primary" /><span className="text-xs font-black">{p.average_rating}</span></div>
                      ) : <span className="text-muted text-xs">—</span>}
                    </td>
                    <td className="p-4">
                      {p.status === "active" && <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-success/10 text-success text-[10px] font-black uppercase tracking-tighter"><CheckCircle className="w-3 h-3" /> Active</span>}
                      {p.status === "draft" && <span className="px-2.5 py-1 rounded-md bg-muted/10 text-muted text-[10px] font-black uppercase tracking-tighter">Draft</span>}
                      {p.status === "hidden" && <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-warning/10 text-warning text-[10px] font-black uppercase tracking-tighter"><Pause className="w-3 h-3" /> Hidden</span>}
                      {p.status === "out_of_stock" && <span className="px-2.5 py-1 rounded-md bg-error/10 text-error text-[10px] font-black uppercase tracking-tighter">Out of Stock</span>}
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-1.5 translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300">
                        <a href={`${process.env.NEXT_PUBLIC_STOREFRONT_URL || "http://localhost:3000"}/product/${p.id}`} target="_blank" rel="noopener noreferrer" title="View Storefront Page" className="p-2 text-muted hover:text-primary rounded-xl border border-border bg-background hover:shadow-md transition-all"><Eye className="w-4 h-4" /></a>
                        <Link href={`/dashboard/seller/products/edit/${p.id}`} title="Edit Product" className="p-2 text-muted hover:text-primary rounded-xl border border-border bg-background hover:shadow-md transition-all"><Edit className="w-4 h-4" /></Link>
                        <button title="Delete Product" onClick={() => handleDelete(p.id)} className="p-2 text-muted hover:text-error rounded-xl border border-border bg-background hover:shadow-md transition-all"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="p-20 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-16 h-16 bg-light-bg rounded-full flex items-center justify-center text-muted">
                        <Search className="w-8 h-8" />
                      </div>
                      <p className="font-bold text-foreground">No products found</p>
                      <p className="text-sm text-muted">Try adjusting your filters or search terms.</p>
                      <button onClick={() => {setSearch(""); setStatusFilter("All")}} className="text-sm font-bold text-primary hover:underline mt-2">Clear all filters</button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="p-4 border-t border-border bg-light-bg/20 flex items-center justify-between">
          <span className="text-xs font-bold text-muted">Showing {filteredProducts.length} of {products.length} products</span>
          <div className="flex gap-1.5">
            <button className="px-3 py-1.5 rounded-lg border border-border text-xs font-bold text-muted hover:bg-light-bg disabled:opacity-30" disabled>Prev</button>
            <button className="w-8 h-8 rounded-lg bg-primary text-white text-xs font-bold shadow-md shadow-primary/20">1</button>
            <button className="px-3 py-1.5 rounded-lg border border-border text-xs font-bold hover:bg-light-bg" disabled>Next</button>
          </div>
        </div>
      </div>
    </div>
  );
}
