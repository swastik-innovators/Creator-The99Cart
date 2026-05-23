import { DollarSign, ArrowUpRight, Download, TrendingUp, Globe, Users, ShoppingBag } from "lucide-react";

export default function SellerAnalytics() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div><h1 className="text-3xl font-extrabold text-foreground mb-1">Analytics</h1><p className="text-muted text-sm">Detailed performance insights for your store.</p></div>
        <div className="flex gap-2">
          {["Today", "7d", "30d", "90d", "1y"].map((f) => (
            <button key={f} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${f === "30d" ? "bg-primary text-white" : "text-muted hover:bg-light-bg border border-border"}`}>{f}</button>
          ))}
        </div>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-background border border-border rounded-2xl p-5"><div className="flex items-center justify-between mb-3"><DollarSign className="w-5 h-5 text-primary" /><span className="text-xs font-bold text-success flex items-center gap-0.5">+18.2% <ArrowUpRight className="w-3 h-3" /></span></div><h3 className="text-muted font-bold text-xs mb-1">Revenue</h3><p className="text-2xl font-extrabold text-foreground">$8,420</p></div>
        <div className="bg-background border border-border rounded-2xl p-5"><div className="flex items-center justify-between mb-3"><ShoppingBag className="w-5 h-5 text-success" /><span className="text-xs font-bold text-success flex items-center gap-0.5">+12% <ArrowUpRight className="w-3 h-3" /></span></div><h3 className="text-muted font-bold text-xs mb-1">Sales</h3><p className="text-2xl font-extrabold text-foreground">342</p></div>
        <div className="bg-background border border-border rounded-2xl p-5"><div className="flex items-center justify-between mb-3"><Download className="w-5 h-5 text-secondary" /><span className="text-xs font-bold text-success flex items-center gap-0.5">+8% <ArrowUpRight className="w-3 h-3" /></span></div><h3 className="text-muted font-bold text-xs mb-1">Downloads</h3><p className="text-2xl font-extrabold text-foreground">1,240</p></div>
        <div className="bg-background border border-border rounded-2xl p-5"><div className="flex items-center justify-between mb-3"><TrendingUp className="w-5 h-5 text-warning" /><span className="text-xs font-bold text-success flex items-center gap-0.5">+2.4% <ArrowUpRight className="w-3 h-3" /></span></div><h3 className="text-muted font-bold text-xs mb-1">Conversion Rate</h3><p className="text-2xl font-extrabold text-foreground">4.8%</p></div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Trend */}
        <div className="bg-background border border-border rounded-2xl p-6">
          <h2 className="font-bold text-lg text-foreground mb-6">Revenue trend</h2>
          <div className="w-full h-[220px] flex items-end justify-between gap-1.5 border-b border-l border-border relative pl-8">
            <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-[10px] text-muted pb-0 w-7 text-right">
              <span>$3k</span><span>$2k</span><span>$1k</span><span>$0</span>
            </div>
            {[1200,1800,1400,2200,1900,2800,2400,3100,2600,3400,2900,3200].map((v,i) => (
              <div key={i} className="flex-1 bg-primary/70 rounded-t hover:bg-primary transition-colors group relative cursor-pointer" style={{ height: `${(v/3400)*100}%` }}>
                <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-secondary text-white text-[10px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap pointer-events-none">${v}</div>
              </div>
            ))}
          </div>
          <div className="flex justify-between text-[10px] font-bold text-muted mt-2 pl-8">
            {["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"].map(m => <span key={m}>{m}</span>)}
          </div>
        </div>

        {/* Downloads Trend */}
        <div className="bg-background border border-border rounded-2xl p-6">
          <h2 className="font-bold text-lg text-foreground mb-6">Downloads trend</h2>
          <div className="w-full h-[220px] flex items-end justify-between gap-1.5 border-b border-l border-border relative pl-8">
            <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-[10px] text-muted pb-0 w-7 text-right">
              <span>2k</span><span>1.5k</span><span>1k</span><span>0</span>
            </div>
            {[800,950,700,1200,1100,1600,1400,1900,1500,2000,1800,1700].map((v,i) => (
              <div key={i} className="flex-1 bg-success/70 rounded-t hover:bg-success transition-colors group relative cursor-pointer" style={{ height: `${(v/2000)*100}%` }}>
                <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-secondary text-white text-[10px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap pointer-events-none">{v}</div>
              </div>
            ))}
          </div>
          <div className="flex justify-between text-[10px] font-bold text-muted mt-2 pl-8">
            {["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"].map(m => <span key={m}>{m}</span>)}
          </div>
        </div>
      </div>

      {/* Top Products & Countries */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-background border border-border rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-border"><h2 className="font-bold text-lg">Top products</h2></div>
          <div className="divide-y divide-border">
            {[
              { name: "Able Pro Admin Template", sales: 342, rev: "$16,758" },
              { name: "AI Prompt Library", sales: 280, rev: "$5,320" },
              { name: "SaaS Starter Kit", sales: 145, rev: "$11,455" },
              { name: "Premium Icon Set", sales: 120, rev: "$2,880" },
              { name: "E-Commerce Dashboard", sales: 89, rev: "$3,471" },
            ].map((p, i) => (
              <div key={i} className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3"><span className="w-6 h-6 rounded bg-light-bg border border-border flex items-center justify-center text-xs font-bold text-muted">{i+1}</span><span className="text-sm font-bold text-foreground">{p.name}</span></div>
                <div className="text-right"><p className="text-sm font-bold text-foreground">{p.rev}</p><p className="text-xs text-muted">{p.sales} sales</p></div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-background border border-border rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-border"><h2 className="font-bold text-lg">Top countries</h2></div>
          <div className="divide-y divide-border">
            {[
              { country: "United States", sales: 420, pct: 35 },
              { country: "India", sales: 280, pct: 23 },
              { country: "United Kingdom", sales: 140, pct: 12 },
              { country: "Germany", sales: 96, pct: 8 },
              { country: "Canada", sales: 84, pct: 7 },
            ].map((c, i) => (
              <div key={i} className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3"><Globe className="w-4 h-4 text-muted" /><span className="text-sm font-bold text-foreground">{c.country}</span></div>
                <div className="flex items-center gap-4 shrink-0">
                  <div className="hidden sm:block w-24 h-2 bg-light-bg rounded-full overflow-hidden"><div className="h-full bg-primary rounded-full" style={{ width: `${c.pct}%` }}></div></div>
                  <span className="text-sm font-bold text-muted w-10 text-right">{c.pct}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      <div className="flex gap-3 justify-end">
        <button className="px-4 py-2 rounded-xl border border-border bg-background text-sm font-bold hover:bg-light-bg transition-colors">Export CSV</button>
        <button className="px-4 py-2 rounded-xl border border-border bg-background text-sm font-bold hover:bg-light-bg transition-colors">Export PDF</button>
      </div>
    </div>
  );
}
