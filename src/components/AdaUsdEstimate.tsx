"use client";

import { useEffect, useState } from "react";
import {
  formatAdaUsdRate,
  formatUsdAmount,
  type AdaUsdQuote,
} from "@/lib/ada-usd";
import type { Locale } from "@/lib/locales";

type Copy = {
  approx: string;
  rate: string;
  loading: string;
  unavailable: string;
};

type State =
  | { status: "loading" }
  | { status: "ready"; quote: AdaUsdQuote }
  | { status: "error" };

const REFRESH_MS = 60_000;

const boxClass =
  "inline-flex min-w-[9.5rem] flex-col justify-center rounded-lg border border-[#c5d0e0] bg-white px-4 py-3 text-left";

export function AdaUsdEstimate({ locale, copy }: { locale: Locale; copy: Copy }) {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch("/api/ada-usd", { cache: "no-store" });
        if (!response.ok) {
          throw new Error("unavailable");
        }
        const quote = (await response.json()) as AdaUsdQuote;
        if (
          cancelled ||
          typeof quote.usdPerAda !== "number" ||
          typeof quote.usdTotal !== "number"
        ) {
          return;
        }
        setState({ status: "ready", quote });
      } catch {
        if (!cancelled) {
          setState((current) => (current.status === "ready" ? current : { status: "error" }));
        }
      }
    }

    void load();
    const timer = window.setInterval(() => {
      void load();
    }, REFRESH_MS);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, []);

  if (state.status === "loading") {
    return (
      <div className={boxClass} aria-live="polite">
        <p className="text-[0.8125rem] leading-[1.4] text-[#3e4c63]">{copy.loading}</p>
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className={boxClass} aria-live="polite">
        <p className="text-[0.8125rem] leading-[1.4] text-[#3e4c63]">{copy.unavailable}</p>
      </div>
    );
  }

  const total = formatUsdAmount(state.quote.usdTotal, locale);
  const rate = formatAdaUsdRate(state.quote.usdPerAda, locale);

  return (
    <div className={boxClass} aria-live="polite">
      <p className="text-[1.125rem] font-semibold leading-none tracking-[-0.02em] text-[#1b2430] md:text-[1.25rem]">
        {copy.approx.replace("{amount}", total)}
      </p>
      <p className="mt-2 text-[0.75rem] leading-[1.35] text-[#3e4c63]">
        {copy.rate.replace("{rate}", rate)}
      </p>
    </div>
  );
}
