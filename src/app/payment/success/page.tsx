"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, ShoppingBag, Home, Loader2 } from "lucide-react";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const tranId = searchParams.get("tranId");

  return (
    <div className="container-page flex min-h-[70vh] items-center justify-center py-12">
      <div className="w-full max-w-md rounded-3xl border border-border bg-card p-8 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600">
          <CheckCircle2 className="h-9 w-9" />
        </div>

        <h1 className="mt-5 font-display text-2xl font-extrabold text-foreground">
          Payment Successful!
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your order has been confirmed and the seller has been notified.
        </p>

        {tranId && (
          <div className="mt-5 rounded-2xl border border-border bg-muted/40 px-4 py-3 text-xs">
            <span className="font-semibold text-muted-foreground">
              Transaction ID:
            </span>{" "}
            <span className="font-mono font-bold text-foreground">{tranId}</span>
          </div>
        )}

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/dashboard/orders"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-brand-dark transition"
          >
            <ShoppingBag className="h-4 w-4" />
            My Orders
          </Link>
          <Link
            href="/"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-background px-5 py-2.5 text-sm font-bold text-foreground hover:border-brand hover:text-brand transition"
          >
            <Home className="h-4 w-4" />
            Back Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page flex min-h-[70vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-brand" />
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}