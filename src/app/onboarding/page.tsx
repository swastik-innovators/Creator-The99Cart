"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, ArrowRight, Store, ShoppingBag, ShieldCheck, 
  Upload, Check, CheckCircle2, AlertCircle, Info, Loader2, Sparkles
} from "lucide-react";

type StepType = 1 | 2 | 3 | 4 | 5;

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
  category: "Digital Products",
  logo: null,
  banner: null,
  sellerType: "individual",
  phoneNumber: "",
  country: "United States",
  city: "",
  businessName: "",
  productTypes: ["digital"],
  expectedProducts: "1-10",
};

const CATEGORIES = [
  "Digital Products",
  "Fashion & Apparel",
  "Electronics",
  "Home & Living",
  "Beauty & Cosmetics",
  "Books & Learning",
  "Services & Consulting",
  "Other"
];

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

function OnboardingContent() {
  const router = useRouter();
  const [step, setStep] = useState<StepType>(1);
  const [data, setData] = useState<OnboardingData>(DEFAULT_DATA);
  const [slugChecking, setSlugChecking] = useState(false);
  const [slugAvailable, setSlugAvailable] = useState<boolean | null>(null);
  const [completed, setCompleted] = useState(false);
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

  // Auto slugify when store name changes (only if slug was empty or matched previous auto-generated slug)
  const handleStoreNameChange = (name: string) => {
    const slugified = name
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "") // Remove special characters
      .replace(/[\s_-]+/g, "-") // Replace spaces/underscores with hyphens
      .replace(/^-+|-+$/g, ""); // Trim leading/trailing hyphens

    // Update both, check slug availability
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

  // Mock Uploads
  const handleImageUpload = async (type: "logo" | "banner") => {
    if (type === "logo") {
      setUploadingLogo(true);
      await new Promise((resolve) => setTimeout(resolve, 800));
      updateData({ logo: "https://images.unsplash.com/photo-1516876437184-593fda40c7cf?q=80&w=100&auto=format&fit=crop" });
      setUploadingLogo(false);
    } else {
      setUploadingBanner(true);
      await new Promise((resolve) => setTimeout(resolve, 1000));
      updateData({ banner: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=400&auto=format&fit=crop" });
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

  // Complete onboarding and save to DB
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
          description: `Welcome to ${data.storeName}. We specialize in ${data.category} and digital templates.`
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
      setCompleted(true);
    } catch (err: any) {
      setError(err.message || "Onboarding failed. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const nextStep = () => {
    if (step < 5) setStep((step + 1) as StepType);
  };

  const prevStep = () => {
    if (step > 1) setStep((step - 1) as StepType);
  };

  // Progress Bar Width
  const progressPercent = (step / 5) * 100;

  if (completed) {
    return (
      <div className="flex min-h-[calc(100vh-64px)] items-center justify-center bg-background p-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-lg bg-background border border-border rounded-3xl p-8 text-center shadow-2xl relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-secondary to-primary" />
          
          <div className="w-20 h-20 rounded-full bg-secondary/10 text-secondary flex items-center justify-center mx-auto mb-6">
            <Sparkles className="w-10 h-10 animate-pulse" />
          </div>

          <h2 className="text-3xl font-extrabold text-foreground mb-3 tracking-tight">Your store is ready! 🎉</h2>
          <p className="text-muted text-sm mb-6 max-w-md mx-auto">
            Congratulations! Your custom digital storefront **{data.storeName}** has been successfully provisioned.
          </p>

          <div className="p-4 bg-light-bg border border-border rounded-2xl mb-8 flex flex-col items-center">
            <span className="text-xs font-bold text-muted uppercase tracking-wider mb-1">Your Store Subdomain URL</span>
            <a 
              href={`http://${data.storeSlug}.the99cart.com`} 
              target="_blank" 
              rel="noreferrer"
              className="text-lg font-black text-secondary hover:underline break-all"
            >
              {data.storeSlug}.the99cart.com
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button 
              onClick={() => router.push("/dashboard/seller")}
              className="h-13 bg-secondary text-white font-bold rounded-xl hover:bg-secondary/90 shadow-lg shadow-secondary/25 transition-all flex items-center justify-center gap-2"
            >
              Go to Dashboard <ArrowRight className="w-4 h-4" />
            </button>
            <a 
              href={`/store/${data.storeSlug}`}
              className="h-13 border border-border text-foreground font-bold rounded-xl hover:bg-light-bg transition-all flex items-center justify-center"
            >
              Visit Store
            </a>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-background flex flex-col justify-between">
      
      {/* ─── Header & Progress ─── */}
      <div className="w-full border-b border-border bg-background sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {step > 1 && (
              <button 
                onClick={prevStep}
                className="w-10 h-10 border border-border rounded-xl flex items-center justify-center hover:bg-light-bg text-muted hover:text-foreground transition-all"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div>
              <span className="text-xs font-black text-secondary uppercase tracking-widest">Seller Onboarding</span>
              <h1 className="text-sm font-bold text-foreground">Set up your brand</h1>
            </div>
          </div>
          
          <div className="text-right">
            <span className="text-xs font-bold text-muted">Step {step} of 5</span>
            <p className="text-xs font-black text-foreground">{Math.round(progressPercent)}% Completed</p>
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="w-full h-1 bg-border relative">
          <motion.div 
            className="absolute left-0 top-0 h-full bg-secondary"
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* ─── Main Onboarding Card ─── */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="bg-background border border-border rounded-3xl p-6 sm:p-8 shadow-xl"
            >
              {/* ─── STEP 1: Welcome Screen ─── */}
              {step === 1 && (
                <div className="space-y-6 text-center py-6">
                  <div className="w-16 h-16 rounded-2xl bg-secondary/10 text-secondary flex items-center justify-center mx-auto mb-2">
                    <Store className="w-8 h-8" />
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-3xl font-extrabold text-foreground tracking-tight">Welcome to The99cart</h2>
                    <p className="text-muted text-sm max-w-sm mx-auto">
                      Let's set up your premium digital store and link your personal subdomain in under 2 minutes.
                    </p>
                  </div>
                  <button 
                    onClick={nextStep}
                    className="w-full py-3.5 bg-secondary text-white font-bold rounded-xl hover:bg-secondary/90 shadow-lg shadow-secondary/25 transition-all flex items-center justify-center gap-2 mt-4"
                  >
                    Start Setup <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* ─── STEP 2: Store Info ─── */}
              {step === 2 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-2xl font-extrabold text-foreground mb-1 tracking-tight">Store Information</h2>
                    <p className="text-muted text-xs">Configure your seller identity and storefront subdomain.</p>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-foreground">Store Name</label>
                    <input 
                      type="text" 
                      value={data.storeName}
                      onChange={(e) => handleStoreNameChange(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-secondary focus:bg-background transition-all text-sm"
                      placeholder="My Premium Assets"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-foreground">Store URL Subdomain</label>
                      {slugChecking && <span className="text-[10px] text-muted flex items-center gap-1"><Loader2 className="w-3 h-3 animate-spin" /> Checking...</span>}
                      {slugAvailable === true && <span className="text-[10px] font-bold text-success flex items-center gap-1"><Check className="w-3 h-3" /> Subdomain Available</span>}
                      {slugAvailable === false && <span className="text-[10px] font-bold text-error flex items-center gap-1"><AlertCircle className="w-3 h-3" /> Reserved or Taken</span>}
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
                        className="flex-1 px-4 py-3 rounded-l-xl border-y border-l border-border bg-light-bg focus:outline-none focus:border-secondary focus:bg-background transition-all text-sm font-mono"
                        placeholder="my-shop"
                      />
                      <span className="px-4 py-3 bg-light-bg border border-border rounded-r-xl text-xs font-bold text-muted">
                        .the99cart.com
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-foreground">Primary Store Category</label>
                    <select 
                      value={data.category}
                      onChange={(e) => updateData({ category: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-secondary focus:bg-background transition-all text-sm font-medium"
                    >
                      {CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-foreground">Store Logo (Optional)</label>
                      <button 
                        type="button"
                        onClick={() => handleImageUpload("logo")}
                        className="w-full h-24 border border-dashed border-border rounded-2xl flex flex-col items-center justify-center hover:bg-light-bg transition-all gap-1 overflow-hidden relative"
                      >
                        {data.logo ? (
                          <img src={data.logo} alt="Logo" className="w-full h-full object-cover" />
                        ) : uploadingLogo ? (
                          <Loader2 className="w-5 h-5 animate-spin text-secondary" />
                        ) : (
                          <>
                            <Upload className="w-4 h-4 text-muted" />
                            <span className="text-[10px] text-muted font-medium">Upload PNG/JPG</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-foreground">Store Banner (Optional)</label>
                      <button 
                        type="button"
                        onClick={() => handleImageUpload("banner")}
                        className="w-full h-24 border border-dashed border-border rounded-2xl flex flex-col items-center justify-center hover:bg-light-bg transition-all gap-1 overflow-hidden relative"
                      >
                        {data.banner ? (
                          <img src={data.banner} alt="Banner" className="w-full h-full object-cover" />
                        ) : uploadingBanner ? (
                          <Loader2 className="w-5 h-5 animate-spin text-secondary" />
                        ) : (
                          <>
                            <Upload className="w-4 h-4 text-muted" />
                            <span className="text-[10px] text-muted font-medium">Upload PNG/JPG</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <button 
                    onClick={nextStep}
                    disabled={!data.storeName || slugAvailable !== true}
                    className="w-full py-3.5 bg-secondary text-white font-bold rounded-xl hover:bg-secondary/90 shadow-lg shadow-secondary/25 transition-all flex items-center justify-center gap-2 mt-4 disabled:opacity-50"
                  >
                    Next Step <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* ─── STEP 3: Business Details ─── */}
              {step === 3 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-2xl font-extrabold text-foreground mb-1 tracking-tight">Business Details</h2>
                    <p className="text-muted text-xs">Verify your seller account configuration.</p>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-foreground">Seller Classification</label>
                    <div className="grid grid-cols-2 gap-3">
                      <button 
                        type="button"
                        onClick={() => updateData({ sellerType: "individual" })}
                        className={`py-3.5 px-4 rounded-xl border text-sm font-bold transition-all ${
                          data.sellerType === "individual" 
                            ? "border-secondary bg-secondary/5 text-secondary" 
                            : "border-border hover:bg-light-bg text-muted"
                        }`}
                      >
                        Individual / Creator
                      </button>
                      <button 
                        type="button"
                        onClick={() => updateData({ sellerType: "business" })}
                        className={`py-3.5 px-4 rounded-xl border text-sm font-bold transition-all ${
                          data.sellerType === "business" 
                            ? "border-secondary bg-secondary/5 text-secondary" 
                            : "border-border hover:bg-light-bg text-muted"
                        }`}
                      >
                        Registered Business
                      </button>
                    </div>
                  </div>

                  {data.sellerType === "business" && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="space-y-2">
                      <label className="text-xs font-bold text-foreground">Business Name</label>
                      <input 
                        type="text" 
                        value={data.businessName}
                        onChange={(e) => updateData({ businessName: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-secondary focus:bg-background transition-all text-sm"
                        placeholder="StudioX LLC"
                      />
                    </motion.div>
                  )}

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-foreground">Phone Number</label>
                    <input 
                      type="tel" 
                      value={data.phoneNumber}
                      onChange={(e) => updateData({ phoneNumber: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-secondary focus:bg-background transition-all text-sm"
                      placeholder="+1 (555) 123-4567"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-foreground">Country</label>
                      <input 
                        type="text" 
                        value={data.country}
                        onChange={(e) => updateData({ country: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-secondary focus:bg-background transition-all text-sm font-medium"
                        placeholder="United States"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-foreground">City</label>
                      <input 
                        type="text" 
                        value={data.city}
                        onChange={(e) => updateData({ city: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-secondary focus:bg-background transition-all text-sm"
                        placeholder="New York"
                      />
                    </div>
                  </div>

                  <button 
                    onClick={nextStep}
                    disabled={!data.phoneNumber || !data.city || (data.sellerType === "business" && !data.businessName)}
                    className="w-full py-3.5 bg-secondary text-white font-bold rounded-xl hover:bg-secondary/90 shadow-lg shadow-secondary/25 transition-all flex items-center justify-center gap-2 mt-4 disabled:opacity-50"
                  >
                    Next Step <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* ─── STEP 4: Preferences ─── */}
              {step === 4 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-2xl font-extrabold text-foreground mb-1 tracking-tight">Store Preferences</h2>
                    <p className="text-muted text-xs">Configure your inventory details.</p>
                  </div>

                  <div className="space-y-2.5">
                    <label className="text-xs font-bold text-foreground">What types of products do you want to sell?</label>
                    <div className="space-y-2">
                      {[
                        { id: "digital", title: "Digital Downloads", desc: "UI kits, code, themes, eBooks, audio assets" },
                        { id: "physical", title: "Physical Merchandise", desc: "Swag, shirts, gadgets, print-on-demand items" },
                        { id: "services", title: "Professional Services", desc: "Design, custom development, setup work" }
                      ].map((item) => {
                        const active = data.productTypes.includes(item.id);
                        return (
                          <button 
                            key={item.id}
                            type="button"
                            onClick={() => toggleProductType(item.id)}
                            className={`w-full p-4 rounded-xl border text-left flex items-start gap-3 transition-all ${
                              active 
                                ? "border-secondary bg-secondary/5 text-foreground" 
                                : "border-border hover:bg-light-bg text-muted"
                            }`}
                          >
                            <div className={`w-5 h-5 rounded-md border flex items-center justify-center mt-0.5 shrink-0 ${
                              active ? "border-secondary bg-secondary text-white" : "border-border bg-background"
                            }`}>
                              {active && <Check className="w-3.5 h-3.5" />}
                            </div>
                            <div>
                              <p className="text-sm font-bold text-foreground">{item.title}</p>
                              <p className="text-xs text-muted mt-0.5">{item.desc}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-foreground">Expected number of listed products</label>
                    <div className="grid grid-cols-4 gap-2">
                      {["1-10", "10-50", "50-100", "100+"].map((count) => {
                        const active = data.expectedProducts === count;
                        return (
                          <button 
                            key={count}
                            type="button"
                            onClick={() => updateData({ expectedProducts: count })}
                            className={`py-3 rounded-lg border text-xs font-bold transition-all text-center ${
                              active 
                                ? "border-secondary bg-secondary/5 text-secondary" 
                                : "border-border hover:bg-light-bg text-muted"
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
                    className="w-full py-3.5 bg-secondary text-white font-bold rounded-xl hover:bg-secondary/90 shadow-lg shadow-secondary/25 transition-all flex items-center justify-center gap-2 mt-4"
                  >
                    Next Step <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* ─── STEP 5: Preview ─── */}
              {step === 5 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-2xl font-extrabold text-foreground mb-1 tracking-tight">Review & Deploy</h2>
                    <p className="text-muted text-xs">Double check your storefront settings.</p>
                  </div>

                  {/* Glassmorphic Storefront Summary Card */}
                  <div className="bg-light-bg border border-border rounded-3xl p-5 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-secondary" />
                    
                    {data.banner && (
                      <div className="w-full h-24 rounded-2xl overflow-hidden mb-4">
                        <img src={data.banner} alt="Store banner preview" className="w-full h-full object-cover" />
                      </div>
                    )}

                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-2xl border border-border bg-background flex items-center justify-center shrink-0 overflow-hidden">
                        {data.logo ? (
                          <img src={data.logo} alt="Logo" className="w-full h-full object-cover" />
                        ) : (
                          <Store className="w-8 h-8 text-muted" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-black text-lg text-foreground truncate">{data.storeName || "My Premium Assets"}</h3>
                        <p className="text-xs font-black text-secondary tracking-wide">{data.storeSlug || "myshop"}.the99cart.com</p>
                        <span className="inline-block px-2.5 py-0.5 bg-secondary/10 border border-secondary/20 text-secondary text-[10px] font-black uppercase tracking-wider rounded-full mt-1.5">
                          {data.category}
                        </span>
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-border/60 grid grid-cols-2 gap-4 text-xs">
                      <div>
                        <span className="text-muted font-medium">Business Category</span>
                        <p className="font-bold text-foreground mt-0.5 capitalize">{data.sellerType}</p>
                      </div>
                      <div>
                        <span className="text-muted font-medium">Product Inventory</span>
                        <p className="font-bold text-foreground mt-0.5 capitalize">{data.productTypes.join(", ")}</p>
                      </div>
                    </div>
                  </div>

                  {error && (
                    <div className="p-4 bg-error/10 border border-error/25 rounded-2xl flex items-start gap-2.5 text-error text-xs font-semibold mt-2.5">
                      <AlertCircle className="w-4 h-4 shrink-0 text-error mt-0.5" />
                      <div className="flex-1">
                        <p className="font-bold">Onboarding Failed</p>
                        <p className="font-medium mt-0.5 opacity-90">{error}</p>
                      </div>
                    </div>
                  )}

                  <button 
                    onClick={handleFinish}
                    disabled={saving}
                    className="w-full py-3.5 bg-gradient-to-r from-secondary to-primary text-white font-bold rounded-xl hover:opacity-95 shadow-xl shadow-secondary/20 transition-all flex items-center justify-center gap-2 mt-4 disabled:opacity-50"
                  >
                    {saving ? (
                      <>
                        Deploying Store... <Loader2 className="w-4 h-4 animate-spin" />
                      </>
                    ) : (
                      <>
                        Finish Setup <CheckCircle2 className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* ─── Footer Action ─── */}
      <div className="w-full border-t border-border bg-background py-4">
        <div className="max-w-4xl mx-auto px-4 flex justify-between items-center text-xs">
          <span className="text-muted">Draft saved automatically</span>
          <button 
            onClick={() => {
              if (confirm("Are you sure you want to reset and clear your onboarding data?")) {
                localStorage.removeItem("the99cart_onboarding_draft");
                setData(DEFAULT_DATA);
                setStep(1);
                setSlugAvailable(null);
              }
            }} 
            className="text-muted hover:text-foreground font-bold hover:underline"
          >
            Reset Draft
          </button>
        </div>
      </div>

    </div>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-10 h-10 animate-spin text-secondary" />
          <p className="text-sm font-bold text-muted">Mounting store provisioning client...</p>
        </div>
      </div>
    }>
      <OnboardingContent />
    </Suspense>
  );
}
