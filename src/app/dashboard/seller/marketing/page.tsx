"use client";

import { useState, useEffect } from "react";
import { 
  Plus, Trash2, CheckCircle, Clock, XCircle, Loader2, AlertCircle, 
  Megaphone, Tag, Shield, Percent, Calendar, Link2, Copy, Check 
} from "lucide-react";

interface Coupon {
  id: string;
  code: string;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  expires_at: string | null;
  usage_limit: number | null;
  usage_count: number;
  created_at: string;
}

export default function SellerMarketing() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Pixel / SEO settings state
  const [fbPixel, setFbPixel] = useState("");
  const [gaMeasurementId, setGaMeasurementId] = useState("");
  const [seoKeywords, setSeoKeywords] = useState("");
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsMessage, setSettingsMessage] = useState<string | null>(null);

  // Link shortener states
  const [targetUrl, setTargetUrl] = useState("");
  const [shortenedUrl, setShortenedUrl] = useState("");
  const [copied, setCopied] = useState(false);

  // New Coupon form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"percentage" | "fixed">("percentage");
  const [discountValue, setDiscountValue] = useState("");
  const [expiry, setExpiry] = useState("");
  const [limit, setLimit] = useState("");
  const [couponSubmitting, setCouponSubmitting] = useState(false);
  const [couponError, setCouponError] = useState<string | null>(null);

  const fetchMarketingData = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem("auth_token");
      if (!token) return;

      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
      
      // Fetch Coupons
      const couponResponse = await fetch(`${API_URL}/seller/coupons`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const couponRes = await couponResponse.json();

      // Fetch Profile for SEO & Pixels
      const profileResponse = await fetch(`${API_URL}/seller/profile`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const profileRes = await profileResponse.json();

      if (couponResponse.ok && couponRes.success) {
        setCoupons(couponRes.data || []);
      }
      
      if (profileResponse.ok && profileRes.success && profileRes.data) {
        const store = profileRes.data;
        const custom = store.custom_theme || {};
        setFbPixel(custom.fb_pixel || "");
        setGaMeasurementId(custom.ga_measurement_id || "");
        setSeoKeywords(store.social_links?.seo_keywords || "");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to fetch marketing details.");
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

  const dummyCoupons: Coupon[] = [
    { id: "cpn-1", code: "SUMMER50", discount_type: "percentage", discount_value: 50, expires_at: new Date(Date.now() + 3600000 * 24 * 30).toISOString(), usage_limit: 100, usage_count: 24, created_at: new Date(Date.now() - 3600000 * 24 * 5).toISOString() },
    { id: "cpn-2", code: "WELCOME10", discount_type: "fixed", discount_value: 10, expires_at: null, usage_limit: null, usage_count: 145, created_at: new Date(Date.now() - 3600000 * 24 * 12).toISOString() },
    { id: "cpn-3", code: "BLACKFRIDAY", discount_type: "percentage", discount_value: 30, expires_at: new Date(Date.now() - 3600000 * 24 * 2).toISOString(), usage_limit: 50, usage_count: 50, created_at: new Date(Date.now() - 3600000 * 24 * 20).toISOString() }
  ];

  useEffect(() => {
    if (dummyMode) {
      setCoupons(dummyCoupons);
      setFbPixel("849381042948291");
      setGaMeasurementId("G-XYZ123456");
      setSeoKeywords("figma template, react component, software, saas boilerplate");
      setLoading(false);
      setError(null);
    } else {
      fetchMarketingData();
    }
  }, [dummyMode]);

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || !discountValue || parseFloat(discountValue) <= 0) {
      setCouponError("Please fill all required inputs.");
      return;
    }

    try {
      setCouponSubmitting(true);
      setCouponError(null);
      const token = localStorage.getItem("auth_token");
      if (!token) return;

      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
      const response = await fetch(`${API_URL}/seller/coupons`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          discount_type: discountType,
          discount_value: parseFloat(discountValue),
          expires_at: expiry || null,
          usage_limit: limit ? parseInt(limit, 10) : null
        })
      });
      const res = await response.json();

      if (response.ok && res.success) {
        setCoupons(prev => [res.data, ...prev]);
        setIsModalOpen(false);
        setCode("");
        setDiscountValue("");
        setExpiry("");
        setLimit("");
      } else {
        setCouponError(res.message || "Failed to create coupon.");
      }
    } catch (err) {
      console.error(err);
      setCouponError("Failed to communicate with server.");
    } finally {
      setCouponSubmitting(false);
    }
  };

  const handleDeleteCoupon = async (id: string) => {
    if (!confirm("Are you sure you want to delete this coupon?")) return;

    try {
      const token = localStorage.getItem("auth_token");
      if (!token) return;

      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
      const response = await fetch(`${API_URL}/seller/coupons/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
      const res = await response.json();

      if (response.ok && res.success) {
        setCoupons(prev => prev.filter(c => c.id !== id));
      } else {
        alert(res.message || "Failed to delete coupon.");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to connect to server.");
    }
  };

  const handleSaveSettings = async () => {
    try {
      setSavingSettings(true);
      setSettingsMessage(null);
      const token = localStorage.getItem("auth_token");
      if (!token) return;

      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
      
      // Get current profile
      const profResponse = await fetch(`${API_URL}/seller/profile`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const profRes = await profResponse.json();

      if (!profResponse.ok || !profRes.data) {
        alert("Failed to retrieve profile metadata.");
        return;
      }

      const store = profRes.data;
      const customTheme = store.custom_theme || {};
      const socialLinks = store.social_links || {};

      const response = await fetch(`${API_URL}/seller/update`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          custom_theme: {
            ...customTheme,
            fb_pixel: fbPixel.trim(),
            ga_measurement_id: gaMeasurementId.trim()
          },
          social_links: {
            ...socialLinks,
            seo_keywords: seoKeywords.trim()
          }
        })
      });
      const res = await response.json();

      if (response.ok && res.success) {
        setSettingsMessage("SEO & pixel configurations saved successfully.");
      } else {
        alert(res.message || "Failed to update marketing parameters.");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to save settings on server.");
    } finally {
      setSavingSettings(false);
    }
  };

  const handleShortenLink = () => {
    if (!targetUrl) return;
    // Client-side simulation of a short link generator matching the subdomain routing structure
    const randId = Math.random().toString(36).substring(2, 7);
    const domain = window.location.host;
    setShortenedUrl(`https://${domain}/sh/${randId}`);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shortenedUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground mb-1">Marketing Suite</h1>
          <p className="text-muted text-sm">Organize discount campaigns, configure analytics tags, and manage search visibility.</p>
        </div>
        <button 
          onClick={() => {
            setIsModalOpen(true);
            setCouponError(null);
          }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Create coupon
        </button>
      </div>

      {loading ? (
        <div className="min-h-[30vh] flex flex-col items-center justify-center gap-2 bg-background border border-border rounded-2xl p-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-xs text-muted font-bold">Mounting marketing campaigns...</p>
        </div>
      ) : error ? (
        <div className="bg-background border border-border rounded-2xl p-8 flex flex-col items-center justify-center text-center gap-2">
          <AlertCircle className="w-10 h-10 text-error" />
          <p className="text-xs text-muted font-semibold">{error}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Coupon management list */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-background border border-border rounded-3xl p-6 md:p-8 space-y-4 shadow-sm">
              <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                <Tag className="w-5 h-5 text-primary" /> Promotional Discount Coupons
              </h2>

              {coupons.length === 0 ? (
                <div className="p-12 text-center text-muted font-medium text-sm border border-dashed border-border rounded-2xl">
                  No active coupon campaigns created. Click &quot;Create coupon&quot; to begin.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-border bg-background">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-light-bg border-b border-border text-xs uppercase tracking-wider text-muted font-bold">
                        <th className="p-4">Code</th>
                        <th className="p-4">Discount</th>
                        <th className="p-4">Type</th>
                        <th className="p-4">Usage</th>
                        <th className="p-4">Expiry</th>
                        <th className="p-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {coupons.map((c) => (
                        <tr key={c.id} className="hover:bg-light-bg/50 transition-colors">
                          <td className="p-4 text-sm font-bold text-primary font-mono">{c.code}</td>
                          <td className="p-4 text-sm font-bold">
                            {c.discount_type === "percentage" ? `${c.discount_value}%` : `$${c.discount_value}`} Off
                          </td>
                          <td className="p-4 text-xs text-muted capitalize font-bold">{c.discount_type}</td>
                          <td className="p-4 text-xs font-semibold text-foreground">
                            {c.usage_count} {c.usage_limit ? `/ ${c.usage_limit}` : "/ ∞"}
                          </td>
                          <td className="p-4 text-xs text-muted">
                            {c.expires_at ? new Date(c.expires_at).toLocaleDateString() : "Never"}
                          </td>
                          <td className="p-4 text-center">
                            <button 
                              onClick={() => handleDeleteCoupon(c.id)}
                              className="p-1.5 text-muted hover:text-error rounded-xl border border-border hover:bg-error/5 transition-all shadow-sm"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Campaign analytics and tracking short link generator */}
            <div className="bg-background border border-border rounded-3xl p-6 md:p-8 space-y-4 shadow-sm">
              <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                <Link2 className="w-5 h-5 text-indigo-500" /> Tracking URL Shortener
              </h2>
              <p className="text-xs text-muted font-semibold leading-relaxed">
                Generate compressed links with auto-referral tags to trace checkout origins on your storefront metrics.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <input 
                  type="url" 
                  placeholder="https://yourstore.the99cart.com/product/react-dashboard?ref=twitter" 
                  value={targetUrl}
                  onChange={(e) => setTargetUrl(e.target.value)}
                  className="flex-1 px-4 py-3 rounded-xl border border-border bg-light-bg text-xs font-medium focus:outline-none"
                />
                <button 
                  onClick={handleShortenLink}
                  className="px-6 py-3 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary/95 transition-all cursor-pointer whitespace-nowrap"
                >
                  Shorten URL
                </button>
              </div>

              {shortenedUrl && (
                <div className="p-4 bg-light-bg border border-border rounded-2xl flex items-center justify-between gap-3 animate-in slide-in-from-top duration-300">
                  <span className="text-xs font-bold text-primary font-mono truncate">{shortenedUrl}</span>
                  <button 
                    onClick={copyToClipboard}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-background text-[10px] font-bold hover:bg-light-bg transition-colors shrink-0"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-success" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? "Copied" : "Copy Link"}</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar configurations: Pixels & SEO keywords */}
          <div className="space-y-6">
            <div className="bg-background border border-border rounded-3xl p-6 space-y-5 shadow-sm">
              <h3 className="font-bold text-foreground text-sm flex items-center gap-2">
                <Shield className="w-4 h-4 text-emerald-500" /> Tracking Pixels & SEO
              </h3>
              
              {settingsMessage && (
                <div className="p-3.5 rounded-xl bg-success/10 border border-success/20 text-success text-[11px] font-semibold flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 shrink-0" />
                  <span>{settingsMessage}</span>
                </div>
              )}

              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-muted uppercase">Meta SEO Keywords (Comma Separated)</label>
                  <textarea 
                    rows={3}
                    placeholder="figma template, react component, software, saas boilerplate" 
                    value={seoKeywords}
                    onChange={(e) => setSeoKeywords(e.target.value)}
                    className="w-full px-4 py-2 border border-border bg-light-bg rounded-xl text-xs focus:outline-none focus:border-primary resize-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-muted uppercase">Facebook Pixel ID</label>
                  <input 
                    type="text" 
                    placeholder="e.g. 849381042948291" 
                    value={fbPixel}
                    onChange={(e) => setFbPixel(e.target.value)}
                    className="w-full px-4 py-2 border border-border bg-light-bg rounded-xl text-xs focus:outline-none focus:border-primary font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-muted uppercase">Google Measurement ID</label>
                  <input 
                    type="text" 
                    placeholder="e.g. G-XXXXXXX" 
                    value={gaMeasurementId}
                    onChange={(e) => setGaMeasurementId(e.target.value)}
                    className="w-full px-4 py-2 border border-border bg-light-bg rounded-xl text-xs focus:outline-none focus:border-primary font-mono"
                  />
                </div>

                <button
                  onClick={handleSaveSettings}
                  disabled={savingSettings}
                  className="w-full py-3 bg-secondary hover:bg-secondary/95 text-white rounded-xl text-xs font-bold transition-all shadow cursor-pointer flex items-center justify-center gap-2"
                >
                  {savingSettings && <Loader2 className="w-4 h-4 animate-spin text-white" />}
                  Save Configurations
                </button>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* Create Coupon Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-background rounded-3xl border border-border p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-6 animate-scale-up">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-lg font-bold text-foreground">Create Promotion Coupon</h3>
                <p className="text-[10px] text-muted font-bold mt-1">Configure discount values and expiry settings.</p>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-muted hover:text-foreground text-xs font-bold p-1"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleCreateCoupon} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">Coupon Code</label>
                <input 
                  type="text" 
                  placeholder="e.g. SUMMER50"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm font-mono font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-foreground">Discount Type</label>
                  <select 
                    value={discountType}
                    onChange={(e) => setDiscountType(e.target.value as any)}
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-light-bg focus:outline-none text-xs font-bold cursor-pointer"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Cash ($)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-foreground">Discount Value</label>
                  <input 
                    type="number" 
                    step="0.01"
                    placeholder="e.g. 10"
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm font-extrabold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-foreground">Usage Limit (Optional)</label>
                  <input 
                    type="number" 
                    placeholder="e.g. 100"
                    value={limit}
                    onChange={(e) => setLimit(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-foreground">Expiry Date (Optional)</label>
                  <input 
                    type="date" 
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-xs cursor-pointer"
                  />
                </div>
              </div>

              {couponError && (
                <div className="p-3.5 rounded-xl bg-error/10 border border-error/20 text-error text-xs font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{couponError}</span>
                </div>
              )}

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-3 border border-border hover:bg-light-bg rounded-xl text-xs font-bold text-foreground transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={couponSubmitting}
                  className="flex-1 py-3 bg-primary hover:bg-primary/95 text-white rounded-xl text-xs font-bold shadow-md shadow-primary/10 transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  {couponSubmitting && <Loader2 className="w-4 h-4 animate-spin text-white" />}
                  Create Campaign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
