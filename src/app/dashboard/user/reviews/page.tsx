"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { authClient, useSession } from "@/lib/auth-client";
import { toast } from "sonner";
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  MessageSquarePlus,
  Package,
  Star,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface OrderItem {
  _id: string;
  listingId: string;
  listingTitle: string;
  listingImage?: string;
  price: number;
  sellerId: string;
  sellerName?: string;
  status: string;
  createdAt?: string;
}

interface ReviewItem {
  _id: string;
  orderId: string;
  listingId: string;
  listingTitle?: string;
  sellerName?: string;
  rating: number;
  comment: string;
  createdAt?: string;
}

export default function MyReviewsPage() {
  const { data: session, isPending } = useSession();
  const [deliveredOrders, setDeliveredOrders] = useState<OrderItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);

  const userId = session?.user?.id;

  const getAuthHeaders = async (includeJson = false): Promise<HeadersInit> => {
    const { data: tokenData } = await authClient.token();
    const token = tokenData?.token;
    return {
      ...(includeJson ? { "Content-Type": "application/json" } : {}),
      ...(userId ? { "x-user-id": userId } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const loadData = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const headers = await getAuthHeaders();

      const [ordersRes, reviewsRes] = await Promise.all([
        fetch(`${API_URL}/api/orders/buyer/${userId}`, {
          cache: "no-store",
          credentials: "include",
          headers,
        }),
        fetch(`${API_URL}/api/reviews/buyer/${userId}`, {
          cache: "no-store",
          credentials: "include",
          headers,
        }).catch(() => null),
      ]);

      const ordersData = ordersRes.ok ? await ordersRes.json() : [];
      const orderList: OrderItem[] = Array.isArray(ordersData)
        ? ordersData
        : [];
      setDeliveredOrders(
        orderList.filter((o) => (o.status || "").toLowerCase() === "delivered")
      );

      if (reviewsRes && reviewsRes.ok) {
        const revData = await reviewsRes.json();
        setReviews(Array.isArray(revData) ? revData : []);
      } else {
        setReviews([]);
      }
    } catch {
      toast.error("Could not load reviews data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      loadData();
    } else if (!isPending) {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, isPending]);

  const reviewedOrderIds = new Set(reviews.map((r) => String(r.orderId)));
  const pendingOrders = deliveredOrders.filter(
    (o) => !reviewedOrderIds.has(String(o._id))
  );

  const handleSubmitReview = async (order: OrderItem) => {
    if (!userId) return;
    if (!comment.trim()) {
      toast.error("Please write a short review comment.");
      return;
    }

    setSubmitting(true);
    try {
      const headers = await getAuthHeaders(true);
      const res = await fetch(`${API_URL}/api/reviews`, {
        method: "POST",
        credentials: "include",
        headers,
        body: JSON.stringify({
          orderId: order._id,
          listingId: order.listingId,
          listingTitle: order.listingTitle,
          sellerId: order.sellerId,
          sellerName: order.sellerName || "Seller",
          reviewerId: userId,
          reviewerName: session?.user?.name || "Buyer",
          rating,
          comment: comment.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error || "Could not submit review.");
        return;
      }

      toast.success("Review submitted! Thank you for your feedback.");
      setReviews((prev) => [
        {
          _id: data._id || String(Date.now()),
          orderId: order._id,
          listingId: order.listingId,
          listingTitle: order.listingTitle,
          sellerName: order.sellerName || "Seller",
          rating,
          comment: comment.trim(),
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      setSelectedOrderId(null);
      setRating(5);
      setComment("");
    } catch {
      toast.error("Network error while submitting review.");
    } finally {
      setSubmitting(false);
    }
  };

  if (isPending || loading) {
    return (
      <div className="container-page flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        <p className="text-sm font-medium text-muted-foreground">
          Loading your reviews...
        </p>
      </div>
    );
  }

  return (
    <div className="container-page max-w-5xl py-8 space-y-6">
      <div>
        <Link
          href="/dashboard/orders"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-brand transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to My Orders
        </Link>
        <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          My Reviews
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Rate delivered orders and view your past feedback.
        </p>
      </div>

      {/* Delivered Orders Ready to Review */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
        <h2 className="font-display text-lg font-bold text-foreground">
          Delivered Orders Ready to Review
        </h2>

        {pendingOrders.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            You have no delivered orders waiting for a review.
          </p>
        ) : (
          <div className="space-y-4">
            {pendingOrders.map((order) => {
              const isOpen = selectedOrderId === order._id;
              return (
                <div
                  key={order._id}
                  className="rounded-2xl border border-border bg-background p-4 space-y-4"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-14 w-16 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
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
                      <div>
                        <p className="font-bold text-foreground">
                          {order.listingTitle}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Seller: {order.sellerName || "Seller"} · ৳{" "}
                          {Number(order.price || 0).toLocaleString("en-BD")}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedOrderId(isOpen ? null : order._id);
                        setRating(5);
                        setComment("");
                      }}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-bold text-white hover:bg-brand-dark transition cursor-pointer"
                    >
                      <MessageSquarePlus className="h-4 w-4" />
                      {isOpen ? "Cancel" : "Write a Review"}
                    </button>
                  </div>

                  {isOpen && (
                    <div className="border-t border-border pt-4 space-y-3">
                      <div>
                        <p className="mb-1.5 text-xs font-bold text-foreground">
                          Your Rating
                        </p>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setRating(star)}
                              className="p-1 cursor-pointer"
                            >
                              <Star
                                className={`h-6 w-6 transition ${
                                  star <= rating
                                    ? "fill-amber-400 text-amber-400"
                                    : "text-muted-foreground/40"
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-foreground">
                          Comment
                        </label>
                        <textarea
                          rows={3}
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          placeholder="Share your experience with the product and seller..."
                          className="w-full rounded-xl border border-input bg-card px-3.5 py-2.5 text-sm focus:border-brand focus:outline-none"
                        />
                      </div>

                      <button
                        disabled={submitting}
                        onClick={() => handleSubmitReview(order)}
                        className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        {submitting ? "Submitting..." : "Submit Review"}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Submitted Reviews */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
        <h2 className="font-display text-lg font-bold text-foreground">
          Submitted Reviews ({reviews.length})
        </h2>

        {reviews.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            You haven't submitted any reviews yet.
          </p>
        ) : (
          <div className="space-y-3">
            {reviews.map((rev) => (
              <div
                key={rev._id}
                className="rounded-2xl border border-border bg-background p-4 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-foreground">
                      {rev.listingTitle || "Product"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Seller: {rev.sellerName || "Seller"}
                    </p>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-4 w-4 ${
                          star <= rev.rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-muted-foreground/30"
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-foreground/90">{rev.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}