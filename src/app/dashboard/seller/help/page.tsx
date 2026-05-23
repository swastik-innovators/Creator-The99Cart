import { ChevronDown, BookOpen, Video, MessageSquare, Mail, ExternalLink } from "lucide-react";
import { FAQ } from "@/components/FAQ";

export default function SellerHelp() {
  return (
    <div className="space-y-6">
      <div><h1 className="text-3xl font-extrabold text-foreground mb-1">Help center</h1><p className="text-muted text-sm">Find answers, tutorials, and support resources.</p></div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <a href="#" className="bg-background border border-border rounded-2xl p-6 hover:border-primary/40 transition-colors group">
          <BookOpen className="w-6 h-6 text-primary mb-3" />
          <h3 className="font-bold text-foreground mb-1 group-hover:text-primary transition-colors">Documentation</h3>
          <p className="text-xs text-muted">Learn how to use the seller dashboard.</p>
        </a>
        <a href="#" className="bg-background border border-border rounded-2xl p-6 hover:border-primary/40 transition-colors group">
          <Video className="w-6 h-6 text-success mb-3" />
          <h3 className="font-bold text-foreground mb-1 group-hover:text-primary transition-colors">Tutorial videos</h3>
          <p className="text-xs text-muted">Step-by-step video walkthroughs.</p>
        </a>
        <a href="#" className="bg-background border border-border rounded-2xl p-6 hover:border-primary/40 transition-colors group">
          <MessageSquare className="w-6 h-6 text-secondary mb-3" />
          <h3 className="font-bold text-foreground mb-1 group-hover:text-primary transition-colors">Community forum</h3>
          <p className="text-xs text-muted">Connect with other sellers.</p>
        </a>
        <a href="#" className="bg-background border border-border rounded-2xl p-6 hover:border-primary/40 transition-colors group">
          <Mail className="w-6 h-6 text-warning mb-3" />
          <h3 className="font-bold text-foreground mb-1 group-hover:text-primary transition-colors">Contact support</h3>
          <p className="text-xs text-muted">Reach our dedicated seller support team.</p>
        </a>
      </div>

      {/* Popular Articles */}
      <div className="bg-background border border-border rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-border"><h2 className="font-bold text-lg text-foreground">Popular articles</h2></div>
        <div className="divide-y divide-border">
          {[
            { title: "How to upload your first product", cat: "Getting Started", views: "12.4k views" },
            { title: "Understanding the commission structure", cat: "Finance", views: "8.2k views" },
            { title: "How to request a withdrawal", cat: "Payouts", views: "6.8k views" },
            { title: "Best practices for product thumbnails", cat: "Marketing", views: "5.4k views" },
            { title: "Setting up coupon codes for promotions", cat: "Marketing", views: "4.1k views" },
            { title: "How product reviews and ratings work", cat: "Products", views: "3.8k views" },
          ].map((a, i) => (
            <a key={i} href="#" className="flex items-center justify-between p-4 hover:bg-light-bg transition-colors group">
              <div>
                <p className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">{a.title}</p>
                <p className="text-xs text-muted mt-0.5">{a.cat} • {a.views}</p>
              </div>
              <ExternalLink className="w-4 h-4 text-muted group-hover:text-primary shrink-0" />
            </a>
          ))}
        </div>
      </div>

      {/* FAQ */}
      <div>
        <h2 className="font-bold text-xl text-foreground mb-6">Frequently asked questions</h2>
        <FAQ />
      </div>
    </div>
  );
}
