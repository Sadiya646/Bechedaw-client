"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient, useSession, signOut } from "@/lib/auth-client";
import {
  Search,
  Menu,
  X,
  Heart,
  ShoppingBag,
  ShieldCheck,
  CreditCard,
  LayoutDashboard,
  Package,
  Settings,
  LogOut,
  ChevronDown,
  PlusCircle,
  BarChart3,
  FolderKanban,
  MessageSquare,
  Store,
  Users,
} from "lucide-react";
import { mockCategories } from "@/lib/mock-data";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface NavCategory {
  _id: string;
  name: string;
  slug?: string;
  icon?: string;
  image?: string;
  listingCount?: number;
}

const navLinks = [
  { label: "HOME", href: "/" },
  { label: "BROWSE LISTINGS", href: "/listings" },
  { label: "CATEGORIES", href: "/categories" },
  { label: "ABOUT US", href: "/#about" },
  { label: "CONTACT", href: "/#contact" },
];

const getInitials = (name?: string) => {
  if (!name) return "U";
  return name
    .trim()
    .split(/\s+/)
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = useSession();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [catMenuOpen, setCatMenuOpen] = useState(false);

  const [categories, setCategories] = useState<NavCategory[]>(mockCategories);
  const [profileImage, setProfileImage] = useState("");
  const [profileName, setProfileName] = useState("");
  const [wishlistCount, setWishlistCount] = useState(0);
  const [orderCount, setOrderCount] = useState(0);

  const user = session?.user as
    | {
        id: string;
        name: string;
        email: string;
        image?: string | null;
        role?: string;
        sellerStatus?: string;
      }
    | undefined;

  const userRole = user?.role || "user";
  const isAdmin = userRole === "admin";
  const isSeller = userRole === "seller";
  const isBuyer = userRole === "user";

  // Fetch live categories from MongoDB backend
  useEffect(() => {
    fetch(`${API_URL}/api/categories`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setCategories(data);
        }
      })
      .catch(() => {
        // Keep mockCategories as fallback if server is temporarily offline
      });
  }, []);

  // Fetch latest saved profile image & name from MongoDB
  useEffect(() => {
    if (!user?.id) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setProfileImage("");
      setProfileName("");
      return;
    }

    setProfileImage(user.image || "");
    setProfileName(user.name || "");

    fetch(`${API_URL}/api/user/profile/${user.id}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.image) setProfileImage(data.image);
        if (data?.name) setProfileName(data.name);
      })
      .catch(() => {});
  }, [user?.id, user?.image, user?.name]);

  // Fetch live Wishlist & Active Orders count for Buyer & Seller (with instant event sync)
  useEffect(() => {
    if (!user?.id || isAdmin) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setWishlistCount(0);
      setOrderCount(0);
      return;
    }

    const fetchCounts = async () => {
      try {
        const { data: tokenData } = await authClient.token();
        const token = tokenData?.token;

        const headers: HeadersInit = {
          "x-user-id": user.id,
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        };

        const [wRes, oRes] = await Promise.all([
          fetch(`${API_URL}/api/wishlist/${user.id}`, {
            cache: "no-store",
            credentials: "include",
            headers,
          }),
          fetch(`${API_URL}/api/orders/buyer/${user.id}`, {
            cache: "no-store",
            credentials: "include",
            headers,
          }),
        ]);

        if (wRes.ok) {
          const wData = await wRes.json();
          setWishlistCount(Array.isArray(wData) ? wData.length : 0);
        } else {
          console.log("Wishlist count API error:", wRes.status);
        }

        if (oRes.ok) {
          const oData = await oRes.json();
          const oList = Array.isArray(oData) ? oData : oData?.orders || [];
          const activeCount = oList.filter(
            (o: { status?: string }) =>
              o.status !== "delivered" && o.status !== "cancelled"
          ).length;
          setOrderCount(activeCount);
        } else {
          console.log("Orders count API error:", oRes.status);
        }
      } catch (err) {
        console.log("Count fetch failed:", err);
      }
    };

    fetchCounts();

    const handleWishlistUpdate = () => {
      fetchCounts();
    };
    window.addEventListener("wishlist-updated", handleWishlistUpdate);
    return () => {
      window.removeEventListener("wishlist-updated", handleWishlistUpdate);
    };
  }, [user?.id, isAdmin, pathname]);

  const handleLogout = async () => {
    await signOut();
    setAccountOpen(false);
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("search", searchQuery.trim());
    if (selectedCategory !== "all") params.set("category", selectedCategory);
    router.push(`/listings${params.toString() ? `?${params.toString()}` : ""}`);
    setMobileOpen(false);
  };

  const getDashboardHref = (role: string) => {
    if (role === "admin") return "/dashboard/admin";
    if (role === "seller") return "/dashboard/seller";
    return "/dashboard/user";
  };

  const displayName = profileName || user?.name || "Profile";
  const displayImage = profileImage || user?.image || "";

  return (
    <header className="sticky top-0 z-50 w-full shadow-[0_8px_30px_rgba(6,78,59,0.08)]">
      {/* MAIN BAR (z-40 so dropdown stays above bottom nav) */}
      <div className="relative z-40 border-b border-emerald-950/10 bg-white/95 dark:bg-[#07150f]/95 backdrop-blur-md">
        <div className="container-page flex h-16 sm:h-[74px] items-center justify-between gap-4">
          {/* LoopMart Clean Geometric Logo */}
          <Link href="/" className="group flex items-center gap-2.5 shrink-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#064e3b] via-[#047857] to-[#059669] shadow-md shadow-emerald-950/20 transition-transform duration-300 group-hover:scale-105">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 32 32"
                fill="none"
                className="h-6 w-6"
              >
                {/* Top Loop Arrow */}
                <path
                  d="M8 14C8 9.58 11.58 6 16 6C19.2 6 21.96 7.88 23.24 10.6"
                  stroke="#ccff00"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                <path
                  d="M23.8 7.5L23.5 11.2L19.8 10.6"
                  stroke="#ccff00"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Bottom Loop Arrow */}
                <path
                  d="M24 18C24 22.42 20.42 26 16 26C12.8 26 10.04 24.12 8.76 21.4"
                  stroke="#ffffff"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                <path
                  d="M8.2 24.5L8.5 20.8L12.2 21.4"
                  stroke="#ffffff"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Center L Mark */}
                <path
                  d="M14 11.5V19.5H19.5"
                  stroke="#ffffff"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <div className="flex flex-col leading-none">
              <span className="font-display text-[22px] font-extrabold tracking-tight text-slate-900 dark:text-white">
                Loop<span className="text-emerald-600">Mart</span>
              </span>
              <span className="mt-0.5 text-[9px] font-bold uppercase tracking-widest text-emerald-700/80 dark:text-emerald-300/80">
                Buy Smart, Sell Safe
              </span>
            </div>
          </Link>

          {/* Center Search Bar + Live Category Select */}
          <form
            onSubmit={handleSearch}
            className="hidden md:flex flex-1 max-w-2xl items-center overflow-hidden rounded-full border border-emerald-900/15 bg-emerald-50/40 dark:bg-white/5 pl-2 shadow-inner focus-within:border-emerald-500 focus-within:bg-white dark:focus-within:bg-[#0b1f17] focus-within:ring-4 focus-within:ring-emerald-500/15 transition"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for phones, laptops, furniture and more..."
              className="flex-1 bg-transparent px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
            <div className="h-5 w-px bg-emerald-900/15 dark:bg-white/15" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="Select Category"
              className="bg-transparent px-3.5 py-2.5 text-xs font-semibold text-foreground focus:outline-none cursor-pointer"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat.slug || cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
            <button
              type="submit"
              aria-label="Search"
              className="m-1 flex h-9 w-11 items-center justify-center rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-sm hover:from-emerald-500 hover:to-teal-500 transition shrink-0 cursor-pointer"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>

          {/* Right Icon Actions */}
          <div className="hidden md:flex items-center gap-4 shrink-0">
            {isPending ? (
              <div className="h-9 w-28 animate-pulse rounded-full bg-muted" />
            ) : !user ? (
              <div className="flex items-center gap-2.5">
                <Link
                  href="/login"
                  className="rounded-full border border-emerald-900/15 px-4 py-2 text-xs font-bold text-foreground hover:border-emerald-500 hover:text-emerald-700 transition"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="rounded-full bg-gradient-to-r from-[#072b1d] to-emerald-700 px-5 py-2 text-xs font-bold text-[#ccff00] shadow-md shadow-emerald-900/20 hover:brightness-110 transition"
                >
                  Register
                </Link>
              </div>
            ) : (
              <>
                {/* Profile Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setAccountOpen((prev) => !prev)}
                    className="flex items-center gap-2 rounded-full border border-emerald-600/25 bg-emerald-50/60 dark:bg-emerald-950/40 pl-1 pr-3 py-1 shadow-sm hover:border-emerald-500 hover:bg-emerald-50 transition cursor-pointer"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-emerald-600 to-teal-700 text-xs font-extrabold text-white ring-2 ring-white shadow-sm">
                      {displayImage ? (
                        <img
                          src={displayImage}
                          alt={displayName}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        getInitials(displayName)
                      )}
                    </div>
                    <span className="max-w-[100px] truncate text-xs font-bold text-foreground">
                      {displayName}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 text-emerald-700" />
                  </button>

                  {accountOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-[90]"
                        onClick={() => setAccountOpen(false)}
                      />
                      <div className="absolute right-0 mt-3 w-64 z-[100] overflow-hidden rounded-2xl border border-emerald-900/15 bg-card shadow-2xl ring-1 ring-black/5">
                        <div className="bg-gradient-to-br from-[#061810] via-[#0c3121] to-emerald-800 px-4 py-4 text-white">
                          <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-emerald-500 text-sm font-extrabold text-white shadow-md ring-2 ring-[#ccff00]/70">
                              {displayImage ? (
                                <img
                                  src={displayImage}
                                  alt={displayName}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                getInitials(displayName)
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-display text-sm font-extrabold text-white">
                                {displayName}
                              </p>
                              <div className="mt-1 flex items-center gap-1.5">
                                <span className="inline-flex items-center rounded-full bg-[#ccff00]/20 border border-[#ccff00]/40 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#ccff00]">
                                  {userRole} Account
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Menu Links */}
                        <div className="p-2 space-y-0.5">
                          <Link
                            href={getDashboardHref(userRole)}
                            onClick={() => setAccountOpen(false)}
                            className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-foreground hover:bg-emerald-50 hover:text-emerald-700 transition"
                          >
                            <LayoutDashboard className="h-4 w-4 text-emerald-600" />
                            {isAdmin
                              ? "Admin Dashboard"
                              : isSeller
                              ? "Seller Dashboard"
                              : "Dashboard"}
                          </Link>

                          {isAdmin && (
                            <>
                              <Link
                                href="/dashboard/admin/sellers"
                                onClick={() => setAccountOpen(false)}
                                className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-foreground hover:bg-emerald-50 hover:text-emerald-700 transition"
                              >
                                <Store className="h-4 w-4 text-emerald-600" />
                                Manage Sellers
                              </Link>
                              <Link
                                href="/dashboard/admin/users"
                                onClick={() => setAccountOpen(false)}
                                className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-foreground hover:bg-emerald-50 hover:text-emerald-700 transition"
                              >
                                <Users className="h-4 w-4 text-emerald-600" />
                                Manage Users
                              </Link>
                              <Link
                                href="/dashboard/admin/analytics"
                                onClick={() => setAccountOpen(false)}
                                className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-foreground hover:bg-emerald-50 hover:text-emerald-700 transition"
                              >
                                <BarChart3 className="h-4 w-4 text-emerald-600" />
                                Analytics & Charts
                              </Link>
                              <Link
                                href="/dashboard/admin/transactions"
                                onClick={() => setAccountOpen(false)}
                                className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-foreground hover:bg-emerald-50 hover:text-emerald-700 transition"
                              >
                                <CreditCard className="h-4 w-4 text-emerald-600" />
                                Transactions
                              </Link>
                              <Link
                                href="/dashboard/admin/listings"
                                onClick={() => setAccountOpen(false)}
                                className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-foreground hover:bg-emerald-50 hover:text-emerald-700 transition"
                              >
                                <Package className="h-4 w-4 text-emerald-600" />
                                Manage Listings
                              </Link>
                              <Link
                                href="/dashboard/admin/categories"
                                onClick={() => setAccountOpen(false)}
                                className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-foreground hover:bg-emerald-50 hover:text-emerald-700 transition"
                              >
                                <FolderKanban className="h-4 w-4 text-emerald-600" />
                                Manage Categories
                              </Link>
                              <Link
                                href="/dashboard/admin/orders"
                                onClick={() => setAccountOpen(false)}
                                className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-foreground hover:bg-emerald-50 hover:text-emerald-700 transition"
                              >
                                <ShoppingBag className="h-4 w-4 text-emerald-600" />
                                Manage Orders
                              </Link>
                              <Link
                                href="/dashboard/admin/reviews"
                                onClick={() => setAccountOpen(false)}
                                className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-foreground hover:bg-emerald-50 hover:text-emerald-700 transition"
                              >
                                <MessageSquare className="h-4 w-4 text-emerald-600" />
                                Manage Reviews
                              </Link>
                            </>
                          )}

                          {isSeller && (
                            <>
                              <Link
                                href="/dashboard/seller/listings/create"
                                onClick={() => setAccountOpen(false)}
                                className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-foreground hover:bg-emerald-50 hover:text-emerald-700 transition"
                              >
                                <PlusCircle className="h-4 w-4 text-emerald-600" />
                                Post New Ad
                              </Link>
                              <Link
                                href="/dashboard/seller/listings"
                                onClick={() => setAccountOpen(false)}
                                className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-foreground hover:bg-emerald-50 hover:text-emerald-700 transition"
                              >
                                <Package className="h-4 w-4 text-emerald-600" />
                                My Listings
                              </Link>
                              <Link
                                href="/dashboard/seller/sales"
                                onClick={() => setAccountOpen(false)}
                                className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-foreground hover:bg-emerald-50 hover:text-emerald-700 transition"
                              >
                                <ShoppingBag className="h-4 w-4 text-emerald-600" />
                                My Sales
                              </Link>
                            </>
                          )}

                          {!isAdmin && (
                            <>
                              <Link
                                href="/dashboard/orders"
                                onClick={() => setAccountOpen(false)}
                                className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-foreground hover:bg-emerald-50 hover:text-emerald-700 transition"
                              >
                                <span className="flex items-center gap-3">
                                  <ShoppingBag className="h-4 w-4 text-emerald-600" />
                                  My Orders
                                </span>
                                {orderCount > 0 && (
                                  <span className="rounded-full bg-emerald-600/10 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                                    {orderCount}
                                  </span>
                                )}
                              </Link>
                              <Link
                                href="/dashboard/user/reviews"
                                onClick={() => setAccountOpen(false)}
                                className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-foreground hover:bg-emerald-50 hover:text-emerald-700 transition"
                              >
                                <MessageSquare className="h-4 w-4 text-emerald-600" />
                                My Reviews
                              </Link>
                              <Link
                                href="/wishlist"
                                onClick={() => setAccountOpen(false)}
                                className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-foreground hover:bg-emerald-50 hover:text-emerald-700 transition"
                              >
                                <span className="flex items-center gap-3">
                                  <Heart className="h-4 w-4 text-emerald-600" />
                                  Wishlist
                                </span>
                                {wishlistCount > 0 && (
                                  <span className="rounded-full bg-rose-500/10 px-2 py-0.5 text-[10px] font-bold text-rose-600">
                                    {wishlistCount}
                                  </span>
                                )}
                              </Link>
                            </>
                          )}

                          <Link
                            href={
                              isAdmin
                                ? "/dashboard/admin/profile"
                                : isSeller
                                ? "/dashboard/seller/profile"
                                : "/dashboard/orders/profile"
                            }
                            onClick={() => setAccountOpen(false)}
                            className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-foreground hover:bg-emerald-50 hover:text-emerald-700 transition"
                          >
                            <Settings className="h-4 w-4 text-emerald-600" />
                            Profile Settings
                          </Link>
                        </div>

                        <div className="border-t border-border bg-muted/30 p-2">
                          <button
                            onClick={handleLogout}
                            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                          >
                            <LogOut className="h-4 w-4" />
                            Logout
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {!isAdmin && (
                  <>
                    <Link
                      href="/wishlist"
                      className="relative flex flex-col items-center gap-0.5 text-slate-600 hover:text-emerald-600 transition"
                    >
                      <div className="relative">
                        <Heart className="h-5 w-5" />
                        {wishlistCount > 0 && (
                          <span className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-extrabold text-white shadow-sm ring-2 ring-white">
                            {wishlistCount > 99 ? "99+" : wishlistCount}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-bold">Wishlist</span>
                    </Link>

                    <Link
                      href="/dashboard/orders"
                      className="relative flex flex-col items-center gap-0.5 text-slate-600 hover:text-emerald-600 transition"
                    >
                      <div className="relative">
                        <ShoppingBag className="h-5 w-5" />
                        {orderCount > 0 && (
                          <span className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-emerald-600 px-1 text-[10px] font-extrabold text-white shadow-sm ring-2 ring-white">
                            {orderCount > 99 ? "99+" : orderCount}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-bold">Orders</span>
                    </Link>
                  </>
                )}

                {isAdmin ? (
                  <Link
                    href="/dashboard/admin"
                    className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#072b1d] to-emerald-700 px-4 py-2 text-xs font-bold text-[#ccff00] shadow-md shadow-emerald-900/20 hover:brightness-110 transition"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Admin Panel
                  </Link>
                ) : isSeller ? (
                  <Link
                    href="/dashboard/seller/listings/create"
                    className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#072b1d] to-emerald-700 px-4 py-2 text-xs font-bold text-[#ccff00] shadow-md shadow-emerald-900/20 hover:brightness-110 transition"
                  >
                    <PlusCircle className="h-4 w-4" />
                    Post Ad
                  </Link>
                ) : (
                  <Link
                    href="/become-seller"
                    className="flex items-center gap-1.5 rounded-full border border-emerald-600 px-4 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-600 hover:text-white transition"
                  >
                    Become a Seller
                  </Link>
                )}
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center rounded-full p-2 text-foreground hover:bg-emerald-50"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* BOTTOM NAVIGATION BAR (z-10 so it stays below profile dropdown) */}
      <div className="relative z-10 hidden md:block border-b border-emerald-950/10 bg-white dark:bg-[#091c14]">
        <div className="container-page relative flex h-12 items-center">
          <div className="relative z-10 shrink-0">
            <button
              onClick={() => setCatMenuOpen((prev) => !prev)}
              className="flex items-center gap-2 rounded-full bg-emerald-600/10 px-4 py-1.5 text-xs font-extrabold uppercase tracking-wide text-emerald-800 dark:text-emerald-200 hover:bg-emerald-600 hover:text-white transition cursor-pointer"
            >
              <Menu className="h-3.5 w-3.5" />
              ALL CATEGORIES
              <ChevronDown className="h-3.5 w-3.5" />
            </button>

            {catMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setCatMenuOpen(false)}
                />
                <div className="absolute left-0 mt-3 w-60 z-20 rounded-2xl border border-emerald-900/15 bg-card p-2 shadow-xl">
                  {categories.map((cat) => (
                    <Link
                      key={cat._id}
                      href={`/listings?category=${cat.slug || cat._id}`}
                      onClick={() => setCatMenuOpen(false)}
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-foreground hover:bg-emerald-50 hover:text-emerald-700 transition"
                    >
                      <span className="flex items-center gap-2 truncate">
                        {cat.icon && <span>{cat.icon}</span>}
                        <span className="truncate">{cat.name}</span>
                      </span>
                      <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                        {cat.listingCount ?? 0}
                      </span>
                    </Link>
                  ))}
                </div>
              </>
            )}
          </div>

          <nav className="absolute left-1/2 -translate-x-1/2 flex items-center gap-8">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`group relative flex h-12 items-center text-xs font-extrabold tracking-wider transition ${
                    isActive
                      ? "text-emerald-700"
                      : "text-slate-700 dark:text-slate-200 hover:text-emerald-600"
                  }`}
                >
                  {link.label}
                  <span
                    className={`absolute bottom-0 left-0 right-0 h-[3px] rounded-full bg-gradient-to-r from-emerald-600 to-[#84cc16] transition-transform duration-300 ${
                      isActive
                        ? "scale-x-100"
                        : "scale-x-0 group-hover:scale-x-100"
                    }`}
                  />
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* MOBILE DRAWER */}
      {mobileOpen && (
        <div className="md:hidden border-b border-border bg-card px-4 py-4 space-y-4 shadow-lg">
          <form
            onSubmit={handleSearch}
            className="flex overflow-hidden rounded-full border border-emerald-900/15 bg-emerald-50/40"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="flex-1 bg-transparent px-4 py-2 text-sm focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Search"
              className="bg-emerald-600 px-4 text-white"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>

          <nav className="flex flex-col space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-xl px-3.5 py-2.5 text-xs font-extrabold tracking-wide transition ${
                  pathname === link.href
                    ? "bg-emerald-600/10 text-emerald-700"
                    : "text-foreground hover:bg-muted"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="border-t border-border pt-3">
            {user ? (
              <div className="flex flex-col space-y-1">
                <div className="flex items-center gap-2.5 px-3 py-2 mb-1 rounded-xl bg-emerald-50/70">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-emerald-600 text-xs font-extrabold text-white">
                    {displayImage ? (
                      <img
                        src={displayImage}
                        alt={displayName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      getInitials(displayName)
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-foreground truncate">
                      {displayName}
                    </p>
                    <p className="text-[11px] font-semibold text-emerald-700 capitalize">
                      {userRole} Account
                    </p>
                  </div>
                </div>

                <Link
                  href={getDashboardHref(userRole)}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2 text-sm font-medium hover:bg-emerald-50"
                >
                  {isAdmin
                    ? "Admin Dashboard"
                    : isSeller
                    ? "Seller Dashboard"
                    : `Dashboard (${userRole})`}
                </Link>

                {isAdmin && (
                  <>
                    <Link
                      href="/dashboard/admin/sellers"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-xl px-3 py-2 text-sm font-medium hover:bg-emerald-50"
                    >
                      Manage Sellers
                    </Link>
                    <Link
                      href="/dashboard/admin/users"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-xl px-3 py-2 text-sm font-medium hover:bg-emerald-50"
                    >
                      Manage Users
                    </Link>
                    <Link
                      href="/dashboard/admin/analytics"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-xl px-3 py-2 text-sm font-medium hover:bg-emerald-50"
                    >
                      Analytics & Charts
                    </Link>
                    <Link
                      href="/dashboard/admin/transactions"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-xl px-3 py-2 text-sm font-medium hover:bg-emerald-50"
                    >
                      Transactions
                    </Link>
                    <Link
                      href="/dashboard/admin/listings"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-xl px-3 py-2 text-sm font-medium hover:bg-emerald-50"
                    >
                      Manage Listings
                    </Link>
                    <Link
                      href="/dashboard/admin/categories"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-xl px-3 py-2 text-sm font-medium hover:bg-emerald-50"
                    >
                      Manage Categories
                    </Link>
                    <Link
                      href="/dashboard/admin/orders"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-xl px-3 py-2 text-sm font-medium hover:bg-emerald-50"
                    >
                      Manage Orders
                    </Link>
                    <Link
                      href="/dashboard/admin/reviews"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-xl px-3 py-2 text-sm font-medium hover:bg-emerald-50"
                    >
                      Manage Reviews
                    </Link>
                  </>
                )}

                {isSeller && (
                  <>
                    <Link
                      href="/dashboard/seller/listings/create"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-xl px-3 py-2 text-sm font-semibold text-emerald-700 hover:bg-emerald-50"
                    >
                      Post New Ad
                    </Link>
                    <Link
                      href="/dashboard/seller/listings"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-xl px-3 py-2 text-sm font-medium hover:bg-emerald-50"
                    >
                      My Listings
                    </Link>
                    <Link
                      href="/dashboard/seller/sales"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-xl px-3 py-2 text-sm font-medium hover:bg-emerald-50"
                    >
                      My Sales
                    </Link>
                  </>
                )}

                {isBuyer && (
                  <Link
                    href="/become-seller"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-3 py-2 text-sm font-semibold text-emerald-700 hover:bg-emerald-50"
                  >
                    Become a Seller
                  </Link>
                )}

                {!isAdmin && (
                  <>
                    <Link
                      href="/wishlist"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium hover:bg-emerald-50"
                    >
                      <span>Wishlist</span>
                      {wishlistCount > 0 && (
                        <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white">
                          {wishlistCount}
                        </span>
                      )}
                    </Link>
                    <Link
                      href="/dashboard/orders"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium hover:bg-emerald-50"
                    >
                      <span>My Orders</span>
                      {orderCount > 0 && (
                        <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                          {orderCount}
                        </span>
                      )}
                    </Link>
                    <Link
                      href="/dashboard/user/reviews"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-xl px-3 py-2 text-sm font-medium hover:bg-emerald-50"
                    >
                      My Reviews
                    </Link>
                  </>
                )}

                <button
                  onClick={handleLogout}
                  className="rounded-xl px-3 py-2 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-full border border-emerald-900/15 py-2 text-center text-sm font-semibold"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-full bg-gradient-to-r from-[#072b1d] to-emerald-700 py-2 text-center text-sm font-bold text-[#ccff00]"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}