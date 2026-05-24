"use client";

import { useState, useEffect } from "react";
import { 
  DollarSign, CheckCircle, Clock, XCircle, Plus, Eye, Loader2, 
  AlertCircle, ArrowDownRight, ArrowUpRight, TrendingUp, RefreshCcw 
} from "lucide-react";
import { formatPrice } from "@/lib/utils";

interface Transaction {
  id: string;
  amount: number;
  status: "pending" | "approved" | "rejected";
  created_at: string;
}

interface Balance {
  available: number;
  pending: number;
  total_earned: number;
  withdrawn: number;
}

export default function SellerPayments() {
  const [balance, setBalance] = useState<Balance>({ available: 0, pending: 0, total_earned: 0, withdrawn: 0 });
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Withdrawal request modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [modalSuccess, setModalSuccess] = useState<string | null>(null);

  const fetchPaymentsData = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem("auth_token");
      if (!token) {
        setError("Please login to view payment transactions.");
        return;
      }

      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
      const response = await fetch(`${API_URL}/seller/payments`, {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      const res = await response.json();

      if (response.ok && res.success) {
        setBalance(res.data.balance || { available: 0, pending: 0, total_earned: 0, withdrawn: 0 });
        setTransactions(res.data.transactions || []);
      } else {
        setError(res.message || "Failed to load transactions.");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to connect to server.");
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

  const dummyBalance: Balance = {
    available: 4660.00,
    pending: 4200.00,
    total_earned: 9860.00,
    withdrawn: 1000.00
  };

  const dummyTransactions: Transaction[] = [
    { id: "TXN-948102-18", amount: 500.00, status: "approved", created_at: new Date(Date.now() - 3600000 * 24 * 3).toISOString() },
    { id: "TXN-104928-49", amount: 500.00, status: "approved", created_at: new Date(Date.now() - 3600000 * 24 * 10).toISOString() },
    { id: "TXN-482019-32", amount: 1200.00, status: "pending", created_at: new Date(Date.now() - 3600000 * 24 * 1).toISOString() },
    { id: "TXN-204818-84", amount: 3000.00, status: "pending", created_at: new Date(Date.now() - 3600000 * 4).toISOString() }
  ];

  useEffect(() => {
    if (dummyMode) {
      setBalance(dummyBalance);
      setTransactions(dummyTransactions);
      setLoading(false);
      setError(null);
    } else {
      fetchPaymentsData();
    }
  }, [dummyMode]);

  const handleRequestWithdrawal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) {
      setModalError("Please enter a valid amount.");
      return;
    }
    if (parseFloat(amount) > balance.available) {
      setModalError("Amount exceeds available balance.");
      return;
    }

    try {
      setSubmitting(true);
      setModalError(null);
      setModalSuccess(null);
      const token = localStorage.getItem("auth_token");
      if (!token) return;

      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
      const response = await fetch(`${API_URL}/seller/withdrawals`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ amount: parseFloat(amount) })
      });
      const res = await response.json();

      if (response.ok && res.success) {
        setModalSuccess(res.message || "Withdrawal request submitted successfully!");
        setAmount("");
        // Reload data
        fetchPaymentsData();
        setTimeout(() => {
          setIsModalOpen(false);
          setModalSuccess(null);
        }, 1500);
      } else {
        setModalError(res.message || "Failed to submit request.");
      }
    } catch (err) {
      console.error(err);
      setModalError("Failed to communicate with server.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground mb-1">Payments & Payouts</h1>
          <p className="text-muted text-sm">Track your earnings, check balances, and coordinate payouts.</p>
        </div>
        <button 
          onClick={() => {
            setIsModalOpen(true);
            setModalError(null);
            setModalSuccess(null);
          }}
          disabled={balance.available <= 0}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/95 transition-all shadow-md shadow-primary/10 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer hover:scale-[1.02] active:scale-95"
        >
          <Plus className="w-4 h-4" /> Request withdrawal
        </button>
      </div>

      {loading ? (
        <div className="min-h-[40vh] flex flex-col items-center justify-center gap-2 bg-background border border-border rounded-2xl p-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-xs text-muted font-bold">Loading payment summaries...</p>
        </div>
      ) : error ? (
        <div className="bg-background border border-border rounded-2xl p-8 flex flex-col items-center justify-center text-center gap-2">
          <AlertCircle className="w-10 h-10 text-error" />
          <h3 className="font-bold text-foreground">Failed to Load Payments</h3>
          <p className="text-xs text-muted max-w-sm mb-2">{error}</p>
          <button onClick={fetchPaymentsData} className="px-4 py-2 bg-primary text-white text-xs font-bold rounded-xl hover:bg-primary/95 transition-colors">Retry</button>
        </div>
      ) : (
        <>
          {/* Balance Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-background border border-border rounded-2xl p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="w-5 h-5 text-success" />
              </div>
              <h3 className="text-muted font-bold text-xs mb-1">Available Balance</h3>
              <p className="text-2xl font-extrabold text-foreground">{formatPrice(balance.available)}</p>
            </div>
            <div className="bg-background border border-border rounded-2xl p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-5 h-5 text-warning" />
              </div>
              <h3 className="text-muted font-bold text-xs mb-1">Pending Payout</h3>
              <p className="text-2xl font-extrabold text-warning">{formatPrice(balance.pending)}</p>
            </div>
            <div className="bg-background border border-border rounded-2xl p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="w-5 h-5 text-success" />
              </div>
              <h3 className="text-muted font-bold text-xs mb-1">Total Earned</h3>
              <p className="text-2xl font-extrabold text-success">{formatPrice(balance.total_earned)}</p>
            </div>
            <div className="bg-background border border-border rounded-2xl p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-5 h-5 text-secondary" />
              </div>
              <h3 className="text-muted font-bold text-xs mb-1">Withdrawn Paid</h3>
              <p className="text-2xl font-extrabold text-secondary">{formatPrice(balance.withdrawn)}</p>
            </div>
          </div>

          {/* Transactions Log */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-foreground">Withdrawal Request Logs</h2>
            {transactions.length === 0 ? (
              <div className="bg-background border border-border rounded-2xl p-12 text-center text-muted font-medium text-sm shadow-sm">
                No withdrawal logs registered.
              </div>
            ) : (
              <div className="bg-background border border-border rounded-2xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-light-bg border-b border-border text-xs uppercase tracking-wider text-muted font-bold">
                        <th className="p-4">Transaction ID</th>
                        <th className="p-4">Requested Amount</th>
                        <th className="p-4">Date</th>
                        <th className="p-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {transactions.map((t) => (
                        <tr key={t.id} className="hover:bg-light-bg/50 transition-colors">
                          <td className="p-4 text-xs font-bold text-primary font-mono max-w-[150px] truncate">{t.id}</td>
                          <td className="p-4 text-sm font-black text-foreground">{formatPrice(t.amount)}</td>
                          <td className="p-4 text-xs text-muted">{new Date(t.created_at).toLocaleString()}</td>
                          <td className="p-4">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold capitalize ${
                              t.status === "approved" 
                                ? "bg-success/10 text-success" 
                                : t.status === "pending" 
                                ? "bg-warning/10 text-warning" 
                                : "bg-error/10 text-error"
                            }`}>
                              {t.status === "approved" && <CheckCircle className="w-3 h-3" />}
                              {t.status === "pending" && <Clock className="w-3 h-3" />}
                              {t.status === "rejected" && <XCircle className="w-3 h-3" />}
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
        </>
      )}

      {/* Withdrawal Request Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-background rounded-3xl border border-border p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-6 animate-scale-up">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-lg font-bold text-foreground">Request Bank Payout</h3>
                <p className="text-[11px] text-muted font-bold mt-1">Available to withdraw: {formatPrice(balance.available)}</p>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-muted hover:text-foreground text-xs font-bold p-1"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleRequestWithdrawal} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-foreground">Amount to Withdraw</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted font-bold text-sm">$</span>
                  <input 
                    type="number" 
                    step="0.01"
                    min="1"
                    max={balance.available}
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                    className="w-full pl-8 pr-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm font-extrabold"
                  />
                </div>
              </div>

              {modalError && (
                <div className="p-3.5 rounded-xl bg-error/10 border border-error/20 text-error text-xs font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{modalError}</span>
                </div>
              )}

              {modalSuccess && (
                <div className="p-3.5 rounded-xl bg-success/10 border border-success/20 text-success text-xs font-bold flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 shrink-0" />
                  <span>{modalSuccess}</span>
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
                  disabled={submitting}
                  className="flex-1 py-3 bg-primary hover:bg-primary/95 text-white rounded-xl text-xs font-bold shadow-md shadow-primary/10 transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin text-white" />}
                  Confirm Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
