"use client";

import { useState, useEffect } from "react";
import { 
  CheckCircle2, Flame, Award, ArrowRight, Sparkles, Copy, 
  Check, User, Image, CreditCard, PlusCircle, Share2, AlertCircle,
  HelpCircle, ChevronRight, MessageSquare, TrendingUp, Loader2
} from "lucide-react";
import Link from "next/link";

interface ChecklistItem {
  id: number;
  label: string;
  desc: string;
  completed: boolean;
  link: string;
  actionLabel: string;
}

export default function GettingStartedPage() {
  const [storeName, setStoreName] = useState("Store Owner");
  const [storeSlug, setStoreSlug] = useState("");
  const [copied, setCopied] = useState(false);
  const [aiScenario, setAiScenario] = useState("conversion");
  const [aiTips, setAiTips] = useState<any[]>([]);
  const [aiLoading, setAiLoading] = useState(false);

  const [checklist, setChecklist] = useState<ChecklistItem[]>([
    { id: 1, label: "Complete profile details", desc: "Update bio, contact email, and phone info.", completed: false, link: "/dashboard/seller/settings", actionLabel: "Edit Profile" },
    { id: 2, label: "Upload store logo", desc: "Upload a square emblem to brand your store.", completed: false, link: "/dashboard/seller/store-builder", actionLabel: "Add Logo" },
    { id: 3, label: "Upload storefront banner", desc: "Personalize your public banner image cover.", completed: false, link: "/dashboard/seller/store-builder", actionLabel: "Add Banner" },
    { id: 4, label: "Link bank payment details", desc: "Configure your withdrawal details for payouts.", completed: false, link: "/dashboard/seller/payments", actionLabel: "Set Payouts" },
    { id: 5, label: "Create first product", desc: "Add details, files, and specifications.", completed: false, link: "/dashboard/seller/products/new", actionLabel: "Create Product" },
    { id: 6, label: "Publish first product", desc: "Switch product status to Active to list it online.", completed: false, link: "/dashboard/seller/products", actionLabel: "View Catalog" },
    { id: 7, label: "Share store subdomain", desc: "Copy and share your subdomain URL to socials.", completed: false, link: "#", actionLabel: "Copy URL" }
  ]);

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
      setStoreName("Phoenix Coded Store");
      setStoreSlug("phoenix");
      
      setChecklist(prev => prev.map((item, index) => ({
        ...item,
        completed: index < 5 // mark first 5 items completed
      })));
    } else {
      const fetchProfile = async () => {
        try {
          const token = localStorage.getItem("auth_token");
          if (!token) return;
          const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
          const response = await fetch(`${API_URL}/seller/profile`, {
            headers: { "Authorization": `Bearer ${token}` }
          });
          const res = await response.json();
          if (response.ok && res.success && res.data) {
            setStoreName(res.data.store_name || "Store Owner");
            setStoreSlug(res.data.store_slug || "");
            
            const updated = [
              { id: 1, label: "Complete profile details", desc: "Update bio, contact email, and phone info.", completed: false, link: "/dashboard/seller/settings", actionLabel: "Edit Profile" },
              { id: 2, label: "Upload store logo", desc: "Upload a square emblem to brand your store.", completed: false, link: "/dashboard/seller/store-builder", actionLabel: "Add Logo" },
              { id: 3, label: "Upload storefront banner", desc: "Personalize your public banner image cover.", completed: false, link: "/dashboard/seller/store-builder", actionLabel: "Add Banner" },
              { id: 4, label: "Link bank payment details", desc: "Configure your withdrawal details for payouts.", completed: false, link: "/dashboard/seller/payments", actionLabel: "Set Payouts" },
              { id: 5, label: "Create first product", desc: "Add details, files, and specifications.", completed: false, link: "/dashboard/seller/products/new", actionLabel: "Create Product" },
              { id: 6, label: "Publish first product", desc: "Switch product status to Active to list it online.", completed: false, link: "/dashboard/seller/products", actionLabel: "View Catalog" },
              { id: 7, label: "Share store subdomain", desc: "Copy and share your subdomain URL to socials.", completed: false, link: "#", actionLabel: "Copy URL" }
            ];

            if (res.data.store_name) updated[0].completed = true;
            if (res.data.logo_url || res.data.profile_image) updated[1].completed = true;
            if (res.data.banner_image) updated[2].completed = true;
            if (res.data.phone) updated[3].completed = true;
            
            const prodRes = await fetch(`${API_URL}/products/my-products`, {
              headers: { "Authorization": `Bearer ${token}` }
            });
            const prods = await prodRes.json();
            if (prodRes.ok && prods.success && prods.data && prods.data.length > 0) {
              updated[4].completed = true;
              const hasActive = prods.data.some((p: any) => p.status === 'active');
              if (hasActive) updated[5].completed = true;
            }
            
            setChecklist(updated);
          }
        } catch (err) {
          console.error(err);
        }
      };
      fetchProfile();
    }
  }, [dummyMode]);

  const toggleItem = (id: number) => {
    setChecklist(prev => prev.map(item => item.id === id ? { ...item, completed: !item.completed } : item));
  };

  const getStoreUrl = () => {
    if (typeof window !== "undefined") {
      const hostname = window.location.hostname;
      if (hostname.includes("localhost") || hostname.includes("lvh.me")) {
        return `http://${storeSlug || "shop"}.lvh.me:3001`;
      }
    }
    return `https://${storeSlug || "shop"}.the99cart.com`;
  };

  const copyStoreLink = () => {
    navigator.clipboard.writeText(getStoreUrl());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    // Mark share checklist item as completed
    setChecklist(prev => prev.map(item => item.id === 7 ? { ...item, completed: true } : item));
  };

  const triggerAiAssistant = async () => {
    setAiLoading(true);
    setAiTips([]);
    try {
      const token = localStorage.getItem("auth_token");
      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
      const payload = aiScenario === "conversion" 
        ? { conversionRate: "1.2", bounceRate: "45" }
        : { conversionRate: "3.5", bounceRate: "75" };

      const response = await fetch(`${API_URL}/seller/ai-growth`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      const res = await response.json();
      if (response.ok && res.success) {
        setAiTips(res.data.tips);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAiLoading(false);
    }
  };

  const completedCount = checklist.filter(c => c.completed).length;
  const progressPercent = (completedCount / checklist.length) * 100;

  const milestones = [
    { label: "First Sale", target: "1 Sale", achieved: dummyMode },
    { label: "Bronze Seller", target: "5 Sales", achieved: dummyMode },
    { label: "Silver Seller", target: "50 Sales", achieved: false },
    { label: "Gold Seller", target: "500 Sales", achieved: false },
    { label: "₹10,000 Revenue", target: "₹10,000", achieved: dummyMode },
    { label: "₹50,050 Revenue", target: "₹50,000", achieved: dummyMode },
    { label: "₹1 Lakh Club", target: "₹1,00,000", achieved: false },
    { label: "Repeat Customers", target: "5 Repeat Customers", achieved: false },
    { label: "Top Seller Badge", target: "Rank in Top 10%", achieved: dummyMode }
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500 text-slate-800">
      
      {/* Welcome Banner */}
      <div className="relative bg-white border border-border rounded-3xl p-6 md:p-8 overflow-hidden shadow-md shadow-slate-100/50">
        <div className="absolute top-[-30%] right-[-10%] w-[350px] h-[250px] bg-gradient-to-br from-primary/10 to-secondary/5 blur-[100px] rounded-full pointer-events-none" />
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
          <div className="space-y-2">
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Welcome to The99Cart, {storeName}!</h1>
            <p className="text-slate-500 text-sm max-w-xl font-medium leading-relaxed">
              Let's complete your onboarding checklist, share your brand storefront, and unlock high-sales achievements!
            </p>
          </div>
          {storeSlug && (
            <div className="bg-slate-50 border border-border rounded-2xl p-4 flex flex-col gap-1 w-full md:w-auto min-w-[280px] shadow-sm">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Branded URL Link</span>
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-extrabold text-primary font-mono truncate max-w-[200px]">{storeSlug}.the99cart.com</span>
                <button onClick={copyStoreLink} className="p-2 bg-white border border-border hover:bg-slate-50 rounded-xl transition-all text-slate-600 shadow-sm">
                  {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Progress & Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-border rounded-3xl p-6 md:p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Onboarding Launch Checklist</h2>
                <p className="text-slate-500 text-xs mt-0.5 font-medium">Follow these setup items to complete your store directory activation.</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-xs font-bold text-slate-400">Progress</span>
                <span className="px-3 py-1.5 bg-primary/10 border border-primary/20 rounded-full text-xs font-extrabold text-primary">
                  {completedCount} / {checklist.length} Completed
                </span>
              </div>
            </div>

            {/* Checklist progress bar */}
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mb-6 border border-slate-200/30">
              <div className="h-full bg-gradient-to-r from-secondary to-primary transition-all duration-500" style={{ width: `${progressPercent}%` }} />
            </div>

            {/* Checklist list */}
            <div className="space-y-3">
              {checklist.map((item) => (
                <div 
                  key={item.id}
                  onClick={() => toggleItem(item.id)}
                  className={`p-4 rounded-2xl border text-left cursor-pointer transition-all flex items-center justify-between gap-4 ${
                    item.completed 
                      ? "border-emerald-250 bg-emerald-500/[0.02]" 
                      : "border-slate-100 bg-slate-50/50 hover:bg-slate-100/50"
                  }`}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className={`w-5.5 h-5.5 rounded-lg border flex items-center justify-center shrink-0 ${
                      item.completed ? "border-emerald-500 bg-emerald-500 text-white" : "border-slate-300 bg-white"
                    }`}>
                      {item.completed && <Check className="w-3.5 h-3.5" />}
                    </div>
                    <div className="min-w-0">
                      <p className={`text-sm font-bold truncate ${item.completed ? "text-slate-400 line-through" : "text-slate-800"}`}>{item.label}</p>
                      <p className="text-xs text-slate-400 mt-0.5 line-clamp-1 font-semibold">{item.desc}</p>
                    </div>
                  </div>
                  {item.link !== "#" ? (
                    <Link 
                      href={item.link} 
                      onClick={(e) => e.stopPropagation()}
                      className="px-4 py-2 border border-border hover:bg-slate-50 bg-white rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 transition-all shrink-0 shadow-sm"
                    >
                      {item.actionLabel}
                    </Link>
                  ) : (
                    <button 
                      onClick={(e) => { e.stopPropagation(); copyStoreLink(); }}
                      className="px-4 py-2 border border-border hover:bg-slate-50 bg-white rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 transition-all shrink-0 shadow-sm"
                    >
                      {item.actionLabel}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* AI Growth Assistant */}
        <div className="bg-white border border-border rounded-3xl p-6 flex flex-col justify-between shadow-sm relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-[3px] bg-secondary" />
          
          <div className="space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary/10 border border-secondary/20 text-secondary text-[10px] font-black uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" /> AI Growth Assistant
            </div>
            <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">Generate Sales Boost Recommendations</h3>
            <p className="text-slate-500 text-xs leading-relaxed font-semibold">
              Select an optimization scenario below to receive dynamic, custom tips to grow your storefront sales.
            </p>
            
            <div className="space-y-2 pt-2">
              <button 
                onClick={() => setAiScenario("conversion")}
                className={`w-full p-3 rounded-xl border text-left flex items-center justify-between text-xs font-bold transition-all cursor-pointer ${
                  aiScenario === "conversion" ? "border-secondary bg-secondary/5 text-slate-900" : "border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100/50"
                }`}
              >
                <span>Scenario: Low conversion rates (&lt; 2%)</span>
                <ChevronRight className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setAiScenario("traffic")}
                className={`w-full p-3 rounded-xl border text-left flex items-center justify-between text-xs font-bold transition-all cursor-pointer ${
                  aiScenario === "traffic" ? "border-secondary bg-secondary/5 text-slate-900" : "border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100/50"
                }`}
              >
                <span>Scenario: Storefront bounce rates &gt; 60%</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {aiTips.length > 0 && (
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3 animate-in slide-in-from-bottom duration-300">
                {aiTips.map((tip, i) => (
                  <div key={i} className="space-y-1">
                    <p className="text-xs font-black text-rose-500 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" /> {tip.issue}
                    </p>
                    <p className="text-xs text-slate-500 font-semibold leading-relaxed">{tip.solution}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button 
            onClick={triggerAiAssistant}
            disabled={aiLoading}
            className="w-full py-3.5 bg-gradient-to-r from-secondary to-primary text-white font-bold rounded-2xl hover:opacity-95 transition-all mt-6 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 shadow-md shadow-primary/10"
          >
            {aiLoading ? (
              <>Analyzing analytics... <Loader2 className="w-4 h-4 animate-spin text-white" /></>
            ) : (
              <>AI growth audit <Sparkles className="w-4 h-4" /></>
            )}
          </button>
        </div>
      </div>

      {/* Milestones Tracker */}
      <div className="bg-white border border-border rounded-3xl p-6 md:p-8 shadow-sm">
        <h2 className="text-xl font-extrabold text-slate-900 mb-6 tracking-tight flex items-center gap-2">
          <Award className="w-6 h-6 text-primary" /> Milestones & badges
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-9 gap-4">
          {milestones.map((m, i) => (
            <div key={i} className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col items-center justify-between text-center min-h-[110px] opacity-60 hover:opacity-100 transition-opacity cursor-pointer shadow-sm">
              <div className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-700 leading-tight">{m.label}</p>
                <p className="text-[8px] text-slate-400 font-bold uppercase tracking-wider mt-1">{m.target}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Community Achievements & Motivation */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-border rounded-3xl p-6 flex flex-col justify-between shadow-sm">
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <Flame className="w-5 h-5 text-secondary" /> Community achievements
            </h3>
            <p className="text-slate-500 text-xs leading-relaxed font-semibold">
              Realtime feed showing accomplishments of top sellers across The99Cart ecosystem. You're part of a growing marketplace!
            </p>
            <div className="space-y-3 pt-2">
              {[
                { seller: "AblePro Studio", prize: "Unlocked ₹1L Club Milestone!", date: "10 mins ago" },
                { seller: "SaaSBoiler Inc.", prize: "Achieved Top Seller Badge rank!", date: "1 hour ago" },
                { seller: "DesignAtomic", prize: "Made their First Sale today!", date: "3 hours ago" }
              ].map((c, i) => (
                <div key={i} className="flex justify-between items-center text-xs p-3 bg-slate-50 border border-slate-250 rounded-xl">
                  <div>
                    <span className="font-bold text-slate-800">{c.seller}</span>
                    <p className="text-slate-500 text-[10px] mt-0.5 font-semibold">{c.prize}</p>
                  </div>
                  <span className="text-[9px] font-bold text-slate-400">{c.date}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white border border-border rounded-3xl p-6 flex flex-col justify-between shadow-sm">
          <div className="space-y-3">
            <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-primary" /> Need assistance?
            </h3>
            <p className="text-slate-500 text-xs leading-relaxed font-semibold">
              We provide active 24/7 developer assistance. If you have setup queries, check out our learning modules or create support tickets instantly.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-6">
            <Link href="/dashboard/seller/support" className="py-3 text-center border border-border bg-white hover:bg-slate-50 rounded-2xl text-xs font-bold text-slate-600 hover:text-slate-900 transition-all shadow-sm">
              Learning Center
            </Link>
            <Link href="/dashboard/seller/support" className="py-3 text-center bg-primary text-white rounded-2xl text-xs font-bold hover:bg-primary/95 transition-all shadow-md shadow-primary/10">
              Submit Ticket
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
