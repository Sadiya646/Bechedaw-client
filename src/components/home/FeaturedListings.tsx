"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Flame, PackageOpen } from "lucide-react";
import { Listing } from "@/lib/types";
import ListingCard from "@/components/listings/ListingCard";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function FeaturedListings() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const res = await fetch(`${API_URL}/api/listings?limit=8`, {
          cache: "no-store",
        });

        if (!res.ok) {
          setListings([]);
          return;
        }

        const data: Listing[] | { items?: Listing[] } = await res.json();
        const items: Listing[] = Array.isArray(data) ? data : data.items || [];

        setListings(items.slice(0, 8));
      } catch {
        setListings([]);
      } finally {
        setLoading(false);
      }
    };

    fetchListings();
  }, []);

  return (
    <section className="container-page py-12">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            <Flame className="h-6 w-6 text-brand-amber" />
            Featured Listings
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Freshly listed, verified deals ready to buy now
          </p>
        </div>
        <Link
          href="/listings"
          className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline shrink-0"
        >
          See All Ads <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Loading Skeleton */}
      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="overflow-hidden rounded-xl border border-border bg-card p-4 animate-pulse"
            >
              <div className="aspect-[16/10] w-full rounded-lg bg-muted" />
              <div className="mt-4 h-3 w-20 rounded bg-muted" />
              <div className="mt-2 h-5 w-3/4 rounded bg-muted" />
              <div className="mt-2 h-3 w-full rounded bg-muted" />
              <div className="mt-4 h-6 w-24 rounded bg-muted" />
              <div className="mt-4 h-9 w-full rounded-lg bg-muted" />
            </div>
          ))}
        </div>
      ) : listings.length === 0 ? (
        /* Empty State */
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card py-16 text-center">
          <PackageOpen className="h-12 w-12 text-muted-foreground" />
          <h3 className="mt-3 text-lg font-bold text-foreground">
            No featured listings yet
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Check back soon or browse all available products.
          </p>
          <Link
            href="/listings"
            className="mt-4 rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white hover:bg-brand-dark"
          >
            Browse All Listings
          </Link>
        </div>
      ) : (
        /* Listings Grid */
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {listings.map((item) => (
            <ListingCard key={item._id} listing={item} />
          ))}
        </div>
      )}
    </section>
  );
}