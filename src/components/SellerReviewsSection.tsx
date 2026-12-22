"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Star, MessageSquareQuote } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface LiveReview {
  _id: string;
  reviewerName?: string;
  listingTitle?: string;
  rating: number;
  comment: string;
  createdAt?: string;
}

export default function SellerReviewsSection({ sellerId }: { sellerId: string }) {
  const [reviews, setReviews] = useState<LiveReview[]>([]);
  const [avgRating, setAvgRating] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!sellerId) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    fetch(`${API_URL}/api/reviews/seller/${sellerId}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { reviews: [], avgRating: 0 }))
      .then((data) => {
        setReviews(Array.isArray(data.reviews) ? data.reviews : []);
        setAvgRating(Number(data.avgRating || 0));
      })
      .catch(() => setReviews([]))
      .finally(() => setLoading(false));
  }, [sellerId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-lg font-bold text-foreground">
          Buyer Reviews ({reviews.length})
        </h2>
        {reviews.length > 0 && (
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-3 py-1 text-xs font-bold text-amber-700">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {avgRating} / 5.0
          </div>
        )}
      </div>

      {reviews.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-10 text-center text-muted-foreground">
          <MessageSquareQuote className="h-7 w-7 opacity-40" />
          <p className="mt-2 text-sm font-medium">No buyer reviews yet.</p>
          <p className="text-xs">
            Authentic reviews from delivered orders will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((rev) => (
            <div
              key={rev._id}
              className="rounded-xl border border-border bg-background p-4 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-foreground">
                    {rev.reviewerName || "Verified Buyer"}
                  </p>
                  {rev.listingTitle && (
                    <p className="text-[11px] text-muted-foreground">
                      Purchased: {rev.listingTitle}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`h-3.5 w-3.5 ${
                        star <= rev.rating
                          ? "fill-amber-400 text-amber-400"
                          : "text-muted-foreground/30"
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="text-sm text-foreground/90">{rev.comment}</p>
              {rev.createdAt && (
                <p className="text-[10px] text-muted-foreground">
                  {new Date(rev.createdAt).toLocaleDateString("en-BD", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}