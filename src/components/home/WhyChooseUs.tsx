"use client";

import {
  BadgeCheck,
  ShieldAlert,
  CreditCard,
  MessageSquareQuote,
} from "lucide-react";

const benefits = [
  {
    title: "Verified Sellers",
    description:
      "Every seller account is reviewed and approved by our admin team before listing.",
    icon: BadgeCheck,
  },
  {
    title: "Moderated Listings",
    description:
      "Products go through moderation so you only browse authentic, quality goods.",
    icon: ShieldAlert,
  },
  {
    title: "Secure Payments",
    description:
      "Protected online checkout via Stripe and SSLCommerz—no risky cash-only deals.",
    icon: CreditCard,
  },
  {
    title: "Community Reviews",
    description:
      "Only buyers with delivered orders can leave ratings and reviews for sellers.",
    icon: MessageSquareQuote,
  },
  {
    title: "AI Shopping Assistant",
    description:
      "Ask LoopMart AI in natural language to find items matching your exact budget.",
  },
];

export default function WhyChooseUs() {
  return (
    <section className="container-page py-16">
      <div className="mx-auto mb-12 max-w-2xl text-center">
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Why Choose LoopMart.com?
        </h2>
        <p className="mt-2 text-sm text-muted-foreground sm:text-base">
          Built to replace chaotic social media buy-and-sell groups with trust.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {benefits.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="flex items-start gap-4 rounded-xl border border-border bg-card p-6 shadow-sm card-hover"
            >
              {Icon && (
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand">
                  <Icon className="h-5 w-5" />
                </div>
              )}
              <div>
                <h3 className="font-display text-base font-bold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}