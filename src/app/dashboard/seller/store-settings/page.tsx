import { Save, Image, Globe, Link as LinkIcon } from "lucide-react";

export default function SellerStoreSettings() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div><h1 className="text-3xl font-extrabold text-foreground mb-1">Store settings</h1><p className="text-muted text-sm">Customize your public store page and brand identity.</p></div>
        <button className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90 transition-colors"><Save className="w-4 h-4" /> Save changes</button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-background border border-border rounded-2xl p-6 md:p-8">
            <h2 className="text-xl font-bold text-foreground mb-6 pb-4 border-b border-border">Store information</h2>
            <div className="space-y-5">
              <div className="space-y-2"><label className="text-sm font-bold text-foreground">Store name</label><input type="text" defaultValue="Phoenix Coded" className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm" /></div>
              <div className="space-y-2"><label className="text-sm font-bold text-foreground">Store description</label><textarea rows={4} defaultValue="Premium templates, UI kits, and source code for professional developers. Crafted with attention to detail and clean code practices." className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm resize-none" /></div>
              <div className="space-y-2"><label className="text-sm font-bold text-foreground">Contact email</label><input type="email" defaultValue="hello@phoenixcoded.com" className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm" /></div>
              <div className="space-y-2"><label className="text-sm font-bold text-foreground">Store URL</label><div className="flex"><span className="px-4 py-3 bg-light-bg border border-r-0 border-border rounded-l-xl text-sm text-muted">99cart.com/store/</span><input type="text" defaultValue="phoenix-coded" className="flex-1 px-4 py-3 rounded-r-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm" /></div></div>
            </div>
          </div>

          <div className="bg-background border border-border rounded-2xl p-6 md:p-8">
            <h2 className="text-xl font-bold text-foreground mb-6 pb-4 border-b border-border">Social links</h2>
            <div className="space-y-4">
              {[
                { label: "Website", placeholder: "https://phoenixcoded.com", val: "https://phoenixcoded.com" },
                { label: "Twitter / X", placeholder: "https://twitter.com/...", val: "https://twitter.com/phoenixcoded" },
                { label: "GitHub", placeholder: "https://github.com/...", val: "https://github.com/phoenixcoded" },
                { label: "Dribbble", placeholder: "https://dribbble.com/...", val: "" },
              ].map((s, i) => (
                <div key={i} className="space-y-2"><label className="text-sm font-bold text-foreground">{s.label}</label><input type="url" placeholder={s.placeholder} defaultValue={s.val} className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm" /></div>
              ))}
            </div>
          </div>

          <div className="bg-background border border-border rounded-2xl p-6 md:p-8">
            <h2 className="text-xl font-bold text-foreground mb-6 pb-4 border-b border-border">SEO settings</h2>
            <div className="space-y-5">
              <div className="space-y-2"><label className="text-sm font-bold text-foreground">Meta title</label><input type="text" defaultValue="Phoenix Coded — Premium Developer Templates" className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm" /></div>
              <div className="space-y-2"><label className="text-sm font-bold text-foreground">Meta description</label><textarea rows={3} defaultValue="Discover premium Next.js templates, admin dashboards, and UI kits crafted for professional developers." className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm resize-none" /></div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-background border border-border rounded-2xl p-6">
            <h3 className="font-bold text-foreground mb-4">Store logo</h3>
            <div className="flex flex-col items-center">
              <div className="w-24 h-24 rounded-2xl bg-primary text-white flex items-center justify-center font-extrabold text-3xl mb-4 border border-border">PC</div>
              <button className="text-sm font-bold text-primary hover:underline">Change logo</button>
            </div>
          </div>
          <div className="bg-background border border-border rounded-2xl p-6">
            <h3 className="font-bold text-foreground mb-4">Store banner</h3>
            <div className="aspect-video rounded-xl border-2 border-dashed border-border flex items-center justify-center mb-3 hover:border-primary/50 transition-colors cursor-pointer">
              <div className="text-center"><Image className="w-8 h-8 text-muted mx-auto mb-2" /><p className="text-xs text-muted">Upload banner (1200x400)</p></div>
            </div>
          </div>
          <div className="bg-background border border-border rounded-2xl p-6">
            <h3 className="font-bold text-foreground mb-4">Custom domain</h3>
            <input type="text" placeholder="store.yourdomain.com" className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm mb-3" />
            <p className="text-xs text-muted">Point your CNAME to <span className="font-mono font-bold">sellers.99cart.com</span></p>
          </div>
        </div>
      </div>
    </div>
  );
}
