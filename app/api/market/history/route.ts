import { isRange } from "@/lib/market";
import { readHistory } from "@/lib/market-server";

export async function GET(request: Request) {
  const range = new URL(request.url).searchParams.get("range");
  if (!isRange(range)) return Response.json({ error: "Invalid range" }, { status: 400 });
  const result = await readHistory(range);
  return Response.json(result, { headers: { "Cache-Control": "public, max-age=15, s-maxage=60" } });
}
