"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, ArrowRight, Store, ShoppingBag, ShieldCheck, 
  Upload, Check, CheckCircle2, AlertCircle, Info, Loader2, Sparkles,
  Smartphone, Monitor, Eye, Layout
} from "lucide-react";

type StepType = 1 | 2 | 3 | 4 | 5 | 6;

interface OnboardingData {
  storeName: string;
  storeSlug: string;
  category: string;
  logo: string | null;
  banner: string | null;
  sellerType: "individual" | "business";
  phoneNumber: string;
  country: string;
  city: string;
  businessName: string;
  productTypes: string[];
  expectedProducts: string;
}

const DEFAULT_DATA: OnboardingData = {
  storeName: "",
  storeSlug: "",
  category: "Code & Templates",
  logo: null,
  banner: null,
  sellerType: "individual",
  phoneNumber: "",
  country: "India",
  city: "",
  businessName: "",
  productTypes: ["digital"],
  expectedProducts: "1–10",
};

const CATEGORIES = [
  "Code & Templates",
  "UI & Design Assets",
  "AI & Automation",
  "Digital Books & Guides",
  "Audio & Video Tools",
  "Professional Services",
  "Other"
];

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

function OnboardingContent() {
  const router = useRouter();
  const [step, setStep] = useState<StepType>(1);
  const [data, setData] = useState<OnboardingData>(DEFAULT_DATA);
  const [slugChecking, setSlugChecking] = useState(false);
  const [slugAvailable, setSlugAvailable] = useState<boolean | null>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Load draft from LocalStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("the99cart_onboarding_draft");
    if (saved) {
      try {
        setData(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load onboarding draft", e);
      }
    }
  }, []);

  // Auto-save draft to LocalStorage
  const updateData = (fields: Partial<OnboardingData>) => {
    const updated = { ...data, ...fields };
    setData(updated);
    localStorage.setItem("the99cart_onboarding_draft", JSON.stringify(updated));
  };

  // Auto slugify when store name changes
  const handleStoreNameChange = (name: string) => {
    const slugified = name
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "") // Remove special characters
      .replace(/[\s_-]+/g, "-") // Replace spaces/underscores with hyphens
      .replace(/^-+|-+$/g, ""); // Trim leading/trailing hyphens

    updateData({ storeName: name, storeSlug: slugified });
    if (slugified.length >= 3) {
      checkSlugAvailability(slugified);
    } else {
      setSlugAvailable(null);
    }
  };

  // Live slug checker from backend
  const checkSlugAvailability = async (slug: string) => {
    setSlugChecking(true);
    setSlugAvailable(null);
    try {
      const token = localStorage.getItem("auth_token");
      const response = await fetch(`${API_URL}/seller/check-slug?slug=${slug}`, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      const res = await response.json();
      if (response.ok && res.success) {
        setSlugAvailable(res.data.available);
      } else {
        setSlugAvailable(false);
      }
    } catch (err) {
      console.error("Failed to check slug availability", err);
      setSlugAvailable(false);
    } finally {
      setSlugChecking(false);
    }
  };

  // Mock Uploads for Logo and Banner
  const handleImageUpload = async (type: "logo" | "banner") => {
    if (type === "logo") {
      setUploadingLogo(true);
      await new Promise((resolve) => setTimeout(resolve, 800));
      updateData({ logo: "https://images.unsplash.com/photo-1516876437184-593fda40c7cf?q=80&w=100&auto=format&fit=crop" });
      setUploadingLogo(false);
    } else {
      setUploadingBanner(true);
      await new Promise((resolve) => setTimeout(resolve, 1000));
      updateData({ banner: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=600&auto=format&fit=crop" });
      setUploadingBanner(false);
    }
  };

  // Handle Multi-select Product Types
  const toggleProductType = (type: string) => {
    const active = [...data.productTypes];
    if (active.includes(type)) {
      if (active.length > 1) {
        updateData({ productTypes: active.filter((t) => t !== type) });
      }
    } else {
      updateData({ productTypes: [...active, type] });
    }
  };

  // Complete onboarding and save to DB, transition to Step 6
  const handleFinish = async () => {
    setSaving(true);
    setError(null);
    try {
      const token = localStorage.getItem("auth_token");
      if (!token) {
        throw new Error("Authentication required. Please login again.");
      }

      const response = await fetch(`${API_URL}/seller/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          store_name: data.storeName,
          store_slug: data.storeSlug,
          phone: data.phoneNumber,
          business_type: data.sellerType === "business" ? `Business: ${data.businessName}` : "Individual/Creator",
          profile_image: data.logo,
          banner_image: data.banner,
          description: `Welcome to ${data.storeName}. We specialize in ${data.category} and high-quality digital templates.`
        })
      });

      const res = await response.json();

      if (!response.ok || !res.success) {
        throw new Error(res.message || "Failed to complete onboarding.");
      }

      // Write cookie securely so Next.js middleware instantly authorizes dashboard
      document.cookie = "onboarding_completed=true; path=/; max-age=604800; SameSite=Strict";

      localStorage.removeItem("the99cart_onboarding_draft");
      
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        try {
          const parsed = JSON.parse(storedUser);
          parsed.onboardingCompleted = true;
          localStorage.setItem("user", JSON.stringify(parsed));
        } catch (e) {
          console.error(e);
        }
      }
      
      localStorage.setItem("the99cart_checklist_completed", "0");
      setStep(6); // Go to Success Screen step
    } catch (err: any) {
      setError(err.message || "Onboarding failed. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const nextStep = () => {
    if (step < 6) setStep((step + 1) as StepType);
  };

  const prevStep = () => {
    if (step > 1 && step < 6) setStep((step - 1) as StepType);
  };

  const progressPercent = (step / 6) * 100;

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-950 text-slate-100 flex flex-col justify-between relative overflow-hidden font-sans">
      {/* Background gradients */}
      <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-r from-primary/20 via-secondary/15 to-purple-500/10 blur-[150px] rounded-full pointer-events-none" />

      {/* Header & Progress Bar */}
      <div className="w-full border-b border-slate-800/60 bg-slate-900/40 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {step > 1 && step < 6 && (
              <button 
                onClick={prevStep}
                className="w-10 h-10 border border-slate-800 rounded-xl flex items-center justify-center hover:bg-slate-800 text-slate-400 hover:text-slate-100 transition-all"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div>
              <span className="text-xs font-black text-secondary uppercase tracking-widest bg-gradient-to-r from-secondary to-primary bg-clip-text text-transparent">The99Cart Operating System</span>
              <h1 className="text-sm font-bold text-slate-300">Seller Onboarding Wizard</h1>
            </div>
          </div>
          
          {step < 6 && (
            <div className="text-right">
              <span className="text-xs font-bold text-slate-500">Step {step} of 6</span>
              <p className="text-xs font-black text-slate-300">{Math.round(progressPercent)}% Completed</p>
            </div>
          )}
        </div>
        
        {/* Progress Bar */}
        <div className="w-full h-1 bg-slate-900 relative">
          <motion.div 
            className="absolute left-0 top-0 h-full bg-gradient-to-r from-secondary to-primary"
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Main Form Area */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 z-10">
        <div className="w-full max-w-xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="bg-slate-900/60 border border-slate-800/80 backdrop-blur-xl rounded-[32px] p-6 sm:p-8 shadow-2xl relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-secondary to-primary" />

              {/* ─── STEP 1: Welcome Screen ─── */}
              {step === 1 && (
                <div className="space-y-6 text-center py-6">
                  <div className="w-18 h-18 rounded-2xl bg-gradient-to-br from-secondary/20 to-primary/10 text-secondary border border-secondary/25 flex items-center justify-center mx-auto mb-2 shadow-lg shadow-secondary/10">
                    <Store className="w-9 h-9" />
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-3xl font-black text-white tracking-tight">Create your storefront</h2>
                    <p className="text-slate-400 text-sm max-w-sm mx-auto leading-relaxed">
                      Configure your shop settings, auto-generate a unique domain slug, and prepare to go live globally.
                    </p>
                  </div>
                  <button 
                    onClick={nextStep}
                    className="w-full py-4 bg-gradient-to-r from-secondary to-primary text-white font-bold rounded-2xl hover:opacity-95 shadow-xl shadow-secondary/20 transition-all flex items-center justify-center gap-2 mt-4 cursor-pointer"
                  >
                    Start Setup <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* ─── STEP 2: Store Information ─── */}
              {step === 2 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-2xl font-black text-white mb-1 tracking-tight">Store Information</h2>
                    <p className="text-slate-400 text-xs">Pick a name and configure your store subdomain.</p>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-300">Store Name</label>
                    <input 
                      type="text" 
                      value={data.storeName}
                      onChange={(e) => handleStoreNameChange(e.target.value)}
                      className="w-full px-4 py-3.5 rounded-xl border border-slate-800 bg-slate-950 focus:outline-none focus:border-secondary transition-all text-sm text-slate-100 placeholder:text-slate-600"
                      placeholder="My Premium Assets"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-300">Store URL Slug Preview</label>
                      {slugChecking && <span className="text-[10px] text-slate-500 flex items-center gap-1"><Loader2 className="w-3 h-3 animate-spin" /> Verifying...</span>}
                      {slugAvailable === true && <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1"><Check className="w-3 h-3" /> Slug available</span>}
                      {slugAvailable === false && <span className="text-[10px] font-bold text-rose-500 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> Slug taken</span>}
                    </div>
                    <div className="flex items-center">
                      <input 
                        type="text" 
                        value={data.storeSlug}
                        onChange={(e) => {
                          const val = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "");
                          updateData({ storeSlug: val });
                          if (val.length >= 3) checkSlugAvailability(val);
                          else setSlugAvailable(null);
                        }}
                        className="flex-1 px-4 py-3.5 rounded-l-xl border-y border-l border-slate-800 bg-slate-950 focus:outline-none focus:border-secondary transition-all text-sm font-mono text-slate-100 placeholder:text-slate-700"
                        placeholder="my-shop"
                      />
                      <span className="px-4 py-3.5 bg-slate-900 border border-slate-800 rounded-r-xl text-xs font-bold text-slate-400">
                        .the99cart.com
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-300">Store Category</label>
                    <select 
                      value={data.category}
                      onChange={(e) => updateData({ category: e.target.value })}
                      className="w-full px-4 py-3.5 rounded-xl border border-slate-800 bg-slate-950 focus:outline-none focus:border-secondary transition-all text-sm text-slate-300 font-medium cursor-pointer"
                    >
                      {CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-300">Store Logo</label>
                      <button 
                        type="button"
                        onClick={() => handleImageUpload("logo")}
                        className="w-full h-24 border border-dashed border-slate-850 hover:border-secondary/50 rounded-2xl flex flex-col items-center justify-center hover:bg-slate-900/40 transition-all gap-1 overflow-hidden relative bg-slate-950/60 cursor-pointer"
                      >
                        {data.logo ? (
                          <img src={data.logo} alt="Logo" className="w-full h-full object-cover" />
                        ) : uploadingLogo ? (
                          <Loader2 className="w-5 h-5 animate-spin text-secondary" />
                        ) : (
                          <>
                            <Upload className="w-4 h-4 text-slate-500" />
                            <span className="text-[10px] text-slate-500 font-bold">1:1 Image</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-300">Store Banner</label>
                      <button 
                        type="button"
                        onClick={() => handleImageUpload("banner")}
                        className="w-full h-24 border border-dashed border-slate-855 hover:border-secondary/50 rounded-2xl flex flex-col items-center justify-center hover:bg-slate-900/40 transition-all gap-1 overflow-hidden relative bg-slate-950/60 cursor-pointer"
                      >
                        {data.banner ? (
                          <img src={data.banner} alt="Banner" className="w-full h-full object-cover" />
                        ) : uploadingBanner ? (
                          <Loader2 className="w-5 h-5 animate-spin text-secondary" />
                        ) : (
                          <>
                            <Upload className="w-4 h-4 text-slate-500" />
                            <span className="text-[10px] text-slate-500 font-bold">Banner Cover</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <button 
                    onClick={nextStep}
                    disabled={!data.storeName || slugAvailable !== true}
                    className="w-full py-3.5 bg-gradient-to-r from-secondary to-primary text-white font-bold rounded-xl hover:opacity-95 transition-all flex items-center justify-center gap-2 mt-4 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    Continue <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* ─── STEP 3: Business Details ─── */}
              {step === 3 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-2xl font-black text-white mb-1 tracking-tight">Business Details</h2>
                    <p className="text-slate-400 text-xs">Verify your identification and contact details.</p>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-300">Seller Classification</label>
                    <div className="grid grid-cols-2 gap-3">
                      <button 
                        type="button"
                        onClick={() => updateData({ sellerType: "individual" })}
                        className={`py-3.5 px-4 rounded-xl border text-sm font-bold transition-all cursor-pointer ${
                          data.sellerType === "individual" 
                            ? "border-secondary bg-secondary/10 text-secondary" 
                            : "border-slate-800 hover:bg-slate-900/50 text-slate-400"
                        }`}
                      >
                        Individual / Creator
                      </button>
                      <button 
                        type="button"
                        onClick={() => updateData({ sellerType: "business" })}
                        className={`py-3.5 px-4 rounded-xl border text-sm font-bold transition-all cursor-pointer ${
                          data.sellerType === "business" 
                            ? "border-secondary bg-secondary/10 text-secondary" 
                            : "border-slate-800 hover:bg-slate-900/50 text-slate-400"
                        }`}
                      >
                        Registered Business
                      </button>
                    </div>
                  </div>

                  {data.sellerType === "business" && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="space-y-2">
                      <label className="text-xs font-bold text-slate-300">Business/Company Name</label>
                      <input 
                        type="text" 
                        value={data.businessName}
                        onChange={(e) => updateData({ businessName: e.target.value })}
                        className="w-full px-4 py-3.5 rounded-xl border border-slate-800 bg-slate-950 focus:outline-none focus:border-secondary transition-all text-sm text-slate-100"
                        placeholder="StudioX Inc."
                      />
                    </motion.div>
                  )}

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-300">Phone Number</label>
                    <input 
                      type="tel" 
                      value={data.phoneNumber}
                      onChange={(e) => updateData({ phoneNumber: e.target.value })}
                      className="w-full px-4 py-3.5 rounded-xl border border-slate-800 bg-slate-950 focus:outline-none focus:border-secondary transition-all text-sm text-slate-100"
                      placeholder="+91 99999 88888"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-300">Country</label>
                      <input 
                        type="text" 
                        value={data.country}
                        onChange={(e) => updateData({ country: e.target.value })}
                        className="w-full px-4 py-3.5 rounded-xl border border-slate-800 bg-slate-950 focus:outline-none focus:border-secondary transition-all text-sm text-slate-100"
                        placeholder="India"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-300">City</label>
                      <input 
                        type="text" 
                        value={data.city}
                        onChange={(e) => updateData({ city: e.target.value })}
                        className="w-full px-4 py-3.5 rounded-xl border border-slate-800 bg-slate-950 focus:outline-none focus:border-secondary transition-all text-sm text-slate-100"
                        placeholder="Mumbai"
                      />
                    </div>
                  </div>

                  <button 
                    onClick={nextStep}
                    disabled={!data.phoneNumber || !data.city || (data.sellerType === "business" && !data.businessName)}
                    className="w-full py-3.5 bg-gradient-to-r from-secondary to-primary text-white font-bold rounded-xl hover:opacity-95 transition-all flex items-center justify-center gap-2 mt-4 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    Continue <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* ─── STEP 4: Preferences ─── */}
              {step === 4 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-2xl font-black text-white mb-1 tracking-tight">Selling Preferences</h2>
                    <p className="text-slate-400 text-xs">Configure your digital inventory catalogs.</p>
                  </div>

                  <div className="space-y-2.5">
                    <label className="text-xs font-bold text-slate-300">Select product catalog models:</label>
                    <div className="space-y-2">
                      {[
                        { id: "digital", title: "Digital Downloads", desc: "Software, ZIP codes, Figma, templates, books" },
                        { id: "physical", title: "Physical Items", desc: "Custom hardware, prints, customized items" },
                        { id: "services", title: "Consulting & Services", desc: "Setup, integration, design services" }
                      ].map((item) => {
                        const active = data.productTypes.includes(item.id);
                        return (
                          <button 
                            key={item.id}
                            type="button"
                            onClick={() => toggleProductType(item.id)}
                            className={`w-full p-4 rounded-xl border text-left flex items-start gap-3 transition-all cursor-pointer ${
                              active 
                                ? "border-secondary bg-secondary/5 text-slate-100" 
                                : "border-slate-800 hover:bg-slate-900/30 text-slate-400"
                            }`}
                          >
                            <div className={`w-5 h-5 rounded-md border flex items-center justify-center mt-0.5 shrink-0 ${
                              active ? "border-secondary bg-secondary text-white" : "border-slate-800 bg-slate-950"
                            }`}>
                              {active && <Check className="w-3.5 h-3.5" />}
                            </div>
                            <div>
                              <p className="text-sm font-bold text-slate-200">{item.title}</p>
                              <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-300">Expected catalog listings count:</label>
                    <div className="grid grid-cols-4 gap-2">
                      {["1–10", "10–50", "50–100", "100+"].map((count) => {
                        const active = data.expectedProducts === count;
                        return (
                          <button 
                            key={count}
                            type="button"
                            onClick={() => updateData({ expectedProducts: count })}
                            className={`py-3 rounded-xl border text-xs font-bold transition-all text-center cursor-pointer ${
                              active 
                                ? "border-secondary bg-secondary/15 text-secondary" 
                                : "border-slate-800 hover:bg-slate-900/30 text-slate-400"
                            }`}
                          >
                            {count}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button 
                    onClick={nextStep}
                    className="w-full py-3.5 bg-gradient-to-r from-secondary to-primary text-white font-bold rounded-xl hover:opacity-95 transition-all flex items-center justify-center gap-2 mt-4 cursor-pointer"
                  >
                    Continue <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* ─── STEP 5: Store Preview ─── */}
              {step === 5 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-2xl font-black text-white mb-1 tracking-tight">Onboarding Preview</h2>
                    <p className="text-slate-400 text-xs">Verify your subdomain settings before creation.</p>
                  </div>

                  <div className="bg-slate-950 border border-slate-850 rounded-2xl p-5 relative overflow-hidden shadow-inner">
                    <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-secondary to-primary" />
                    
                    {data.banner && (
                      <div className="w-full h-20 rounded-xl overflow-hidden mb-4 relative opacity-80">
                        <img src={data.banner} alt="Banner" className="w-full h-full object-cover" />
                      </div>
                    )}

                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-xl border border-slate-800 bg-slate-900 flex items-center justify-center shrink-0 overflow-hidden shadow-lg">
                        {data.logo ? (
                          <img src={data.logo} alt="Logo" className="w-full h-full object-cover" />
                        ) : (
                          <Store className="w-7 h-7 text-slate-500" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-base text-white truncate">{data.storeName || "My Store"}</h3>
                        <p className="text-xs font-bold text-secondary truncate">{data.storeSlug || "slug"}.the99cart.com</p>
                        <span className="inline-block px-2.5 py-0.5 bg-secondary/10 border border-secondary/25 text-secondary text-[9px] font-black uppercase tracking-wider rounded-full mt-1">
                          {data.category}
                        </span>
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-900 grid grid-cols-2 gap-4 text-xs">
                      <div>
                        <span className="text-slate-500 font-bold">Category Scope</span>
                        <p className="font-bold text-slate-300 mt-0.5 capitalize">{data.sellerType}</p>
                      </div>
                      <div>
                        <span className="text-slate-500 font-bold">Product Catalogs</span>
                        <p className="font-bold text-slate-300 mt-0.5 capitalize">{data.productTypes.join(", ")}</p>
                      </div>
                    </div>
                  </div>

                  {error && (
                    <div className="p-4 bg-rose-500/10 border border-rose-500/25 rounded-2xl flex items-start gap-2.5 text-rose-400 text-xs font-semibold">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
                      <div className="flex-1">
                        <p className="font-bold">Deployment Issue</p>
                        <p className="font-medium mt-0.5 opacity-90">{error}</p>
                      </div>
                    </div>
                  )}

                  <button 
                    onClick={handleFinish}
                    disabled={saving}
                    className="w-full py-4 bg-gradient-to-r from-secondary to-primary text-white font-bold rounded-xl hover:opacity-95 shadow-xl shadow-secondary/25 transition-all flex items-center justify-center gap-2 mt-4 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {saving ? (
                      <>
                        Provisioning Store... <Loader2 className="w-4 h-4 animate-spin text-white" />
                      </>
                    ) : (
                      <>
                        Deploy Storefront <CheckCircle2 className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* ─── STEP 6: Success Screen ─── */}
              {step === 6 && (
                <div className="space-y-6 text-center py-4">
                  <div className="w-18 h-18 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto mb-2 border border-emerald-500/20 shadow-lg shadow-emerald-500/5">
                    <Sparkles className="w-9 h-9 animate-pulse" />
                  </div>

                  <div className="space-y-2">
                    <h2 className="text-3xl font-black text-white tracking-tight">Your store is live! 🚀</h2>
                    <p className="text-slate-400 text-xs max-w-sm mx-auto leading-relaxed">
                      Congratulations! Your digital operating storefront **{data.storeName}** has been successfully deployed.
                    </p>
                  </div>

                  <div className="p-4 bg-slate-950 border border-slate-900 rounded-2xl flex flex-col items-center">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Store Domain</span>
                    <a 
                      href={`http://${data.storeSlug}.the99cart.com`} 
                      target="_blank" 
                      rel="noreferrer"
                      className="text-base font-black text-secondary hover:underline break-all"
                    >
                      {data.storeSlug}.the99cart.com
                    </a>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
                    <button 
                      onClick={() => router.push("/dashboard/seller")}
                      className="h-13 bg-gradient-to-r from-secondary to-primary text-white font-bold rounded-xl hover:opacity-95 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-secondary/10"
                    >
                      Go to Dashboard <ArrowRight className="w-4 h-4" />
                    </button>
                    <a 
                      href={`/store/${data.storeSlug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-13 border border-slate-800 text-slate-300 font-bold rounded-xl hover:bg-slate-900/40 transition-all flex items-center justify-center cursor-pointer"
                    >
                      Visit Store
                    </a>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Footer */}
      {step < 6 && (
        <div className="w-full border-t border-slate-800/40 bg-slate-900/20 py-4">
          <div className="max-w-4xl mx-auto px-4 flex justify-between items-center text-xs">
            <span className="text-slate-500">Draft saved to browser local session</span>
            <button 
              onClick={() => {
                if (confirm("Reset onboarding data? All drafts will be permanently cleared.")) {
                  localStorage.removeItem("the99cart_onboarding_draft");
                  setData(DEFAULT_DATA);
                  setStep(1);
                  setSlugAvailable(null);
                }
              }} 
              className="text-slate-500 hover:text-slate-300 font-bold hover:underline cursor-pointer"
            >
              Reset Draft
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-10 h-10 animate-spin text-secondary" />
          <p className="text-sm font-bold text-slate-500">Mounting client wizard modules...</p>
        </div>
      </div>
    }>
      <OnboardingContent />
    </Suspense>
  );
}
