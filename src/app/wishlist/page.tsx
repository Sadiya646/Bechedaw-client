"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import { toast } from "sonner";
import {
  Heart,
  Loader2,
  MapPin,
  Trash2,
  Eye,
  Package,
  ArrowLeft,
} from "lucide-react";

interface WishlistItem {
  _id: string;
  userId: string;
  listingId: string;
  title: string;
  price: number;
  image?: string;
  location?: string;
  condition?: string;
  createdAt: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function WishlistPage() {
  const { data: session, isPending } = useSession();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);

  useEffect(() => {
    if (!session?.user?.id) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (!isPending) setLoading(false);
      return;
    }

    const fetchWishlist = async () => {
      try {
        const res = await fetch(`${API_URL}/api/wishlist/${session.user.id}`, {
          cache: "no-store",
        });
        if (!res.ok) throw new Error("Failed");
        const data: WishlistItem[] = await res.json();
        setItems(data);
      } catch {
        setItems([]);
      } finally {
        setLoading(false);
      }
    };

    fetchWishlist();
  }, [session?.user?.id, isPending]);

  const handleRemove = async (item: WishlistItem) => {
    if (!session?.user?.id) return;
    setRemovingId(item.listingId);
    try {
      const res = await fetch(`${API_URL}/api/wishlist/toggle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: session.user.id,
          listingId: item.listingId,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      setItems((prev) => prev.filter((i) => i.listingId !== item.listingId));
      window.dispatchEvent(new Event("wishlist-updated"));
      toast.success("Removed from wishlist");
    } catch {
      toast.error("Could not remove item.");
    } finally {
      setRemovingId(null);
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
          Please login to view your wishlist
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
    <div className="container-page max-w-6xl py-8">
      <div className="mb-6">
        <Link
          href="/listings"
          className="mb-2 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-brand transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Browse Listings
        </Link>
        <h1 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl flex items-center gap-2">
          <Heart className="h-6 w-6 fill-red-500 text-red-500" />
          My Wishlist ({items.length})
        </h1>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card py-20 text-center">
          <Heart className="h-12 w-12 text-muted-foreground opacity-40" />
          <h3 className="mt-3 text-lg font-bold text-foreground">
            Your wishlist is empty
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Save products you like and find them easily right here.
          </p>
          <Link
            href="/listings"
            className="mt-4 rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white hover:bg-brand-dark"
          >
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div
              key={item._id}
              className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm flex flex-col"
            >
              <div className="relative aspect-4/3 w-full bg-muted overflow-hidden">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                    <Package className="h-10 w-10 opacity-40" />
                  </div>
                )}
                {item.condition && (
                  <span className="absolute left-3 top-3 rounded-full bg-black/70 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
                    {item.condition}
                  </span>
                )}
              </div>

              <div className="p-4 flex flex-col flex-1 justify-between gap-3">
                <div>
                  <h3 className="font-bold text-foreground line-clamp-1">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-lg font-extrabold text-brand">
                    ৳ {Number(item.price || 0).toLocaleString("en-BD")}
                  </p>
                  {item.location && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="h-3 w-3" />
                      {item.location}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-border">
                  <Link
                    href={`/listings/${item.listingId}`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-brand py-2 text-xs font-bold text-white hover:bg-brand-dark transition"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View Item
                  </Link>
                  <button
                    disabled={removingId === item.listingId}
                    onClick={() => handleRemove(item)}
                    className="inline-flex items-center justify-center rounded-lg border border-border bg-background px-3 py-2 text-xs font-semibold text-destructive hover:bg-destructive/10 disabled:opacity-50 transition"
                    aria-label="Remove from wishlist"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}