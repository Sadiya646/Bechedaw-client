"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient, useSession } from "@/lib/auth-client";
import { toast } from "sonner";
import { ArrowLeft, Loader2, MessageSquareWarning, Star, Trash2 } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface ReviewItem {
  _id: string;
  orderId: string;
  listingId: string;
  listingTitle: string;
  sellerName: string;
  reviewerName: string;
  rating: number;
  comment: string;
  createdAt?: string;
}

export default function AdminReviewsPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const user = session?.user as { id?: string; role?: string } | undefined;
  const userId = user?.id;

  const getAuthHeaders = async (): Promise<HeadersInit> => {
    const { data: tokenData } = await authClient.token();
    const token = tokenData?.token;
    return {
      ...(userId ? { "x-user-id": userId } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const fetchReviews = async () => {
    if (!userId) return;
    setLoading(true);
    setError("");
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`${API_URL}/api/admin/reviews`, {
        cache: "no-store",
        credentials: "include",
        headers,
      });
      if (!res.ok) throw new Error("Failed to load reviews.");
      const data = await res.json();
      setReviews(Array.isArray(data) ? data : []);
    } catch {
      setError("Could not load reviews from server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isPending) return;
    if (!userId) {
      router.replace("/login");
      return;
    }
    if (user?.role !== "admin") {
      router.replace("/unauthorized");
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchReviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, user?.role, isPending]);

  const handleDelete = async (id: string) => {
    if (!userId) return;
    setDeletingId(id);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`${API_URL}/api/admin/reviews/${id}`, {
        method: "DELETE",
        credentials: "include",
        headers,
      });
      if (!res.ok) throw new Error("Delete failed");
      setReviews((prev) => prev.filter((r) => r._id !== id));
      toast.success("Review deleted.");
    } catch {
      toast.error("Failed to delete review.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="container-page py-8 space-y-6">
      <div>
        <Link
          href="/dashboard/admin"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-emerald-600 transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Admin Dashboard
        </Link>
        <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Manage Reviews
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Monitor buyer feedback and remove inappropriate reviews.
        </p>
      </div>

      {isPending || loading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-brand" />
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-center text-sm font-semibold text-destructive">
          {error}
        </div>
      ) : reviews.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card py-20 text-center">
          <MessageSquareWarning className="h-10 w-10 text-muted-foreground" />
          <p className="mt-3 text-sm font-semibold text-foreground">
            No reviews submitted yet
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5">Product</th>
                  <th className="px-5 py-3.5">Reviewer</th>
                  <th className="px-5 py-3.5">Seller</th>
                  <th className="px-5 py-3.5">Rating</th>
                  <th className="px-5 py-3.5">Comment</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {reviews.map((review) => (
                  <tr key={review._id} className="hover:bg-muted/20 transition">
                    <td className="px-5 py-4 font-semibold text-foreground">
                      {review.listingTitle}
                    </td>
                    <td className="px-5 py-4 text-muted-foreground">
                      {review.reviewerName}
                    </td>
                    <td className="px-5 py-4 text-muted-foreground">
                      {review.sellerName}
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-bold text-amber-600">
                        <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                        {review.rating} / 5
                      </span>
                    </td>
                    <td className="max-w-xs truncate px-5 py-4 text-muted-foreground">
                      {review.comment || "—"}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        disabled={deletingId === review._id}
                        onClick={() => handleDelete(review._id)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-1.5 text-xs font-bold text-destructive hover:bg-destructive hover:text-white disabled:opacity-50 transition"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {deletingId === review._id ? "Deleting..." : "Delete"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}