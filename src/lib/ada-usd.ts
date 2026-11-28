/** Dotation publiée du concours (D-35). */
export const PRIZE_ADA_AMOUNT = 2000;

export type AdaUsdQuote = {
  usdPerAda: number;
  usdTotal: number;
  fetchedAt: string;
  source: "coingecko" | "binance";
};

export function formatUsdAmount(value: number, locale: "fr" | "en"): string {
  return new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: value >= 100 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatAdaUsdRate(value: number, locale: "fr" | "en"): string {
  return new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 4,
    maximumFractionDigits: 4,
  }).format(value);
}
