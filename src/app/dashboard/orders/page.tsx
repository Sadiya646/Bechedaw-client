"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import {
  Package,
  Loader2,
  MapPin,
  Clock,
  ShoppingBag,
  ArrowLeft,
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
  status: string;
  createdAt: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function MyOrdersPage() {
  const { data: session, isPending } = useSession();
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session?.user?.id) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (!isPending) setLoading(false);
      return;
    }

    const fetchOrders = async () => {
      try {
        const res = await fetch(
          `${API_URL}/api/orders/buyer/${session.user.id}`,
          { cache: "no-store" }
        );
        if (!res.ok) throw new Error("Failed");
        const data: OrderItem[] = await res.json();
        setOrders(data);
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

  return (
    <div className="container-page max-w-5xl py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <Link
            href="/listings"
            className="mb-2 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-brand transition"
          >
            <ArrowLeft className="h-4 w-4" />
            Continue Shopping
          </Link>
          <h1 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">
            My Orders ({orders.length})
          </h1>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card py-20 text-center">
          <ShoppingBag className="h-12 w-12 text-muted-foreground opacity-50" />
          <h3 className="mt-3 text-lg font-bold text-foreground">
            No orders yet
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Browse verified pre-owned products and place your first order.
          </p>
          <Link
            href="/listings"
            className="mt-4 rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white hover:bg-brand-dark"
          >
            Browse Listings
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-muted border border-border">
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

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/listings/${order.listingId}`}
                      className="truncate font-bold text-foreground hover:text-brand transition"
                    >
                      {order.listingTitle}
                    </Link>
                    <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                      {order.status}
                    </span>
                  </div>

                  <p className="mt-0.5 text-sm font-extrabold text-brand">
                    ৳ {Number(order.price).toLocaleString("en-BD")}{" "}
                    <span className="text-xs font-medium text-muted-foreground">
                      · {order.paymentMethod}
                    </span>
                  </p>

                  <p className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {order.shippingAddress}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {new Date(order.createdAt).toLocaleDateString("en-BD")}
                    </span>
                  </p>
                </div>
              </div>

              <div className="text-xs text-muted-foreground shrink-0">
                Seller:{" "}
                <span className="font-semibold text-foreground">
                  {order.sellerName}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}