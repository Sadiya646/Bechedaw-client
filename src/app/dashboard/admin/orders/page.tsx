"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient, useSession } from "@/lib/auth-client";
import { toast } from "sonner";
import { ArrowLeft, Loader2, ShoppingBag, Search } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface OrderItem {
  _id: string;
  listingTitle?: string;
  buyerName?: string;
  sellerName?: string;
  price?: number;
  amount?: number;
  paymentMethod?: string;
  paymentStatus?: string;
  status: string;
  createdAt?: string;
}

const ORDER_STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

export default function AdminOrdersPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  const user = session?.user as { id: string; role?: string } | undefined;

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) router.replace("/login");
    else if (user?.role !== "admin") router.replace("/unauthorized");
  }, [isPending, session, user?.role, router]);

  const getHeaders = async (json = false): Promise<HeadersInit> => {
    let token: string | undefined;
    try {
      const { data } = await authClient.token();
      token = data?.token;
    } catch {}
    return {
      ...(json ? { "Content-Type": "application/json" } : {}),
      ...(user?.id ? { "x-user-id": user.id } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  useEffect(() => {
    if (!user?.id || user?.role !== "admin") return;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_URL}/api/admin/orders`, {
          cache: "no-store",
          credentials: "include",
          headers: await getHeaders(),
        });
        if (!res.ok) throw new Error("Failed");
        const data = await res.json();
        setOrders(Array.isArray(data) ? data : []);
      } catch {
        toast.error("Failed to load orders.");
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, user?.role]);

  const updateStatus = async (id: string, status: string) => {
    setBusyId(id);
    try {
      const res = await fetch(`${API_URL}/api/admin/orders/${id}/status`, {
        method: "PATCH",
        headers: await getHeaders(true),
        credentials: "include",
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed");
      setOrders((prev) => prev.map((o) => (o._id === id ? { ...o, status } : o)));
      toast.success(`Order marked as ${status}.`);
    } catch {
      toast.error("Failed to update order status.");
    } finally {
      setBusyId(null);
    }
  };

  const filtered = orders.filter((o) => {
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      o._id.toLowerCase().includes(q) ||
      (o.listingTitle || "").toLowerCase().includes(q) ||
      (o.buyerName || "").toLowerCase().includes(q) ||
      (o.sellerName || "").toLowerCase().includes(q);
    const matchStatus = statusFilter === "all" || o.status === statusFilter;
    return matchSearch && matchStatus;
  });

  if (isPending || loading) {
    return (
      <div className="container-page flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <div className="container-page py-8 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/dashboard/admin"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-emerald-600"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Admin Dashboard
          </Link>
          <h1 className="mt-2 font-display text-2xl font-extrabold flex items-center gap-2">
            <ShoppingBag className="h-6 w-6 text-emerald-600" /> Manage Orders
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ID, buyer, seller..."
              className="rounded-xl border border-input bg-card pl-9 pr-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-input bg-card px-3 py-2 text-xs font-semibold"
          >
            <option value="all">All Status</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>{s.toUpperCase()}</option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card py-16 text-center text-sm text-muted-foreground">
          No orders found.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
          <table className="w-full min-w-[750px] text-left text-xs">
            <thead className="border-b border-border bg-muted/50 text-[11px] uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Order / Product</th>
                <th className="px-4 py-3">Buyer</th>
                <th className="px-4 py-3">Seller</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((o) => (
                <tr key={o._id} className="hover:bg-muted/30">
                  <td className="px-4 py-3">
                    <p className="font-bold text-foreground">{o.listingTitle || "Product"}</p>
                    <p className="font-mono text-[10px] text-muted-foreground">{o._id}</p>
                  </td>
                  <td className="px-4 py-3">{o.buyerName || "Buyer"}</td>
                  <td className="px-4 py-3">{o.sellerName || "Seller"}</td>
                  <td className="px-4 py-3 font-bold text-emerald-700">
                    ৳ {Number(o.price ?? o.amount ?? 0).toLocaleString("en-BD")}
                  </td>
                  <td className="px-4 py-3 capitalize">
                    {o.paymentStatus || "unpaid"} · {o.paymentMethod || "COD"}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      disabled={busyId === o._id}
                      value={o.status}
                      onChange={(e) => updateStatus(o._id, e.target.value)}
                      className="rounded-lg border border-input bg-background px-2.5 py-1.5 text-xs font-semibold capitalize"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}