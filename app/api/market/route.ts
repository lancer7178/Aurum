import { readMarket } from "@/lib/market-server";

export async function GET() {
  const state = await readMarket();
  return Response.json(state, { headers: { "Cache-Control": "public, max-age=0, s-maxage=30" } });
}
