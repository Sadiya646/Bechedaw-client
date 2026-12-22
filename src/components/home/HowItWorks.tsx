"use client";

import { motion } from "framer-motion";
import { UserPlus, Search, ShieldCheck, Star } from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Create Your Account",
    description:
      "Sign up in seconds as a Buyer or apply to become a Verified Seller.",
    icon: UserPlus,
  },
  {
    number: "02",
    title: "List or Browse",
    description:
      "Post your pre-owned item for approval or search verified local deals.",
    icon: Search,
  },
  {
    number: "03",
    title: "Secure Transaction",
    description:
      "Pay safely online through Stripe or SSLCommerz with order tracking.",
    icon: ShieldCheck,
  },
  {
    number: "04",
    title: "Receive & Review",
    description:
      "Confirm delivery once your item arrives and rate your seller experience.",
    icon: Star,
  },
];

export default function HowItWorks() {
  return (
    <section className="border-y border-border bg-card/60 py-16">
      <div className="container-page">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            How LoopMart.com Works
          </h2>
          <p className="mt-2 text-sm text-muted-foreground sm:text-base">
            Buy and sell pre-owned goods safely in four simple steps.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: index * 0.08 }}
                className="relative flex flex-col rounded-xl border border-border bg-card p-6 shadow-sm card-hover"
              >
                <span className="text-xs font-bold tracking-widest text-brand">
                  STEP {step.number}
                </span>
                <div className="mt-4 flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-brand">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-foreground">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}