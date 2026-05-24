"use client";

import { useState } from "react";
import { Gift, Award, Star, Zap, Users, Flame, CheckCircle2, ChevronRight, Lock } from "lucide-react";

export default function SellerRewards() {
  const [milestones, setMilestones] = useState([
    { id: 1, name: "First Dollar", target: "$1.00 Earnings", current: 1, progress: 100, achieved: true, badge: "💵", desc: "Successfully completed your first digital transaction." },
    { id: 2, name: "Rising Creator", target: "$500.00 Earnings", current: 420, progress: 84, achieved: false, badge: "🌱", desc: "Gain traction and unlock creator badges." },
    { id: 3, name: "Elite Vendor", target: "$5,000.00 Earnings", current: 420, progress: 8.4, achieved: false, badge: "👑", desc: "Reach elite status and get featured on homepage collections." },
    { id: 4, name: "Order Sprint", target: "10 Successful Sales", current: 8, progress: 80, achieved: false, badge: "📦", desc: "Generate sales volume across subdomains." },
    { id: 5, name: "Perfect Score", target: "5 Positive 5-Star Reviews", current: 5, progress: 100, achieved: true, badge: "⭐", desc: "Keep customers happy with top-quality files." },
    { id: 6, name: "Global Reach", target: "Customers from 3 Countries", current: 2, progress: 66, achieved: false, badge: "🌍", desc: "Expand your search rankings and sales channels." },
  ]);

  const achievements = [
    { title: "Supabase Fast-Track", time: "2 days ago", body: "Completed 6-step Onboarding setup in under 2 minutes.", points: "+100 XP" },
    { title: "Code Excellence Badge", time: "Last week", body: "Listed a Next.js template with dynamic documentation and direct files upload.", points: "+250 XP" },
    { title: "Conversion Master", time: "2 weeks ago", body: "Attained over 5% visitor conversion rate on a product listing.", points: "+150 XP" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-foreground mb-1">Rewards & Milestones</h1>
        <p className="text-muted text-sm">Earn XP points, unlock premium merchant badges, and showcase achievements.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Milestones grid */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-background border border-border rounded-3xl p-6 md:p-8 space-y-6">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
              <Award className="w-5 h-5 text-primary" /> Active Milestone Tracks
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {milestones.map((m) => (
                <div 
                  key={m.id}
                  className={`p-5 rounded-2xl border transition-all relative overflow-hidden ${
                    m.achieved 
                      ? "border-primary/20 bg-primary/[0.01]" 
                      : "border-border bg-background"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl">{m.badge}</span>
                      <div>
                        <h4 className="text-sm font-bold text-foreground">{m.name}</h4>
                        <p className="text-[10px] text-muted font-bold uppercase tracking-wider">{m.target}</p>
                      </div>
                    </div>
                    {m.achieved ? (
                      <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-bold">Unlocked</span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-light-bg text-muted border border-border text-[10px] font-bold flex items-center gap-1">
                        <Lock className="w-2.5 h-2.5" /> Locked
                      </span>
                    )}
                  </div>
                  
                  <p className="text-[11px] text-muted leading-relaxed font-semibold mb-4">{m.desc}</p>
                  
                  {/* Progress track */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[9px] font-bold text-muted">
                      <span>Progress</span>
                      <span>{m.progress.toFixed(0)}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-light-bg rounded-full overflow-hidden border border-border/40">
                      <div 
                        className={`h-full rounded-full ${m.achieved ? 'bg-primary' : 'bg-secondary'}`}
                        style={{ width: `${m.progress}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* XP Progress & Achievement Feed */}
        <div className="space-y-6">
          {/* Rank Card */}
          <div className="bg-background border border-border rounded-3xl p-6 space-y-4 shadow-sm relative overflow-hidden">
            <div className="absolute top-[-20%] right-[-10%] w-32 h-32 bg-gradient-to-br from-primary/10 to-transparent blur-2xl rounded-full" />
            
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-black">
                Lvl 2
              </div>
              <div>
                <h3 className="font-bold text-foreground text-sm">Bronze Merchant</h3>
                <p className="text-[10px] text-muted font-semibold">Earn 80 XP to reach Level 3</p>
              </div>
            </div>

            <div className="space-y-1">
              <div className="w-full h-2.5 bg-light-bg rounded-full overflow-hidden border border-border/40">
                <div className="h-full bg-primary rounded-full" style={{ width: "75%" }} />
              </div>
              <div className="flex justify-between text-[10px] font-bold text-muted mt-1">
                <span>320 XP Earned</span>
                <span>400 XP Target</span>
              </div>
            </div>
          </div>

          {/* Achievement Logs */}
          <div className="bg-background border border-border rounded-3xl p-6 space-y-4 shadow-sm">
            <h3 className="font-bold text-foreground text-sm flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-500" /> Recent Accomplishments
            </h3>

            <div className="space-y-3">
              {achievements.map((a, idx) => (
                <div key={idx} className="p-3 border border-border bg-light-bg/40 rounded-xl space-y-1 relative">
                  <div className="flex justify-between items-start">
                    <h4 className="text-xs font-bold text-foreground">{a.title}</h4>
                    <span className="text-[9px] font-bold text-success bg-success/10 px-1.5 py-0.5 rounded">{a.points}</span>
                  </div>
                  <p className="text-[10px] text-muted font-medium">{a.body}</p>
                  <p className="text-[9px] text-muted font-bold leading-none pt-1">{a.time}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
