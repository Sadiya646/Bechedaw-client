"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, FolderKanban, Loader2, Search } from "lucide-react";
import { mockCategories } from "@/lib/mock-data";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface Category {
  _id: string;
  name: string;
  slug?: string;
  icon?: string;
  image?: string;
  description?: string;
  listingCount?: number;
}

export default function AllCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>(mockCategories);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/api/categories`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setCategories(data);
        }
      })
      .catch(() => {
        // Keep mockCategories as fallback if server is offline
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (c) =>
        c.name?.toLowerCase().includes(q) ||
        c.description?.toLowerCase().includes(q)
    );
  }, [categories, search]);

  return (
    <div className="min-h-screen bg-muted/30 py-10">
      <div className="container-page space-y-8">
        {/* Top Bar */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link
              href="/"
              className="mb-3 inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-brand transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Home
            </Link>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground">
              All Categories
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Browse all {categories.length} categories on LoopMart
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search categories..."
              className="w-full rounded-xl border border-input bg-card pl-10 pr-4 py-2.5 text-sm shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 transition"
            />
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-brand" />
            <p className="text-sm text-muted-foreground">
              Loading categories...
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card py-20 text-center">
            <FolderKanban className="h-10 w-10 text-muted-foreground opacity-40" />
            <p className="mt-3 text-sm font-bold text-foreground">
              No categories found
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Try searching with a different keyword.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {filtered.map((cat) => (
              <Link
                key={cat._id}
                href={`/listings?category=${cat.slug || cat._id}`}
                className="group overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand/50 hover:shadow-md flex flex-col"
              >
                <div className="relative flex h-36 w-full items-center justify-center overflow-hidden bg-muted">
                  {cat.image ? (
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <span className="text-5xl">{cat.icon || "📦"}</span>
                  )}
                  <span className="absolute right-3 top-3 rounded-full bg-card/90 px-2.5 py-0.5 text-[10px] font-bold text-foreground shadow-sm backdrop-blur-sm">
                    {cat.listingCount ?? 0}+ items
                  </span>
                </div>

                <div className="p-4">
                  <div className="flex items-center gap-2">
                    <span className="text-base">{cat.icon || "📦"}</span>
                    <h2 className="truncate text-base font-bold text-foreground group-hover:text-brand transition">
                      {cat.name}
                    </h2>
                  </div>
                  {cat.description && (
                    <p className="mt-1.5 line-clamp-2 text-xs text-muted-foreground">
                      {cat.description}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}