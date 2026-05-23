import { Star, MessageSquare } from "lucide-react";

const REVIEWS = [
  { customer: "Alex Johnson", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=100&auto=format&fit=crop", product: "Able Pro Admin Template", rating: 5, text: "Incredible quality. I've bought dozens of templates and this is by far the cleanest codebase I've seen. Saved me literally weeks of work on my SaaS project.", date: "Oct 24, 2023", replied: true },
  { customer: "Sarah Smith", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100&auto=format&fit=crop", product: "SaaS Starter Kit", rating: 5, text: "Perfect starting point for my startup. The authentication flow was exactly what I needed. Support was also very responsive.", date: "Oct 22, 2023", replied: true },
  { customer: "John Doe", avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=100&auto=format&fit=crop", product: "Premium Icon Set", rating: 4, text: "Great icon set, very consistent design. Would love to see more category-specific icons in the next update. Overall a solid purchase.", date: "Oct 20, 2023", replied: false },
  { customer: "Emily Watson", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=100&auto=format&fit=crop", product: "AI Prompt Library", rating: 5, text: "These prompts are insanely useful. My Midjourney outputs have improved dramatically. Will buy the next pack for sure.", date: "Oct 18, 2023", replied: false },
  { customer: "David Kim", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=100&auto=format&fit=crop", product: "E-Commerce Dashboard", rating: 3, text: "Decent template but a few components felt incomplete. The chart section needed more customization options. Documentation could be better.", date: "Oct 15, 2023", replied: false },
];

export default function SellerReviews() {
  const avg = (REVIEWS.reduce((a, r) => a + r.rating, 0) / REVIEWS.length).toFixed(1);
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div><h1 className="text-3xl font-extrabold text-foreground mb-1">Reviews</h1><p className="text-muted text-sm">What your customers are saying about your products.</p></div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-background border border-border rounded-2xl p-5"><h3 className="text-muted font-bold text-xs mb-1">Average Rating</h3><div className="flex items-center gap-2"><p className="text-3xl font-extrabold text-foreground">{avg}</p><Star className="w-6 h-6 fill-primary text-primary" /></div></div>
        <div className="bg-background border border-border rounded-2xl p-5"><h3 className="text-muted font-bold text-xs mb-1">Total Reviews</h3><p className="text-3xl font-extrabold text-foreground">340</p></div>
        <div className="bg-background border border-border rounded-2xl p-5"><h3 className="text-muted font-bold text-xs mb-1">Pending Responses</h3><p className="text-3xl font-extrabold text-warning">3</p></div>
      </div>

      <div className="space-y-4">
        {REVIEWS.map((r, i) => (
          <div key={i} className="bg-background border border-border rounded-2xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
              <div className="flex items-center gap-3">
                <img src={r.avatar} alt="" className="w-10 h-10 rounded-full object-cover border border-border" />
                <div>
                  <p className="text-sm font-bold text-foreground">{r.customer}</p>
                  <p className="text-xs text-muted">{r.product} • {r.date}</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {[1,2,3,4,5].map(s => <Star key={s} className={`w-4 h-4 ${s <= r.rating ? "fill-primary text-primary" : "text-border"}`} />)}
              </div>
            </div>
            <p className="text-sm text-muted leading-relaxed mb-4">{r.text}</p>
            <div className="flex items-center gap-3">
              {r.replied ? (
                <span className="text-xs font-bold text-success">Replied</span>
              ) : (
                <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-light-bg border border-border text-xs font-bold text-foreground hover:bg-border transition-colors">
                  <MessageSquare className="w-3.5 h-3.5" /> Reply
                </button>
              )}
              <button className="text-xs font-bold text-muted hover:text-error transition-colors">Report</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
