"use client";

import React, { useState } from "react";
import { Share2, Copy, Check, MessageCircle, Globe } from "lucide-react";
import { toast } from "sonner";

interface ShareButtonProps {
  title: string;
  price?: number;
  listingId?: string;
}

export default function ShareButton({ title, price, listingId }: ShareButtonProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const getUrl = () => {
    if (typeof window === "undefined") return "";
    if (listingId) return `${window.location.origin}/listings/${listingId}`;
    return window.location.href;
  };

  const shareText = price
    ? `${title} — ৳${Number(price).toLocaleString("en-BD")} on LoopMart!`
    : `${title} on LoopMart!`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(getUrl());
      setCopied(true);
      toast.success("Listing link copied!");
      setTimeout(() => setCopied(false), 2000);
      setOpen(false);
    } catch {
      toast.error("Could not copy link.");
    }
  };

  const handleNativeShare = async () => {
    const url = getUrl();
    if (navigator.share) {
      try {
        await navigator.share({
          title,
          text: shareText,
          url,
        });
        return;
      } catch {
        // User cancelled share dialog
        return;
      }
    }
    setOpen((prev) => !prev);
  };

  const handleWhatsApp = () => {
    const url = getUrl();
    window.open(
      `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${url}`)}`,
      "_blank",
      "noopener,noreferrer"
    );
    setOpen(false);
  };

  const handleFacebook = () => {
    const url = getUrl();
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      "_blank",
      "noopener,noreferrer"
    );
    setOpen(false);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleNativeShare}
        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:border-brand transition"
      >
        <Share2 className="h-3.5 w-3.5" />
        Share
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 mt-2 w-48 z-20 rounded-xl border border-border bg-card p-1.5 shadow-lg">
            <button
              type="button"
              onClick={handleCopy}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-foreground hover:bg-accent transition"
            >
              {copied ? (
                <Check className="h-4 w-4 text-emerald-600" />
              ) : (
                <Copy className="h-4 w-4 text-muted-foreground" />
              )}
              {copied ? "Copied!" : "Copy Link"}
            </button>

            <button
              type="button"
              onClick={handleWhatsApp}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-foreground hover:bg-accent transition"
            >
              <MessageCircle className="h-4 w-4 text-emerald-600" />
              Share on WhatsApp
            </button>

            <button
              type="button"
              onClick={handleFacebook}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-foreground hover:bg-accent transition"
            >
              <Globe className="h-4 w-4 text-blue-600" />
              Share on Facebook
            </button>
          </div>
        </>
      )}
    </div>
  );
}