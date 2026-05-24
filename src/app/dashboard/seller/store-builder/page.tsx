"use client";

import { useState, useEffect, useRef } from "react";
import { 
  Save, Layout, Palette, FileText, HelpCircle, Upload, Eye, Check,
  Smartphone, Monitor, Sparkles, MessageSquare, AlertCircle, Info, Loader2
} from "lucide-react";

export default function StoreBuilderPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Custom Theme state
  const [theme, setTheme] = useState("Modern"); // Minimal, Creator, Modern
  const [primaryColor, setPrimaryColor] = useState("#1654a0");
  const [secondaryColor, setSecondaryColor] = useState("#4F46E5");
  const [fontFamily, setFontFamily] = useState("Inter");
  const [holidayMode, setHolidayMode] = useState(false);
  const [announcementEnabled, setAnnouncementEnabled] = useState(false);
  const [announcementText, setAnnouncementText] = useState("");
  const [announcementLink, setAnnouncementLink] = useState("");
  const [whatsappEnabled, setWhatsappEnabled] = useState(false);
  const [whatsappNumber, setWhatsappNumber] = useState("");

  // Visible sections toggles
  const [sections, setSections] = useState({
    hero: true,
    featured: true,
    testimonials: true,
    faq: true,
    reviews: true,
    about: true
  });

  // Store profile text properties
  const [storeName, setStoreName] = useState("");
  const [description, setDescription] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [bannerUrl, setBannerUrl] = useState("");
  const [logoUploading, setLogoUploading] = useState(false);
  const [bannerUploading, setBannerUploading] = useState(false);

  // Policies states
  const [policyTerms, setPolicyTerms] = useState("");
  const [policyRefund, setPolicyRefund] = useState("");
  const [policyShipping, setPolicyShipping] = useState("");
  const [policyPrivacy, setPolicyPrivacy] = useState("");

  const logoRef = useRef<HTMLInputElement>(null);
  const bannerRef = useRef<HTMLInputElement>(null);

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
      setDescription("Premium software boilerplates, clean Figma components, and modern dashboard presets designed for SaaS creators.");
      setLogoUrl("https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=100&auto=format&fit=crop");
      setBannerUrl("https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=600&auto=format&fit=crop");
      setTheme("Modern");
      setPrimaryColor("#1654a0");
      setSecondaryColor("#4F46E5");
      setFontFamily("Outfit");
      setHolidayMode(false);
      setAnnouncementEnabled(true);
      setAnnouncementText("Black Friday Special: Get 30% off on all products with code BLACKFRIDAY");
      setAnnouncementLink("https://phoenix.the99cart.com");
      setWhatsappEnabled(true);
      setWhatsappNumber("+919999988888");
      setSections({
        hero: true,
        featured: true,
        testimonials: true,
        faq: true,
        reviews: true,
        about: true
      });
      setPolicyTerms("All digital templates are licensed for single developer use...");
      setPolicyRefund("Digital downloads are non-refundable after download links are delivered...");
      setPolicyShipping("Direct instant email link delivery after checkout completion...");
      setPolicyPrivacy("We secure customer credentials and never share emails with third-parties...");
      setLoading(false);
    } else {
      const fetchStoreBuilderSettings = async () => {
        try {
          setLoading(true);
          const token = localStorage.getItem("auth_token");
          if (!token) return;
          const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

          const response = await fetch(`${API_URL}/seller/profile`, {
            headers: { "Authorization": `Bearer ${token}` }
          });
          const res = await response.json();

          if (response.ok && res.success && res.data) {
            const store = res.data;
            setStoreName(store.store_name || "");
            setDescription(store.description || "");
            setLogoUrl(store.logo_url || store.profile_image || "");
            setBannerUrl(store.banner_image || "");

            const custom = store.custom_theme || {};
            setTheme(custom.theme_name || "Modern");
            setPrimaryColor(custom.primary_color || "#1654a0");
            setSecondaryColor(custom.secondary_color || "#4F46E5");
            setFontFamily(custom.font_family || "Inter");
            setHolidayMode(!!custom.holiday_mode);
            setAnnouncementEnabled(!!custom.announcement?.enabled);
            setAnnouncementText(custom.announcement?.text || "");
            setAnnouncementLink(custom.announcement?.link || "");
            setWhatsappEnabled(!!custom.whatsapp?.enabled);
            setWhatsappNumber(custom.whatsapp?.number || "");
            
            if (custom.sections) {
              setSections(custom.sections);
            }

            const pols = store.policies || {};
            setPolicyTerms(pols.terms || "");
            setPolicyRefund(pols.refund || "");
            setPolicyShipping(pols.shipping || "");
            setPolicyPrivacy(pols.privacy || "");
          }
        } catch (err) {
          console.error(err);
        } finally {
          setLoading(false);
        }
      };
      fetchStoreBuilderSettings();
    }
  }, [dummyMode]);

  const handleUpload = async (type: "logo" | "banner") => {
    const fileInput = type === "logo" ? logoRef.current : bannerRef.current;
    const file = fileInput?.files?.[0];
    if (!file) return;

    try {
      if (type === "logo") setLogoUploading(true);
      else setBannerUploading(true);
      setError(null);

      const formData = new FormData();
      formData.append("images", file);

      const token = localStorage.getItem("auth_token");
      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

      const response = await fetch(`${API_URL}/upload/image?folder=banners`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` },
        body: formData
      });
      const res = await response.json();
      if (response.ok && res.success) {
        if (type === "logo") setLogoUrl(res.data.url);
        else setBannerUrl(res.data.url);
      } else {
        setError(res.message || "Failed to upload image.");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to upload image.");
    } finally {
      setLogoUploading(false);
      setBannerUploading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const token = localStorage.getItem("auth_token");
      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

      const customThemePayload = {
        theme_name: theme,
        primary_color: primaryColor,
        secondary_color: secondaryColor,
        font_family: fontFamily,
        holiday_mode: holidayMode,
        announcement: {
          enabled: announcementEnabled,
          text: announcementText,
          link: announcementLink
        },
        whatsapp: {
          enabled: whatsappEnabled,
          number: whatsappNumber
        },
        sections
      };

      const policiesPayload = {
        terms: policyTerms,
        refund: policyRefund,
        shipping: policyShipping,
        privacy: policyPrivacy
      };

      const response = await fetch(`${API_URL}/seller/update`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          store_name: storeName,
          description,
          profile_image: logoUrl,
          logo_url: logoUrl,
          banner_image: bannerUrl,
          custom_theme: customThemePayload,
          policies: policiesPayload
        })
      });

      const res = await response.json();
      if (response.ok && res.success) {
        setMessage("Storefront styles and settings updated successfully.");
      } else {
        setError(res.message || "Failed to save storefront configuration.");
      }
    } catch (err) {
      console.error(err);
      setError("Server communications failed.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center text-center gap-3">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-sm font-bold text-muted">Mounting Store Builder settings...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground mb-1">Store Builder</h1>
          <p className="text-muted text-sm">Design your custom branded storefront theme and parameters.</p>
        </div>
        <button 
          onClick={handleSave} 
          disabled={saving}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/95 shadow-md shadow-primary/10 transition-colors disabled:opacity-40 cursor-pointer"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin text-white" /> : <Save className="w-4 h-4" />} Save configuration
        </button>
      </div>

      {message && (
        <div className="p-4 rounded-xl bg-success/10 border border-success/20 text-success flex items-center gap-3 text-sm font-semibold">
          <Check className="w-5 h-5 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-error/10 border border-error/20 text-error flex items-center gap-3 text-sm font-semibold">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          
          {/* Theme Selector */}
          <div className="bg-background border border-border rounded-3xl p-6 md:p-8">
            <h2 className="text-lg font-bold text-foreground mb-4 pb-3 border-b border-border flex items-center gap-2">
              <Layout className="w-5 h-5 text-primary" /> Select Store Theme Layout
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { name: "Minimal", desc: "Clean centered layout, light colors, zero banners distractions." },
                { name: "Creator", desc: "Premium dark default layout, bold headings, large grid previews." },
                { name: "Modern", desc: "Compact sidebar, interactive tabs, animated card hover filters." }
              ].map((t) => (
                <div 
                  key={t.name}
                  onClick={() => setTheme(t.name)}
                  className={`p-5 rounded-2xl border text-left cursor-pointer transition-all ${
                    theme === t.name 
                      ? "border-primary bg-primary/[0.02]" 
                      : "border-border hover:border-muted-border"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-extrabold text-sm text-foreground">{t.name} Theme</span>
                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${theme === t.name ? 'border-primary bg-primary text-white' : 'border-border'}`}>
                      {theme === t.name && <Check className="w-2.5 h-2.5" />}
                    </div>
                  </div>
                  <p className="text-[11px] text-muted leading-relaxed font-medium">{t.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Core Customizations */}
          <div className="bg-background border border-border rounded-3xl p-6 md:p-8 space-y-5">
            <h2 className="text-lg font-bold text-foreground pb-3 border-b border-border flex items-center gap-2">
              <Palette className="w-5 h-5 text-secondary" /> Theme Styles Customization
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-xs font-bold text-foreground">Primary Theme Color</label>
                <div className="flex gap-2">
                  <input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="w-12 h-10 border border-border rounded-xl cursor-pointer bg-transparent" />
                  <input type="text" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="flex-1 px-4 py-2 rounded-xl border border-border bg-light-bg text-sm font-mono" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-foreground">Secondary Brand Color</label>
                <div className="flex gap-2">
                  <input type="color" value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} className="w-12 h-10 border border-border rounded-xl cursor-pointer bg-transparent" />
                  <input type="text" value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} className="flex-1 px-4 py-2 rounded-xl border border-border bg-light-bg text-sm font-mono" />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-foreground">Theme Typography Font</label>
              <select 
                value={fontFamily} 
                onChange={(e) => setFontFamily(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg text-sm cursor-pointer"
              >
                <option value="Inter">Inter (Clean, Modern Sans-Serif)</option>
                <option value="Outfit">Outfit (Vibrant, Premium Round)</option>
                <option value="Roboto">Roboto (Minimalistic, Industrial)</option>
                <option value="Space Grotesk">Space Grotesk (Tech, Monospace Accent)</option>
              </select>
            </div>
          </div>

          {/* Announcement Bar & Whatsapp Badge */}
          <div className="bg-background border border-border rounded-3xl p-6 md:p-8 space-y-5">
            <h2 className="text-lg font-bold text-foreground pb-3 border-b border-border flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" /> Marketing & Support Badges
            </h2>

            {/* Announcement Bar */}
            <div className="p-4 border border-border bg-light-bg/40 rounded-2xl space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-foreground">Top Announcement Bar</h4>
                  <p className="text-[10px] text-muted">Displays a highlighted banner at the top of your storefront.</p>
                </div>
                <input type="checkbox" checked={announcementEnabled} onChange={(e) => setAnnouncementEnabled(e.target.checked)} className="accent-primary w-4 h-4 rounded cursor-pointer" />
              </div>
              {announcementEnabled && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in slide-in-from-top duration-300">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-muted">Announcement Text</label>
                    <input type="text" value={announcementText} onChange={(e) => setAnnouncementText(e.target.value)} placeholder="e.g. Flash Sale: Keep 20% off with code FLASH20!" className="w-full px-4 py-2 border border-border bg-background rounded-xl text-xs" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-muted">Action Link URL</label>
                    <input type="url" value={announcementLink} onChange={(e) => setAnnouncementLink(e.target.value)} placeholder="https://..." className="w-full px-4 py-2 border border-border bg-background rounded-xl text-xs" />
                  </div>
                </div>
              )}
            </div>

            {/* Whatsapp badge */}
            <div className="p-4 border border-border bg-light-bg/40 rounded-2xl space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-foreground">Floating WhatsApp Support Badge</h4>
                  <p className="text-[10px] text-muted">Floating chat bubble linked to your support phone number.</p>
                </div>
                <input type="checkbox" checked={whatsappEnabled} onChange={(e) => setWhatsappEnabled(e.target.checked)} className="accent-primary w-4 h-4 rounded cursor-pointer" />
              </div>
              {whatsappEnabled && (
                <div className="space-y-1 animate-in slide-in-from-top duration-300">
                  <label className="text-[10px] font-bold text-muted">WhatsApp Number (with country code)</label>
                  <input type="tel" value={whatsappNumber} onChange={(e) => setWhatsappNumber(e.target.value)} placeholder="e.g. +919999988888" className="w-full px-4 py-2 border border-border bg-background rounded-xl text-xs" />
                </div>
              )}
            </div>
          </div>

          {/* Store Policies */}
          <div className="bg-background border border-border rounded-3xl p-6 md:p-8 space-y-5">
            <h2 className="text-lg font-bold text-foreground pb-3 border-b border-border flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-500" /> Storefront Policies
            </h2>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-foreground">Terms of Service Agreement</label>
                <textarea rows={3} value={policyTerms} onChange={(e) => setPolicyTerms(e.target.value)} placeholder="Explain licensing terms, usage agreements, and developer rules..." className="w-full px-4 py-3 border border-border bg-light-bg rounded-xl text-xs resize-none" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-foreground">Return & Refund Policy</label>
                <textarea rows={3} value={policyRefund} onChange={(e) => setPolicyRefund(e.target.value)} placeholder="e.g. Digital products downloads are non-refundable once link is generated..." className="w-full px-4 py-3 border border-border bg-light-bg rounded-xl text-xs resize-none" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-foreground">Shipping & Delivery Details</label>
                <textarea rows={3} value={policyShipping} onChange={(e) => setPolicyShipping(e.target.value)} placeholder="Explain how software zip packages or services delivery are coordinated..." className="w-full px-4 py-3 border border-border bg-light-bg rounded-xl text-xs resize-none" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-foreground">Privacy Protection Policy</label>
                <textarea rows={3} value={policyPrivacy} onChange={(e) => setPolicyPrivacy(e.target.value)} placeholder="We protect email metadata and secure payment tokens strictly..." className="w-full px-4 py-3 border border-border bg-light-bg rounded-xl text-xs resize-none" />
              </div>
            </div>
          </div>

        </div>

        {/* Sidebar settings */}
        <div className="space-y-6">
          
          {/* Logo & Banner Cover */}
          <div className="bg-background border border-border rounded-3xl p-6 space-y-5">
            <div className="space-y-3">
              <h3 className="font-bold text-foreground text-sm">Store Brand Emblem (Logo)</h3>
              <input type="file" ref={logoRef} onChange={() => handleUpload("logo")} className="hidden" accept="image/*" />
              <div className="flex flex-col items-center">
                <div onClick={() => logoRef.current?.click()} className="w-24 h-24 rounded-2xl border border-border bg-light-bg hover:bg-light-bg/85 flex items-center justify-center overflow-hidden cursor-pointer relative shadow">
                  {logoUrl ? <img src={logoUrl} alt="Logo" className="w-full h-full object-cover" /> : <Upload className="w-6 h-6 text-muted" />}
                  {logoUploading && <div className="absolute inset-0 bg-slate-900/40 flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>}
                </div>
                <button type="button" onClick={() => logoRef.current?.click()} className="text-xs font-bold text-primary hover:underline mt-2">Change emblem image</button>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-border">
              <h3 className="font-bold text-foreground text-sm">Storefront Header Banner</h3>
              <input type="file" ref={bannerRef} onChange={() => handleUpload("banner")} className="hidden" accept="image/*" />
              <div 
                onClick={() => bannerRef.current?.click()}
                className="aspect-video border-2 border-dashed border-border rounded-xl flex items-center justify-center cursor-pointer bg-light-bg/40 relative overflow-hidden hover:border-primary/50"
              >
                {bannerUrl ? <img src={bannerUrl} alt="Banner" className="w-full h-full object-cover" /> : <Upload className="w-6 h-6 text-muted" />}
                {bannerUploading && <div className="absolute inset-0 bg-slate-900/40 flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>}
              </div>
              <p className="text-[10px] text-muted text-center font-bold">Supports 1200x400 cover layouts</p>
            </div>
          </div>

          {/* Visible Sections Manager */}
          <div className="bg-background border border-border rounded-3xl p-6 space-y-4">
            <h3 className="font-bold text-foreground text-sm">Visible sections</h3>
            <p className="text-[10px] text-muted leading-relaxed">Toggle which modules are displayed on your store domain page.</p>
            
            <div className="space-y-2 pt-2">
              {Object.keys(sections).map((key) => {
                const isChecked = (sections as any)[key];
                return (
                  <label key={key} className="flex items-center justify-between p-2 hover:bg-light-bg/50 rounded-xl cursor-pointer">
                    <span className="text-xs font-bold text-foreground capitalize">{key} Section</span>
                    <input 
                      type="checkbox" 
                      checked={isChecked} 
                      onChange={(e) => setSections({ ...sections, [key]: e.target.checked })}
                      className="accent-primary w-4 h-4 rounded cursor-pointer" 
                    />
                  </label>
                );
              })}
            </div>
          </div>

          {/* Holiday Mode */}
          <div className="bg-background border border-border rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-foreground text-sm">Holiday mode</h3>
                <p className="text-[10px] text-muted">Temporarily freeze storefront purchases.</p>
              </div>
              <input type="checkbox" checked={holidayMode} onChange={(e) => setHolidayMode(e.target.checked)} className="accent-primary w-4 h-4 rounded cursor-pointer" />
            </div>
            {holidayMode && (
              <div className="p-3 bg-amber-500/10 border border-amber-500/25 rounded-2xl flex items-start gap-2 text-amber-500 text-[10px] font-bold">
                <Info className="w-4 h-4 shrink-0" />
                <p>When Holiday Mode is active, customers can browse products but the checkout and payment systems will be blocked.</p>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
