"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import { toast } from "sonner";
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  Sparkles,
  Store,
  Upload,
  User,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface SellerProfile {
  name: string;
  email: string;
  shopName: string;
  phone: string;
  address: string;
  bio: string;
  image: string;
}

const getInitials = (name?: string) => {
  if (!name) return "S";
  return name
    .trim()
    .split(/\s+/)
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

export default function SellerProfilePage() {
  const { data: session, isPending } = useSession();
  const user = session?.user as
    | {
        id: string;
        name?: string;
        email?: string;
        image?: string | null;
        role?: string;
        sellerStatus?: string;
      }
    | undefined;

  const userId = user?.id;

  const [form, setForm] = useState<SellerProfile>({
    name: "",
    email: "",
    shopName: "",
    phone: "",
    address: "",
    bio: "",
    image: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    if (!userId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (!isPending) setLoading(false);
      return;
    }

    const loadProfile = async () => {
      try {
        const [sellerRes, userRes] = await Promise.all([
          fetch(`${API_URL}/api/seller/profile/${userId}`, {
            cache: "no-store",
          }),
          fetch(`${API_URL}/api/user/profile/${userId}`, {
            cache: "no-store",
          }),
        ]);

        const sellerData = sellerRes.ok ? await sellerRes.json() : {};
        const userData = userRes.ok ? await userRes.json() : {};

        setForm({
          name: sellerData.name || userData.name || user?.name || "",
          email: sellerData.email || userData.email || user?.email || "",
          shopName: sellerData.shopName || "",
          phone: sellerData.phone || userData.phone || "",
          address: sellerData.address || userData.address || "",
          bio: sellerData.bio || "",
          image: userData.image || user?.image || "",
        });
      } catch {
        toast.error("Could not load seller profile.");
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [userId, isPending, user?.name, user?.email, user?.image]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.");
      return;
    }

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
    if (!apiKey) {
      toast.error("ImgBB API key is missing in .env.local");
      return;
    }

    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
        method: "POST",
        body: formData,
      });

      const data = (await res.json()) as {
        success?: boolean;
        data?: { url?: string };
      };

      if (!res.ok || !data?.data?.url) {
        throw new Error("Image upload failed");
      }

      setForm((prev) => ({ ...prev, image: data.data!.url! }));
      toast.success("Image uploaded! Click Save Changes to update.");
    } catch {
      toast.error("Failed to upload image. Try again.");
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;

    setSaving(true);
    try {
      const [sellerRes, userRes] = await Promise.all([
        fetch(`${API_URL}/api/seller/profile/${userId}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            "x-user-id": userId,
          },
          credentials: "include",
          body: JSON.stringify({
            name: form.name,
            shopName: form.shopName,
            phone: form.phone,
            address: form.address,
            bio: form.bio,
            userRole: user?.role || "seller",
          }),
        }),
        fetch(`${API_URL}/api/user/profile/${userId}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            "x-user-id": userId,
          },
          credentials: "include",
          body: JSON.stringify({
            name: form.name,
            phone: form.phone,
            address: form.address,
            image: form.image,
          }),
        }),
      ]);

      if (!sellerRes.ok || !userRes.ok) {
        const err = (await sellerRes.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(err.error || "Failed to update profile");
      }

      toast.success("Seller profile updated successfully!");
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Could not save profile changes.";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  if (isPending || loading) {
    return (
      <div className="container-page flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        <p className="text-sm font-medium text-muted-foreground">
          Loading profile settings...
        </p>
      </div>
    );
  }

  return (
    <div className="container-page max-w-5xl py-8 space-y-6">
      {/* Fancy Hero Header */}
      <div className="relative overflow-hidden rounded-3xl border border-emerald-500/20 bg-gradient-to-br from-slate-900 via-emerald-950 to-teal-900 p-6 sm:p-8 text-white shadow-lg">
        <div className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-emerald-400/15 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-10 left-1/3 h-40 w-40 rounded-full bg-amber-400/10 blur-2xl" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-emerald-500 text-2xl font-extrabold text-white shadow-md ring-4 ring-white/15">
              {form.image ? (
                <img
                  src={form.image}
                  alt={form.name || "Seller"}
                  className="h-full w-full object-cover"
                />
              ) : (
                getInitials(form.name)
              )}
            </div>

            <div>
              <Link
                href="/dashboard/seller"
                className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-200 hover:text-white transition"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Seller Dashboard
              </Link>
              <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl flex items-center gap-2">
                {form.shopName || form.name || "Seller Profile"}
                <Sparkles className="h-5 w-5 text-amber-300" />
              </h1>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-100">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {user?.sellerStatus === "approved"
                    ? "Verified Seller"
                    : "Seller Account"}
                </span>
                {form.email && (
                  <span className="text-xs text-emerald-100/80 flex items-center gap-1">
                    <Mail className="h-3 w-3" />
                    {form.email}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Layout */}
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-6 lg:grid-cols-3"
      >
        {/* Left Preview Card */}
        <div className="space-y-4">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-sm space-y-4">
            <h2 className="font-display text-base font-extrabold text-foreground">
              Storefront Preview
            </h2>

            <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-muted/30 p-5 text-center">
              <label
                title="Click to upload profile photo"
                className="group relative flex h-24 w-24 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-emerald-600 text-2xl font-extrabold text-white shadow-sm ring-4 ring-emerald-500/15"
              >
                {form.image ? (
                  <img
                    src={form.image}
                    alt={form.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  getInitials(form.name)
                )}

                {/* Hover Camera Overlay */}
                <div
                  className={`absolute inset-0 flex flex-col items-center justify-center bg-black/50 text-white transition-opacity ${
                    uploadingImage
                      ? "opacity-100"
                      : "opacity-0 group-hover:opacity-100"
                  }`}
                >
                  {uploadingImage ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <>
                      <Camera className="h-5 w-5" />
                      <span className="mt-0.5 text-[10px] font-bold">
                        Change
                      </span>
                    </>
                  )}
                </div>

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploadingImage}
                  className="hidden"
                />
              </label>

              <p className="mt-2 text-[11px] text-muted-foreground">
                Click avatar to upload photo
              </p>

              <h3 className="mt-2 font-display text-lg font-bold text-foreground">
                {form.shopName || "Your Shop Name"}
              </h3>
              <p className="text-xs font-medium text-muted-foreground">
                Owner: {form.name || "Seller"}
              </p>

              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                {form.bio ||
                  "Add a short business bio so buyers know what you sell and trust your store."}
              </p>

              <div className="mt-4 w-full space-y-1.5 border-t border-border pt-3 text-left text-xs text-muted-foreground">
                <p className="flex items-center gap-2 truncate">
                  <Phone className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  {form.phone || "No phone added"}
                </p>
                <p className="flex items-center gap-2 truncate">
                  <MapPin className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  {form.address || "No address added"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-emerald-500/10 p-3 text-xs font-medium text-emerald-800 dark:text-emerald-200">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              Changes reflect immediately on your navbar and store profile.
            </div>
          </div>
        </div>

        {/* Right Edit Form */}
        <div className="lg:col-span-2 rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-6">
          <div>
            <h2 className="font-display text-lg font-extrabold text-foreground">
              Profile & Business Details
            </h2>
            <p className="text-xs text-muted-foreground">
              Keep your contact and shop details up to date for smooth buyer deliveries.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Full Name */}
            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                <User className="h-3.5 w-3.5 text-emerald-600" />
                Full Name
              </label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                placeholder="Enter your full name"
                className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/15 transition"
              />
            </div>

            {/* Shop Name */}
            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                <Store className="h-3.5 w-3.5 text-emerald-600" />
                Business / Shop Name
              </label>
              <input
                type="text"
                name="shopName"
                value={form.shopName}
                onChange={handleChange}
                required
                placeholder="e.g. Dhaka Gadget Hub"
                className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/15 transition"
              />
            </div>

            {/* Phone */}
            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                <Phone className="h-3.5 w-3.5 text-emerald-600" />
                Phone Number
              </label>
              <input
                type="text"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                required
                placeholder="01XXXXXXXXX"
                className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/15 transition"
              />
            </div>

            {/* Email (Read-only) */}
            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                <Mail className="h-3.5 w-3.5 text-emerald-600" />
                Email Address
              </label>
              <input
                type="email"
                value={form.email}
                disabled
                className="w-full rounded-xl border border-border bg-muted px-3.5 py-2.5 text-sm text-muted-foreground cursor-not-allowed"
              />
            </div>
          </div>

          {/* Profile Image Upload + URL */}
          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-bold text-foreground">
              <Camera className="h-3.5 w-3.5 text-emerald-600" />
              Profile Image
            </label>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <label className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-bold text-emerald-700 hover:bg-emerald-600 hover:text-white transition">
                {uploadingImage ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4" />
                    Upload Photo
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploadingImage}
                  className="hidden"
                />
              </label>

              <input
                type="url"
                name="image"
                value={form.image}
                onChange={handleChange}
                placeholder="Or paste image URL (https://i.ibb.co/...)"
                className="flex-1 rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/15 transition"
              />
            </div>
          </div>

          {/* Address */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-bold text-foreground">
              <MapPin className="h-3.5 w-3.5 text-emerald-600" />
              Pickup / Business Address
            </label>
            <input
              type="text"
              name="address"
              value={form.address}
              onChange={handleChange}
              required
              placeholder="e.g. Mirpur 10, Dhaka"
              className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/15 transition"
            />
          </div>

          {/* Bio */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-foreground">
              Business Description / Bio
            </label>
            <textarea
              name="bio"
              rows={4}
              value={form.bio}
              onChange={handleChange}
              placeholder="Tell buyers about your products, warranty policy, or meetup preferences..."
              className="w-full resize-none rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/15 transition"
            />
          </div>

          {/* Save Button */}
          <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
            <Link
              href="/dashboard/seller"
              className="rounded-xl border border-border px-5 py-2.5 text-xs font-bold text-foreground hover:bg-muted transition"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={saving || uploadingImage}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50 transition cursor-pointer"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}