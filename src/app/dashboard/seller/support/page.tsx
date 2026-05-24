"use client";

import { useState, useEffect } from "react";
import { 
  Search, Eye, MessageSquare, CheckCircle, Clock, AlertTriangle, 
  Loader2, AlertCircle, Plus, Save, Trash2, HelpCircle 
} from "lucide-react";

interface Ticket {
  id: string;
  title: string;
  message: string;
  status: "open" | "in_progress" | "closed";
  created_at: string;
}

interface Faq {
  question: string;
  answer: string;
}

export default function SellerSupport() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Navigation tabs within support
  const [activeSubTab, setActiveSubTab] = useState<"tickets" | "faqs">("tickets");

  // Create Ticket state
  const [isTicketModalOpen, setIsTicketModalOpen] = useState(false);
  const [ticketTitle, setTicketTitle] = useState("");
  const [ticketMessage, setTicketMessage] = useState("");
  const [ticketSubmitting, setTicketSubmitting] = useState(false);
  const [ticketError, setTicketError] = useState<string | null>(null);

  // FAQ Editor state
  const [savingFaqs, setSavingFaqs] = useState(false);

  const fetchSupportData = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem("auth_token");
      if (!token) return;

      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

      // 1. Fetch tickets
      const ticketResponse = await fetch(`${API_URL}/seller/support/tickets`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const ticketRes = await ticketResponse.json();

      // 2. Fetch FAQs from profile
      const profileResponse = await fetch(`${API_URL}/seller/profile`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const profileRes = await profileResponse.json();

      if (ticketResponse.ok && ticketRes.success) {
        setTickets(ticketRes.data || []);
      }
      if (profileResponse.ok && profileRes.success && profileRes.data) {
        // Assume FAQs are stored in profiles.custom_theme.faqs or products table (per-store faqs can also be stored under custom_theme)
        const custom = profileRes.data.custom_theme || {};
        setFaqs(custom.faqs || []);
      }
    } catch (err) {
      console.error(err);
      setError("Failed to load support page data.");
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

  const dummyTickets: Ticket[] = [
    { id: "TCK-849201", title: "Supabase connection failure on checkout redirect", message: "When a customer completes purchase, the redirect URL fails to authenticate with supabase correctly. Please inspect the query param resolution.", status: "open", created_at: new Date(Date.now() - 3600000 * 2).toISOString() },
    { id: "TCK-104928", title: "Invoice generation fails to compute tax/GST rate", message: "Invoices generated for Indian region sellers don't reflect the GST custom parameter. It defaults to 0.", status: "in_progress", created_at: new Date(Date.now() - 3600000 * 12).toISOString() },
    { id: "TCK-482019", title: "Domain mapping instructions clarification", message: "How do we map our custom domain through cloudflare settings? The current tutorial only references GoDaddy DNS.", status: "closed", created_at: new Date(Date.now() - 3600000 * 24 * 4).toISOString() }
  ];

  const dummyFaqs: Faq[] = [
    { question: "How long does delivery take?", answer: "Since all our assets are digital files or software code repositories, delivery is instantaneous via your email immediately after payment confirmation." },
    { question: "Can I request a refund if the boilerplate is not suitable?", answer: "Please inspect our Refund Policy listed in the footer. Generally, digital downloads are non-refundable once the file access link is requested." },
    { question: "Do you offer developer custom installation?", answer: "Yes, you can choose custom installation variants during checkout or raise support inquiries under the professional services page." }
  ];

  useEffect(() => {
    if (dummyMode) {
      setTickets(dummyTickets);
      setFaqs(dummyFaqs);
      setLoading(false);
      setError(null);
    } else {
      fetchSupportData();
    }
  }, [dummyMode]);

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketTitle || !ticketMessage) {
      setTicketError("Please enter a title and a detailed message.");
      return;
    }

    try {
      setTicketSubmitting(true);
      setTicketError(null);
      const token = localStorage.getItem("auth_token");
      if (!token) return;

      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
      const response = await fetch(`${API_URL}/seller/support/tickets`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ title: ticketTitle, message: ticketMessage })
      });
      const res = await response.json();

      if (response.ok && res.success) {
        setTickets(prev => [res.data, ...prev]);
        setIsTicketModalOpen(false);
        setTicketTitle("");
        setTicketMessage("");
      } else {
        setTicketError(res.message || "Failed to submit support ticket.");
      }
    } catch (err) {
      console.error(err);
      setTicketError("Failed to communicate with support server.");
    } finally {
      setTicketSubmitting(false);
    }
  };

  const handleSaveFaqs = async () => {
    try {
      setSavingFaqs(true);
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
            faqs: faqs
          }
        })
      });
      const res = await response.json();

      if (response.ok && res.success) {
        alert("Storefront FAQs updated successfully.");
      } else {
        alert(res.message || "Failed to save FAQs.");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to save FAQs on server.");
    } finally {
      setSavingFaqs(false);
    }
  };

  const addFaqItem = () => {
    setFaqs(prev => [...prev, { question: "New Question?", answer: "New Answer text goes here." }]);
  };

  const updateFaqItem = (index: number, key: "question" | "answer", val: string) => {
    setFaqs(prev => prev.map((f, i) => i === index ? { ...f, [key]: val } : f));
  };

  const deleteFaqItem = (index: number) => {
    setFaqs(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground mb-1">Learning & Support</h1>
          <p className="text-muted text-sm">Submit support tickets to admins and manage storefront FAQs.</p>
        </div>
        
        <div className="flex gap-2">
          {activeSubTab === "tickets" && (
            <button 
              onClick={() => {
                setIsTicketModalOpen(true);
                setTicketError(null);
              }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/95 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Raise ticket
            </button>
          )}

          {activeSubTab === "faqs" && (
            <button 
              onClick={handleSaveFaqs}
              disabled={savingFaqs}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary text-white text-sm font-bold hover:bg-secondary/95 transition-all cursor-pointer shadow disabled:opacity-40"
            >
              {savingFaqs ? <Loader2 className="w-4 h-4 animate-spin text-white" /> : <Save className="w-4 h-4" />} Save storefront FAQs
            </button>
          )}
        </div>
      </div>

      {/* Tab bar switch */}
      <div className="flex border-b border-border">
        <button 
          onClick={() => setActiveSubTab("tickets")}
          className={`px-6 py-3 text-xs font-bold border-b-2 transition-all ${
            activeSubTab === "tickets" ? "border-primary text-primary" : "border-transparent text-muted"
          }`}
        >
          Developer Help Tickets
        </button>
        <button 
          onClick={() => setActiveSubTab("faqs")}
          className={`px-6 py-3 text-xs font-bold border-b-2 transition-all ${
            activeSubTab === "faqs" ? "border-primary text-primary" : "border-transparent text-muted"
          }`}
        >
          Storefront FAQs Configurator
        </button>
      </div>

      {loading ? (
        <div className="min-h-[30vh] flex flex-col items-center justify-center gap-2 bg-background border border-border rounded-2xl p-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-xs text-muted font-bold">Mounting support center...</p>
        </div>
      ) : error ? (
        <div className="bg-background border border-border rounded-2xl p-8 flex flex-col items-center justify-center text-center gap-2">
          <AlertCircle className="w-10 h-10 text-error" />
          <p className="text-xs text-muted font-bold">{error}</p>
        </div>
      ) : activeSubTab === "tickets" ? (
        /* Ticket Management */
        <div className="space-y-4">
          {tickets.length === 0 ? (
            <div className="bg-background border border-border rounded-2xl p-12 text-center text-muted font-medium text-sm">
              No tickets raised yet. Click &quot;Raise ticket&quot; to contact administrators.
            </div>
          ) : (
            <div className="bg-background border border-border rounded-2xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-light-bg border-b border-border text-xs uppercase tracking-wider text-muted font-bold">
                      <th className="p-4">Ticket ID</th>
                      <th className="p-4">Subject</th>
                      <th className="p-4">Date Raised</th>
                      <th className="p-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {tickets.map((t) => (
                      <tr key={t.id} className="hover:bg-light-bg/50 transition-colors">
                        <td className="p-4 text-xs font-bold text-primary font-mono max-w-[150px] truncate">{t.id}</td>
                        <td className="p-4">
                          <div>
                            <p className="text-sm font-bold text-foreground leading-tight">{t.title}</p>
                            <p className="text-xs text-muted mt-0.5 truncate max-w-md">{t.message}</p>
                          </div>
                        </td>
                        <td className="p-4 text-xs text-muted">{new Date(t.created_at).toLocaleDateString()}</td>
                        <td className="p-4">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold capitalize ${
                            t.status === "closed" 
                              ? "bg-success/10 text-success" 
                              : t.status === "open" 
                              ? "bg-warning/10 text-warning" 
                              : "bg-primary/10 text-primary"
                          }`}>
                            {t.status === "closed" && <CheckCircle className="w-3 h-3" />}
                            {t.status === "open" && <Clock className="w-3 h-3" />}
                            {t.status === "in_progress" && <Loader2 className="w-3 h-3 animate-spin" />}
                            {t.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* FAQ Editor */
        <div className="bg-background border border-border rounded-3xl p-6 md:p-8 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <div>
              <h2 className="text-lg font-bold text-foreground">Manage Store FAQs</h2>
              <p className="text-xs text-muted mt-0.5">Define generic questions for visitors to see on your branded storefront.</p>
            </div>
            <button 
              onClick={addFaqItem}
              className="px-3 py-1.5 rounded-lg border border-border hover:bg-light-bg text-xs font-bold text-foreground transition-all cursor-pointer"
            >
              + Add FAQ Question
            </button>
          </div>

          {faqs.length === 0 ? (
            <div className="p-12 text-center text-muted font-medium text-sm border border-dashed border-border rounded-2xl">
              No store FAQs defined yet. Click &quot;Add FAQ Question&quot; to display FAQs on your homepage.
            </div>
          ) : (
            <div className="space-y-4">
              {faqs.map((f, idx) => (
                <div key={idx} className="p-4 border border-border bg-light-bg/30 rounded-2xl space-y-3 relative group">
                  <button 
                    onClick={() => deleteFaqItem(idx)}
                    className="absolute right-4 top-4 p-1.5 text-muted hover:text-error hover:bg-error/5 rounded-lg transition-colors border border-transparent hover:border-error/10"
                    title="Delete FAQ"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div className="space-y-1 max-w-[90%]">
                    <label className="text-[10px] font-bold text-muted uppercase">Question</label>
                    <input 
                      type="text" 
                      value={f.question}
                      onChange={(e) => updateFaqItem(idx, "question", e.target.value)}
                      className="w-full px-4 py-2 border border-border bg-background rounded-xl text-xs focus:outline-none focus:border-primary font-bold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-muted uppercase">Answer Explanation</label>
                    <textarea 
                      rows={2}
                      value={f.answer}
                      onChange={(e) => updateFaqItem(idx, "answer", e.target.value)}
                      className="w-full px-4 py-2 border border-border bg-background rounded-xl text-xs focus:outline-none focus:border-primary resize-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Ticket Modal */}
      {isTicketModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-background rounded-3xl border border-border p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-6 animate-scale-up">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-lg font-bold text-foreground">Raise Help Support Ticket</h3>
                <p className="text-[10px] text-muted font-bold mt-1">Brief our developers on your dashboard issue.</p>
              </div>
              <button 
                onClick={() => setIsTicketModalOpen(false)}
                className="text-muted hover:text-foreground text-xs font-bold p-1"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">Subject Title</label>
                <input 
                  type="text" 
                  placeholder="e.g. Supabase connection failure on checkout redirect"
                  value={ticketTitle}
                  onChange={(e) => setTicketTitle(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-xs font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">Detailed Message</label>
                <textarea 
                  rows={4}
                  placeholder="Describe your issue with steps, browser versions, and slugs..."
                  value={ticketMessage}
                  onChange={(e) => setTicketMessage(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-xs resize-none"
                />
              </div>

              {ticketError && (
                <div className="p-3.5 rounded-xl bg-error/10 border border-error/20 text-error text-xs font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{ticketError}</span>
                </div>
              )}

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsTicketModalOpen(false)}
                  className="flex-1 py-3 border border-border hover:bg-light-bg rounded-xl text-xs font-bold text-foreground transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={ticketSubmitting}
                  className="flex-1 py-3 bg-primary hover:bg-primary/95 text-white rounded-xl text-xs font-bold shadow-md shadow-primary/10 transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  {ticketSubmitting && <Loader2 className="w-4 h-4 animate-spin text-white" />}
                  Submit Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
