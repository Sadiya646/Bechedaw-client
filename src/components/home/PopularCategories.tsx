"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { mockCategories } from "@/lib/mock-data";

export default function PopularCategories() {
  return (
    <section className="container-page py-12">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Browse by Categories
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Explore verified pre-owned goods across popular categories
          </p>
        </div>
        <Link
          href="/categories"
          className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline shrink-0"
        >
          View All <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {mockCategories.map((cat) => (
          <Link
            key={cat._id}
            href={`/listings?category=${cat._id}`}
            className="group flex flex-col items-center overflow-hidden rounded-xl border border-border bg-card p-3 text-center shadow-sm card-hover"
          >
            <div className="mb-3 h-20 w-full overflow-hidden rounded-lg bg-muted">
              <img
                src={cat.image}
                alt={cat.name}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <h3 className="text-sm font-bold text-foreground group-hover:text-brand">
              {cat.name}
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {cat.listingCount ?? 0}+ items
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}