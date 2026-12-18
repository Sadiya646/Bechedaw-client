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
  User as UserIcon,
} from "lucide-react";

type OrderStatus = "pending" | "confirmed" | "delivered" | "cancelled";

interface SellerOrder {
  _id: string;
  listingId: string;
  listingTitle: string;
  listingImage?: string;
  price: number;
  buyerId: string;
  buyerName: string;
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

export default function SellerOrdersPage() {
  const { data: session, isPending } = useSession();
  const [orders, setOrders] = useState<SellerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const userRole =
    (session?.user as { role?: string } | undefined)?.role || "user";
  const isSeller = userRole === "seller" || userRole === "admin";

  useEffect(() => {
    if (!session?.user?.id || !isSeller) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (!isPending) setLoading(false);
      return;
    }

    const fetchSellerOrders = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `${API_URL}/api/orders/seller/${session.user.id}`,
          { cache: "no-store" }
        );
        if (!res.ok) throw new Error("Failed");
        const data: SellerOrder[] = await res.json();
        setOrders(data);
      } catch {
        toast.error("Could not load received orders.");
      } finally {
        setLoading(false);
      }
    };

    fetchSellerOrders();
  }, [session?.user?.id, isPending, isSeller]);

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    if (!session?.user?.id) return;
    setUpdatingId(orderId);
    try {
      const res = await fetch(`${API_URL}/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: newStatus,
          sellerId: session.user.id,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error(data.error || "Failed to update order status.");
        return;
      }

      setOrders((prev) =>
        prev.map((order) =>
          order._id === orderId ? { ...order, status: newStatus } : order
        )
      );
      toast.success(`Order marked as ${newStatus}!`);
    } catch {
      toast.error("Network error while updating order.");
    } finally {
      setUpdatingId(null);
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
          Please login to view received orders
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

  if (!isSeller) {
    return (
      <div className="container-page flex min-h-[60vh] flex-col items-center justify-center text-center">
        <h1 className="font-display text-2xl font-bold text-foreground">
          Seller Access Only
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Only approved sellers can view and manage received orders.
        </p>
        <Link
          href="/become-seller"
          className="mt-4 rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
        >
          Become a Seller
        </Link>
      </div>
    );
  }

  return (
    <div className="container-page max-w-6xl py-8">
      <div className="mb-6">
        <Link
          href="/dashboard/seller"
          className="mb-2 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-brand transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Seller Dashboard
        </Link>
        <h1 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl flex items-center gap-2">
          <ShoppingBag className="h-6 w-6 text-brand" />
          Received Orders ({orders.length})
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage customer orders placed for your listed products.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card py-20 text-center">
          <ShoppingBag className="h-12 w-12 text-muted-foreground opacity-40" />
          <h3 className="mt-3 text-lg font-bold text-foreground">
            No orders received yet
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            When buyers order your products, they will appear right here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm md:flex-row md:items-center md:justify-between"
            >
              {/* Left: Product + Buyer Info */}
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
                      <UserIcon className="h-3.5 w-3.5" />
                      {order.buyerName}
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

              {/* Right: Status Dropdown */}
              <div className="flex items-center gap-2 shrink-0 md:flex-col md:items-end">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Update Status
                </label>
                <select
                  disabled={updatingId === order._id}
                  value={order.status}
                  onChange={(e) =>
                    handleStatusChange(order._id, e.target.value as OrderStatus)
                  }
                  className="rounded-lg border border-input bg-background px-3 py-2 text-xs font-bold text-foreground focus:border-brand focus:outline-none disabled:opacity-50 cursor-pointer"
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}