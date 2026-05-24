"use client";

import { useState, useEffect } from "react";
import { 
  Plug, CheckCircle2, AlertCircle, Loader2, MessageSquare, 
  Share2, ShieldCheck, HelpCircle, Save, Check 
} from "lucide-react";

export default function SellerIntegrations() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // States for toggles
  const [whatsappEnabled, setWhatsappEnabled] = useState(false);
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [telegramEnabled, setTelegramEnabled] = useState(false);
  const [telegramLink, setTelegramLink] = useState("");
  const [fbPixelEnabled, setFbPixelEnabled] = useState(false);
  const [fbPixelId, setFbPixelId] = useState("");

  const fetchIntegrations = async () => {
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
        const custom = store.custom_theme || {};
        
        setWhatsappEnabled(!!custom.whatsapp?.enabled);
        setWhatsappNumber(custom.whatsapp?.number || "");
        setTelegramEnabled(!!custom.telegram?.enabled);
        setTelegramLink(custom.telegram?.link || "");
        setFbPixelEnabled(!!custom.fb_pixel);
        setFbPixelId(custom.fb_pixel || "");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIntegrations();
  }, []);

  const handleSaveIntegrations = async () => {
    try {
      setSaving(true);
      setMessage(null);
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

      const response = await fetch(`${API_URL}/seller/update`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          custom_theme: {
            ...customTheme,
            whatsapp: {
              enabled: whatsappEnabled,
              number: whatsappNumber.trim()
            },
            telegram: {
              enabled: telegramEnabled,
              link: telegramLink.trim()
            },
            fb_pixel: fbPixelEnabled ? fbPixelId.trim() : ""
          }
        })
      });
      const res = await response.json();

      if (response.ok && res.success) {
        setMessage("Integrations updated successfully.");
      } else {
        alert(res.message || "Failed to update integrations.");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to connect to backend server.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[40vh] flex flex-col items-center justify-center gap-2 bg-background border border-border rounded-2xl p-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-xs text-muted font-bold">Mounting third-party integrations...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground mb-1">Integrations</h1>
          <p className="text-muted text-sm">Activate dynamic support widgets, checkout tracking pixels, and community channels.</p>
        </div>
        <button 
          onClick={handleSaveIntegrations}
          disabled={saving}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/95 transition-all shadow shadow-primary/10 cursor-pointer disabled:opacity-40"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin text-white" /> : <Save className="w-4 h-4" />} Save integrations
        </button>
      </div>

      {message && (
        <div className="p-4 rounded-xl bg-success/10 border border-success/20 text-success flex items-center gap-3 text-sm font-semibold">
          <Check className="w-5 h-5 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* WhatsApp Chat Bubble Widget */}
        <div className="bg-background border border-border rounded-3xl p-6 md:p-8 space-y-4 flex flex-col justify-between shadow-sm">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-foreground">WhatsApp Live Support</h3>
                  <p className="text-[10px] text-muted">Injects a floating chat button on your subdomain.</p>
                </div>
              </div>
              <input 
                type="checkbox" 
                checked={whatsappEnabled} 
                onChange={(e) => setWhatsappEnabled(e.target.checked)} 
                className="accent-primary w-4 h-4 rounded cursor-pointer shrink-0" 
              />
            </div>
            
            <p className="text-xs text-muted leading-relaxed font-semibold">
              Enable your customers to connect directly with your team via a floating widget. Opens chat triggers dynamically.
            </p>

            {whatsappEnabled && (
              <div className="space-y-1.5 animate-in slide-in-from-top duration-300 pt-2">
                <label className="text-[10px] font-extrabold text-muted uppercase">Support Phone Number (with Country Code)</label>
                <input 
                  type="tel" 
                  placeholder="e.g. +919999988888" 
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  className="w-full px-4 py-2 border border-border bg-light-bg rounded-xl text-xs focus:outline-none focus:border-primary font-mono"
                />
              </div>
            )}
          </div>
        </div>

        {/* Telegram Community Channel */}
        <div className="bg-background border border-border rounded-3xl p-6 md:p-8 space-y-4 flex flex-col justify-between shadow-sm">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-600 flex items-center justify-center">
                  <Share2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-foreground">Telegram Channel</h3>
                  <p className="text-[10px] text-muted">Displays a quick join-link on your store footer.</p>
                </div>
              </div>
              <input 
                type="checkbox" 
                checked={telegramEnabled} 
                onChange={(e) => setTelegramEnabled(e.target.checked)} 
                className="accent-primary w-4 h-4 rounded cursor-pointer shrink-0" 
              />
            </div>
            
            <p className="text-xs text-muted leading-relaxed font-semibold">
              Redirect customers to your official Telegram announcements list or chat rooms to boost lifetime repeat buys.
            </p>

            {telegramEnabled && (
              <div className="space-y-1.5 animate-in slide-in-from-top duration-300 pt-2">
                <label className="text-[10px] font-extrabold text-muted uppercase">Channel / Group Invite Link</label>
                <input 
                  type="url" 
                  placeholder="https://t.me/yourchannel" 
                  value={telegramLink}
                  onChange={(e) => setTelegramLink(e.target.value)}
                  className="w-full px-4 py-2 border border-border bg-light-bg rounded-xl text-xs focus:outline-none focus:border-primary font-mono"
                />
              </div>
            )}
          </div>
        </div>

        {/* Facebook Track Pixel */}
        <div className="bg-background border border-border rounded-3xl p-6 md:p-8 space-y-4 flex flex-col justify-between shadow-sm">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-blue-600/10 text-blue-600 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-foreground">Facebook Conversion Pixel</h3>
                  <p className="text-[10px] text-muted">Fires standard PageView and Purchase scripts.</p>
                </div>
              </div>
              <input 
                type="checkbox" 
                checked={fbPixelEnabled} 
                onChange={(e) => setFbPixelEnabled(e.target.checked)} 
                className="accent-primary w-4 h-4 rounded cursor-pointer shrink-0" 
              />
            </div>
            
            <p className="text-xs text-muted leading-relaxed font-semibold">
              Log client-side checkouts and views on your subdomains to compile targeting lists for Facebook / Instagram Ads.
            </p>

            {fbPixelEnabled && (
              <div className="space-y-1.5 animate-in slide-in-from-top duration-300 pt-2">
                <label className="text-[10px] font-extrabold text-muted uppercase">Facebook Pixel ID</label>
                <input 
                  type="text" 
                  placeholder="e.g. 94820194829302" 
                  value={fbPixelId}
                  onChange={(e) => setFbPixelId(e.target.value)}
                  className="w-full px-4 py-2 border border-border bg-light-bg rounded-xl text-xs focus:outline-none focus:border-primary font-mono"
                />
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
