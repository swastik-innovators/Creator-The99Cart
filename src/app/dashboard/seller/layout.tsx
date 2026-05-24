"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { 
  Menu, Search, Bell, MessageSquare, Zap, Moon, Sun, ChevronDown, LogOut,
  Home, LayoutDashboard, Package, ShoppingCart, Store, LineChart, 
  CreditCard, Gift, Megaphone, Users, GraduationCap, Plug, Settings
} from "lucide-react";

export default function SellerDashboardLayout({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const pathname = usePathname();
  const { logout, user } = useAuth();
  const [storeProfile, setStoreProfile] = useState<any>(null);
  const [useDummyData, setUseDummyData] = useState(false);

  useEffect(() => {
    setUseDummyData(localStorage.getItem("use_dummy_data") === "true");
  }, []);

  const toggleDummyData = () => {
    const nextVal = !useDummyData;
    setUseDummyData(nextVal);
    localStorage.setItem("use_dummy_data", nextVal ? "true" : "false");
    window.dispatchEvent(new Event("dummy_data_toggle"));
  };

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
          setStoreProfile(res.data);
        }
      } catch (err) {
        console.error("Failed to load seller store profile", err);
      }
    };

    fetchStoreProfile();
  }, []);

  const sidebarLinks = [
    { section: "Main", items: [
      { name: "Getting Started", href: "/dashboard/seller", icon: Home },
      { name: "Dashboard", href: "/dashboard/seller/overview", icon: LayoutDashboard },
      { name: "Products", href: "/dashboard/seller/products", icon: Package },
      { name: "Orders", href: "/dashboard/seller/orders", icon: ShoppingCart },
      { name: "Store Builder", href: "/dashboard/seller/store-builder", icon: Store },
      { name: "Analytics", href: "/dashboard/seller/analytics", icon: LineChart },
      { name: "Payments", href: "/dashboard/seller/payments", icon: CreditCard },
      { name: "Rewards", href: "/dashboard/seller/rewards", icon: Gift },
      { name: "Marketing", href: "/dashboard/seller/marketing", icon: Megaphone },
      { name: "Customers", href: "/dashboard/seller/customers", icon: Users },
      { name: "Learning & Support", href: "/dashboard/seller/support", icon: GraduationCap },
      { name: "Integrations", href: "/dashboard/seller/integrations", icon: Plug },
      { name: "Settings", href: "/dashboard/seller/settings", icon: Settings },
    ]},
  ];

  const getStorefrontUrl = (slug: string) => {
    // If running in browser (client-side), build URL based on active domain
    if (typeof window !== "undefined") {
      const hostname = window.location.hostname;
      const protocol = window.location.protocol;
      
      if (hostname.includes("localhost") || hostname.includes("lvh.me")) {
        return `${protocol}//${slug}.lvh.me:3001`;
      }
      
      if (hostname.endsWith(".the99cart.com") || hostname === "the99cart.com") {
        return `${protocol}//${slug}.the99cart.com`;
      }
    }

    // Server-side fallback or default config
    const baseUrl = process.env.NEXT_PUBLIC_STOREFRONT_URL || "http://localhost:3001";
    try {
      const url = new URL(baseUrl);
      if (url.hostname === "localhost") {
        return `${url.protocol}//${slug}.lvh.me:${url.port || "3001"}`;
      } else {
        let host = url.host;
        if (host.startsWith("www.")) {
          host = host.substring(4);
        }
        if (host.startsWith("live.")) {
          host = host.substring(5);
        }
        return `${url.protocol}//${slug}.${host}`;
      }
    } catch (e) {
      return `https://${slug}.the99cart.com`;
    }
  };

  return (
    <div className="flex h-screen bg-light-bg overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className={`bg-background border-r border-border flex flex-col transition-all duration-300 z-20 ${isSidebarOpen ? 'w-64' : 'w-20 lg:w-20 -ml-64 lg:ml-0'} shrink-0 absolute lg:relative h-full`}>
        <div className="h-16 flex items-center px-6 border-b border-border shrink-0">
          {isSidebarOpen ? (
            <span className="text-lg font-bold text-primary tracking-tight font-black truncate max-w-[200px]">
              {storeProfile?.store_name || "99cart Seller"}
            </span>
          ) : (
            <span className="text-xl font-bold text-primary font-black mx-auto">99</span>
          )}
        </div>
        
        {/* Navigation list */}
        <div className="flex-1 overflow-y-auto scrollbar-hide py-4">
          {sidebarLinks.map((group, i) => (
            <div key={i} className="mb-6 px-4">
              {isSidebarOpen && (
                <p className="text-xs font-bold text-muted uppercase tracking-wider mb-3 ml-2">{group.section}</p>
              )}
              <div className="space-y-1">
                {group.items.map((item) => (
                  <Link
                    key={item.name}
                    href={item.href}
                    title={!isSidebarOpen ? item.name : undefined}
                    className={`flex items-center ${isSidebarOpen ? 'justify-start px-3' : 'justify-center'} py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      pathname === item.href || pathname?.startsWith(item.href + '/') && item.href !== '/dashboard/seller'
                        ? 'bg-primary/10 text-primary font-bold' 
                        : 'text-muted hover:bg-light-bg hover:text-foreground'
                    }`}
                  >
                    <item.icon className={`w-5 h-5 ${isSidebarOpen ? 'mr-3' : ''}`} />
                    {isSidebarOpen && <span>{item.name}</span>}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
        
        {/* ─── Bottom Actions (Log Out) ─── */}
        <div className="p-4 border-t border-border shrink-0">
          <button 
            onClick={logout}
            title={!isSidebarOpen ? "Log out" : undefined}
            className={`flex items-center ${isSidebarOpen ? 'justify-start px-3' : 'justify-center'} py-2.5 w-full rounded-xl text-sm font-medium transition-all text-error hover:bg-error/5 border border-transparent hover:border-error/10`}
          >
            <LogOut className={`w-5 h-5 ${isSidebarOpen ? 'mr-3' : ''}`} />
            {isSidebarOpen && <span className="font-bold">Log out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="h-16 bg-background border-b border-border flex items-center justify-between px-4 sm:px-6 shrink-0 z-10">
          <div className="flex items-center gap-4 flex-1">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 rounded-xl text-muted hover:bg-light-bg hover:text-foreground transition-colors focus:outline-none"
            >
              <Menu className="w-5 h-5" />
            </button>
            
            <div className="hidden md:flex items-center max-w-md w-full relative">
              <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input 
                type="text" 
                placeholder="Search products, orders, customers..." 
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm transition-colors"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            {storeProfile?.store_slug && (
              <a 
                href={getStorefrontUrl(storeProfile.store_slug)}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:flex items-center gap-2 px-4.5 py-2 rounded-xl bg-secondary/10 text-secondary font-black text-sm hover:bg-secondary/20 transition-all border border-secondary/20 hover:scale-[1.02] active:scale-95"
              >
                <Store className="w-4 h-4" /> View Store
              </a>
            )}
            
            {/* Dummy Data Toggle */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-border bg-light-bg/40">
              <span className="text-[10px] font-black text-muted uppercase tracking-widest whitespace-nowrap">Dummy Data</span>
              <button 
                onClick={toggleDummyData}
                title="Toggle mock testing data across sections"
                className={`w-9 h-5.5 rounded-full p-0.5 transition-colors duration-200 relative flex items-center ${useDummyData ? 'bg-primary' : 'bg-slate-200'}`}
              >
                <div className={`bg-white w-4.5 h-4.5 rounded-full shadow-md transform transition-transform duration-200 ${useDummyData ? 'translate-x-3.5' : 'translate-x-0'}`} />
              </button>
            </div>

            <button className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl bg-primary/10 text-primary font-bold text-sm hover:bg-primary/20 transition-colors">
              <Zap className="w-4 h-4" /> Quick Actions
            </button>
            <button className="p-2 rounded-xl text-muted hover:bg-light-bg transition-colors">
              <Moon className="w-5 h-5" />
            </button>
            <button className="p-2 rounded-xl text-muted hover:bg-light-bg transition-colors relative">
              <MessageSquare className="w-5 h-5" />
            </button>
            <button className="p-2 rounded-xl text-muted hover:bg-light-bg transition-colors relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-error border border-background"></span>
            </button>
            <div className="h-8 w-px bg-border mx-1"></div>
            
            {/* Profile Menu with clickable logout popup menu */}
            <button 
              onClick={logout}
              title="Log out"
              className="flex items-center gap-2 p-1 pr-3 rounded-xl hover:bg-error/5 hover:text-error transition-all group border border-transparent hover:border-error/10"
            >
              <img 
                src={storeProfile?.profile_image || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=100&auto=format&fit=crop"} 
                alt="Profile Logo" 
                className="w-8 h-8 rounded-full border border-border object-cover shrink-0" 
              />
              <div className="hidden md:block text-left mr-1">
                <p className="text-xs font-bold text-foreground leading-none group-hover:text-error transition-colors truncate max-w-[120px]">
                  {storeProfile?.store_name || user?.name || "Phoenix Coded"}
                </p>
                <p className="text-[10px] text-muted mt-0.5 capitalize leading-none truncate max-w-[120px]">
                  {storeProfile?.business_type || "Creator"}
                </p>
              </div>
              <LogOut className="w-4 h-4 text-muted group-hover:text-error transition-colors" />
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto bg-light-bg p-4 sm:p-6 lg:p-8">
          <div className="w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
