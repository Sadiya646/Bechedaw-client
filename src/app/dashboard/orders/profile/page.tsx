"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient, useSession } from "@/lib/auth-client";
import { toast } from "sonner";
import {
  ArrowLeft,
  Camera,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  User,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const IMGBB_KEY = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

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

export default function UserProfileSettingsPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { data: session, isPending } = useSession();

  const sessionUser = session?.user as
    | {
        id: string;
        name?: string;
        email?: string;
        image?: string | null;
        role?: string;
      }
    | undefined;
  const userId = sessionUser?.id;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [image, setImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Auth Guard
  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace("/login");
    }
  }, [isPending, session, router]);

  // Load current profile from backend
  useEffect(() => {
    if (!userId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (!isPending) setLoading(false);
      return;
    }

    const loadProfile = async () => {
      try {
        const res = await fetch(`${API_URL}/api/user/profile/${userId}`, {
          cache: "no-store",
          credentials: "include",
        });
        if (res.ok) {
          const data = await res.json();
          setName(data?.name || sessionUser?.name || "");
          setEmail(data?.email || sessionUser?.email || "");
          setPhone(data?.phone || "");
          setAddress(data?.address || "");
          setImage(data?.image || data?.profileImage || sessionUser?.image || "");
        } else {
          setName(sessionUser?.name || "");
          setEmail(sessionUser?.email || "");
          setImage(sessionUser?.image || "");
        }
      } catch {
        setName(sessionUser?.name || "");
        setEmail(sessionUser?.email || "");
        setImage(sessionUser?.image || "");
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [userId, isPending, sessionUser?.name, sessionUser?.email, sessionUser?.image]);

  // Handle Image File Upload (ImgBB or Base64 fallback)
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file (PNG, JPG, WebP).");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB.");
      return;
    }

    setUploading(true);
    try {
      if (IMGBB_KEY) {
        const formData = new FormData();
        formData.append("image", file);
        const res = await fetch(
          `https://api.imgbb.com/1/upload?key=${IMGBB_KEY}`,
          {
            method: "POST",
            body: formData,
          }
        );
        const data = await res.json();
        if (data?.success && data?.data?.display_url) {
          setImage(data.data.display_url);
          toast.success("Photo uploaded! Click Save Changes to apply.");
          return;
        }
      }

      // Fallback: Read as Base64 data URL if ImgBB key is not set
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setImage(reader.result);
          toast.success("Photo ready! Click Save Changes to apply.");
        }
      };
      reader.readAsDataURL(file);
    } catch {
      toast.error("Failed to upload image. You can paste a direct URL instead.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;

    if (!name.trim()) {
      toast.error("Full name is required.");
      return;
    }

    setSaving(true);
    try {
      const { data: tokenData } = await authClient.token();
      const token = tokenData?.token;

      const res = await fetch(`${API_URL}/api/user/profile/${userId}`, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": userId,
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          address: address.trim(),
          image: image.trim(),
          profileImage: image.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(
          data?.error || data?.message || `Failed to update profile (${res.status}).`
        );
        return;
      }

      toast.success("Profile updated successfully!");
      router.refresh();
    } catch {
      toast.error("Could not save changes. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (isPending || loading || !session?.user) {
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
    <div className="container-page max-w-4xl py-8 space-y-6">
      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        className="hidden"
      />

      {/* Back Link */}
      <Link
        href="/dashboard/user"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Dashboard
      </Link>

      {/* Dark-Emerald Hero Header */}
      <div className="relative overflow-hidden rounded-3xl border border-emerald-500/20 bg-gradient-to-br from-slate-900 via-emerald-950 to-teal-900 p-6 sm:p-8 text-white shadow-lg">
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-emerald-400/15 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-10 left-1/3 h-40 w-40 rounded-full bg-amber-400/15 blur-2xl" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          {/* Avatar Preview + Click to Upload */}
          <div className="relative shrink-0 self-start sm:self-auto">
            <div className="relative h-20 w-20 overflow-hidden rounded-2xl bg-emerald-600 text-2xl font-extrabold text-white ring-4 ring-white/15 shadow-lg flex items-center justify-center">
              {uploading ? (
                <Loader2 className="h-7 w-7 animate-spin text-white" />
              ) : image ? (
                <img
                  src={image}
                  alt={name || "User"}
                  className="h-full w-full object-cover"
                />
              ) : (
                getInitials(name)
              )}
            </div>
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              title="Upload profile photo"
              className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-md ring-2 ring-slate-900 hover:bg-emerald-400 transition cursor-pointer disabled:opacity-60"
            >
              <Camera className="h-4 w-4" />
            </button>
          </div>

          <div className="min-w-0 flex-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-200 backdrop-blur-sm">
              <ShieldCheck className="h-3.5 w-3.5" />
              {sessionUser?.role || "Buyer"} Account
            </span>
            <h1 className="mt-2 truncate font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              {name || "Your Profile"}
            </h1>
            <p className="mt-0.5 truncate text-sm text-emerald-100/80">
              {email}
            </p>
          </div>

          {/* Upload / Remove Actions in Banner */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-sm hover:bg-white/25 transition cursor-pointer disabled:opacity-60"
            >
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              {uploading ? "Uploading..." : "Upload Photo"}
            </button>
            {image && (
              <button
                type="button"
                onClick={() => setImage("")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-400/30 bg-red-500/20 px-3 py-2 text-xs font-bold text-red-200 hover:bg-red-500/30 transition cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Form Card */}
      <form
        onSubmit={handleSave}
        className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-6"
      >
        <div>
          <h2 className="font-display text-lg font-extrabold text-foreground">
            Personal Information
          </h2>
          <p className="text-xs text-muted-foreground">
            Keep your contact and delivery details up to date for smoother orders.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {/* Full Name */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-foreground">
              Full Name
            </label>
            <div className="relative">
              <User className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="w-full rounded-xl border border-input bg-background py-2.5 pl-9 pr-3 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
              />
            </div>
          </div>

          {/* Email (Read-only) */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-foreground">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <input
                type="email"
                value={email}
                readOnly
                disabled
                className="w-full cursor-not-allowed rounded-xl border border-border bg-muted/60 py-2.5 pl-9 pr-3 text-sm text-muted-foreground"
              />
            </div>
          </div>

          {/* Phone Number */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-foreground">
              Phone Number
            </label>
            <div className="relative">
              <Phone className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 01XXXXXXXXX"
                className="w-full rounded-xl border border-input bg-background py-2.5 pl-9 pr-3 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
              />
            </div>
          </div>

          {/* Profile Image URL (Optional alternative to Upload) */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-foreground">
              Profile Image URL (or Upload above)
            </label>
            <div className="relative">
              <Camera className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <input
                type="url"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://example.com/photo.jpg"
                className="w-full rounded-xl border border-input bg-background py-2.5 pl-9 pr-3 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
              />
            </div>
          </div>

          {/* Shipping Address */}
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-bold text-foreground">
              Default Delivery Address
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <textarea
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House, Road, Area, City..."
                className="w-full rounded-xl border border-input bg-background py-2.5 pl-9 pr-3 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
              />
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-5">
          <Link
            href="/dashboard/user"
            className="rounded-xl border border-border px-5 py-2.5 text-xs font-bold text-foreground hover:bg-muted transition"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving || uploading}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60 transition cursor-pointer"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Changes
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}