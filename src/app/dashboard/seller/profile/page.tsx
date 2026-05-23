import { Save, Shield, Bell, Lock, Camera } from "lucide-react";

export default function SellerProfile() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div><h1 className="text-3xl font-extrabold text-foreground mb-1">Profile settings</h1><p className="text-muted text-sm">Manage your personal account details and security.</p></div>
        <button className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90 transition-colors"><Save className="w-4 h-4" /> Save changes</button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-background border border-border rounded-2xl p-6 md:p-8">
            <h2 className="text-xl font-bold text-foreground mb-6 pb-4 border-b border-border">Personal information</h2>
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2"><label className="text-sm font-bold text-foreground">First name</label><input type="text" defaultValue="Alex" className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm" /></div>
                <div className="space-y-2"><label className="text-sm font-bold text-foreground">Last name</label><input type="text" defaultValue="Phoenix" className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm" /></div>
              </div>
              <div className="space-y-2"><label className="text-sm font-bold text-foreground">Email address</label><input type="email" defaultValue="alex@phoenixcoded.com" className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm" /></div>
              <div className="space-y-2"><label className="text-sm font-bold text-foreground">Phone number</label><input type="tel" defaultValue="+1 (555) 123-4567" className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm" /></div>
            </div>
          </div>

          <div className="bg-background border border-border rounded-2xl p-6 md:p-8">
            <h2 className="text-xl font-bold text-foreground mb-6 pb-4 border-b border-border flex items-center gap-2"><Lock className="w-5 h-5" /> Change password</h2>
            <div className="space-y-5 max-w-lg">
              <div className="space-y-2"><label className="text-sm font-bold text-foreground">Current password</label><input type="password" placeholder="••••••••" className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm" /></div>
              <div className="space-y-2"><label className="text-sm font-bold text-foreground">New password</label><input type="password" placeholder="••••••••" className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm" /></div>
              <div className="space-y-2"><label className="text-sm font-bold text-foreground">Confirm new password</label><input type="password" placeholder="••••••••" className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm" /></div>
              <button className="px-6 py-2.5 rounded-xl bg-secondary text-white text-sm font-bold hover:bg-secondary/90 transition-colors">Update password</button>
            </div>
          </div>

          <div className="bg-background border border-border rounded-2xl p-6 md:p-8">
            <h2 className="text-xl font-bold text-foreground mb-6 pb-4 border-b border-border flex items-center gap-2"><Bell className="w-5 h-5" /> Notification preferences</h2>
            <div className="space-y-4">
              {[
                { label: "New sale notification", desc: "Get notified when someone buys your product.", on: true },
                { label: "New review notification", desc: "Get notified when a customer leaves a review.", on: true },
                { label: "Withdrawal status updates", desc: "Get notified when your payout status changes.", on: true },
                { label: "Weekly performance digest", desc: "Receive a weekly summary of your store metrics.", on: false },
                { label: "Marketing emails", desc: "Tips, promotions, and product announcements.", on: false },
              ].map((n, i) => (
                <div key={i} className="flex items-center justify-between p-4 rounded-xl border border-border bg-light-bg">
                  <div><p className="font-bold text-sm text-foreground">{n.label}</p><p className="text-xs text-muted mt-0.5">{n.desc}</p></div>
                  <label className="relative inline-flex items-center cursor-pointer"><input type="checkbox" className="sr-only peer" defaultChecked={n.on} /><div className="w-11 h-6 bg-border peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div></label>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-background border border-border rounded-2xl p-6 text-center">
            <div className="relative inline-block mb-4">
              <img src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=200&auto=format&fit=crop" alt="Profile" className="w-24 h-24 rounded-full object-cover border-2 border-border" />
              <button className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center border-2 border-background"><Camera className="w-4 h-4" /></button>
            </div>
            <h3 className="font-bold text-lg text-foreground">Alex Phoenix</h3>
            <p className="text-sm text-muted">alex@phoenixcoded.com</p>
            <p className="text-xs text-muted mt-1">Creator since Jan 2023</p>
          </div>

          <div className="bg-background border border-border rounded-2xl p-6">
            <h3 className="font-bold text-foreground mb-4 flex items-center gap-2"><Shield className="w-5 h-5" /> Security</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-xl border border-border bg-light-bg">
                <div><p className="font-bold text-sm text-foreground">Two-factor auth</p><p className="text-xs text-muted">Add an extra layer of security</p></div>
                <label className="relative inline-flex items-center cursor-pointer"><input type="checkbox" className="sr-only peer" /><div className="w-11 h-6 bg-border peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-success"></div></label>
              </div>
              <div className="p-3 rounded-xl border border-border bg-light-bg">
                <p className="font-bold text-sm text-foreground mb-1">Active sessions</p>
                <p className="text-xs text-muted">Chrome on Windows • Current</p>
                <p className="text-xs text-muted">Safari on iPhone • 2 days ago</p>
              </div>
            </div>
          </div>

          <div className="bg-background border border-error/30 rounded-2xl p-6">
            <h3 className="font-bold text-error mb-2">Danger zone</h3>
            <p className="text-xs text-muted mb-4">Permanently delete your seller account and all associated data.</p>
            <button className="w-full py-2.5 rounded-xl border border-error text-error font-bold text-sm hover:bg-error/10 transition-colors">Delete account</button>
          </div>
        </div>
      </div>
    </div>
  );
}
