"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient, useSession } from "@/lib/auth-client";
import { toast } from "sonner";
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  MessageSquare,
  Send,
  ShoppingBag,
  Star,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface BuyerReview {
  _id: string;
  orderId?: string;
  listingId?: string;
  listingTitle?: string;
  sellerName?: string;
  rating: number;
  comment: string;
  createdAt?: string;
}

interface BuyerOrder {
  _id: string;
  listingId?: string;
  listingTitle?: string;
  title?: string;
  sellerId?: string;
  sellerName?: string;
  status: string;
}

export default function UserReviewsPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const user = session?.user as { id: string; name?: string } | undefined;
  const userId = user?.id;

  const [reviews, setReviews] = useState<BuyerReview[]>([]);
  const [orders, setOrders] = useState<BuyerOrder[]>([]);
  const [loading, setLoading] = useState(true);

  // Quick review form state
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Auth Guard
  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace("/login");
    }
  }, [isPending, session, router]);

  const loadData = async (uid: string) => {
    try {
      const { data: tokenData } = await authClient.token();
      const token = tokenData?.token;

      const headers: HeadersInit = {
        "x-user-id": uid,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };

      const [rRes, oRes] = await Promise.all([
        fetch(`${API_URL}/api/reviews/user/${uid}`, {
          cache: "no-store",
          credentials: "include",
          headers,
        }),
        fetch(`${API_URL}/api/orders/buyer/${uid}`, {
          cache: "no-store",
          credentials: "include",
          headers,
        }),
      ]);

      const rData = rRes.ok ? await rRes.json() : [];
      const oData = oRes.ok ? await oRes.json() : [];

      setReviews(Array.isArray(rData) ? rData : []);
      setOrders(Array.isArray(oData) ? oData : []);
    } catch {
      setReviews([]);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!userId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (!isPending) setLoading(false);
      return;
    }
    loadData(userId);
  }, [userId, isPending]);

  // Delivered orders that haven't been reviewed yet
  const reviewedOrderIds = new Set(
    reviews.map((r) => String(r.orderId || ""))
  );
  const pendingReviewOrders = orders.filter(
    (o) => o.status === "delivered" && !reviewedOrderIds.has(String(o._id))
  );

  const avgRating =
    reviews.length > 0
      ? (
          reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) /
          reviews.length
        ).toFixed(1)
      : "0.0";

  const handleSubmitReview = async (order: BuyerOrder) => {
    if (!userId) return;
    if (!comment.trim()) {
      toast.error("Please write a short review comment.");
      return;
    }

    setSubmitting(true);
    try {
      const { data: tokenData } = await authClient.token();
      const token = tokenData?.token;

      const res = await fetch(`${API_URL}/api/reviews`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": userId,
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          orderId: order._id,
          listingId: order.listingId,
          sellerId: order.sellerId,
          reviewerId: userId,
          rating,
          comment: comment.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data?.error || data?.message || "Failed to submit review.");
        return;
      }

      toast.success("Review submitted successfully!");
      setActiveOrderId(null);
      setRating(5);
      setComment("");
      await loadData(userId);
    } catch {
      toast.error("Could not submit review. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (isPending || loading || !session?.user) {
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
      {/* Back Link */}
      <Link
        href="/dashboard/user"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Dashboard
      </Link>

      {/* Dark-Emerald Hero Header */}
      <div className="relative overflow-hidden rounded-3xl border border-emerald-500/20 bg-gradient-to-br from-slate-900 via-emerald-950 to-teal-900 p-6 sm:p-8 text-white shadow-lg">
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-emerald-400/15 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-10 left-1/3 h-40 w-40 rounded-full bg-amber-400/15 blur-2xl" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-emerald-200 backdrop-blur-sm">
              <MessageSquare className="h-3.5 w-3.5" />
              Buyer Feedback
            </span>
            <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              My Reviews
            </h1>
            <p className="mt-1 text-sm text-emerald-100/80">
              Rate your delivered orders and help the LoopMart community shop
              safely.
            </p>
          </div>

          <Link
            href="/dashboard/orders"
            className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold text-white backdrop-blur-sm hover:bg-white/20 transition self-start sm:self-auto"
          >
            <ShoppingBag className="h-4 w-4" />
            View My Orders
          </Link>
        </div>

        {/* 3 KPI Cards */}
        <div className="relative mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
            <div className="flex items-center gap-2 text-emerald-200 text-[11px] font-bold uppercase tracking-wider">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Reviews Submitted
            </div>
            <p className="mt-1.5 text-2xl font-extrabold">{reviews.length}</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
            <div className="flex items-center gap-2 text-amber-200 text-[11px] font-bold uppercase tracking-wider">
              <Star className="h-3.5 w-3.5" />
              Average Rating Given
            </div>
            <p className="mt-1.5 text-2xl font-extrabold">{avgRating} / 5</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
            <div className="flex items-center gap-2 text-sky-200 text-[11px] font-bold uppercase tracking-wider">
              <MessageSquare className="h-3.5 w-3.5" />
              Ready to Review
            </div>
            <p className="mt-1.5 text-2xl font-extrabold">
              {pendingReviewOrders.length}
            </p>
          </div>
        </div>
      </div>

      {/* Delivered Orders Waiting for Review */}
      {pendingReviewOrders.length > 0 && (
        <div className="rounded-3xl border border-amber-200/60 bg-card p-6 shadow-sm space-y-4">
          <div>
            <h2 className="font-display text-lg font-extrabold text-foreground">
              Delivered Orders Ready to Review
            </h2>
            <p className="text-xs text-muted-foreground">
              Each delivered order can be reviewed once.
            </p>
          </div>

          <div className="space-y-3">
            {pendingReviewOrders.map((order) => (
              <div
                key={order._id}
                className="rounded-2xl border border-border/80 bg-background p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-foreground">
                      {order.listingTitle || order.title || "Delivered Order"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Seller: {order.sellerName || "LoopMart Seller"}
                    </p>
                  </div>

                  {activeOrderId !== order._id && (
                    <button
                      onClick={() => {
                        setActiveOrderId(order._id);
                        setRating(5);
                        setComment("");
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition cursor-pointer"
                    >
                      <Star className="h-3.5 w-3.5" />
                      Write Review
                    </button>
                  )}
                </div>

                {activeOrderId === order._id && (
                  <div className="space-y-3 border-t border-border pt-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-foreground">
                        Rating:
                      </span>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            className="p-0.5 cursor-pointer"
                            aria-label={`Rate ${star} stars`}
                          >
                            <Star
                              className={`h-5 w-5 transition ${
                                star <= rating
                                  ? "fill-amber-400 text-amber-400"
                                  : "text-muted-foreground/40"
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    <textarea
                      rows={3}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share your experience with this product and seller..."
                      className="w-full rounded-xl border border-input bg-card p-3 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
                    />

                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveOrderId(null)}
                        className="rounded-xl border border-border px-4 py-2 text-xs font-bold text-foreground hover:bg-muted transition cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => handleSubmitReview(order)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60 transition cursor-pointer"
                      >
                        {submitting ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Send className="h-3.5 w-3.5" />
                        )}
                        Submit Review
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Submitted Reviews List */}
      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm space-y-4">
        <div>
          <h2 className="font-display text-lg font-extrabold text-foreground">
            Submitted Reviews
          </h2>
          <p className="text-xs text-muted-foreground">
            All feedback you have shared on LoopMart
          </p>
        </div>

        {reviews.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border py-14 text-center">
            <Star className="mx-auto h-9 w-9 text-muted-foreground opacity-40" />
            <p className="mt-3 text-sm font-bold text-foreground">
              No reviews submitted yet
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Once an order is marked as delivered, you can leave a rating and
              comment here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {reviews.map((review) => (
              <div
                key={review._id}
                className="flex flex-col justify-between rounded-2xl border border-border/80 bg-background p-5 hover:border-emerald-500/40 transition"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-foreground">
                        {review.listingTitle || "Reviewed Item"}
                      </p>
                      {review.sellerName && (
                        <p className="text-[11px] text-muted-foreground">
                          Seller: {review.sellerName}
                        </p>
                      )}
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-bold text-amber-600">
                      <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                      {review.rating}/5
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-foreground/90">
                    {review.comment}
                  </p>
                </div>

                {review.createdAt && (
                  <p className="mt-4 border-t border-border/60 pt-2.5 text-[11px] text-muted-foreground">
                    Posted on{" "}
                    {new Date(review.createdAt).toLocaleDateString("en-BD", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}