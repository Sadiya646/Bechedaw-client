"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, SlidersHorizontal, X, PackageOpen, Loader2 } from "lucide-react";
import { mockCategories } from "@/lib/mock-data";
import { ListingCondition } from "@/lib/types";
import ListingCard from "@/components/listings/ListingCard";

const ITEMS_PER_PAGE = 6;
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface CategoryOption {
  _id: string;
  name: string;
  slug?: string;
}

function BrowseListingsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const urlCategory = searchParams.get("category") || "all";
  const urlSearch = searchParams.get("search") || "";

  const [allListings, setAllListings] = useState<any[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>(mockCategories);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState(urlSearch);
  const [category, setCategory] = useState(urlCategory);
  const [condition, setCondition] = useState<"all" | ListingCondition>("all");
  const [location, setLocation] = useState("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Sync local filter state when URL changes (e.g. clicking another category in Navbar)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCategory(urlCategory);
    setSearch(urlSearch);
    setCurrentPage(1);
  }, [urlCategory, urlSearch]);

  // Fetch live categories from backend
  useEffect(() => {
    fetch(`${API_URL}/api/categories`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setCategories(data);
        }
      })
      .catch(() => {
        // Keep mockCategories as fallback
      });
  }, []);

  // Fetch live listings from Express + MongoDB backend
  useEffect(() => {
    const fetchListings = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`${API_URL}/api/listings?limit=100`, {
          cache: "no-store",
        });
        if (!res.ok) throw new Error("Failed to load listings");
        const data = await res.json();
        setAllListings(Array.isArray(data) ? data : data.items || []);
      } catch {
        setError(
          "Could not load listings from server. Make sure backend is running."
        );
      } finally {
        setLoading(false);
      }
    };
    fetchListings();
  }, []);

  // Extract unique locations from live data
  const locations = useMemo(() => {
    const set = new Set(
      allListings.map((item) => item.location).filter(Boolean)
    );
    return Array.from(set);
  }, [allListings]);

  // Filter + Sort
  const filteredListings = useMemo(() => {
    let result = [...allListings];

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (item) =>
          item.title?.toLowerCase().includes(q) ||
          item.description?.toLowerCase().includes(q) ||
          item.location?.toLowerCase().includes(q)
      );
    }

    if (category !== "all") {
      const selectedCat = category.toLowerCase().trim();
      const matchedCatObj = categories.find(
        (c) =>
          c._id?.toLowerCase() === selectedCat ||
          c.slug?.toLowerCase() === selectedCat ||
          c.name?.toLowerCase() === selectedCat
      );

      result = result.filter((item) => {
        const itemCat = String(item.category || "").toLowerCase().trim();
        const itemCatId = String(item.categoryId || "").toLowerCase().trim();
        return (
          itemCat === selectedCat ||
          itemCatId === selectedCat ||
          (matchedCatObj &&
            (itemCat === matchedCatObj.name.toLowerCase().trim() ||
              itemCat === (matchedCatObj.slug || "").toLowerCase().trim() ||
              itemCat === matchedCatObj._id.toLowerCase().trim() ||
              itemCatId === matchedCatObj._id.toLowerCase().trim()))
        );
      });
    }

    if (condition !== "all") {
      result = result.filter(
        (item) => item.condition?.toLowerCase() === condition.toLowerCase()
      );
    }

    if (location !== "all") {
      result = result.filter((item) => item.location === location);
    }

    if (minPrice !== "") {
      result = result.filter((item) => Number(item.price) >= Number(minPrice));
    }

    if (maxPrice !== "") {
      result = result.filter((item) => Number(item.price) <= Number(maxPrice));
    }

    // Sorting
    if (sortBy === "price_asc") {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === "price_desc") {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortBy === "popular") {
      result.sort((a, b) => (b.views || 0) - (a.views || 0));
    } else {
      result.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }

    return result;
  }, [
    allListings,
    categories,
    search,
    category,
    condition,
    location,
    minPrice,
    maxPrice,
    sortBy,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredListings.length / ITEMS_PER_PAGE)
  );
  const paginatedListings = filteredListings.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const resetFilters = () => {
    setSearch("");
    setCategory("all");
    setCondition("all");
    setLocation("all");
    setMinPrice("");
    setMaxPrice("");
    setSortBy("newest");
    setCurrentPage(1);
    router.push("/listings");
  };

  return (
    <div className="container-page py-8">
      {/* Page Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Browse Listings
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Showing {filteredListings.length} verified pre-owned products
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Mobile Filter Toggle */}
          <button
            onClick={() => setMobileFilterOpen((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3.5 py-2 text-sm font-medium lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </button>

          {/* Sort Dropdown */}
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Sort listings"
            className="rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus:border-brand focus:outline-none"
          >
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="popular">Most Viewed</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
        {/* Filter Sidebar */}
        <aside
          className={`${
            mobileFilterOpen ? "block" : "hidden"
          } lg:block h-fit rounded-xl border border-border bg-card p-5 shadow-sm`}
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-foreground">
              Filters
            </h2>
            <button
              onClick={resetFilters}
              className="text-xs font-semibold text-brand hover:underline"
            >
              Reset All
            </button>
          </div>

          <div className="space-y-5">
            {/* Search */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Search
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Title or keyword..."
                  className="w-full rounded-lg border border-input bg-background py-2 pl-9 pr-3 text-sm focus:border-brand focus:outline-none"
                />
              </div>
            </div>

            {/* Category */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-brand focus:outline-none"
              >
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat.slug || cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Price Range */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Price Range (৳)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={0}
                  value={minPrice}
                  onChange={(e) => {
                    setMinPrice(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Min"
                  className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-brand focus:outline-none"
                />
                <span className="text-muted-foreground">-</span>
                <input
                  type="number"
                  min={0}
                  value={maxPrice}
                  onChange={(e) => {
                    setMaxPrice(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Max"
                  className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-brand focus:outline-none"
                />
              </div>
            </div>

            {/* Condition */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Condition
              </label>
              <select
                value={condition}
                onChange={(e) => {
                  setCondition(e.target.value as "all" | ListingCondition);
                  setCurrentPage(1);
                }}
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-brand focus:outline-none"
              >
                <option value="all">Any Condition</option>
                <option value="New">New</option>
                <option value="Used - Like New">Like New</option>
                <option value="Used - Good">Good</option>
                <option value="Used - Fair">Fair</option>
              </select>
            </div>

            {/* Location */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Location
              </label>
              <select
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-brand focus:outline-none"
              >
                <option value="all">All Locations</option>
                {locations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            {mobileFilterOpen && (
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-brand py-2 text-sm font-semibold text-white lg:hidden"
              >
                <X className="h-4 w-4" />
                Apply Filters
              </button>
            )}
          </div>
        </aside>

        {/* Results Grid */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card py-24 text-center">
              <Loader2 className="h-8 w-8 animate-spin text-brand" />
              <p className="mt-3 text-sm text-muted-foreground">
                Loading live listings...
              </p>
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center">
              <p className="text-sm font-semibold text-destructive">{error}</p>
            </div>
          ) : paginatedListings.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card py-20 text-center">
              <PackageOpen className="h-12 w-12 text-muted-foreground" />
              <h3 className="mt-3 text-lg font-bold text-foreground">
                No listings match your filters
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Try clearing a filter or posting a new ad.
              </p>
              <button
                onClick={resetFilters}
                className="mt-4 rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white hover:bg-brand-dark"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {paginatedListings.map((item) => (
                  <ListingCard key={item._id} listing={item} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((p) => p - 1)}
                    className="rounded-lg border border-border bg-card px-3.5 py-2 text-sm font-medium disabled:opacity-40 hover:border-brand transition"
                  >
                    Previous
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (page) => (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`h-9 w-9 rounded-lg text-sm font-semibold transition ${
                          currentPage === page
                            ? "bg-brand text-white"
                            : "border border-border bg-card text-foreground hover:border-brand"
                        }`}
                      >
                        {page}
                      </button>
                    )
                  )}

                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((p) => p + 1)}
                    className="rounded-lg border border-border bg-card px-3.5 py-2 text-sm font-medium disabled:opacity-40 hover:border-brand transition"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function BrowseListingsPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-brand" />
        </div>
      }
    >
      <BrowseListingsContent />
    </Suspense>
  );
}