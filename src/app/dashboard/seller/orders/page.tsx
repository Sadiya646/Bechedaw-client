"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import { toast } from "sonner";
import {
  ArrowLeft,
  Loader2,
  MapPin,
  Package,
  Phone,
  ShoppingBag,
  Store,
  XCircle,
} from "lucide-react";

type OrderStatus = "pending" | "confirmed" | "delivered" | "cancelled";

interface BuyerOrder {
  _id: string;
  listingId: string;
  listingTitle: string;
  listingImage?: string;
  price: number;
  sellerId: string;
  sellerName?: string;
  buyerPhone: string;
  shippingAddress: string;
  paymentMethod: string;
  status: OrderStatus;
  createdAt: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const statusStyles: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  confirmed: "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300",
  delivered:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
};

export default function BuyerOrdersPage() {
  const { data: session, isPending } = useSession();
  const [orders, setOrders] = useState<BuyerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const userRole =
    (session?.user as { role?: string } | undefined)?.role || "user";

  useEffect(() => {
    if (!session?.user?.id || userRole === "seller") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (!isPending) setLoading(false);
      return;
    }

    const fetchOrders = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `${API_URL}/api/orders/buyer/${session.user.id}`,
          { cache: "no-store" }
        );
        if (!res.ok) throw new Error("Failed");
        const data: BuyerOrder[] = await res.json();
        setOrders(data);
      } catch {
        toast.error("Could not load your orders.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [session?.user?.id, isPending, userRole]);

  const handleCancelOrder = async (orderId: string) => {
    if (!session?.user?.id) return;
    setCancellingId(orderId);
    try {
      const res = await fetch(`${API_URL}/api/orders/${orderId}/cancel`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ buyerId: session.user.id }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error || "Failed to cancel order.");
        return;
      }

      setOrders((prev) =>
        prev.map((order) =>
          order._id === orderId ? { ...order, status: "cancelled" } : order
        )
      );
      toast.success("Order cancelled successfully.");
    } catch {
      toast.error("Network error while cancelling order.");
    } finally {
      setCancellingId(null);
    }
  };

  if (isPending || loading) {
    return (
      <div className="container-page flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-brand" />
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="container-page flex min-h-[60vh] flex-col items-center justify-center text-center">
        <h1 className="font-display text-2xl font-bold text-foreground">
          Please login to view your orders
        </h1>
        <Link
          href="/login"
          className="mt-4 rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
        >
          Go to Login
        </Link>
      </div>
    );
  }

  if (userRole === "seller") {
    return (
      <div className="container-page flex min-h-[60vh] flex-col items-center justify-center text-center">
        <h1 className="font-display text-2xl font-bold text-foreground">
          Seller accounts cannot place orders
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          View orders placed on your products in the Seller Dashboard.
        </p>
        <Link
          href="/dashboard/seller/orders"
          className="mt-4 rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
        >
          Go to Received Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="container-page max-w-5xl py-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/listings"
            className="mb-2 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-brand transition"
          >
            <ArrowLeft className="h-4 w-4" />
            Continue Shopping
          </Link>
          <h1 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl flex items-center gap-2">
            <ShoppingBag className="h-6 w-6 text-brand" />
            My Orders ({orders.length})
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track your purchases and manage pending orders.
          </p>
        </div>

        <Link
          href="/dashboard/orders/profile"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-2 text-xs font-bold text-foreground hover:border-brand transition"
        >
          Profile Settings
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card py-20 text-center">
          <ShoppingBag className="h-12 w-12 text-muted-foreground opacity-40" />
          <h3 className="mt-3 text-lg font-bold text-foreground">
            No orders yet
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Browse listings on Bechedaw and place your first order!
          </p>
          <Link
            href="/listings"
            className="mt-4 rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
          >
            Browse Listings
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm md:flex-row md:items-center md:justify-between"
            >
              {/* Left: Product & Delivery Details */}
              <div className="flex items-start gap-4 min-w-0">
                <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-muted border border-border">
                  {order.listingImage ? (
                    <img
                      src={order.listingImage}
                      alt={order.listingTitle}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                      <Package className="h-6 w-6 opacity-40" />
                    </div>
                  )}
                </div>

                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/listings/${order.listingId}`}
                      className="font-bold text-foreground hover:text-brand truncate"
                    >
                      {order.listingTitle}
                    </Link>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        statusStyles[order.status] || statusStyles.pending
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <p className="text-base font-extrabold text-brand">
                    ৳ {Number(order.price || 0).toLocaleString("en-BD")}
                    <span className="ml-2 text-xs font-medium text-muted-foreground">
                      · {order.paymentMethod}
                    </span>
                  </p>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground pt-1">
                    <span className="inline-flex items-center gap-1">
                      <Store className="h-3.5 w-3.5" />
                      Seller: {order.sellerName || "Seller"}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Phone className="h-3.5 w-3.5" />
                      {order.buyerPhone}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {order.shippingAddress}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right: Cancel Button (only when pending) */}
              <div className="flex items-center gap-2 shrink-0 md:flex-col md:items-end">
                <span className="text-[11px] text-muted-foreground">
                  {order.createdAt
                    ? new Date(order.createdAt).toLocaleDateString("en-BD")
                    : ""}
                </span>

                {order.status === "pending" && (
                  <button
                    disabled={cancellingId === order._id}
                    onClick={() => handleCancelOrder(order._id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-destructive/40 bg-background px-3 py-1.5 text-xs font-semibold text-destructive hover:bg-destructive/10 disabled:opacity-50 transition"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    {cancellingId === order._id ? "Cancelling..." : "Cancel Order"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}