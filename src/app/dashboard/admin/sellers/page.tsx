"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient, useSession } from "@/lib/auth-client";
import { toast } from "sonner";
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Clock,
  Loader2,
  Store,
  FileText,
  Mail,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface SellerApplication {
  _id: string;
  userId: string;
  userName?: string;
  userEmail?: string;
  businessName: string;
  businessDescription: string;
  nidOrDocument?: string;
  status: "pending" | "approved" | "rejected";
  createdAt?: string;
}

export default function AdminSellersPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [applications, setApplications] = useState<SellerApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const user = session?.user as { id: string; role?: string } | undefined;

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace("/login");
      return;
    }
    if (user?.role !== "admin") {
      router.replace("/unauthorized");
    }
  }, [isPending, session, user?.role, router]);

  const fetchApplications = async () => {
    if (!user?.id || user?.role !== "admin") return;
    setLoading(true);
    try {
      let token: string | undefined;
      try {
        const { data: tokenData } = await authClient.token();
        token = tokenData?.token;
      } catch {
        token = undefined;
      }

      const res = await fetch(`${API_URL}/api/admin/seller-applications`, {
        cache: "no-store",
        credentials: "include",
        headers: {
          "x-user-id": user.id,
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error || "Failed to load seller applications.");
        setApplications([]);
        return;
      }

      const data = await res.json();
      setApplications(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Network error while loading seller applications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.id && user?.role === "admin") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchApplications();
    } else if (!isPending) {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, user?.role, isPending]);

  const handleDecision = async (
    appId: string,
    status: "approved" | "rejected"
  ) => {
    if (!user?.id) return;
    setUpdatingId(appId);
    try {
      let token: string | undefined;
      try {
        const { data: tokenData } = await authClient.token();
        token = tokenData?.token;
      } catch {
        token = undefined;
      }

      const res = await fetch(
        `${API_URL}/api/admin/seller-applications/${appId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            "x-user-id": user.id,
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          credentials: "include",
          body: JSON.stringify({ status }),
        }
      );

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error || `Failed to mark as ${status}.`);
        return;
      }

      toast.success(
        status === "approved"
          ? "Seller application approved!"
          : "Seller application rejected."
      );
      setApplications((prev) =>
        prev.map((app) => (app._id === appId ? { ...app, status } : app))
      );
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setUpdatingId(null);
    }
  };

  if (isPending || loading || !session?.user || user?.role !== "admin") {
    return (
      <div className="container-page flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        <p className="text-sm font-medium text-muted-foreground">
          Loading seller applications...
        </p>
      </div>
    );
  }

  const filtered =
    filter === "all"
      ? applications
      : applications.filter((a) => a.status === filter);

  return (
    <div className="container-page max-w-6xl py-8 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/dashboard/admin"
            className="mb-2 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-emerald-600 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Admin Dashboard
          </Link>
          <h1 className="font-display text-2xl font-extrabold text-foreground flex items-center gap-2">
            <Store className="h-6 w-6 text-emerald-600" />
            Manage Seller Applications
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Review, approve, or reject seller accounts waiting for verification.
          </p>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex flex-wrap gap-2">
          {(["all", "pending", "approved", "rejected"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold capitalize transition cursor-pointer ${
                filter === tab
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "border border-border bg-card text-foreground hover:bg-muted"
              }`}
            >
              {tab} (
              {tab === "all"
                ? applications.length
                : applications.filter((a) => a.status === tab).length}
              )
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card py-16 text-center">
          <Store className="mx-auto h-10 w-10 text-muted-foreground opacity-40" />
          <p className="mt-3 text-sm font-semibold text-foreground">
            No {filter === "all" ? "" : filter} seller applications found
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((app) => (
            <div
              key={app._id}
              className="rounded-2xl border border-border bg-card p-5 shadow-sm flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-extrabold text-foreground">
                      {app.businessName || "Unnamed Store"}
                    </h3>
                    {app.userName && (
                      <p className="text-xs font-semibold text-foreground/80">
                        Applicant: {app.userName}
                      </p>
                    )}
                    {app.userEmail && (
                      <p className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Mail className="h-3 w-3" /> {app.userEmail}
                      </p>
                    )}
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
                      app.status === "approved"
                        ? "bg-emerald-500/15 text-emerald-700"
                        : app.status === "rejected"
                        ? "bg-rose-500/15 text-rose-700"
                        : "bg-amber-500/15 text-amber-700"
                    }`}
                  >
                    {app.status === "approved" ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : app.status === "rejected" ? (
                      <XCircle className="h-3 w-3" />
                    ) : (
                      <Clock className="h-3 w-3" />
                    )}
                    {app.status}
                  </span>
                </div>

                <p className="text-sm text-muted-foreground line-clamp-3">
                  {app.businessDescription || "No description provided."}
                </p>

                {app.nidOrDocument && (
                  <a
                    href={app.nidOrDocument}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 hover:underline"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    View Submitted Document
                  </a>
                )}
              </div>

              {app.status === "pending" && (
                <div className="flex gap-2.5 border-t border-border pt-3">
                  <button
                    disabled={updatingId === app._id}
                    onClick={() => handleDecision(app._id, "approved")}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60 transition cursor-pointer"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Approve Seller
                  </button>
                  <button
                    disabled={updatingId === app._id}
                    onClick={() => handleDecision(app._id, "rejected")}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-60 transition cursor-pointer"
                  >
                    <XCircle className="h-4 w-4" />
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}