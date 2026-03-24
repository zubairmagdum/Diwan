import { NextRequest, NextResponse } from "next/server";
import { bilingualSearch } from "@/lib/search/bilingual";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const query = req.nextUrl.searchParams.get("q");
  const bookId = req.nextUrl.searchParams.get("book_id");
  const limit = parseInt(req.nextUrl.searchParams.get("limit") || "20");
  if (!query) return NextResponse.json({ error: "q parameter required" }, { status: 400 });

  try {
    const bookIds = bookId ? [bookId] : undefined;
    const results = await bilingualSearch(query, { matchCount: limit, bookIds });
    return NextResponse.json(results);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Search failed" }, { status: 500 });
  }
}