import { PRIZE_ADA_AMOUNT, type AdaUsdQuote } from "@/lib/ada-usd";

async function readCoinGecko(): Promise<AdaUsdQuote | null> {
  const response = await fetch(
    "https://api.coingecko.com/api/v3/simple/price?ids=cardano&vs_currencies=usd",
    {
      headers: { Accept: "application/json" },
      cache: "no-store",
    },
  );
  if (!response.ok) {
    return null;
  }
  const data = (await response.json()) as { cardano?: { usd?: number } };
  const usdPerAda = data.cardano?.usd;
  if (typeof usdPerAda !== "number" || !Number.isFinite(usdPerAda) || usdPerAda <= 0) {
    return null;
  }
  return {
    usdPerAda,
    usdTotal: usdPerAda * PRIZE_ADA_AMOUNT,
    fetchedAt: new Date().toISOString(),
    source: "coingecko",
  };
}

async function readBinance(): Promise<AdaUsdQuote | null> {
  const response = await fetch("https://api.binance.com/api/v3/ticker/price?symbol=ADAUSDT", {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  if (!response.ok) {
    return null;
  }
  const data = (await response.json()) as { price?: string };
  const usdPerAda = Number(data.price);
  if (!Number.isFinite(usdPerAda) || usdPerAda <= 0) {
    return null;
  }
  return {
    usdPerAda,
    usdTotal: usdPerAda * PRIZE_ADA_AMOUNT,
    fetchedAt: new Date().toISOString(),
    source: "binance",
  };
}

export async function GET() {
  try {
    const quote = (await readCoinGecko()) ?? (await readBinance());
    if (!quote) {
      return Response.json({ error: "unavailable" }, { status: 503 });
    }
    return Response.json(quote, {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
      },
    });
  } catch {
    return Response.json({ error: "unavailable" }, { status: 503 });
  }
}
