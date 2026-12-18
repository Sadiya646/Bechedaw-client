"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import { toast } from "sonner";
import {
  ArrowLeft,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  Store,
  User as UserIcon,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function SellerProfilePage() {
  const { data: session, isPending } = useSession();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [shopName, setShopName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [bio, setBio] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const userRole =
    (session?.user as { role?: string } | undefined)?.role || "user";
  const isSeller = userRole === "seller" || userRole === "admin";

  useEffect(() => {
    if (!session?.user?.id || !isSeller) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (!isPending) setLoading(false);
      return;
    }

    const fetchProfile = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `${API_URL}/api/seller/profile/${session.user.id}`,
          { cache: "no-store" }
        );
        if (!res.ok) throw new Error("Failed");
        const data = await res.json();

        setName(data.name || session.user.name || "");
        setEmail(data.email || session.user.email || "");
        setShopName(data.shopName || "");
        setPhone(data.phone || "");
        setAddress(data.address || "");
        setBio(data.bio || "");
      } catch {
        setName(session.user.name || "");
        setEmail(session.user.email || "");
        toast.error("Could not load saved profile details.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [session?.user, isPending, isSeller]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session?.user?.id) return;

    if (!name.trim() || !shopName.trim()) {
      toast.error("Name and Shop Name are required.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(
        `${API_URL}/api/seller/profile/${session.user.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: name.trim(),
            shopName: shopName.trim(),
            phone: phone.trim(),
            address: address.trim(),
            bio: bio.trim(),
            userRole,
          }),
        }
      );

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error || "Failed to update profile.");
        return;
      }

      toast.success("Seller profile updated successfully!");
    } catch {
      toast.error("Network error. Make sure backend server is running.");
    } finally {
      setSaving(false);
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
          Please login to access Seller Profile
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

  if (!isSeller) {
    return (
      <div className="container-page flex min-h-[60vh] flex-col items-center justify-center text-center">
        <h1 className="font-display text-2xl font-bold text-foreground">
          Seller Access Only
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Only approved sellers can access Seller Profile Settings.
        </p>
        <Link
          href="/become-seller"
          className="mt-4 rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
        >
          Become a Seller
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 py-8 sm:py-10">
      <div className="container-page max-w-3xl">
        <Link
          href="/dashboard/seller"
          className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-brand transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Seller Dashboard
        </Link>

        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground">
              Seller Profile Settings
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage your shop identity, contact details, and pickup address.
            </p>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Verified Seller
          </span>
        </div>

        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-5"
        >
          {/* Full Name & Email */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-foreground">
                Full Name *
              </label>
              <div className="relative">
                <UserIcon className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-input bg-background pl-10 pr-4 py-3 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 transition"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-foreground">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="email"
                  value={email}
                  disabled
                  className="w-full cursor-not-allowed rounded-xl border border-input bg-muted/60 pl-10 pr-4 py-3 text-sm text-muted-foreground"
                />
              </div>
            </div>
          </div>

          {/* Shop Name & Phone */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-foreground">
                Shop / Store Name *
              </label>
              <div className="relative">
                <Store className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  required
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  placeholder="e.g. Dhaka Tech Hub"
                  className="w-full rounded-xl border border-input bg-background pl-10 pr-4 py-3 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 transition"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-foreground">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full rounded-xl border border-input bg-background pl-10 pr-4 py-3 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 transition"
                />
              </div>
            </div>
          </div>

          {/* Pickup Address */}
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-foreground">
              Business / Pickup Address
            </label>
            <div className="relative">
              <MapPin className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
              <textarea
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House, Road, Area, City"
                className="w-full rounded-xl border border-input bg-background pl-10 pr-4 py-2.5 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 transition"
              />
            </div>
          </div>

          {/* Short Bio */}
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-foreground">
              Shop Bio / About Your Store
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Write a short note about what you sell and your delivery policy..."
              className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 transition"
            />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3.5 text-sm font-bold text-white shadow-md hover:bg-brand-dark disabled:opacity-60 transition"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving Profile...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Changes
                </>
              )}
            </button>
            <Link
              href="/dashboard/seller"
              className="rounded-xl border border-border bg-background px-5 py-3.5 text-sm font-semibold text-foreground hover:bg-muted transition"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}