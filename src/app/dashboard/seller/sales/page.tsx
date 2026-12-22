"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { authClient, useSession } from "@/lib/auth-client";
import { toast } from "sonner";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  MapPin,
  Package,
  Phone,
  Search,
  ShoppingBag,
  Truck,
  User,
  Wallet,
  XCircle,
  TrendingUp,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface SellerOrder {
  _id: string;
  listingId: string;
  listingTitle: string;
  listingImage?: string;
  price: number;
  buyerName: string;
  buyerPhone?: string;
  shippingAddress: string;
  paymentMethod?: string;
  paymentStatus?: string;
  transactionId?: string;
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
  createdAt: string;
}

const FILTER_TABS = ["all", "pending", "confirmed", "shipped", "delivered"];

const getStatusBadge = (status: SellerOrder["status"]) => {
  switch (status) {
    case "delivered":
      return {
        label: "Delivered",
        cls: "bg-emerald-500/15 text-emerald-700 border-emerald-500/30",
        icon: CheckCircle2,
      };
    case "shipped":
      return {
        label: "Shipped",
        cls: "bg-sky-500/15 text-sky-700 border-sky-500/30",
        icon: Truck,
      };
    case "confirmed":
      return {
        label: "Confirmed",
        cls: "bg-teal-500/15 text-teal-700 border-teal-500/30",
        icon: CheckCircle2,
      };
    case "cancelled":
      return {
        label: "Cancelled",
        cls: "bg-rose-500/15 text-rose-700 border-rose-500/30",
        icon: XCircle,
      };
    default:
      return {
        label: "Pending",
        cls: "bg-amber-500/15 text-amber-800 border-amber-500/30",
        icon: Clock,
      };
  }
};

export default function SellerSalesPage() {
  const { data: session, isPending } = useSession();
  const [orders, setOrders] = useState<SellerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");

  const sellerId = session?.user?.id;

  const loadOrders = async () => {
    if (!sellerId) return;
    setLoading(true);
    try {
      const { data: tokenData } = await authClient.token();
      const token = tokenData?.token;

      const res = await fetch(`${API_URL}/api/orders/seller/${sellerId}`, {
        cache: "no-store",
        credentials: "include",
        headers: {
          "x-user-id": sellerId,
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      if (!res.ok) throw new Error("Failed to load sales");
      const data = await res.json();
      setOrders(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Could not load received orders.");
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (sellerId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      loadOrders();
    } else if (!isPending) {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sellerId, isPending]);

  const updateOrderStatus = async (
    orderId: string,
    newStatus: "confirmed" | "shipped" | "delivered"
  ) => {
    if (!sellerId) return;
    setBusyId(orderId);
    try {
      const { data: tokenData } = await authClient.token();
      const token = tokenData?.token;

      const res = await fetch(`${API_URL}/api/orders/${orderId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": sellerId,
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: "include",
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error || "Update failed");
      }

      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, status: newStatus } : o))
      );
      toast.success(`Order marked as ${newStatus}!`);
    } catch (e: unknown) {
      const message =
        e instanceof Error ? e.message : "Failed to update order status.";
      toast.error(message);
    } finally {
      setBusyId(null);
    }
  };

  if (isPending || loading) {
    return (
      <div className="container-page flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        <p className="text-sm font-medium text-muted-foreground">
          Loading incoming orders...
        </p>
      </div>
    );
  }

  const totalRevenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + Number(o.price || 0), 0);

  const pendingShipments = orders.filter(
    (o) => o.status === "pending" || o.status === "confirmed"
  ).length;

  const deliveredCount = orders.filter((o) => o.status === "delivered").length;

  const filteredOrders = orders.filter((o) => {
    const matchTab = activeTab === "all" || o.status === activeTab;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      o.listingTitle?.toLowerCase().includes(q) ||
      o.buyerName?.toLowerCase().includes(q) ||
      o.transactionId?.toLowerCase().includes(q);
    return matchTab && matchSearch;
  });

  return (
    <div className="container-page max-w-6xl py-8 space-y-6">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-emerald-500/20 bg-gradient-to-br from-slate-900 via-emerald-950 to-teal-900 p-6 sm:p-8 text-white shadow-lg">
        <div className="pointer-events-none absolute -right-14 -top-14 h-52 w-52 rounded-full bg-emerald-400/15 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-12 left-1/3 h-40 w-40 rounded-full bg-sky-400/15 blur-2xl" />

        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link
              href="/dashboard/seller"
              className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-emerald-100 backdrop-blur-sm hover:bg-white/20 transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Seller Dashboard
            </Link>
            <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl flex items-center gap-2">
              My Sales & Orders
              
            </h1>
            <p className="mt-1 text-sm text-emerald-100/80">
              Track buyer payments, verify shipping details, and dispatch orders fast.
            </p>
          </div>

          <Link
            href="/dashboard/seller/listings/create"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-400 transition shrink-0"
          >
            + Post New Ad
          </Link>
        </div>

        {/* KPI Cards */}
        <div className="relative mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
            <div className="flex items-center gap-2 text-emerald-200 text-[11px] font-bold uppercase tracking-wider">
              <ShoppingBag className="h-3.5 w-3.5" />
              Total Orders
            </div>
            <p className="mt-1.5 text-2xl font-extrabold">{orders.length}</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
            <div className="flex items-center gap-2 text-amber-200 text-[11px] font-bold uppercase tracking-wider">
              <Clock className="h-3.5 w-3.5" />
              To Ship
            </div>
            <p className="mt-1.5 text-2xl font-extrabold">{pendingShipments}</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
            <div className="flex items-center gap-2 text-sky-200 text-[11px] font-bold uppercase tracking-wider">
              <TrendingUp className="h-3.5 w-3.5" />
              Delivered
            </div>
            <p className="mt-1.5 text-2xl font-extrabold">{deliveredCount}</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
            <div className="flex items-center gap-2 text-teal-200 text-[11px] font-bold uppercase tracking-wider">
              <Wallet className="h-3.5 w-3.5" />
              Revenue
            </div>
            <p className="mt-1.5 text-2xl font-extrabold">
              ৳ {totalRevenue.toLocaleString("en-BD")}
            </p>
          </div>
        </div>
      </div>

      {/* Filter Tabs & Search */}
      {orders.length > 0 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {FILTER_TABS.map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold capitalize transition cursor-pointer ${
                    isActive
                      ? "bg-emerald-600 text-white shadow-sm"
                      : "border border-border bg-card text-muted-foreground hover:border-emerald-500 hover:text-emerald-600"
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search buyer, product, or TXN..."
              className="w-full rounded-xl border border-input bg-card pl-9 pr-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>
      )}

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card py-20 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600">
            <ShoppingBag className="h-8 w-8" />
          </div>
          <h3 className="mt-4 text-base font-extrabold text-foreground">
            {orders.length === 0
              ? "No orders received yet"
              : "No matching orders found"}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            When a buyer purchases one of your listings, it will show up here with full payment and shipping details.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const badge = getStatusBadge(order.status);
            const StatusIcon = badge.icon;
            const isPaid = order.paymentStatus === "paid";

            return (
              <div
                key={order._id}
                className="group rounded-2xl border border-border bg-card p-5 shadow-sm transition-all hover:border-emerald-500/40 hover:shadow-md space-y-4"
              >
                {/* Top Row */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-4 min-w-0 flex-1">
                    <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                      {order.listingImage ? (
                        <img
                          src={order.listingImage}
                          alt={order.listingTitle}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <Package className="h-6 w-6 opacity-40" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="truncate font-display text-base font-bold text-foreground">
                          {order.listingTitle}
                        </h3>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${badge.cls}`}
                        >
                          <StatusIcon className="h-3 w-3" />
                          {badge.label}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                            isPaid
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          <CreditCard className="h-3 w-3" />
                          {order.paymentStatus || "pending"}
                        </span>
                      </div>

                      <p className="mt-1 text-lg font-extrabold text-emerald-600">
                        ৳ {Number(order.price || 0).toLocaleString("en-BD")}
                        <span className="ml-2 text-xs font-medium text-muted-foreground">
                          · {order.paymentMethod || "SSLCommerz"}
                        </span>
                      </p>

                      {order.transactionId && (
                        <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                          TXN: {order.transactionId}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {order.status === "pending" && (
                      <button
                        disabled={busyId === order._id}
                        onClick={() => updateOrderStatus(order._id, "confirmed")}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-teal-700 disabled:opacity-50 transition cursor-pointer"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        {busyId === order._id
                          ? "Updating..."
                          : "Confirm Order"}
                      </button>
                    )}

                    {order.status === "confirmed" && (
                      <button
                        disabled={busyId === order._id}
                        onClick={() => updateOrderStatus(order._id, "shipped")}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-sky-700 disabled:opacity-50 transition cursor-pointer"
                      >
                        <Truck className="h-4 w-4" />
                        {busyId === order._id
                          ? "Updating..."
                          : "Mark as Shipped"}
                      </button>
                    )}

                    {order.status === "shipped" && (
                      <span className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2 text-xs font-semibold text-sky-700">
                        <Truck className="h-3.5 w-3.5" />
                        Waiting for buyer delivery confirm
                      </span>
                    )}

                    {order.status === "delivered" && (
                      <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Completed
                      </span>
                    )}
                  </div>
                </div>

                {/* Buyer & Delivery Details Strip */}
                <div className="grid grid-cols-1 gap-2 rounded-xl border border-border/60 bg-muted/40 p-3.5 text-xs text-muted-foreground sm:grid-cols-3">
                  <span className="flex items-center gap-2">
                    <User className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    <span className="truncate">
                      Buyer:{" "}
                      <strong className="text-foreground">
                        {order.buyerName}
                      </strong>
                    </span>
                  </span>
                  <span className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    <span className="text-foreground font-medium">
                      {order.buyerPhone || "—"}
                    </span>
                  </span>
                  <span className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    <span className="truncate text-foreground font-medium">
                      {order.shippingAddress || "—"}
                    </span>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}