"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { authClient, useSession } from "@/lib/auth-client";
import { toast } from "sonner";
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  MapPin,
  MessageSquarePlus,
  Package,
  Truck,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface OrderDetail {
  _id: string;
  listingId: string;
  listingTitle: string;
  listingImage?: string;
  price: number;
  sellerName?: string;
  buyerPhone?: string;
  shippingAddress?: string;
  paymentMethod?: string;
  paymentStatus?: string;
  transactionId?: string;
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
  createdAt?: string;
}

const steps = ["pending", "confirmed", "shipped", "delivered"];

function OrderDetailsContent() {
  const params = useParams();
  const id = params?.id as string;
  const { data: session } = useSession();

  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!session?.user?.id || !id) return;

    const loadOrder = async () => {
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

        const data = await res.json();
        const list: OrderDetail[] = Array.isArray(data) ? data : [];
        setOrder(list.find((o) => String(o._id) === String(id)) || null);
      } catch {
        setOrder(null);
      } finally {
        setLoading(false);
      }
    };

    loadOrder();
  }, [session?.user?.id, id]);

  const handleMarkDelivered = async () => {
    if (!session?.user?.id || !order) return;
    setUpdating(true);
    try {
      const { data: tokenData } = await authClient.token();
      const token = tokenData?.token;

      const res = await fetch(`${API_URL}/api/orders/${order._id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": session.user.id,
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: "include",
        body: JSON.stringify({ status: "delivered" }),
      });
      if (!res.ok) throw new Error("Failed");
      setOrder({ ...order, status: "delivered" });
      toast.success("Order marked as delivered! You can now leave a review.");
    } catch {
      toast.error("Could not update order status.");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="container-page flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-brand" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container-page py-20 text-center">
        <p className="text-sm font-semibold text-foreground">Order not found.</p>
        <Link
          href="/dashboard/orders"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-brand hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Orders
        </Link>
      </div>
    );
  }

  const currentStep = steps.indexOf(order.status);

  return (
    <div className="container-page max-w-4xl py-8 space-y-6">
      <Link
        href="/dashboard/orders"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-brand transition"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to My Orders
      </Link>

      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-4">
          <div>
            <h1 className="font-display text-2xl font-extrabold text-foreground">
              Order Details
            </h1>
            <p className="text-xs text-muted-foreground font-mono">
              Order ID: {order._id}
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-xs font-bold uppercase text-brand">
            <Truck className="h-3.5 w-3.5" />
            {order.status}
          </span>
        </div>

        {/* Status Timeline */}
        {order.status !== "cancelled" && (
          <div className="grid grid-cols-4 gap-2">
            {steps.map((step, idx) => {
              const done = idx <= currentStep;
              return (
                <div key={step} className="text-center">
                  <div
                    className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                      done
                        ? "bg-emerald-600 text-white"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {done ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                  </div>
                  <p
                    className={`mt-1.5 text-[11px] font-bold capitalize ${
                      done ? "text-foreground" : "text-muted-foreground"
                    }`}
                  >
                    {step}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {/* Product Summary */}
        <div className="flex items-center gap-4 rounded-2xl bg-muted/30 p-4">
          <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
            {order.listingImage ? (
              <img
                src={order.listingImage}
                alt={order.listingTitle}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <Package className="h-5 w-5 opacity-40" />
              </div>
            )}
          </div>
          <div className="flex-1">
            <p className="font-bold text-foreground">{order.listingTitle}</p>
            <p className="text-xs text-muted-foreground">
              Seller: {order.sellerName || "Seller"}
            </p>
            <p className="mt-1 text-base font-extrabold text-brand">
              ৳ {Number(order.price || 0).toLocaleString("en-BD")}
            </p>
          </div>
        </div>

        {/* Shipping & Payment Info */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs">
          <div className="rounded-xl border border-border p-4 space-y-1">
            <p className="font-bold text-foreground flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-brand" />
              Shipping Address
            </p>
            <p className="text-muted-foreground">
              {order.shippingAddress || "—"}
            </p>
            <p className="text-muted-foreground">
              Phone: {order.buyerPhone || "—"}
            </p>
          </div>
          <div className="rounded-xl border border-border p-4 space-y-1">
            <p className="font-bold text-foreground">Payment Info</p>
            <p className="text-muted-foreground">
              Method: {order.paymentMethod || "SSLCommerz"}
            </p>
            <p className="text-muted-foreground">
              Status:{" "}
              <span className="font-bold uppercase text-emerald-600">
                {order.paymentStatus || "pending"}
              </span>
            </p>
            {order.transactionId && (
              <p className="font-mono text-[11px] text-muted-foreground">
                TXN: {order.transactionId}
              </p>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-3 border-t border-border pt-4">
          {order.status === "shipped" && (
            <button
              disabled={updating}
              onClick={handleMarkDelivered}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" />
              {updating ? "Updating..." : "Mark as Delivered"}
            </button>
          )}
          {order.status === "confirmed" && (
            <p className="text-xs font-medium text-muted-foreground">
              Waiting for the seller to ship this item before you can mark it as delivered.
            </p>
          )}
          {order.status === "delivered" && (
            <Link
              href="/dashboard/user/reviews"
              className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-dark"
            >
              <MessageSquarePlus className="h-4 w-4" />
              Leave a Review
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default function OrderDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-brand" />
        </div>
      }
    >
      <OrderDetailsContent />
    </Suspense>
  );
}