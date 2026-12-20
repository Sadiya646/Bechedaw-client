"use client";

import React, { useEffect, useState } from "react";
import { Loader2, MessageSquarePlus, Star } from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface OrderItem {
  _id: string;
  listingId: string;
  listingTitle: string;
  sellerName: string;
  price: number;
  status: string;
}

interface ReviewItem {
  _id: string;
  orderId: string;
  listingTitle: string;
  sellerName: string;
  rating: number;
  comment: string;
  createdAt?: string;
}

export default function UserReviewsPage() {
  const { data: session } = authClient.useSession();
  const userId = session?.user?.id || "";
  const userName = session?.user?.name || "Buyer";

  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const [ordersRes, reviewsRes] = await Promise.all([
        fetch(`${API_URL}/api/orders/buyer/${userId}`, { cache: "no-store" }),
        fetch(`${API_URL}/api/reviews/user/${userId}`, { cache: "no-store" }),
      ]);
      const ordersData = await ordersRes.json();
      const reviewsData = await reviewsRes.json();
      setOrders(Array.isArray(ordersData) ? ordersData : []);
      setReviews(Array.isArray(reviewsData) ? reviewsData : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, [userId]);

  const reviewedOrderIds = new Set(reviews.map((r) => String(r.orderId)));
  const pendingReviewOrders = orders.filter(
    (o) => o.status === "delivered" && !reviewedOrderIds.has(String(o._id))
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrderId || !userId) return;
    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/api/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: activeOrderId,
          reviewerId: userId,
          reviewerName: userName,
          rating,
          comment,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit review.");
      setReviews((prev) => [data, ...prev]);
      setActiveOrderId(null);
      setRating(5);
      setComment("");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Could not submit review.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          My Reviews
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Rate delivered orders and view your past feedback.
        </p>
      </div>

      {loading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-brand" />
        </div>
      ) : (
        <>
          {/* Delivered Orders Waiting for Review */}
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <h2 className="font-display text-base font-bold text-foreground">
              Delivered Orders Ready to Review
            </h2>

            {pendingReviewOrders.length === 0 ? (
              <p className="mt-4 text-sm text-muted-foreground">
                You have no delivered orders waiting for a review.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {pendingReviewOrders.map((order) => (
                  <div
                    key={order._id}
                    className="rounded-xl border border-border bg-muted/20 p-4"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="font-bold text-foreground">
                          {order.listingTitle}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Seller: {order.sellerName} · ৳{" "}
                          {order.price.toLocaleString()}
                        </p>
                      </div>
                      <button
                        onClick={() =>
                          setActiveOrderId(
                            activeOrderId === order._id ? null : order._id
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-bold text-white hover:bg-brand-dark transition"
                      >
                        <MessageSquarePlus className="h-3.5 w-3.5" />
                        Write Review
                      </button>
                    </div>

                    {activeOrderId === order._id && (
                      <form onSubmit={handleSubmit} className="mt-4 space-y-3 border-t border-border pt-4">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-foreground">
                            Rating:
                          </span>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setRating(star)}
                              className="p-0.5"
                            >
                              <Star
                                className={`h-5 w-5 ${
                                  star <= rating
                                    ? "fill-amber-400 text-amber-400"
                                    : "text-muted-foreground"
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                        <textarea
                          rows={3}
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          placeholder="Share your experience with this product and seller..."
                          className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus:border-brand focus:outline-none"
                        />
                        <button
                          type="submit"
                          disabled={submitting}
                          className="rounded-xl bg-brand px-5 py-2 text-xs font-bold text-white hover:bg-brand-dark disabled:opacity-50"
                        >
                          {submitting ? "Submitting..." : "Submit Review"}
                        </button>
                      </form>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Past Reviews */}
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <h2 className="font-display text-base font-bold text-foreground">
              Submitted Reviews ({reviews.length})
            </h2>

            {reviews.length === 0 ? (
              <p className="mt-4 text-sm text-muted-foreground">
                You haven't submitted any reviews yet.
              </p>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                {reviews.map((review) => (
                  <div
                    key={review._id}
                    className="rounded-xl border border-border bg-muted/20 p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-bold text-foreground">
                        {review.listingTitle}
                      </p>
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-bold text-amber-600">
                        <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                        {review.rating}/5
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Seller: {review.sellerName}
                    </p>
                    <p className="text-sm text-foreground">
                      {review.comment || "No written comment."}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}