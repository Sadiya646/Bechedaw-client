"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, MapPin, ShieldCheck, Star } from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { Listing } from "@/lib/types";

interface ListingCardProps {
  listing: Listing;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const conditionStyles: Record<Listing["condition"], string> = {
  new: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
  "like-new": "bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-300",
  used: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  refurbished: "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300",
};

export default function ListingCard({ listing }: ListingCardProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const [wishlisted, setWishlisted] = useState(false);
  const [toggling, setToggling] = useState(false);

  // Sync initial wishlist state from MongoDB
  useEffect(() => {
    if (!session?.user?.id || !listing._id) return;

    fetch(`${API_URL}/api/wishlist/${session.user.id}/${listing._id}`)
      .then((res) => res.json())
      .then((data: { saved?: boolean }) => setWishlisted(!!data.saved))
      .catch(() => {});
  }, [session?.user?.id, listing._id]);

  const toggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!session?.user?.id) {
      toast.error("Please login first to save items.");
      router.push("/login");
      return;
    }

    if (toggling) return;
    setToggling(true);

    try {
      const res = await fetch(`${API_URL}/api/wishlist/toggle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: session.user.id,
          listingId: listing._id,
          title: listing.title,
          price: listing.price,
          image: listing.images?.[0] || "",
          location: listing.location,
          condition: listing.condition,
        }),
      });

      if (!res.ok) throw new Error("Failed");

      const data: { saved: boolean; message: string } = await res.json();
      setWishlisted(data.saved);
      window.dispatchEvent(new Event("wishlist-updated"));
      toast.success(data.message);
    } catch {
      toast.error("Could not update wishlist.");
    } finally {
      setToggling(false);
    }
  };

  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm card-hover">
      {/* Image Section (fixed aspect ratio for equal card heights) */}
      <Link
        href={`/listings/${listing._id}`}
        className="relative aspect-[16/10] w-full overflow-hidden bg-muted"
      >
        <img
          src={listing.images?.[0] || "/placeholder-product.png"}
          alt={listing.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />

        {/* Featured Badge */}
        {listing.isFeatured && (
          <span className="absolute left-3 top-3 rounded-full bg-brand-amber px-2.5 py-0.5 text-[11px] font-bold text-white shadow">
            Featured
          </span>
        )}

        {/* Wishlist Button */}
        <button
          onClick={toggleWishlist}
          disabled={toggling}
          aria-label="Toggle wishlist"
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-sm backdrop-blur transition hover:scale-110 disabled:opacity-60"
        >
          <Heart
            className={`h-4 w-4 ${
              wishlisted ? "fill-red-500 text-red-500" : ""
            }`}
          />
        </button>
      </Link>

      {/* Content Section */}
      <div className="flex flex-1 flex-col p-4">
        {/* Category + Condition */}
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-muted-foreground">
            {listing.categoryName || "General"}
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ${
              conditionStyles[listing.condition] || conditionStyles.used
            }`}
          >
            {listing.condition}
          </span>
        </div>

        {/* Title */}
        <Link href={`/listings/${listing._id}`}>
          <h3 className="line-clamp-1 font-display text-base font-bold text-foreground transition group-hover:text-brand">
            {listing.title}
          </h3>
        </Link>

        {/* Short Description */}
        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
          {listing.description}
        </p>

        {/* Price */}
        <div className="mt-3 text-lg font-extrabold text-brand">
          ৳ {listing.price.toLocaleString("en-BD")}
        </div>

        {/* Location + Verified Seller */}
        <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
          <span className="flex items-center gap-1 truncate">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            {listing.location}
          </span>
          <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium shrink-0">
            <ShieldCheck className="h-3.5 w-3.5" />
            {listing.sellerRating ? (
              <span className="flex items-center gap-0.5">
                {listing.sellerRating}
                <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
              </span>
            ) : (
              "Verified"
            )}
          </span>
        </div>

        {/* Action Button pinned to bottom */}
        <div className="mt-auto pt-4">
          <Link
            href={`/listings/${listing._id}`}
            className="block w-full rounded-lg border border-brand/25 bg-accent py-2 text-center text-sm font-semibold text-accent-foreground transition hover:bg-brand hover:text-white"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}