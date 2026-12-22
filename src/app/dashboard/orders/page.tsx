"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { authClient, useSession } from "@/lib/auth-client";
import {
  Package,
  Loader2,
  MapPin,
  Clock,
  ShoppingBag,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Truck,
  XCircle,
  Wallet,
  CreditCard,
} from "lucide-react";

interface OrderItem {
  _id: string;
  listingId: string;
  listingTitle: string;
  listingImage?: string;
  price: number;
  sellerName: string;
  shippingAddress: string;
  paymentMethod: string;
  paymentStatus?: string;
  transactionId?: string;
  status: string;
  createdAt: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const getStatusStyle = (status: string) => {
  const s = (status || "").toLowerCase();
  if (s === "delivered") {
    return {
      badge:
        "bg-emerald-500/15 text-emerald-700 border-emerald-500/30 dark:text-emerald-300",
      dot: "bg-emerald-500",
      icon: CheckCircle2,
      label: "Delivered",
    };
  }
  if (s === "shipped") {
    return {
      badge: "bg-sky-500/15 text-sky-700 border-sky-500/30 dark:text-sky-300",
      dot: "bg-sky-500",
      icon: Truck,
      label: "Shipped",
    };
  }
  if (s === "confirmed") {
    return {
      badge:
        "bg-teal-500/15 text-teal-700 border-teal-500/30 dark:text-teal-300",
      dot: "bg-teal-500",
      icon: CheckCircle2,
      label: "Confirmed",
    };
  }
  if (s === "cancelled" || s === "refunded") {
    return {
      badge:
        "bg-rose-500/15 text-rose-700 border-rose-500/30 dark:text-rose-300",
      dot: "bg-rose-500",
      icon: XCircle,
      label: s === "refunded" ? "Refunded" : "Cancelled",
    };
  }
  return {
    badge:
      "bg-amber-500/15 text-amber-800 border-amber-500/30 dark:text-amber-300",
    dot: "bg-amber-500",
    icon: Clock,
    label: "Pending",
  };
};

const FILTER_TABS = ["all", "pending", "confirmed", "shipped", "delivered"];

export default function MyOrdersPage() {
  const { data: session, isPending } = useSession();
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");

  useEffect(() => {
    if (!session?.user?.id) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (!isPending) setLoading(false);
      return;
    }

    const fetchOrders = async () => {
      try {
        const { data: tokenData } = await authClient.token();
        const token = tokenData?.token;

        const res = await fetch(
          `${API_URL}/api/orders/buyer/${session.user.id}`,
          {
            cache: "no-store",
            credentials: "include",
            headers: {
              "x-user-id": session.user.id,
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
          }
        );
        if (!res.ok) throw new Error("Failed");
        const data: OrderItem[] = await res.json();
        setOrders(Array.isArray(data) ? data : []);
      } catch {
        setOrders([]);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [session?.user?.id, isPending]);

  if (isPending || loading) {
    return (
      <div className="container-page flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        <p className="text-sm font-medium text-muted-foreground">
          Loading your orders...
        </p>
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="container-page flex min-h-[60vh] flex-col items-center justify-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 mb-4">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h1 className="font-display text-2xl font-extrabold text-foreground">
          Please login to view your orders
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Track shipments, view payment receipts, and leave seller reviews.
        </p>
        <Link
          href="/login"
          className="mt-5 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 transition"
        >
          Go to Login
        </Link>
      </div>
    );
  }

  const totalSpent = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + Number(o.price || 0), 0);

  const activeCount = orders.filter(
    (o) =>
      o.status === "pending" ||
      o.status === "confirmed" ||
      o.status === "shipped"
  ).length;

  const filteredOrders =
    activeTab === "all"
      ? orders
      : orders.filter((o) => (o.status || "").toLowerCase() === activeTab);

  return (
    <div className="container-page max-w-5xl py-8 space-y-6">
      {/* Fancy Header Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-emerald-500/20 bg-gradient-to-br from-slate-900 via-emerald-950 to-teal-900 p-6 sm:p-8 text-white shadow-lg">
        <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-emerald-400/15 blur-2xl" />
        <div className="absolute -bottom-10 left-1/3 h-40 w-40 rounded-full bg-amber-400/10 blur-2xl" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link
              href="/listings"
              className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-emerald-100 backdrop-blur-sm hover:bg-white/20 transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Continue Shopping
            </Link>
            <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl flex items-center gap-2">
              My Orders
              
            </h1>
            <p className="mt-1 text-sm text-emerald-100/80">
              Track your purchases, verify payment status, and manage deliveries.
            </p>
          </div>

          <Link
            href="/dashboard/user/reviews"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/15 border border-white/20 px-4 py-2.5 text-xs font-bold text-white backdrop-blur-sm hover:bg-white/25 transition shrink-0"
          >
            My Reviews
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Summary Stat Pills */}
        <div className="relative mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-2xl bg-white/10 p-4 backdrop-blur-sm border border-white/10">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/20 text-emerald-200">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-emerald-100/75 uppercase tracking-wider">
                Total Orders
              </p>
              <p className="text-xl font-extrabold">{orders.length}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl bg-white/10 p-4 backdrop-blur-sm border border-white/10">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400/20 text-amber-200">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-emerald-100/75 uppercase tracking-wider">
                Active Orders
              </p>
              <p className="text-xl font-extrabold">{activeCount}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl bg-white/10 p-4 backdrop-blur-sm border border-white/10">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-400/20 text-teal-200">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-emerald-100/75 uppercase tracking-wider">
                Total Spent
              </p>
              <p className="text-xl font-extrabold">
                ৳ {totalSpent.toLocaleString("en-BD")}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      {orders.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {FILTER_TABS.map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold capitalize transition cursor-pointer ${
                  isActive
                    ? "bg-emerald-600 text-white shadow-sm shadow-emerald-600/30"
                    : "border border-border bg-card text-muted-foreground hover:border-emerald-500 hover:text-emerald-600"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>
      )}

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card py-20 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600">
            <ShoppingBag className="h-8 w-8" />
          </div>
          <h3 className="mt-4 text-lg font-extrabold text-foreground">
            {orders.length === 0
              ? "No orders yet"
              : `No ${activeTab} orders found`}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Browse verified pre-owned products on LoopMart and place your first
            order securely with SSLCommerz.
          </p>
          <Link
            href="/listings"
            className="mt-5 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 transition"
          >
            Browse Listings
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const style = getStatusStyle(order.status);
            const StatusIcon = style.icon;
            const isPaid =
              (order.paymentStatus || "").toLowerCase() === "paid";

            return (
              <div
                key={order._id}
                className="group flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm transition-all hover:border-emerald-500/40 hover:shadow-md sm:flex-row sm:items-center sm:justify-between"
              >
                {/* Left Info */}
                <div className="flex items-start sm:items-center gap-4 min-w-0 flex-1">
                  <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-muted border border-border shadow-xs">
                    {order.listingImage ? (
                      <img
                        src={order.listingImage}
                        alt={order.listingTitle}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                        <Package className="h-6 w-6 opacity-40" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/listings/${order.listingId}`}
                        className="truncate font-display text-base font-bold text-foreground hover:text-emerald-600 transition"
                      >
                        {order.listingTitle}
                      </Link>
                      <span
                        className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${style.badge}`}
                      >
                        <StatusIcon className="h-3 w-3" />
                        {style.label}
                      </span>
                      {isPaid && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                          <CreditCard className="h-2.5 w-2.5" />
                          Paid
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
                      ৳ {Number(order.price || 0).toLocaleString("en-BD")}{" "}
                      <span className="text-xs font-medium text-muted-foreground">
                        · {order.paymentMethod}
                      </span>
                    </p>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                        {order.shippingAddress}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-amber-500" />
                        {new Date(order.createdAt).toLocaleDateString("en-BD", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                      <span>
                        Seller:{" "}
                        <span className="font-semibold text-foreground">
                          {order.sellerName}
                        </span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Action */}
                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 border-t sm:border-t-0 border-border pt-3 sm:pt-0">
                  <Link
                    href={`/dashboard/user/orders/${order._id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 transition"
                  >
                    View Details
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  {order.transactionId && (
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {order.transactionId}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}