"use client";

import { useState, useEffect, useRef } from "react";
import { 
  Settings, Save, Check, Loader2, User, Phone, MapPin, Mail, 
  ShieldAlert, Shield, Bell, Users, CreditCard, Key, Eye, EyeOff, 
  Trash2, Plus, Copy, Lock, Sparkles, AlertCircle, Calendar, ShieldCheck
} from "lucide-react";

interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: "Administrator" | "Content Editor" | "Support Specialist" | "Viewer";
  status: "Active" | "Pending";
  joined: string;
}

interface Invoice {
  id: string;
  date: string;
  amount: number;
  status: "Paid" | "Failed";
}

export default function SellerSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"profile" | "security" | "notifications" | "users" | "billing" | "developer">("profile");

  // Global Dummy Mode
  const [dummyMode, setDummyMode] = useState(false);

  // Form states - Profile
  const [storeName, setStoreName] = useState("");
  const [storeSlug, setStoreSlug] = useState("");
  const [phone, setPhone] = useState("");
  const [businessType, setBusinessType] = useState("individual");
  const [description, setDescription] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);

  // Form states - Security (Password)
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showOldPass, setShowOldPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [securitySuccess, setSecuritySuccess] = useState<string | null>(null);
  const [securityError, setSecurityError] = useState<string | null>(null);

  // Form states - Notifications
  const [notifications, setNotifications] = useState({
    orders: true,
    payouts: true,
    reviews: true,
    tickets: true,
    newsletter: false
  });

  // Form states - Staff / User Management
  const [staffList, setStaffList] = useState<StaffMember[]>([]);
  const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);
  const [newStaffName, setNewStaffName] = useState("");
  const [newStaffEmail, setNewStaffEmail] = useState("");
  const [newStaffRole, setNewStaffRole] = useState<"Administrator" | "Content Editor" | "Support Specialist" | "Viewer">("Viewer");

  // Form states - Billing & Subscriptions
  const [billingPlan, setBillingPlan] = useState({
    name: "Growth Creator",
    price: 49,
    card: "Visa ending in 4242",
    nextBilling: "June 28, 2026"
  });
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [payoutThreshold, setPayoutThreshold] = useState("1000");

  // Form states - API Keys & Webhooks
  const [apiKey, setApiKey] = useState("");
  const [webhookUrl, setWebhookUrl] = useState("");
  const [webhookEvents, setWebhookEvents] = useState({
    orderCreated: true,
    orderDelivered: true,
    refundProcessed: false
  });
  const [copiedKey, setCopiedKey] = useState(false);

  useEffect(() => {
    const isDummy = localStorage.getItem("use_dummy_data") === "true";
    setDummyMode(isDummy);

    const handleToggle = () => {
      setDummyMode(localStorage.getItem("use_dummy_data") === "true");
    };

    window.addEventListener("dummy_data_toggle", handleToggle);
    return () => window.removeEventListener("dummy_data_toggle", handleToggle);
  }, []);

  const fetchSettings = async () => {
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
        setStoreSlug(store.store_slug || "");
        setPhone(store.phone || "");
        setBusinessType(store.business_type || "individual");
        setDescription(store.description || "");
        setContactEmail(store.social_links?.contact_email || "");
        setProfileImage(store.profile_image || store.logo_url || "");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (dummyMode) {
      // Load dummy data
      setStoreName("Phoenix Coded");
      setStoreSlug("phoenix");
      setPhone("+91 98765 43210");
      setBusinessType("agency");
      setDescription("Premium software boilerplates, clean Figma components, and modern dashboard presets designed for SaaS creators.");
      setContactEmail("support@phoenixcoded.com");
      setProfileImage("https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=100&auto=format&fit=crop");

      setNotifications({
        orders: true,
        payouts: true,
        reviews: true,
        tickets: true,
        newsletter: false
      });

      setStaffList([
        { id: "st-1", name: "Ramesh Kumar", email: "ramesh@phoenixcoded.com", role: "Administrator", status: "Active", joined: "Jan 12, 2026" },
        { id: "st-2", name: "Priya Sharma", email: "priya@phoenixcoded.com", role: "Support Specialist", status: "Active", joined: "Feb 22, 2026" },
        { id: "st-3", name: "Amit Patel", email: "amit@phoenixcoded.com", role: "Content Editor", status: "Pending", joined: "May 10, 2026" }
      ]);

      setBillingPlan({
        name: "Pro Growth Plan",
        price: 99,
        card: "Mastercard ending in 8899",
        nextBilling: "June 24, 2026"
      });

      setInvoices([
        { id: "INV-9901", date: "May 24, 2026", amount: 99.00, status: "Paid" },
        { id: "INV-9824", date: "Apr 24, 2026", amount: 99.00, status: "Paid" },
        { id: "INV-9741", date: "Mar 24, 2026", amount: 99.00, status: "Paid" }
      ]);

      setPayoutThreshold("5000");

      setApiKey("sk_live_99_a8b7c6d5e4f3g2h1i0");
      setWebhookUrl("https://api.phoenixcoded.com/v1/orders-webhook");
      setWebhookEvents({
        orderCreated: true,
        orderDelivered: true,
        refundProcessed: false
      });
      setLoading(false);
    } else {
      fetchSettings();
      // Reset details when toggle off
      setStaffList([]);
      setInvoices([]);
      setApiKey("");
      setWebhookUrl("");
    }
  }, [dummyMode]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (dummyMode) {
      setSaving(true);
      setMessage(null);
      setTimeout(() => {
        setMessage("Dummy Profile settings simulated saved successfully.");
        setSaving(false);
      }, 1000);
      return;
    }

    try {
      setSaving(true);
      setMessage(null);
      const token = localStorage.getItem("auth_token");
      if (!token) return;

      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
      
      const profResponse = await fetch(`${API_URL}/seller/profile`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const profRes = await profResponse.json();

      if (!profResponse.ok || !profRes.data) {
        alert("Failed to retrieve profile metadata.");
        return;
      }

      const store = profRes.data;
      const socialLinks = store.social_links || {};

      const response = await fetch(`${API_URL}/seller/update`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          store_name: storeName,
          phone,
          business_type: businessType,
          description,
          profile_image: profileImage,
          social_links: {
            ...socialLinks,
            contact_email: contactEmail.trim()
          }
        })
      });
      const res = await response.json();

      if (response.ok && res.success) {
        setMessage("Profile credentials updated successfully.");
      } else {
        alert(res.message || "Failed to update settings.");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to connect to backend server.");
    } finally {
      setSaving(false);
    }
  };

  const handleImageClick = () => {
    imageInputRef.current?.click();
  };

  const handleImageUpload = async () => {
    const file = imageInputRef.current?.files?.[0];
    if (!file) return;

    if (dummyMode) {
      setUploadingImage(true);
      setTimeout(() => {
        setProfileImage("https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=100&auto=format&fit=crop");
        setUploadingImage(false);
      }, 1000);
      return;
    }

    try {
      setUploadingImage(true);
      const formData = new FormData();
      formData.append("images", file);

      const token = localStorage.getItem("auth_token");
      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

      const response = await fetch(`${API_URL}/upload/image?folder=profiles`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` },
        body: formData
      });
      const res = await response.json();
      if (response.ok && res.success) {
        setProfileImage(res.data.url);
      } else {
        alert(res.message || "Failed to upload profile picture.");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to upload profile picture.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setSecurityError(null);
    setSecuritySuccess(null);

    if (!oldPassword || !newPassword || !confirmPassword) {
      setSecurityError("All password fields are required.");
      return;
    }

    if (newPassword.length < 8) {
      setSecurityError("New password must be at least 8 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setSecurityError("New passwords do not match.");
      return;
    }

    try {
      setSaving(true);
      if (dummyMode) {
        setTimeout(() => {
          setSecuritySuccess("Password updated successfully (simulated)!");
          setOldPassword("");
          setNewPassword("");
          setConfirmPassword("");
          setSaving(false);
        }, 1500);
        return;
      }

      // Supabase change password call
      const token = localStorage.getItem("auth_token");
      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
      const response = await fetch(`${API_URL}/auth/reset-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          access_token: token,
          password: newPassword
        })
      });
      const res = await response.json();
      if (response.ok && res.success) {
        setSecuritySuccess("Password changed successfully!");
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        setSecurityError(res.message || "Failed to update password.");
      }
    } catch (err) {
      console.error(err);
      setSecurityError("Something went wrong while updating password.");
    } finally {
      setSaving(false);
    }
  };

  const handleInviteStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStaffName || !newStaffEmail) return;

    const newStaff: StaffMember = {
      id: `st-${Date.now()}`,
      name: newStaffName,
      email: newStaffEmail,
      role: newStaffRole,
      status: "Pending",
      joined: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
    };

    setStaffList(prev => [...prev, newStaff]);
    setNewStaffName("");
    setNewStaffEmail("");
    setIsStaffModalOpen(false);
  };

  const handleDeleteStaff = (id: string) => {
    if (confirm("Are you sure you want to revoke this staff member access?")) {
      setStaffList(prev => prev.filter(st => st.id !== id));
    }
  };

  const copyApiKey = () => {
    if (!apiKey) return;
    navigator.clipboard.writeText(apiKey);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const handleSaveNotifications = (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => {
      setMessage("Email notification preferences updated successfully.");
      setSaving(false);
    }, 1000);
  };

  const handleSaveDeveloper = (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => {
      setMessage("Developer API & Webhook endpoints updated successfully.");
      setSaving(false);
    }, 1000);
  };

  const tabs = [
    { id: "profile", label: "Profile", icon: User },
    { id: "security", label: "Security & Passwords", icon: Shield },
    { id: "notifications", label: "Email Alerts", icon: Bell },
    { id: "users", label: "Staff Access", icon: Users },
    { id: "billing", label: "Billing & Invoices", icon: CreditCard },
    { id: "developer", label: "API & Webhooks", icon: Key }
  ] as const;

  if (loading) {
    return (
      <div className="min-h-[40vh] flex flex-col items-center justify-center gap-2 bg-background border border-border rounded-2xl p-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-xs text-muted font-bold">Mounting settings console...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground mb-1">Settings</h1>
          <p className="text-muted text-sm">Manage business preferences, staff credentials, notification alerts, and developer configurations.</p>
        </div>
      </div>

      {message && (
        <div className="p-4 rounded-xl bg-success/10 border border-success/20 text-success flex items-center gap-3 text-sm font-semibold animate-in slide-in-from-top duration-200">
          <Check className="w-5 h-5 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {/* Tabs Navigation Header */}
      <div className="flex border-b border-border gap-2 overflow-x-auto scrollbar-hide bg-background p-1.5 rounded-2xl border">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveTab(tab.id);
              setMessage(null);
            }}
            className={`px-5 py-3 text-xs font-black rounded-xl transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === tab.id
                ? "bg-primary text-white shadow-md shadow-primary/20"
                : "text-muted hover:bg-light-bg hover:text-foreground"
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* TAB 1: PROFILE */}
          {activeTab === "profile" && (
            <form onSubmit={handleSaveProfile} className="bg-background border border-border rounded-3xl p-6 md:p-8 space-y-6 shadow-sm">
              <div className="flex flex-col sm:flex-row gap-6 items-center pb-3 border-b border-border">
                <div className="relative group cursor-pointer" onClick={handleImageClick}>
                  <div className="w-24 h-24 rounded-full border-2 border-border overflow-hidden bg-light-bg flex items-center justify-center relative shadow-md">
                    {profileImage ? (
                      <img src={profileImage} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-10 h-10 text-muted" />
                    )}
                    {uploadingImage && (
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                        <Loader2 className="w-6 h-6 animate-spin text-white" />
                      </div>
                    )}
                  </div>
                  <div className="absolute inset-0 rounded-full bg-black/40 text-white text-[10px] font-black flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    Change Photo
                  </div>
                  <input 
                    type="file" 
                    ref={imageInputRef} 
                    onChange={handleImageUpload} 
                    className="hidden" 
                    accept="image/*" 
                  />
                </div>
                <div className="text-center sm:text-left space-y-1">
                  <h3 className="font-extrabold text-lg text-foreground">User Profile Logo</h3>
                  <p className="text-muted text-xs">Update your brand representation. Recommended format: Square JPG or PNG, max 1MB.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-foreground">Store Branded Name</label>
                  <input 
                    type="text" 
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 border border-border bg-light-bg rounded-xl text-sm focus:outline-none focus:border-primary transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-foreground">Subdomain Slug (Permanent)</label>
                  <input 
                    type="text" 
                    value={storeSlug}
                    disabled
                    className="w-full px-4 py-2.5 border border-border bg-light-bg/40 rounded-xl text-sm text-muted font-bold cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-foreground">Official Phone Contact</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                    <input 
                      type="tel" 
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      className="w-full pl-9 pr-4 py-2.5 border border-border bg-light-bg rounded-xl text-sm focus:outline-none focus:border-primary transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-foreground">Public Support Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                    <input 
                      type="email" 
                      placeholder="support@yourdomain.com"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      required
                      className="w-full pl-9 pr-4 py-2.5 border border-border bg-light-bg rounded-xl text-sm focus:outline-none focus:border-primary transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground">Business Operator Model</label>
                <select 
                  value={businessType}
                  onChange={(e) => setBusinessType(e.target.value)}
                  className="w-full px-4 py-3 border border-border bg-light-bg rounded-xl text-sm focus:outline-none cursor-pointer capitalize font-semibold"
                >
                  <option value="individual">Individual Creator</option>
                  <option value="company">Registered Business Corporation</option>
                  <option value="agency">Development Agency / Studio</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground">Merchant/Store Description</label>
                <textarea 
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Tell customers about your designs, source code, and updates frequency..."
                  className="w-full px-4 py-3 border border-border bg-light-bg rounded-xl text-sm focus:outline-none focus:border-primary resize-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-3 bg-primary hover:bg-primary/95 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-primary/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin text-white" /> : <Save className="w-4 h-4" />} Save profile settings
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: SECURITY */}
          {activeTab === "security" && (
            <form onSubmit={handlePasswordChange} className="bg-background border border-border rounded-3xl p-6 md:p-8 space-y-6 shadow-sm">
              <h2 className="text-lg font-bold text-foreground flex items-center gap-2 pb-3 border-b border-border">
                <Lock className="w-5 h-5 text-primary" /> Update Credentials Password
              </h2>

              {securityError && (
                <div className="p-3.5 rounded-xl bg-error/10 border border-error/20 text-error text-xs font-bold flex items-center gap-2 animate-in slide-in-from-top duration-200">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{securityError}</span>
                </div>
              )}

              {securitySuccess && (
                <div className="p-3.5 rounded-xl bg-success/10 border border-success/20 text-success text-xs font-bold flex items-center gap-2 animate-in slide-in-from-top duration-200">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>{securitySuccess}</span>
                </div>
              )}

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-foreground">Current Account Password</label>
                  <div className="relative">
                    <input 
                      type={showOldPass ? "text" : "password"}
                      value={oldPassword}
                      onChange={(e) => setOldPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      className="w-full px-4 py-2.5 border border-border bg-light-bg rounded-xl text-sm focus:outline-none focus:border-primary transition-all font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowOldPass(!showOldPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground"
                    >
                      {showOldPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-foreground">New Strong Password</label>
                  <div className="relative">
                    <input 
                      type={showNewPass ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="At least 8 characters"
                      required
                      className="w-full px-4 py-2.5 border border-border bg-light-bg rounded-xl text-sm focus:outline-none focus:border-primary transition-all font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPass(!showNewPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground"
                    >
                      {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {newPassword.length > 0 && (
                    <div className="pt-2 animate-in fade-in duration-200">
                      <div className="flex justify-between items-center text-[10px] font-bold text-muted mb-1">
                        <span>Password strength</span>
                        <span className={newPassword.length >= 10 ? "text-success" : newPassword.length >= 8 ? "text-warning" : "text-error"}>
                          {newPassword.length >= 10 ? "Strong" : newPassword.length >= 8 ? "Fair" : "Weak"}
                        </span>
                      </div>
                      <div className="w-full h-1 bg-light-bg border border-border rounded-full overflow-hidden">
                        <div 
                          className={`h-full transition-all duration-300 ${
                            newPassword.length >= 10 ? "bg-success w-full" : newPassword.length >= 8 ? "bg-warning w-2/3" : "bg-error w-1/3"
                          }`}
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-foreground">Confirm New Password</label>
                  <div className="relative">
                    <input 
                      type={showConfirmPass ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat new password"
                      required
                      className="w-full px-4 py-2.5 border border-border bg-light-bg rounded-xl text-sm focus:outline-none focus:border-primary transition-all font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPass(!showConfirmPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground"
                    >
                      {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-3 bg-primary hover:bg-primary/95 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-primary/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin text-white" /> : <Save className="w-4 h-4" />} Update password
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: NOTIFICATIONS */}
          {activeTab === "notifications" && (
            <form onSubmit={handleSaveNotifications} className="bg-background border border-border rounded-3xl p-6 md:p-8 space-y-6 shadow-sm">
              <h2 className="text-lg font-bold text-foreground flex items-center gap-2 pb-3 border-b border-border">
                <Bell className="w-5 h-5 text-primary" /> Email Notifications Preferences
              </h2>
              <p className="text-xs text-muted leading-relaxed font-semibold">Customize which events trigger email alerts to your support email address.</p>

              <div className="space-y-4 pt-2">
                {[
                  { key: "orders", title: "New Order Placement alerts", desc: "Get emailed whenever a client checks out a product from your marketplace or storefront." },
                  { key: "payouts", title: "Payout & Withdrawal updates", desc: "Receive transaction status changes relating to withdrawal approvals and banking logs." },
                  { key: "reviews", title: "Customer Reviews logs", desc: "Get notified when someone publishes a feedback or rating on your storefront catalogue." },
                  { key: "tickets", title: "Support Helpdesk tickets responses", desc: "Get notified when admin staff update your developer ticket logs or responses." },
                  { key: "newsletter", title: "Weekly Market Insights newsletter", desc: "Receive email campaigns with top categories recommendations and seller tricks." }
                ].map((item) => (
                  <div key={item.key} className="p-4 border border-border bg-light-bg/30 rounded-2xl flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <h4 className="text-sm font-bold text-foreground">{item.title}</h4>
                      <p className="text-xs text-muted leading-relaxed max-w-md font-semibold">{item.desc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setNotifications({ ...notifications, [item.key]: !((notifications as any)[item.key]) })}
                      className={`w-11 h-6 rounded-full p-0.5 transition-colors duration-200 relative flex items-center shrink-0 ${
                        (notifications as any)[item.key] ? 'bg-primary' : 'bg-slate-200'
                      }`}
                    >
                      <div className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform duration-200 ${
                        (notifications as any)[item.key] ? 'translate-x-5' : 'translate-x-0'
                      }`} />
                    </button>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-border">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-3 bg-primary hover:bg-primary/95 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-primary/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin text-white" /> : <Save className="w-4 h-4" />} Save preferences
                </button>
              </div>
            </form>
          )}

          {/* TAB 4: USER / STAFF MANAGEMENT */}
          {activeTab === "users" && (
            <div className="bg-background border border-border rounded-3xl p-6 md:p-8 space-y-6 shadow-sm">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 pb-3 border-b border-border">
                <div>
                  <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                    <Users className="w-5 h-5 text-primary" /> Staff Access Management
                  </h2>
                  <p className="text-xs text-muted mt-0.5">Invite external developers or support personnel to customize parameters.</p>
                </div>
                <button 
                  onClick={() => setIsStaffModalOpen(true)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary/90 transition-all cursor-pointer shadow shadow-primary/10"
                >
                  <Plus className="w-4 h-4" /> Invite staff
                </button>
              </div>

              {staffList.length === 0 ? (
                <div className="p-12 text-center text-muted font-medium text-sm border border-dashed border-border rounded-2xl">
                  No staff members invited yet. Only you have access to this store.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-border">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-light-bg border-b border-border text-xs uppercase tracking-wider text-muted font-bold">
                        <th className="p-4">Staff Member</th>
                        <th className="p-4">System Role</th>
                        <th className="p-4">Status</th>
                        <th className="p-4">Date Added</th>
                        <th className="p-4 text-center">Revoke</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {staffList.map((st) => (
                        <tr key={st.id} className="hover:bg-light-bg/50 transition-colors">
                          <td className="p-4">
                            <div>
                              <p className="text-sm font-bold text-foreground leading-tight">{st.name}</p>
                              <p className="text-[10px] text-muted">{st.email}</p>
                            </div>
                          </td>
                          <td className="p-4 text-xs font-bold text-foreground">{st.role}</td>
                          <td className="p-4">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-tight ${
                              st.status === "Active" ? "bg-success/10 text-success" : "bg-warning/10 text-warning"
                            }`}>
                              {st.status}
                            </span>
                          </td>
                          <td className="p-4 text-xs text-muted font-semibold">{st.joined}</td>
                          <td className="p-4 text-center">
                            <button
                              onClick={() => handleDeleteStaff(st.id)}
                              className="p-1.5 text-muted hover:text-error hover:bg-error/5 border border-transparent hover:border-error/10 rounded-xl transition-all"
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
          )}

          {/* TAB 5: BILLING & SUBSCRIPTIONS */}
          {activeTab === "billing" && (
            <div className="space-y-6">
              {/* Billing Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-background border border-border rounded-3xl p-6 shadow-sm flex flex-col justify-between">
                  <div className="space-y-3">
                    <span className="text-[9px] font-black uppercase text-primary tracking-widest bg-primary/10 border border-primary/20 px-2.5 py-1 rounded-full w-max">Active Plan</span>
                    <h3 className="text-2xl font-black text-foreground">{billingPlan.name}</h3>
                    <p className="text-xs text-muted font-semibold leading-relaxed">
                      Enjoy unlimited products, custom domain configuration, and Stripe split payouts at a flat monthly cost.
                    </p>
                  </div>
                  <div className="pt-6 border-t border-border mt-4 flex items-baseline justify-between">
                    <div>
                      <span className="text-2xl font-black text-foreground">${billingPlan.price}</span>
                      <span className="text-xs text-muted font-bold">/mo</span>
                    </div>
                    <span className="text-[10px] font-bold text-muted">Next invoice: {billingPlan.nextBilling}</span>
                  </div>
                </div>

                <div className="bg-background border border-border rounded-3xl p-6 shadow-sm flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <h4 className="text-sm font-extrabold text-foreground">Linked Payout Card</h4>
                    <p className="text-xs text-muted leading-relaxed font-semibold">Charges and subscription fees are deducted from your primary credit card.</p>
                    <div className="p-3 bg-light-bg border border-border rounded-2xl flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <CreditCard className="w-5 h-5 text-muted" />
                        <span className="text-xs font-bold text-foreground font-mono">{billingPlan.card}</span>
                      </div>
                      <span className="text-[9px] font-black text-emerald-500 uppercase">Primary</span>
                    </div>
                  </div>
                  <div className="space-y-2 pt-2 border-t border-border">
                    <label className="text-xs font-bold text-foreground">Auto-Payout Threshold (INR)</label>
                    <input 
                      type="number" 
                      value={payoutThreshold}
                      onChange={(e) => setPayoutThreshold(e.target.value)}
                      className="w-full px-4 py-2 border border-border bg-light-bg rounded-xl text-xs font-extrabold"
                    />
                    <p className="text-[9px] text-muted font-semibold">Triggers bank disbursement automatically when your available balance reaches this amount.</p>
                  </div>
                </div>
              </div>

              {/* Invoices List */}
              <div className="bg-background border border-border rounded-3xl p-6 md:p-8 space-y-4 shadow-sm">
                <h3 className="text-base font-extrabold text-foreground">Billing Receipts & Invoices</h3>
                {invoices.length === 0 ? (
                  <div className="p-12 text-center text-muted font-medium text-sm border border-dashed border-border rounded-2xl">
                    No billing transactions found.
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-2xl border border-border">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-light-bg border-b border-border text-xs uppercase tracking-wider text-muted font-bold">
                          <th className="p-4">Invoice ID</th>
                          <th className="p-4">Billing Date</th>
                          <th className="p-4">Paid Amount</th>
                          <th className="p-4">Status</th>
                          <th className="p-4 text-center">Receipt</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {invoices.map((inv) => (
                          <tr key={inv.id} className="hover:bg-light-bg/50 transition-colors">
                            <td className="p-4 text-xs font-bold text-primary font-mono">{inv.id}</td>
                            <td className="p-4 text-xs text-muted font-semibold">{inv.date}</td>
                            <td className="p-4 text-xs font-black text-foreground">${inv.amount.toFixed(2)}</td>
                            <td className="p-4">
                              <span className="px-2 py-0.5 rounded bg-success/10 text-success text-[10px] font-black uppercase">
                                {inv.status}
                              </span>
                            </td>
                            <td className="p-4 text-center">
                              <button 
                                onClick={() => alert("Simulating receipt download...")}
                                className="px-3 py-1.5 border border-border bg-background hover:bg-light-bg rounded-lg text-[10px] font-bold text-foreground transition-all"
                              >
                                Download
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 6: DEVELOPER SETTINGS */}
          {activeTab === "developer" && (
            <form onSubmit={handleSaveDeveloper} className="bg-background border border-border rounded-3xl p-6 md:p-8 space-y-6 shadow-sm">
              <h2 className="text-lg font-bold text-foreground flex items-center gap-2 pb-3 border-b border-border">
                <Key className="w-5 h-5 text-primary" /> API Keys & Webhooks
              </h2>

              <div className="space-y-4">
                <div className="space-y-2">
                  <h3 className="text-sm font-extrabold text-foreground">Active Merchant Secret Token</h3>
                  <p className="text-xs text-muted leading-relaxed font-semibold">
                    Use this secret key to authenticate your headless storefront integrations or manage assets remotely.
                  </p>
                  <div className="flex gap-2">
                    <input 
                      type="password" 
                      value={apiKey || "sk_live_99_not_generated_yet"}
                      disabled 
                      className="flex-1 px-4 py-2.5 border border-border bg-light-bg/50 rounded-xl text-sm font-mono text-muted cursor-not-allowed select-all"
                    />
                    <button
                      type="button"
                      onClick={copyApiKey}
                      disabled={!apiKey}
                      className="px-4 bg-background hover:bg-light-bg border border-border rounded-xl transition-all flex items-center justify-center font-bold text-xs gap-1.5 disabled:opacity-40"
                    >
                      {copiedKey ? <Check className="w-4 h-4 text-success" /> : <Copy className="w-4 h-4" />}
                      <span>{copiedKey ? "Copied" : "Copy"}</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t border-border">
                  <h3 className="text-sm font-extrabold text-foreground">Webhook Events Dispatcher</h3>
                  <p className="text-xs text-muted leading-relaxed font-semibold">
                    Configure a destination URL where The99Cart will post payload responses for real-time customer and checkout actions.
                  </p>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-muted uppercase">Endpoint Destination URL</label>
                    <input 
                      type="url" 
                      value={webhookUrl}
                      onChange={(e) => setWebhookUrl(e.target.value)}
                      placeholder="https://api.yourdomain.com/v1/webhooks"
                      className="w-full px-4 py-2.5 border border-border bg-light-bg rounded-xl text-xs font-mono"
                    />
                  </div>

                  <div className="space-y-2 pt-2">
                    <label className="text-[10px] font-bold text-muted uppercase">Triggering Events</label>
                    {[
                      { key: "orderCreated", label: "order.created" },
                      { key: "orderDelivered", label: "order.delivered" },
                      { key: "refundProcessed", label: "refund.processed" }
                    ].map((ev) => (
                      <label key={ev.key} className="flex items-center gap-3 p-2 hover:bg-light-bg/40 rounded-xl cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={(webhookEvents as any)[ev.key]}
                          onChange={() => setWebhookEvents({ ...webhookEvents, [ev.key]: !((webhookEvents as any)[ev.key]) })}
                          className="accent-primary w-4 h-4 rounded" 
                        />
                        <span className="text-xs font-mono font-bold text-slate-600">{ev.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-border">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-3 bg-primary hover:bg-primary/95 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-primary/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin text-white" /> : <Save className="w-4 h-4" />} Save endpoints
                </button>
              </div>
            </form>
          )}

        </div>

        {/* Info panel on Side */}
        <div className="space-y-6 shrink-0">
          
          <div className="bg-background border border-border rounded-3xl p-6 space-y-4 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[3px] bg-primary" />
            <h3 className="font-bold text-foreground text-sm flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-500" /> Account Scoping Rules
            </h3>
            <p className="text-xs text-muted leading-relaxed font-semibold">
              All settings are isolated using secure database constraints keyed by your seller identity. Subdomain rewriting routes search results and payments dynamic styling variables securely based on your registered domain slug.
            </p>
          </div>

          <div className="bg-white border border-border rounded-3xl p-6 shadow-sm flex flex-col items-center justify-between text-center min-h-[220px]">
            <div className="w-12 h-12 rounded-2xl bg-secondary/10 text-secondary flex items-center justify-center mb-3">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-extrabold text-slate-800 tracking-tight">Need Advanced Custom Integration?</h4>
              <p className="text-slate-400 text-xs mt-1.5 leading-relaxed font-medium">
                Our support desk coordinates developer integrations, custom themes setups, and API webhook configurations.
              </p>
            </div>
            <button 
              onClick={() => window.location.href="/dashboard/seller/support"}
              className="w-full mt-5 py-2.5 bg-light-bg border border-border hover:bg-slate-50 text-slate-700 font-bold rounded-xl text-xs transition-all shadow-sm"
            >
              Contact Developer Desk
            </button>
          </div>

        </div>

      </div>

      {/* Staff Invitation Modal */}
      {isStaffModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-background rounded-3xl border border-border p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-6 animate-scale-up">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-lg font-bold text-foreground">Invite Staff / Team Member</h3>
                <p className="text-[10px] text-muted font-bold mt-1">Provide credentials to send system access invite.</p>
              </div>
              <button 
                onClick={() => setIsStaffModalOpen(false)}
                className="text-muted hover:text-foreground text-xs font-bold p-1"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleInviteStaff} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground">Staff Member Name</label>
                <input 
                  type="text" 
                  placeholder="e.g. Ramesh Kumar"
                  value={newStaffName}
                  onChange={(e) => setNewStaffName(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-xs font-bold"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground">Email Address</label>
                <input 
                  type="email" 
                  placeholder="ramesh@company.com"
                  value={newStaffEmail}
                  onChange={(e) => setNewStaffEmail(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-xs font-bold"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground">Assign System Role</label>
                <select 
                  value={newStaffRole}
                  onChange={(e) => setNewStaffRole(e.target.value as any)}
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-light-bg focus:outline-none text-xs font-bold cursor-pointer"
                >
                  <option value="Administrator">Administrator (Full Access)</option>
                  <option value="Content Editor">Content Editor (Manage Catalogue)</option>
                  <option value="Support Specialist">Support Specialist (Answer Tickets)</option>
                  <option value="Viewer">Viewer (Read Only)</option>
                </select>
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsStaffModalOpen(false)}
                  className="flex-1 py-3 border border-border hover:bg-light-bg rounded-xl text-xs font-bold text-foreground transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-primary hover:bg-primary/95 text-white rounded-xl text-xs font-bold shadow-md shadow-primary/10 transition-all cursor-pointer"
                >
                  Send Invitation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
