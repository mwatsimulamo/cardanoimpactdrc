import { connection } from "next/server";
import { readRegistrationCardImage } from "@/lib/editorial-store";
import { isRegistrationCardSlot } from "@/lib/registration-card-images";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slot: string }> },
): Promise<Response> {
  await connection();
  const { slot } = await context.params;
  if (!isRegistrationCardSlot(slot)) {
    return new Response(null, { status: 404 });
  }

  const image = await readRegistrationCardImage(slot);
  if (image === "missing" || image === "error" || image === null) {
    return new Response(null, { status: 404 });
  }

  const body = new ArrayBuffer(image.bytes.byteLength);
  new Uint8Array(body).set(image.bytes);
  return new Response(body, {
    headers: {
      "Content-Type": image.type,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
