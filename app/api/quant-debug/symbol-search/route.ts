import { NextResponse } from "next/server";
import { searchTwelveDataSymbols } from "@/lib/market-data/twelvedata";

export async function GET() {
  const queries = ["DXY", "US Dollar Index", "Dollar Index", "US Dollar Currency Index", "US02Y", "US2Y"];
  const results = await Promise.all(queries.map(async query => {
    try {
      return { query, matches: await searchTwelveDataSymbols(query) };
    } catch (error) {
      return { query, error: error instanceof Error ? error.message : "Symbol search failed" };
    }
  }));
  return NextResponse.json({ results });
}
