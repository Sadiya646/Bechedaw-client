"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { authClient, useSession } from "@/lib/auth-client";
import {
  ArrowLeft,
  CreditCard,
  Loader2,
  Search,
  TrendingUp,
  CheckCircle2,
  Clock,
  XCircle,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface Transaction {
  _id: string;
  orderId: string;
  transactionId: string;
  buyerName?: string;
  sellerName?: string;
  listingTitle?: string;
  amount: number;
  method?: string;
  status: "pending" | "paid" | "failed" | "refunded";
  createdAt?: string;
}

export default function AdminTransactionsPage() {
  const { data: session, isPending } = useSession();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (isPending) return;
    if (!session?.user?.id) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setError("Admin login required to view transactions.");
      setLoading(false);
      return;
    }

    const fetchTransactions = async () => {
      setLoading(true);
      setError("");
      try {
        const { data: tokenData } = await authClient.token();
        const token = tokenData?.token;

        const res = await fetch(`${API_URL}/api/admin/transactions`, {
          headers: {
            "x-user-id": session.user.id,
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          credentials: "include",
          cache: "no-store",
        });
        if (!res.ok) throw new Error("Failed to load transactions.");
        const data = await res.json();
        setTransactions(Array.isArray(data) ? data : []);
      } catch {
        setError("Could not load payment transactions from server.");
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, [session?.user?.id, isPending]);

  const filtered = transactions.filter((t) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      t.transactionId?.toLowerCase().includes(q) ||
      t.buyerName?.toLowerCase().includes(q) ||
      t.sellerName?.toLowerCase().includes(q) ||
      t.listingTitle?.toLowerCase().includes(q) ||
      t.status?.toLowerCase().includes(q)
    );
  });

  const totalPaid = transactions
    .filter((t) => t.status === "paid")
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  return (
    <div className="container-page py-8 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/dashboard/admin"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-brand transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Admin Dashboard
          </Link>
          <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Payment Transactions
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Monitor all SSLCommerz online payments and platform revenue.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-3">
          <TrendingUp className="h-5 w-5 text-emerald-600" />
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
              Total Paid Revenue
            </p>
            <p className="text-xl font-extrabold text-emerald-800">
              ৳ {totalPaid.toLocaleString("en-BD")}
            </p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by Transaction ID, buyer, seller, or product..."
          className="w-full rounded-xl border border-input bg-card pl-10 pr-4 py-2.5 text-sm focus:border-brand focus:outline-none"
        />
      </div>

      {isPending || loading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-brand" />
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-center text-sm font-semibold text-destructive">
          {error}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card py-20 text-center">
          <CreditCard className="h-10 w-10 text-muted-foreground opacity-40" />
          <p className="mt-3 text-sm font-semibold text-foreground">
            No transactions found
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5">Transaction ID</th>
                  <th className="px-5 py-3.5">Product</th>
                  <th className="px-5 py-3.5">Buyer</th>
                  <th className="px-5 py-3.5">Seller</th>
                  <th className="px-5 py-3.5">Amount</th>
                  <th className="px-5 py-3.5">Method</th>
                  <th className="px-5 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((tx) => (
                  <tr key={tx._id} className="hover:bg-muted/20 transition">
                    <td className="px-5 py-4 font-mono text-xs font-bold text-foreground">
                      {tx.transactionId}
                    </td>
                    <td className="px-5 py-4 font-semibold text-foreground">
                      {tx.listingTitle || "Product"}
                    </td>
                    <td className="px-5 py-4 text-muted-foreground">
                      {tx.buyerName || "Buyer"}
                    </td>
                    <td className="px-5 py-4 text-muted-foreground">
                      {tx.sellerName || "Seller"}
                    </td>
                    <td className="px-5 py-4 font-extrabold text-brand">
                      ৳ {Number(tx.amount || 0).toLocaleString("en-BD")}
                    </td>
                    <td className="px-5 py-4 text-xs text-muted-foreground">
                      {tx.method || "SSLCommerz"}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                          tx.status === "paid"
                            ? "bg-emerald-100 text-emerald-700"
                            : tx.status === "failed"
                            ? "bg-red-100 text-red-700"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {tx.status === "paid" ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : tx.status === "failed" ? (
                          <XCircle className="h-3 w-3" />
                        ) : (
                          <Clock className="h-3 w-3" />
                        )}
                        {tx.status}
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
  );
}